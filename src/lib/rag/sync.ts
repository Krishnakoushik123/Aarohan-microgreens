import { createHash } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { KNOWLEDGE_BASE_CHUNKS } from "@/data/knowledge-base";
import {
  formatVectorLiteral,
  generateEmbedding,
  getEmbeddingProvider,
} from "./embeddings";

let inFlightSync: Promise<SyncResult> | null = null;
let lastSyncSuccessAt = 0;
const SYNC_TTL_MS = 10 * 60 * 1000;
const EMBED_BATCH_SIZE = 5;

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

  const pendingChunks = KNOWLEDGE_BASE_CHUNKS.map((chunk) => ({
    chunk,
    contentHash: hashChunk(chunk.title, chunk.category, chunk.content),
  })).filter(({ chunk, contentHash }) => {
    const existing = existingMap.get(chunk.slug);
    return !(
      !force &&
      existing &&
      existing.hasEmbedding &&
      existing.contentHash === contentHash
    );
  });

  const skipped = KNOWLEDGE_BASE_CHUNKS.length - pendingChunks.length;
  if (pendingChunks.length === 0) {
    lastSyncSuccessAt = Date.now();
    return { synced: 0, skipped, tableReady: true };
  }

  const rowsToUpsert: Array<{
    slug: string;
    title: string;
    category: string;
    content: string;
    metadata: { tags: string[]; contentHash: string };
    embedding: string;
    updated_at: string;
  }> = [];

  for (let i = 0; i < pendingChunks.length; i += EMBED_BATCH_SIZE) {
    const batch = pendingChunks.slice(i, i + EMBED_BATCH_SIZE);
    const settled = await Promise.allSettled(
      batch.map(async ({ chunk, contentHash }) => {
        const textToEmbed = `${chunk.title} (${chunk.category})\nTags: ${chunk.tags.join(", ")}\n${chunk.content}`;
        const vector = await generateEmbedding(textToEmbed, "RETRIEVAL_DOCUMENT");
        if (!vector) return null;
        return {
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
        };
      })
    );

    for (const outcome of settled) {
      if (outcome.status === "fulfilled" && outcome.value) {
        rowsToUpsert.push(outcome.value);
      }
    }
  }

  if (rowsToUpsert.length > 0) {
    const { error: upsertErr } = await supabase
      .from("knowledge_documents")
      .upsert(rowsToUpsert, { onConflict: "slug" });

    if (upsertErr) {
      return {
        synced: 0,
        skipped,
        tableReady: false,
        error: upsertErr.message,
      };
    }
  }

  lastSyncSuccessAt = Date.now();
  return { synced: rowsToUpsert.length, skipped, tableReady: true };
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
