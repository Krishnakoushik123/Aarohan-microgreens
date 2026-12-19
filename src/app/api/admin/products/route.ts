import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyAdminApi } from "@/lib/supabase/admin-auth";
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
  price: z.number().min(0).max(10000),
  image_url: ImageUrlSchema,
  health_benefits: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
  is_available: z.boolean().default(true),
  stock_quantity: z.number().int().min(0).max(100000).default(0),
});

export async function GET() {
  const auth = await verifyAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const supabase = await createAdminClient();

    const { data, error } = await supabase
      .from("varieties")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      return NextResponse.json(
        { success: false, error: "Failed to fetch products", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: data || [] });
  } catch (error) {
    console.error("Products fetch error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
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

    const payload = {
      ...validationResult.data,
      description: validationResult.data.description?.trim() || null,
      image_url: validationResult.data.image_url?.trim() || null,
      health_benefits: validationResult.data.health_benefits ?? [],
    };

    const { data, error } = await supabase
      .from("varieties")
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.error("Product creation error:", error);
      return NextResponse.json(
        { success: false, error: "Failed to create product" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    console.error("Product creation error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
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
    if ("description" in validationResult.data) {
      sanitized.description = validationResult.data.description?.trim() || null;
    }
    if ("image_url" in validationResult.data) {
      sanitized.image_url = validationResult.data.image_url?.trim() || null;
    }

    const { data, error } = await supabase
      .from("varieties")
      .update(sanitized)
      .eq("id", idCheck.data)
      .select()
      .single();

    if (error) {
      console.error("Product update error:", error);
      return NextResponse.json(
        { success: false, error: "Failed to update product" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Product update error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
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
        { success: false, error: "Failed to delete product" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Product deletion error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
