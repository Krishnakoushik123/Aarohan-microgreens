import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { formatSupabaseError } from "@/lib/supabase/errors";
import { fetchVarietiesCatalog } from "@/lib/supabase/varieties";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        success: false,
        configured: false,
        error: "Supabase is not configured on the server.",
        data: [],
      },
      { status: 503 }
    );
  }

  try {
    const supabase = await createClient();
    const { data, error } = await fetchVarietiesCatalog(supabase, {
      onlyAvailable: true,
    });

    if (error) {
      return NextResponse.json(
        {
          success: false,
          configured: true,
          error: formatSupabaseError(error, "Failed to fetch varieties"),
          details: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      configured: true,
      data,
      count: data.length,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        configured: true,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
