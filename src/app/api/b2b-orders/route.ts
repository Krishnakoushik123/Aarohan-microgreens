import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getSupabaseServiceRoleIssue,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/server";
import { z } from "zod";
import {
  B2B_BUSINESS_TYPES,
  ORDER_SUCCESS_MESSAGE,
  PACK_TYPES,
  PhoneSchema,
  normalizePhone,
  resolvePackPricing,
} from "@/lib/business-rules";
import { fetchVarietiesCatalog, type VarietyCatalogRow } from "@/lib/supabase/varieties";
import { getCachedSubmission, setCachedSubmission } from "@/lib/idempotency";
import { formatSupabaseError } from "@/lib/supabase/errors";

const B2BOrderItemSchema = z.object({
  varietyName: z.string().trim().min(1).max(100),
  packType: z.enum(PACK_TYPES),
  quantity: z.number().int().positive().max(500),
});

const B2BOrderRequestSchema = z.object({
  businessName: z.string().trim().min(2, "Please enter your business name.").max(200),
  contactPerson: z.string().trim().min(2, "Please enter a contact person.").max(100),
  phone: PhoneSchema,
  businessType: z.enum(B2B_BUSINESS_TYPES),
  items: z.array(B2BOrderItemSchema).min(1, "Please select at least one variety.").max(25),
  notes: z.string().trim().max(1000).optional(),
  idempotencyKey: z.string().trim().min(8).max(100).optional(),
});

function generateOrderReference(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AAR-B2B-${timestamp}-${random}`;
}

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error:
            getSupabaseServiceRoleIssue() ||
            "B2B order database is not configured yet. Please set Supabase environment variables.",
        },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const validationResult = B2BOrderRequestSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Please check your B2B order details and try again.",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      businessName,
      contactPerson,
      phone,
      businessType,
      items,
      notes,
      idempotencyKey,
    } = validationResult.data;

    const normalizedPhone = normalizePhone(phone);

    const cached = getCachedSubmission("b2b_order", idempotencyKey);
    if (cached) {
      return NextResponse.json(
        {
          success: true,
          deduplicated: true,
          orderId: cached.orderId,
          orderReference: cached.orderReference,
          status: "Pending",
          totalAmount: cached.totalAmount,
          message: ORDER_SUCCESS_MESSAGE,
        },
        { status: 200 }
      );
    }

    const supabase = await createAdminClient();

    // Lookup live variety records for database-driven B2B pricing & variety IDs
    const { data: dbVarieties } = await fetchVarietiesCatalog(supabase, {
      onlyAvailable: false,
    });

    const varietyMap = new Map<string, VarietyCatalogRow>();
    dbVarieties.forEach((v) => {
      varietyMap.set(v.name.trim().toLowerCase(), v);
    });

    const orderItems = items.map((item) => {
      const matched = varietyMap.get(item.varietyName.trim().toLowerCase());
      const resolved = resolvePackPricing(matched, "b2b", item.packType);
      return {
        varietyId: matched?.id ?? null,
        productName: matched?.name || item.varietyName,
        packType: resolved.packLabel,
        unitPrice: resolved.price,
        quantity: item.quantity,
        subtotal: resolved.price * item.quantity,
      };
    });

    const totalAmount = orderItems.reduce((sum, item) => sum + item.subtotal, 0);

    const ninetySecondsAgo = new Date(Date.now() - 90_000).toISOString();
    const { data: recentDuplicate } = await supabase
      .from("b2b_orders")
      .select("id, order_reference")
      .eq("phone_number", normalizedPhone)
      .eq("total_amount", totalAmount)
      .eq("status", "Pending")
      .gte("created_at", ninetySecondsAgo)
      .limit(1)
      .maybeSingle();

    if (recentDuplicate) {
      return NextResponse.json(
        {
          success: false,
          error: `A matching B2B order request (${recentDuplicate.order_reference}) was already submitted moments ago.`,
        },
        { status: 409 }
      );
    }

    const orderReference = generateOrderReference();

    const { data: order, error: orderError } = await supabase
      .from("b2b_orders")
      .insert({
        order_reference: orderReference,
        business_name: businessName,
        contact_person: contactPerson,
        phone_number: normalizedPhone,
        business_type: businessType,
        total_amount: totalAmount,
        status: "Pending",
        notes: notes?.trim() || null,
      })
      .select("id, order_reference, status, created_at")
      .single();

    if (orderError || !order) {
      console.error("B2B Order creation error:", orderError);
      return NextResponse.json(
        {
          success: false,
          error: formatSupabaseError(
            orderError,
            "Failed to submit B2B order request."
          ),
          details: orderError?.message,
        },
        { status: 500 }
      );
    }

    const itemsToInsert = orderItems.map((item) => ({
      order_id: order.id,
      variety_id: item.varietyId,
      product_name: item.productName,
      pack_type: item.packType,
      unit_price: item.unitPrice,
      quantity: item.quantity,
      subtotal: item.subtotal,
    }));

    const { error: itemsError } = await supabase
      .from("b2b_order_items")
      .insert(itemsToInsert);

    if (itemsError) {
      console.error("B2B Order items creation error:", itemsError);
      await supabase.from("b2b_orders").delete().eq("id", order.id);
      return NextResponse.json(
        { success: false, error: "Failed to save B2B order items. Please try again." },
        { status: 500 }
      );
    }

    setCachedSubmission("b2b_order", idempotencyKey, {
      orderId: order.id,
      orderReference: order.order_reference,
      totalAmount,
    });

    return NextResponse.json(
      {
        success: true,
        orderId: order.id,
        orderReference: order.order_reference,
        status: "Pending",
        totalAmount,
        message: ORDER_SUCCESS_MESSAGE,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("B2B Order creation error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create B2B order." },
      { status: 500 }
    );
  }
}
