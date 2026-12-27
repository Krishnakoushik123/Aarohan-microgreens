import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyAdminApi } from "@/lib/supabase/admin-auth";
import { formatSupabaseError } from "@/lib/supabase/errors";
import { SupabaseConfigError } from "@/lib/supabase/server";
import {
  fetchVarietiesCatalog,
  isMissingColumnError,
  normalizeVarietyRow,
} from "@/lib/supabase/varieties";
import {
  B2B_PACK_PRICES,
  B2B_PACK_WEIGHTS_G,
  CUSTOMER_PACK_PRICES,
  CUSTOMER_PACK_WEIGHTS_G,
} from "@/lib/business-rules";
import { z } from "zod";

const ImageUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    { message: "Image URL must be a valid https:// URL or /images/... path." }
  )
  .nullable()
  .optional();

const ProductSchema = z.object({
  name: z.string().trim().min(1, "Product name is required").max(100),
  description: z.string().trim().max(1000).nullable().optional(),
  price: z.number().min(0).max(10000).optional(),
  image_url: ImageUrlSchema,
  health_benefits: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
  is_available: z.boolean().default(true),
  stock_quantity: z.number().int().min(0).max(100000).default(0),
  is_premium: z.boolean().optional(),
  individual_normal_price: z.number().min(0).max(10000).optional(),
  individual_mixed_price: z.number().min(0).max(10000).optional(),
  b2b_normal_price: z.number().min(0).max(10000).optional(),
  b2b_mixed_price: z.number().min(0).max(10000).optional(),
  individual_normal_weight_g: z.number().int().min(1).max(5000).optional(),
  individual_mixed_weight_g: z.number().int().min(1).max(5000).optional(),
  b2b_normal_weight_g: z.number().int().min(1).max(5000).optional(),
  b2b_mixed_weight_g: z.number().int().min(1).max(5000).optional(),
});

export async function GET() {
  const auth = await verifyAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const supabase = await createAdminClient();
    const { data, error } = await fetchVarietiesCatalog(supabase, {
      onlyAvailable: false,
    });

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(error, "Failed to fetch products"),
          details: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Products fetch error:", error);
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

export async function POST(request: NextRequest) {
  const auth = await verifyAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const supabase = await createAdminClient();
    const body = await request.json().catch(() => null);
    const validationResult = ProductSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid product data",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const v = validationResult.data;
    const individualNormal =
      v.individual_normal_price ?? v.price ?? CUSTOMER_PACK_PRICES.normal;

    const legacyPayload = {
      name: v.name,
      description: v.description?.trim() || null,
      price: individualNormal,
      image_url: v.image_url?.trim() || null,
      health_benefits: v.health_benefits ?? [],
      is_available: v.is_available,
      stock_quantity: v.stock_quantity,
    };

    const extendedPayload = {
      ...legacyPayload,
      is_premium: v.is_premium ?? false,
      individual_normal_price: individualNormal,
      individual_mixed_price: v.individual_mixed_price ?? CUSTOMER_PACK_PRICES.mixed,
      b2b_normal_price: v.b2b_normal_price ?? B2B_PACK_PRICES.normal,
      b2b_mixed_price: v.b2b_mixed_price ?? B2B_PACK_PRICES.mixed,
      individual_normal_weight_g:
        v.individual_normal_weight_g ?? CUSTOMER_PACK_WEIGHTS_G.normal,
      individual_mixed_weight_g:
        v.individual_mixed_weight_g ?? CUSTOMER_PACK_WEIGHTS_G.mixed,
      b2b_normal_weight_g: v.b2b_normal_weight_g ?? B2B_PACK_WEIGHTS_G.normal,
      b2b_mixed_weight_g: v.b2b_mixed_weight_g ?? B2B_PACK_WEIGHTS_G.mixed,
    };

    let { data, error } = await supabase
      .from("varieties")
      .insert(extendedPayload)
      .select()
      .single();

    if (error && isMissingColumnError(error)) {
      const retry = await supabase
        .from("varieties")
        .insert(legacyPayload)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      console.error("Product creation error:", error);
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(error, "Failed to create product"),
          details: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: data ? normalizeVarietyRow(data as Record<string, unknown>) : data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Product creation error:", error);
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

export async function PUT(request: NextRequest) {
  const auth = await verifyAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const supabase = await createAdminClient();
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    const { id, ...updateData } = body as { id?: string; [key: string]: unknown };

    const idCheck = z.string().uuid().safeParse(id);
    if (!idCheck.success) {
      return NextResponse.json(
        { success: false, error: "Valid Product ID is required" },
        { status: 400 }
      );
    }

    const validationResult = ProductSchema.partial().safeParse(updateData);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid product data",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const sanitized: Record<string, unknown> = {
      ...validationResult.data,
      updated_at: new Date().toISOString(),
    };
    if (
      typeof validationResult.data.individual_normal_price === "number" &&
      !("price" in validationResult.data)
    ) {
      sanitized.price = validationResult.data.individual_normal_price;
    } else if (
      typeof validationResult.data.price === "number" &&
      !("individual_normal_price" in validationResult.data)
    ) {
      sanitized.individual_normal_price = validationResult.data.price;
    }
    if ("description" in validationResult.data) {
      sanitized.description = validationResult.data.description?.trim() || null;
    }
    if ("image_url" in validationResult.data) {
      sanitized.image_url = validationResult.data.image_url?.trim() || null;
    }

    let { data, error } = await supabase
      .from("varieties")
      .update(sanitized)
      .eq("id", idCheck.data)
      .select()
      .single();

    if (error && isMissingColumnError(error)) {
      const legacySanitized: Record<string, unknown> = {
        updated_at: sanitized.updated_at,
      };
      for (const key of [
        "name",
        "description",
        "price",
        "image_url",
        "health_benefits",
        "is_available",
        "stock_quantity",
      ]) {
        if (key in sanitized) legacySanitized[key] = sanitized[key];
      }
      const retry = await supabase
        .from("varieties")
        .update(legacySanitized)
        .eq("id", idCheck.data)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      console.error("Product update error:", error);
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(error, "Failed to update product"),
          details: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: data ? normalizeVarietyRow(data as Record<string, unknown>) : data,
    });
  } catch (error) {
    console.error("Product update error:", error);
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

export async function DELETE(request: NextRequest) {
  const auth = await verifyAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const supabase = await createAdminClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    const idCheck = z.string().uuid().safeParse(id);
    if (!idCheck.success) {
      return NextResponse.json(
        { success: false, error: "Valid Product ID is required" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("varieties")
      .delete()
      .eq("id", idCheck.data);

    if (error) {
      console.error("Product deletion error:", error);
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(error, "Failed to delete product"),
          details: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Product deletion error:", error);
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
