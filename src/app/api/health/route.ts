import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { formatSupabaseError } from "@/lib/supabase/errors";

function isAiConfigured(): boolean {
  return Boolean(
    process.env.GEMINI_API_KEY?.trim() ||
      process.env.GOOGLE_AI_API_KEY?.trim() ||
      process.env.OPENAI_API_KEY?.trim() ||
      process.env.ANTHROPIC_API_KEY?.trim()
  );
}

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        status: "unconfigured",
        database: "not_configured",
        aiConfigured: isAiConfigured(),
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("varieties").select("id").limit(1);

    if (error) {
      return NextResponse.json(
        {
          status: "unhealthy",
          database: "disconnected",
          aiConfigured: isAiConfigured(),
          error: formatSupabaseError(error, "Database check failed"),
          details: error.message,
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      status: "healthy",
      database: "connected",
      aiConfigured: isAiConfigured(),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        database: "error",
        aiConfigured: isAiConfigured(),
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 }
    );
  }
}
