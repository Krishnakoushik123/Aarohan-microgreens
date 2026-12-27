import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getSupabaseServiceRoleIssue,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/server";
import { z } from "zod";
import {
  PhoneSchema,
  WHOLESALE_BUSINESS_TYPES,
  WHOLESALE_SUCCESS_MESSAGE,
  normalizePhone,
} from "@/lib/business-rules";
import { getCachedSubmission, setCachedSubmission } from "@/lib/idempotency";
import { formatSupabaseError } from "@/lib/supabase/errors";

const WholesaleEnquirySchema = z.object({
  businessName: z.string().trim().min(2, "Business name is required.").max(200),
  contactPerson: z.string().trim().min(2, "Contact person is required.").max(100),
  phone: PhoneSchema,
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  businessType: z.enum(WHOLESALE_BUSINESS_TYPES),
  estimatedWeeklyPacks: z
    .union([z.number().int().positive().max(10000), z.null()])
    .optional(),
  preferredVarieties: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  message: z.string().trim().max(1500).optional(),
  idempotencyKey: z.string().trim().min(8).max(100).optional(),
});

function generateEnquiryReference(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AAR-WHL-${timestamp}-${random}`;
}

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error:
            getSupabaseServiceRoleIssue() ||
            "Wholesale enquiry service is not configured yet. Please set Supabase environment variables.",
        },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = WholesaleEnquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Please check your enquiry details and try again.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      businessName,
      contactPerson,
      phone,
      email,
      businessType,
      estimatedWeeklyPacks,
      preferredVarieties,
      message,
      idempotencyKey,
    } = parsed.data;

    const normalizedPhone = normalizePhone(phone);

    const cached = getCachedSubmission("wholesale_enquiry", idempotencyKey);
    if (cached) {
      return NextResponse.json(
        {
          success: true,
          deduplicated: true,
          enquiryId: cached.orderId,
          enquiryReference: cached.orderReference,
          status: "Pending",
          message: WHOLESALE_SUCCESS_MESSAGE,
        },
        { status: 200 }
      );
    }

    const supabase = await createAdminClient();

    const ninetySecondsAgo = new Date(Date.now() - 90_000).toISOString();
    const { data: recentDuplicate } = await supabase
      .from("wholesale_enquiries")
      .select("id, enquiry_reference")
      .eq("phone_number", normalizedPhone)
      .eq("business_name", businessName)
      .eq("status", "Pending")
      .gte("created_at", ninetySecondsAgo)
      .limit(1)
      .maybeSingle();

    if (recentDuplicate) {
      return NextResponse.json(
        {
          success: false,
          error: `Your wholesale enquiry (${recentDuplicate.enquiry_reference}) was already submitted moments ago.`,
        },
        { status: 409 }
      );
    }

    const enquiryReference = generateEnquiryReference();

    const { data: enquiry, error } = await supabase
      .from("wholesale_enquiries")
      .insert({
        enquiry_reference: enquiryReference,
        business_name: businessName,
        contact_person: contactPerson,
        phone_number: normalizedPhone,
        email: email?.trim() || null,
        business_type: businessType,
        estimated_weekly_packs: estimatedWeeklyPacks ?? null,
        preferred_varieties: preferredVarieties,
        message: message?.trim() || null,
        status: "Pending",
      })
      .select("id, enquiry_reference, status, created_at")
      .single();

    if (error || !enquiry) {
      console.error("Wholesale enquiry creation error:", error);
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(
            error,
            "Failed to submit wholesale enquiry."
          ),
          details: error?.message,
        },
        { status: 500 }
      );
    }

    setCachedSubmission("wholesale_enquiry", idempotencyKey, {
      orderId: enquiry.id,
      orderReference: enquiry.enquiry_reference,
    });

    return NextResponse.json(
      {
        success: true,
        enquiryId: enquiry.id,
        enquiryReference: enquiry.enquiry_reference,
        status: "Pending",
        message: WHOLESALE_SUCCESS_MESSAGE,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Wholesale enquiry creation error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit wholesale enquiry." },
      { status: 500 }
    );
  }
}
