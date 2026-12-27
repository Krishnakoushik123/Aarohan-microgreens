import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { retrieveRagContext } from "@/lib/rag/retriever";

const ChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1200),
});

const AiAssistantRequestSchema = z.object({
  messages: z.array(ChatMessageSchema).min(1).max(20),
});

type ProviderName = "gemini" | "openai" | "anthropic";

interface ProviderResolution {
  provider: ProviderName;
  apiKey: string;
}

function cleanKey(raw: string | undefined): string | null {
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

function resolveAiProvider(): ProviderResolution | null {
  const preferred = cleanKey(process.env.AI_PROVIDER)?.toLowerCase();
  const geminiKey =
    cleanKey(process.env.GEMINI_API_KEY) || cleanKey(process.env.GOOGLE_AI_API_KEY);
  const openaiKey = cleanKey(process.env.OPENAI_API_KEY);
  const anthropicKey = cleanKey(process.env.ANTHROPIC_API_KEY);

  const isPlaceholder = (k: string | null): k is null =>
    !k || k.length <= 10 || k.includes("your_") || k.includes("example");

  if (preferred === "gemini" && !isPlaceholder(geminiKey)) {
    return { provider: "gemini", apiKey: geminiKey! };
  }
  if (preferred === "openai" && !isPlaceholder(openaiKey)) {
    return { provider: "openai", apiKey: openaiKey! };
  }
  if (preferred === "anthropic" && !isPlaceholder(anthropicKey)) {
    return { provider: "anthropic", apiKey: anthropicKey! };
  }

  if (!isPlaceholder(geminiKey)) return { provider: "gemini", apiKey: geminiKey! };
  if (!isPlaceholder(openaiKey)) return { provider: "openai", apiKey: openaiKey! };
  if (!isPlaceholder(anthropicKey)) return { provider: "anthropic", apiKey: anthropicKey! };

  return null;
}

function buildSystemPrompt(
  catalogSummary: string,
  retrievedKnowledgeText: string
): string {
  return `You are the Aarohan Microgreens Botanical & Kitchen Assistant—a warm, accurate, concise guide helping customers and food businesses.

Grounding & Accuracy Rules:
1. Answer using the Retrieved Knowledge Base Context and Live Database Catalog below, plus the ongoing conversation context.
2. Core Pricing & Weights (unless a variety in Live Database Catalog specifies custom/premium pricing):
   - Individual Households: Single Variety Normal Pack (20g) ₹30, Mixed Assorted Pack (45g) ₹50.
   - B2B (Restaurants, Cafes, Juice Shops): Single Variety Normal Pack (45g) ₹50, Mixed Assorted Pack (70g) ₹70.
   - If a variety has custom or Premium pricing in the Live Database Catalog, always state that exact variety's pricing and weight accurately.
3. Business Operations Rules:
   - NO door delivery and no delivery fees: customers submit an order request with name, phone, and locality; all new orders start in Pending status; the Aarohan team calls/contacts them within 24 hours to confirm stock and share the nearest authorised local selling hub for direct pickup.
   - Present nutrition benefits responsibly as whole-food plant nourishment, never as medical treatment or cures.
   - Never mention any unverified town/city/hub addresses, and never fabricate products, prices, or policies.
4. Handling Unknown or Out-of-Scope Questions:
   - If a question asks for details not present in the Retrieved Knowledge Base Context or Live Database Catalog (for example: exact delivery dates, unverified hub street addresses, medical prescriptions, or unrelated topics), clearly and politely state what is outside Aarohan's verified records and offer how our team can help within 24 hours or suggest relevant microgreens guidance instead.
5. Keep replies crisp, structured, and helpful (2-6 short sentences or concise bullet points).

[Retrieved Knowledge Base Context]
${retrievedKnowledgeText}

[Live Database Catalog & Pricing]
${catalogSummary}`;
}

async function callGeminiWithFallback(
  apiKey: string,
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>
): Promise<{ text: string; model: string }> {
  const configured = process.env.GEMINI_MODEL?.trim();
  const candidates = Array.from(
    new Set(
      [
        configured,
        "gemini-3.5-flash-lite",
        "gemini-3.1-flash-lite",
        "gemini-flash-lite-latest",
      ].filter((m): m is string => Boolean(m))
    )
  );

  let lastError = "Unable to reach Gemini API.";

  for (const model of candidates) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 550,
        },
      }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      lastError =
        data?.error?.message || `Gemini API error (HTTP ${response.status})`;
      // Retry next model when deprecated/not-found or temporarily overloaded
      if (response.status === 404 || response.status === 503 || response.status === 429) {
        continue;
      }
      throw new Error(lastError);
    }

    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text || "")
        .join("")
        .trim() || "";

    if (text) {
      return { text, model };
    }
    lastError = `Empty response received from ${model}.`;
  }

  throw new Error(lastError);
}

async function callOpenAI(
  apiKey: string,
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>
): Promise<{ text: string; model: string }> {
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 550,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.error?.message || `OpenAI API error (HTTP ${response.status})`
    );
  }

  const text = data?.choices?.[0]?.message?.content?.trim() || "";
  if (!text) {
    throw new Error("Empty response received from OpenAI API.");
  }
  return { text, model };
}

async function callAnthropic(
  apiKey: string,
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>
): Promise<{ text: string; model: string }> {
  const model = process.env.ANTHROPIC_MODEL?.trim() || "claude-3-5-haiku-latest";
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      model,
      max_tokens: 550,
      temperature: 0.4,
      system: systemPrompt,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.error?.message || `Anthropic API error (HTTP ${response.status})`
    );
  }

  const text =
    data?.content
      ?.map((c: { text?: string }) => c.text || "")
      .join("")
      .trim() || "";

  if (!text) {
    throw new Error("Empty response received from Anthropic API.");
  }
  return { text, model };
}

export async function GET() {
  const resolved = resolveAiProvider();
  return NextResponse.json({
    success: true,
    configured: Boolean(resolved),
    provider: resolved?.provider ?? null,
    ragEnabled: true,
    requiredEnvVars: ["GEMINI_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY"],
  });
}

export async function POST(request: NextRequest) {
  try {
    const resolved = resolveAiProvider();
    if (!resolved) {
      return NextResponse.json(
        {
          success: false,
          configured: false,
          error:
            "AI assistant is awaiting server-side provider configuration. Add GEMINI_API_KEY, OPENAI_API_KEY, or ANTHROPIC_API_KEY in your environment variables to enable live responses.",
          requiredEnvVars: ["GEMINI_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY"],
        },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = AiAssistantRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          configured: true,
          error: "Please enter a valid question for the assistant.",
        },
        { status: 400 }
      );
    }

    const recentMessages = parsed.data.messages.slice(-10);
    const retrieval = await retrieveRagContext(recentMessages);

    const retrievedKnowledgeText = retrieval.retrievedDocs
      .map(
        (doc, idx) =>
          `(${idx + 1}) [${doc.category}] ${doc.title} (relevance: ${doc.similarity.toFixed(
            2
          )})\n${doc.content}`
      )
      .join("\n\n");

    const systemPrompt = buildSystemPrompt(
      retrieval.catalogSummary,
      retrievedKnowledgeText
    );

    let result: { text: string; model: string };
    if (resolved.provider === "gemini") {
      result = await callGeminiWithFallback(
        resolved.apiKey,
        systemPrompt,
        recentMessages
      );
    } else if (resolved.provider === "openai") {
      result = await callOpenAI(resolved.apiKey, systemPrompt, recentMessages);
    } else {
      result = await callAnthropic(resolved.apiKey, systemPrompt, recentMessages);
    }

    const lowerReply = result.text.toLowerCase();
    const recommendedVarieties = retrieval.varietyNames
      .filter((name) => lowerReply.includes(name.toLowerCase()))
      .slice(0, 4);

    return NextResponse.json({
      success: true,
      configured: true,
      provider: resolved.provider,
      model: result.model,
      ragMode: retrieval.ragMode,
      sources: retrieval.retrievedDocs.map((d) => ({
        slug: d.slug,
        title: d.title,
        category: d.category,
      })),
      response: result.text,
      recommendedVarieties,
    });
  } catch (error) {
    console.error("AI Assistant error:", error);
    return NextResponse.json(
      {
        success: false,
        configured: true,
        error:
          error instanceof Error
            ? `Unable to reach the AI provider right now (${error.message}).`
            : "Failed to generate assistant response.",
      },
      { status: 502 }
    );
  }
}
