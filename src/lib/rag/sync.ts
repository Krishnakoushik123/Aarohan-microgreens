import { createHash } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { KNOWLEDGE_BASE_CHUNKS } from "@/data/knowledge-base";
import { formatVectorLiteral, generateEmbedding, getEmbeddingProvider } from "./embeddings";

let inFlightSync: Promise<SyncResult> | null = null;
let lastSyncSuccessAt = 0;
const SYNC_TTL_MS = 10 * 60 * 1000;

export interface SyncResult {
  synced: number;
  skipped: number;
  tableReady: boolean;
  error?: string;
}

function hashChunk(title: string, category: string, content: string): string {
  return createHash("sha256")
    .update(`${title}\n${category}\n${content}`)
    .digest("hex")
    .slice(0, 16);
}

async function runSync(
  supabase: SupabaseClient,
  force: boolean
): Promise<SyncResult> {
  if (!force && lastSyncSuccessAt > 0 && Date.now() - lastSyncSuccessAt < SYNC_TTL_MS) {
    return { synced: 0, skipped: KNOWLEDGE_BASE_CHUNKS.length, tableReady: true };
  }

  if (!getEmbeddingProvider()) {
    return {
      synced: 0,
      skipped: KNOWLEDGE_BASE_CHUNKS.length,
      tableReady: false,
      error: "No embedding provider key configured.",
    };
  }

  const existingRes = await supabase
    .from("knowledge_documents")
    .select("slug, metadata, embedding");

  if (existingRes.error) {
    return {
      synced: 0,
      skipped: 0,
      tableReady: false,
      error: existingRes.error.message,
    };
  }

  const existingMap = new Map<
    string,
    { contentHash?: string; hasEmbedding: boolean }
  >();
  for (const row of existingRes.data || []) {
    const meta = (row.metadata || {}) as { contentHash?: string };
    existingMap.set(row.slug, {
      contentHash: meta.contentHash,
      hasEmbedding: Boolean(row.embedding),
    });
  }

  let synced = 0;
  let skipped = 0;

  for (const chunk of KNOWLEDGE_BASE_CHUNKS) {
    const contentHash = hashChunk(chunk.title, chunk.category, chunk.content);
    const existing = existingMap.get(chunk.slug);

    if (
      !force &&
      existing &&
      existing.hasEmbedding &&
      existing.contentHash === contentHash
    ) {
      skipped++;
      continue;
    }

    const textToEmbed = `${chunk.title} (${chunk.category})\nTags: ${chunk.tags.join(", ")}\n${chunk.content}`;
    const vector = await generateEmbedding(textToEmbed, "RETRIEVAL_DOCUMENT");
    if (!vector) {
      skipped++;
      continue;
    }

    const { error: upsertErr } = await supabase
      .from("knowledge_documents")
      .upsert(
        {
          slug: chunk.slug,
          title: chunk.title,
          category: chunk.category,
          content: chunk.content,
          metadata: {
            tags: chunk.tags,
            contentHash,
          },
          embedding: formatVectorLiteral(vector),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "slug" }
      );

    if (upsertErr) {
      return {
        synced,
        skipped,
        tableReady: false,
        error: upsertErr.message,
      };
    }

    synced++;
  }

  lastSyncSuccessAt = Date.now();
  return { synced, skipped, tableReady: true };
}

export async function ensureKnowledgeBaseSynced(
  supabase: SupabaseClient,
  force = false
): Promise<SyncResult> {
  if (inFlightSync) return inFlightSync;
  inFlightSync = runSync(supabase, force).finally(() => {
    inFlightSync = null;
  });
  return inFlightSync;
}
