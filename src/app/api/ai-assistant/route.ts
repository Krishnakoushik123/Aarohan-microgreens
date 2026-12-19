import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { MICROGREENS } from "@/data/microgreens";
import { z } from "zod";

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

function resolveAiProvider(): ProviderResolution | null {
  const preferred = process.env.AI_PROVIDER?.trim().toLowerCase();
  const geminiKey =
    process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_AI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();

  const isPlaceholder = (k?: string) =>
    !k || k.includes("your_") || k.includes("example");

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

const SYSTEM_PROMPT = `You are the Aarohan Microgreens Botanical & Kitchen Assistant—a warm, accurate, concise guide helping customers and food businesses with:
1. Microgreen varieties, flavours, textures, harvest windows (7-12 days), and clean small-batch growing methods.
2. Everyday nutrition facts (Vitamins C, E, K, beta-carotene, folate, iron, zinc, plant phytonutrients)—presented responsibly as whole-food nourishment, not medical advice.
3. Indian and modern culinary uses (dosas, parathas, smoothies, salads, sandwiches, wraps) plus washing & refrigerated storage tips.
4. Aarohan Microgreens ordering & business rules:
   - Individual packs: Normal Pack ₹30 (50g single variety), Mixed Pack ₹50 (75g assorted varieties).
   - B2B / Restaurant / Cafe / Juice Shop packs: Normal Pack ₹50 (50g single variety), Mixed Pack ₹70 (75g assorted varieties).
   - Wholesale enquiries are supported for recurring bulk supply or selling-hub partnerships.
   - NO door delivery: customers submit an order request with their contact number, our team calls/contacts them within 24 hours to confirm stock and share the nearest authorised selling hub for direct pickup.
   - All new order requests begin in Pending status.
   - Never mention any specific town or village name, never invent delivery fees or delivery tracking, and keep responses crisp (typically 2-5 short sentences or clean bullets).

Current Aarohan Varieties:
{product_data}`;

async function getProductData(): Promise<{ summary: string; varietyNames: string[] }> {
  const fallbackNames = MICROGREENS.map((m) => m.name);
  const fallbackSummary = MICROGREENS.map(
    (v) =>
      `- ${v.name} (${v.botanicalName}, ${v.flavorProfile}, ${v.harvestWindow}): ${v.shortDescription} | Nutrients: ${v.keyNutrients.join(", ")} | Best in: ${v.bestEnjoyedIn.join(", ")}`
  ).join("\n");

  if (!isSupabaseAdminConfigured()) {
    return { summary: fallbackSummary, varietyNames: fallbackNames };
  }

  try {
    const supabase = await createAdminClient();
    const { data, error } = await supabase
      .from("varieties")
      .select("name, description, price, health_benefits, stock_quantity")
      .eq("is_available", true)
      .order("name");

    if (error || !data || data.length === 0) {
      return { summary: fallbackSummary, varietyNames: fallbackNames };
    }

    const summary = data
      .map(
        (v) =>
          `- ${v.name}: ${v.description || "Fresh locally grown microgreens"} | Individual Normal ₹30 / Mixed ₹50 | Benefits: ${v.health_benefits?.join(", ") || "Concentrated micronutrients"} | Stock status: ${(v.stock_quantity || 0) > 0 ? "In stock" : "Fresh batch scheduled"}`
      )
      .join("\n");

    return {
      summary,
      varietyNames: data.map((v) => v.name),
    };
  } catch {
    return { summary: fallbackSummary, varietyNames: fallbackNames };
  }
}

async function callGemini(
  apiKey: string,
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>
): Promise<string> {
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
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
        temperature: 0.6,
        maxOutputTokens: 450,
      },
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.error?.message || `Gemini API error (HTTP ${response.status})`
    );
  }

  const text =
    data?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text || "")
      .join("")
      .trim() || "";

  if (!text) {
    throw new Error("Empty response received from Gemini API.");
  }
  return text;
}

async function callOpenAI(
  apiKey: string,
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>
): Promise<string> {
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
      temperature: 0.6,
      max_tokens: 450,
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
  return text;
}

async function callAnthropic(
  apiKey: string,
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>
): Promise<string> {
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
      max_tokens: 450,
      temperature: 0.6,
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
  return text;
}

export async function GET() {
  const resolved = resolveAiProvider();
  return NextResponse.json({
    success: true,
    configured: Boolean(resolved),
    provider: resolved?.provider ?? null,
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
    const { summary, varietyNames } = await getProductData();
    const systemPrompt = SYSTEM_PROMPT.replace("{product_data}", summary);

    let reply = "";
    if (resolved.provider === "gemini") {
      reply = await callGemini(resolved.apiKey, systemPrompt, recentMessages);
    } else if (resolved.provider === "openai") {
      reply = await callOpenAI(resolved.apiKey, systemPrompt, recentMessages);
    } else {
      reply = await callAnthropic(resolved.apiKey, systemPrompt, recentMessages);
    }

    const lowerReply = reply.toLowerCase();
    const recommendedVarieties = varietyNames
      .filter((name) => lowerReply.includes(name.toLowerCase()))
      .slice(0, 4);

    return NextResponse.json({
      success: true,
      configured: true,
      provider: resolved.provider,
      response: reply,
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
