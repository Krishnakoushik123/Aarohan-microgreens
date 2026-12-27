import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyAdminApi } from "@/lib/supabase/admin-auth";
import { formatSupabaseError } from "@/lib/supabase/errors";
import { SupabaseConfigError } from "@/lib/supabase/server";
import { z } from "zod";
import {
  B2B_BUSINESS_TYPES,
  ORDER_STATUSES,
  sanitizePostgrestSearch,
} from "@/lib/business-rules";

const UpdateB2BOrderStatusSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum(ORDER_STATUSES),
});

export async function GET(request: NextRequest) {
  const auth = await verifyAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const supabase = await createAdminClient();
    const { searchParams } = new URL(request.url);
    const search = sanitizePostgrestSearch(searchParams.get("search") || "");
    const status = searchParams.get("status") || "";
    const businessType = searchParams.get("businessType") || "";
    const dateFrom = searchParams.get("dateFrom") || "";
    const dateTo = searchParams.get("dateTo") || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20));

    let query = supabase
      .from("b2b_orders")
      .select(
        `
        id,
        order_reference,
        business_name,
        contact_person,
        phone_number,
        business_type,
        total_amount,
        status,
        notes,
        created_at,
        updated_at,
        b2b_order_items (
          id,
          product_name,
          pack_type,
          unit_price,
          quantity,
          subtotal
        )
      `,
        { count: "exact" }
      )
      .order("created_at", { ascending: false });

    if (search) {
      query = query.or(
        `order_reference.ilike.%${search}%,business_name.ilike.%${search}%,contact_person.ilike.%${search}%,phone_number.ilike.%${search}%`
      );
    }

    if (status && status !== "all") {
      query = query.eq("status", status);
    }

    if (
      businessType &&
      B2B_BUSINESS_TYPES.includes(businessType as (typeof B2B_BUSINESS_TYPES)[number])
    ) {
      query = query.eq("business_type", businessType);
    }

    if (dateFrom) {
      query = query.gte("created_at", dateFrom);
    }
    if (dateTo) {
      query = query.lte("created_at", `${dateTo}T23:59:59.999Z`);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(error, "Failed to fetch B2B orders"),
          details: error.message,
        },
        { status: 500 }
      );
    }

    const total = count || 0;
    return NextResponse.json({
      success: true,
      data: data || [],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Admin B2B orders fetch error:", error);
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
    const validationResult = UpdateB2BOrderStatusSchema.safeParse(body);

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

    const { orderId, status } = validationResult.data;

    const { data, error } = await supabase
      .from("b2b_orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", orderId)
      .select("id, order_reference, status")
      .single();

    if (error) {
      console.error("B2B Order status update error:", error);
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(error, "Failed to update B2B order status"),
          details: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
      message: `B2B Order status updated to ${status}`,
    });
  } catch (error) {
    console.error("B2B Order status update error:", error);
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
