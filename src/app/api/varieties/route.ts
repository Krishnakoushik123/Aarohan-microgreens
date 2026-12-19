import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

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

    const { data, error } = await supabase
      .from("varieties")
      .select(
        "id, name, description, price, image_url, health_benefits, is_available, stock_quantity, created_at, updated_at"
      )
      .eq("is_available", true)
      .order("name", { ascending: true });

    if (error) {
      return NextResponse.json(
        {
          success: false,
          configured: true,
          error: "Failed to fetch varieties",
          details: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      configured: true,
      data: data || [],
      count: data?.length || 0,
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
