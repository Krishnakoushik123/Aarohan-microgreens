import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyAdminApi } from "@/lib/supabase/admin-auth";
import { formatSupabaseError } from "@/lib/supabase/errors";
import { SupabaseConfigError } from "@/lib/supabase/server";
import { z } from "zod";

const InventoryUpdateSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(0).max(100000),
  operation: z.enum(["set", "add", "subtract"]).default("set"),
});

export async function GET() {
  const auth = await verifyAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const supabase = await createAdminClient();

    const { data, error } = await supabase
      .from("varieties")
      .select("id, name, price, is_available, stock_quantity, updated_at")
      .order("name", { ascending: true });

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(error, "Failed to fetch inventory"),
          details: error.message,
        },
        { status: 500 }
      );
    }

    const inventory = (data || []).map((item) => ({
      ...item,
      stockStatus:
        item.stock_quantity <= 0 ? "out" : item.stock_quantity <= 10 ? "low" : "ok",
    }));

    return NextResponse.json({ success: true, data: inventory });
  } catch (error) {
    console.error("Inventory fetch error:", error);
    const isConfig = error instanceof SupabaseConfigError;
    return NextResponse.json(
      {
        success: false,
        error: isConfig ? error.message : "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: isConfig ? 503 : 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await verifyAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const supabase = await createAdminClient();
    const body = await request.json().catch(() => null);
    const validationResult = InventoryUpdateSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid request data",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { productId, quantity, operation } = validationResult.data;

    const { data: product, error: fetchError } = await supabase
      .from("varieties")
      .select("stock_quantity")
      .eq("id", productId)
      .single();

    if (fetchError) {
      const isMissing = !product && fetchError.code === "PGRST116";
      return NextResponse.json(
        {
          success: false,
          error: isMissing
            ? "Product not found"
            : formatSupabaseError(fetchError, "Failed to load product stock"),
          details: fetchError.message,
        },
        { status: isMissing ? 404 : 500 }
      );
    }

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    let newQuantity = quantity;
    if (operation === "add") {
      newQuantity = (product.stock_quantity || 0) + quantity;
    } else if (operation === "subtract") {
      newQuantity = Math.max(0, (product.stock_quantity || 0) - quantity);
    }

    const { data, error } = await supabase
      .from("varieties")
      .update({
        stock_quantity: newQuantity,
        updated_at: new Date().toISOString(),
      })
      .eq("id", productId)
      .select("id, name, stock_quantity")
      .single();

    if (error) {
      console.error("Inventory update error:", error);
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(error, "Failed to update inventory"),
          details: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Inventory update error:", error);
    const isConfig = error instanceof SupabaseConfigError;
    return NextResponse.json(
      {
        success: false,
        error: isConfig ? error.message : "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: isConfig ? 503 : 500 }
    );
  }
}
