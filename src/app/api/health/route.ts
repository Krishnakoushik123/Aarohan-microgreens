import { NextResponse } from "next/server";
import {
  createClient,
  getSupabaseServiceRoleIssue,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { getAdminEmail } from "@/lib/supabase/env";
import { formatSupabaseError } from "@/lib/supabase/errors";

function isValidAiKey(raw: string | undefined): boolean {
  if (!raw) return false;
  const cleaned = raw.trim().replace(/^['"]|['"]$/g, "");
  return (
    cleaned.length > 10 &&
    !cleaned.includes("your_") &&
    !cleaned.includes("example")
  );
}

function isAiConfigured(): boolean {
  return (
    isValidAiKey(process.env.GEMINI_API_KEY) ||
    isValidAiKey(process.env.GOOGLE_AI_API_KEY) ||
    isValidAiKey(process.env.OPENAI_API_KEY) ||
    isValidAiKey(process.env.ANTHROPIC_API_KEY)
  );
}

export async function GET() {
  const publicConfigured = isSupabaseConfigured();
  const adminConfigured = isSupabaseAdminConfigured();
  const adminEmailConfigured = Boolean(getAdminEmail());
  const aiConfigured = isAiConfigured();
  const adminIssue = getSupabaseServiceRoleIssue();

  if (!publicConfigured) {
    return NextResponse.json(
      {
        status: "unconfigured",
        database: "not_configured",
        supabasePublicConfigured: false,
        supabaseAdminConfigured: adminConfigured,
        adminEmailConfigured,
        aiConfigured,
        ...(adminIssue ? { adminConfigIssue: adminIssue } : {}),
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
          supabasePublicConfigured: true,
          supabaseAdminConfigured: adminConfigured,
          adminEmailConfigured,
          aiConfigured,
          ...(adminIssue ? { adminConfigIssue: adminIssue } : {}),
          error: formatSupabaseError(error, "Database check failed"),
          details: error.message,
        },
        { status: 503 }
      );
    }

    const ragCheck = await supabase
      .from("knowledge_documents")
      .select("id", { count: "exact" })
      .limit(1);
    const ragReady = !ragCheck.error;

    return NextResponse.json({
      status: adminConfigured ? "healthy" : "degraded",
      database: "connected",
      supabasePublicConfigured: true,
      supabaseAdminConfigured: adminConfigured,
      adminEmailConfigured,
      aiConfigured,
      ragReady,
      ...(ragReady
        ? { knowledgeDocumentCount: ragCheck.count ?? 0 }
        : { ragPendingReason: "Migration 005 (knowledge_documents) not applied yet" }),
      ...(adminIssue ? { adminConfigIssue: adminIssue } : {}),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        database: "error",
        supabasePublicConfigured: true,
        supabaseAdminConfigured: adminConfigured,
        adminEmailConfigured,
        aiConfigured,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 }
    );
  }
}
