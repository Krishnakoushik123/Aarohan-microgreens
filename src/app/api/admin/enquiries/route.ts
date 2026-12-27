import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyAdminApi } from "@/lib/supabase/admin-auth";
import { formatSupabaseError } from "@/lib/supabase/errors";
import { SupabaseConfigError } from "@/lib/supabase/server";
import { z } from "zod";
import {
  ORDER_STATUSES,
  WHOLESALE_BUSINESS_TYPES,
  sanitizePostgrestSearch,
} from "@/lib/business-rules";

const UpdateEnquiryStatusSchema = z.object({
  enquiryId: z.string().uuid(),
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
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20));

    let query = supabase
      .from("wholesale_enquiries")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false });

    if (search) {
      query = query.or(
        `enquiry_reference.ilike.%${search}%,business_name.ilike.%${search}%,contact_person.ilike.%${search}%,phone_number.ilike.%${search}%`
      );
    }

    if (status && status !== "all") {
      query = query.eq("status", status);
    }

    if (
      businessType &&
      WHOLESALE_BUSINESS_TYPES.includes(
        businessType as (typeof WHOLESALE_BUSINESS_TYPES)[number]
      )
    ) {
      query = query.eq("business_type", businessType);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(error, "Failed to fetch wholesale enquiries"),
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
    console.error("Admin wholesale enquiries fetch error:", error);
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
    const validationResult = UpdateEnquiryStatusSchema.safeParse(body);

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

    const { enquiryId, status } = validationResult.data;

    const { data, error } = await supabase
      .from("wholesale_enquiries")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", enquiryId)
      .select("id, enquiry_reference, status")
      .single();

    if (error) {
      console.error("Wholesale enquiry status update error:", error);
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(error, "Failed to update enquiry status"),
          details: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
      message: `Wholesale enquiry status updated to ${status}`,
    });
  } catch (error) {
    console.error("Wholesale enquiry status update error:", error);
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
