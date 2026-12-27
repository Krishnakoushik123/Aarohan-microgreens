export const EMBEDDING_DIMENSION = 768;

type EmbeddingTaskType = "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY";

function cleanSecret(raw: string | undefined): string | null {
  if (!raw) return null;
  let cleaned = raw.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned || null;
}

function isValidKey(value: string | null): value is string {
  return Boolean(
    value &&
      value.length > 10 &&
      !value.includes("your_") &&
      !value.includes("example")
  );
}

export function getEmbeddingProvider():
  | { provider: "gemini"; apiKey: string }
  | { provider: "openai"; apiKey: string }
  | null {
  const geminiKey =
    cleanSecret(process.env.GEMINI_API_KEY) ||
    cleanSecret(process.env.GOOGLE_AI_API_KEY);
  const openaiKey = cleanSecret(process.env.OPENAI_API_KEY);

  if (isValidKey(geminiKey)) {
    return { provider: "gemini", apiKey: geminiKey };
  }
  if (isValidKey(openaiKey)) {
    return { provider: "openai", apiKey: openaiKey };
  }
  return null;
}

export async function generateEmbedding(
  text: string,
  taskType: EmbeddingTaskType = "RETRIEVAL_QUERY"
): Promise<number[] | null> {
  const cleaned = text.trim();
  if (!cleaned) return null;

  const resolved = getEmbeddingProvider();
  if (!resolved) return null;

  if (resolved.provider === "gemini") {
    const model =
      process.env.GEMINI_EMBEDDING_MODEL?.trim() || "gemini-embedding-001";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:embedContent?key=${encodeURIComponent(resolved.apiKey)}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        model: `models/${model}`,
        content: { parts: [{ text: cleaned }] },
        taskType,
        outputDimensionality: EMBEDDING_DIMENSION,
      }),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => "");
      throw new Error(
        `Gemini embedding failed (${response.status}): ${errBody.slice(0, 180)}`
      );
    }

    const data = await response.json();
    const values = data?.embedding?.values;
    if (!Array.isArray(values) || values.length !== EMBEDDING_DIMENSION) {
      throw new Error("Invalid embedding dimension returned by Gemini.");
    }
    return values.map(Number);
  }

  // OpenAI fallback when only OPENAI_API_KEY is configured
  const response = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${resolved.apiKey}`,
    },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      model: process.env.OPENAI_EMBEDDING_MODEL?.trim() || "text-embedding-3-small",
      input: cleaned,
      dimensions: EMBEDDING_DIMENSION,
    }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => "");
    throw new Error(
      `OpenAI embedding failed (${response.status}): ${errBody.slice(0, 180)}`
    );
  }

  const data = await response.json();
  const values = data?.data?.[0]?.embedding;
  if (!Array.isArray(values) || values.length !== EMBEDDING_DIMENSION) {
    throw new Error("Invalid embedding dimension returned by OpenAI.");
  }
  return values.map(Number);
}

export function formatVectorLiteral(values: number[]): string {
  return `[${values.map((v) => Number(v).toFixed(8)).join(",")}]`;
}
