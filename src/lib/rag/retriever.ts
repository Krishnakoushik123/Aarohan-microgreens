import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { fetchVarietiesCatalog, type VarietyCatalogRow } from "@/lib/supabase/varieties";
import { MICROGREENS } from "@/data/microgreens";
import {
  B2B_PACK_PRICES,
  B2B_PACK_WEIGHTS_G,
  CUSTOMER_PACK_PRICES,
  CUSTOMER_PACK_WEIGHTS_G,
  resolvePackPricing,
} from "@/lib/business-rules";
import { KNOWLEDGE_BASE_CHUNKS, type KnowledgeChunk } from "@/data/knowledge-base";
import { formatVectorLiteral, generateEmbedding } from "./embeddings";
import { ensureKnowledgeBaseSynced } from "./sync";

export interface RetrievedDocument {
  slug: string;
  title: string;
  category: string;
  content: string;
  similarity: number;
}

export interface RagRetrievalResult {
  catalogSummary: string;
  varietyNames: string[];
  retrievedDocs: RetrievedDocument[];
  ragMode: "pgvector" | "hybrid-fallback";
  vectorCountUsed: number;
}

function formatVarietyCatalogLine(v: VarietyCatalogRow): string {
  const indNorm = resolvePackPricing(v, "customer", "normal");
  const indMix = resolvePackPricing(v, "customer", "mixed");
  const b2bNorm = resolvePackPricing(v, "b2b", "normal");
  const b2bMix = resolvePackPricing(v, "b2b", "mixed");
  const stockLabel =
    v.stock_quantity > 0
      ? `In stock (${v.stock_quantity} packs)`
      : "Out of stock / fresh harvest batch scheduled";
  const tier = v.is_premium ? " [Premium Variety]" : "";

  return `- ${v.name}${tier}: ${v.description || "Fresh locally grown microgreens"} | Individual Pricing: Single (${indNorm.weightG}g) ₹${indNorm.price}, Mixed (${indMix.weightG}g) ₹${indMix.price} | B2B Pricing: Single (${b2bNorm.weightG}g) ₹${b2bNorm.price}, Mixed (${b2bMix.weightG}g) ₹${b2bMix.price} | Benefits: ${v.health_benefits.join(", ") || "Concentrated micronutrients"} | Stock: ${stockLabel}`;
}

async function getDynamicCatalog(): Promise<{
  catalogSummary: string;
  varietyNames: string[];
}> {
  const fallbackNames = MICROGREENS.map((m) => m.name);
  const fallbackSummary = MICROGREENS.map(
    (v) =>
      `- ${v.name} (${v.botanicalName}, ${v.flavorProfile}, ${v.harvestWindow}): ${v.shortDescription} | Individual: Single ${CUSTOMER_PACK_WEIGHTS_G.normal}g ₹${CUSTOMER_PACK_PRICES.normal}, Mixed ${CUSTOMER_PACK_WEIGHTS_G.mixed}g ₹${CUSTOMER_PACK_PRICES.mixed} | B2B: Single ${B2B_PACK_WEIGHTS_G.normal}g ₹${B2B_PACK_PRICES.normal}, Mixed ${B2B_PACK_WEIGHTS_G.mixed}g ₹${B2B_PACK_PRICES.mixed} | Nutrients: ${v.keyNutrients.join(", ")} | Best in: ${v.bestEnjoyedIn.join(", ")}`
  ).join("\n");

  if (!isSupabaseAdminConfigured()) {
    return { catalogSummary: fallbackSummary, varietyNames: fallbackNames };
  }

  try {
    const supabase = await createAdminClient();
    const { data, error } = await fetchVarietiesCatalog(supabase, {
      onlyAvailable: true,
    });

    if (error || data.length === 0) {
      return { catalogSummary: fallbackSummary, varietyNames: fallbackNames };
    }

    return {
      catalogSummary: data.map(formatVarietyCatalogLine).join("\n"),
      varietyNames: data.map((v) => v.name),
    };
  } catch {
    return { catalogSummary: fallbackSummary, varietyNames: fallbackNames };
  }
}

function scoreChunkLexically(query: string, chunk: KnowledgeChunk): number {
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 3);

  if (tokens.length === 0) return 0;

  const haystack = `${chunk.title} ${chunk.category} ${chunk.tags.join(" ")} ${chunk.content}`.toLowerCase();
  let hits = 0;
  for (const token of tokens) {
    if (haystack.includes(token)) {
      hits += chunk.tags.some((tag) => tag.includes(token)) ? 2 : 1;
    }
  }
  return Math.min(0.95, hits / Math.max(tokens.length * 1.5, 1));
}

function buildContextAwareQuery(
  messages: Array<{ role: "user" | "assistant"; content: string }>
): string {
  const userMessages = messages.filter((m) => m.role === "user");
  const latest = userMessages[userMessages.length - 1]?.content?.trim() || "";
  if (userMessages.length <= 1 || latest.length >= 45) {
    return latest;
  }
  const previousUser = userMessages[userMessages.length - 2]?.content?.trim() || "";
  return previousUser ? `${previousUser} — Follow-up: ${latest}` : latest;
}

export async function retrieveRagContext(
  messages: Array<{ role: "user" | "assistant"; content: string }>
): Promise<RagRetrievalResult> {
  const retrievalQuery = buildContextAwareQuery(messages);
  const catalogPromise = getDynamicCatalog();

  let vectorDocs: RetrievedDocument[] = [];
  let usedPgvector = false;

  if (isSupabaseAdminConfigured() && retrievalQuery) {
    try {
      const supabase = await createAdminClient();
      const syncResult = await ensureKnowledgeBaseSynced(supabase);

      if (syncResult.tableReady) {
        const queryVector = await generateEmbedding(
          retrievalQuery,
          "RETRIEVAL_QUERY"
        );
        if (queryVector) {
          const rpcRes = await supabase.rpc("match_knowledge_documents", {
            query_embedding: formatVectorLiteral(queryVector),
            match_threshold: 0.35,
            match_count: 5,
          });

          if (!rpcRes.error && Array.isArray(rpcRes.data)) {
            usedPgvector = true;
            vectorDocs = rpcRes.data.map(
              (row: {
                slug: string;
                title: string;
                category: string;
                content: string;
                similarity: number;
              }) => ({
                slug: row.slug,
                title: row.title,
                category: row.category,
                content: row.content,
                similarity: Number(row.similarity || 0),
              })
            );
          }
        }
      }
    } catch {
      // Fall back cleanly to lexical retrieval so assistant stays responsive
    }
  }

  const catalog = await catalogPromise;

  if (vectorDocs.length > 0) {
    return {
      ...catalog,
      retrievedDocs: vectorDocs,
      ragMode: usedPgvector ? "pgvector" : "hybrid-fallback",
      vectorCountUsed: vectorDocs.length,
    };
  }

  const lexicalDocs = KNOWLEDGE_BASE_CHUNKS.map((chunk) => ({
    slug: chunk.slug,
    title: chunk.title,
    category: chunk.category,
    content: chunk.content,
    similarity: scoreChunkLexically(retrievalQuery, chunk),
  }))
    .filter((d) => d.similarity > 0.05)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 4);

  const fallbackDocs =
    lexicalDocs.length > 0
      ? lexicalDocs
      : KNOWLEDGE_BASE_CHUNKS.slice(0, 2).map((c) => ({
          slug: c.slug,
          title: c.title,
          category: c.category,
          content: c.content,
          similarity: 0.1,
        }));

  return {
    ...catalog,
    retrievedDocs: fallbackDocs,
    ragMode: "hybrid-fallback",
    vectorCountUsed: 0,
  };
}
