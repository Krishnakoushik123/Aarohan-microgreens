import { z } from "zod";

export const PACK_TYPES = ["normal", "mixed"] as const;
export type PackType = (typeof PACK_TYPES)[number];

export const ORDER_STATUSES = [
  "Pending",
  "Contacted",
  "Confirmed",
  "Completed",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const B2B_BUSINESS_TYPES = [
  "restaurant",
  "cafe",
  "juice_shop",
  "other",
] as const;
export type B2BBusinessType = (typeof B2B_BUSINESS_TYPES)[number];

export const WHOLESALE_BUSINESS_TYPES = [
  "restaurant",
  "cafe",
  "juice_shop",
  "retail_hub",
  "catering",
  "other",
] as const;
export type WholesaleBusinessType = (typeof WHOLESALE_BUSINESS_TYPES)[number];

export const CUSTOMER_PACK_PRICES: Record<PackType, number> = {
  normal: 30,
  mixed: 50,
};

export const B2B_PACK_PRICES: Record<PackType, number> = {
  normal: 50,
  mixed: 70,
};

export const CUSTOMER_PACK_WEIGHTS_G: Record<PackType, number> = {
  normal: 20,
  mixed: 45,
};

export const B2B_PACK_WEIGHTS_G: Record<PackType, number> = {
  normal: 45,
  mixed: 70,
};

export interface VarietyPricingRecord {
  name?: string;
  price?: number | null;
  is_premium?: boolean | null;
  individual_normal_price?: number | null;
  individual_mixed_price?: number | null;
  b2b_normal_price?: number | null;
  b2b_mixed_price?: number | null;
  individual_normal_weight_g?: number | null;
  individual_mixed_weight_g?: number | null;
  b2b_normal_weight_g?: number | null;
  b2b_mixed_weight_g?: number | null;
}

export type OrderChannel = "customer" | "b2b";

function pickNumber(
  candidate: number | string | null | undefined,
  fallback: number,
  minValue = 0
): number {
  const num = typeof candidate === "string" ? Number(candidate) : candidate;
  return typeof num === "number" && Number.isFinite(num) && num >= minValue
    ? num
    : fallback;
}

export function resolvePackPricing(
  variety: VarietyPricingRecord | null | undefined,
  channel: OrderChannel,
  packType: PackType
): { price: number; weightG: number; packLabel: string } {
  if (channel === "customer") {
    if (packType === "normal") {
      const legacyOrDefault = pickNumber(
        variety?.price,
        CUSTOMER_PACK_PRICES.normal,
        0
      );
      const price = pickNumber(
        variety?.individual_normal_price,
        legacyOrDefault,
        0
      );
      const weightG = Math.round(
        pickNumber(
          variety?.individual_normal_weight_g,
          CUSTOMER_PACK_WEIGHTS_G.normal,
          1
        )
      );
      return {
        price,
        weightG,
        packLabel: `Normal Pack (${weightG}g)`,
      };
    }

    const price = pickNumber(
      variety?.individual_mixed_price,
      CUSTOMER_PACK_PRICES.mixed,
      0
    );
    const weightG = Math.round(
      pickNumber(
        variety?.individual_mixed_weight_g,
        CUSTOMER_PACK_WEIGHTS_G.mixed,
        1
      )
    );
    return {
      price,
      weightG,
      packLabel: `Mixed Pack (${weightG}g)`,
    };
  }

  if (packType === "normal") {
    const price = pickNumber(
      variety?.b2b_normal_price,
      B2B_PACK_PRICES.normal,
      0
    );
    const weightG = Math.round(
      pickNumber(variety?.b2b_normal_weight_g, B2B_PACK_WEIGHTS_G.normal, 1)
    );
    return {
      price,
      weightG,
      packLabel: `Normal Pack (${weightG}g)`,
    };
  }

  const price = pickNumber(variety?.b2b_mixed_price, B2B_PACK_PRICES.mixed, 0);
  const weightG = Math.round(
    pickNumber(variety?.b2b_mixed_weight_g, B2B_PACK_WEIGHTS_G.mixed, 1)
  );
  return {
    price,
    weightG,
    packLabel: `Mixed Pack (${weightG}g)`,
  };
}

export const CUSTOMER_PACK_OPTIONS: Array<{
  value: PackType;
  label: string;
  price: number;
  description: string;
}> = [
  {
    value: "normal",
    label: "Normal Pack",
    price: CUSTOMER_PACK_PRICES.normal,
    description: `Single variety, ${CUSTOMER_PACK_WEIGHTS_G.normal}g`,
  },
  {
    value: "mixed",
    label: "Mixed Pack",
    price: CUSTOMER_PACK_PRICES.mixed,
    description: `Assorted varieties, ${CUSTOMER_PACK_WEIGHTS_G.mixed}g`,
  },
];

export const B2B_PACK_OPTIONS: Array<{
  value: PackType;
  label: string;
  price: number;
  description: string;
}> = [
  {
    value: "normal",
    label: "Normal Pack",
    price: B2B_PACK_PRICES.normal,
    description: `Single variety, ${B2B_PACK_WEIGHTS_G.normal}g`,
  },
  {
    value: "mixed",
    label: "Mixed Pack",
    price: B2B_PACK_PRICES.mixed,
    description: `Assorted varieties, ${B2B_PACK_WEIGHTS_G.mixed}g`,
  },
];

export const ORDER_SUCCESS_MESSAGE =
  "Thank you for choosing Aarohan Microgreens! Your order request has been submitted successfully. Our team will contact you on your provided phone number soon, within 24 hours, to confirm your order.";

export const WHOLESALE_SUCCESS_MESSAGE =
  "Thank you for choosing Aarohan Microgreens! Your wholesale enquiry has been submitted successfully. Our partnerships team will contact you on your provided phone number within 24 hours.";

export const BUSINESS_TYPE_LABELS: Record<string, string> = {
  restaurant: "Restaurant",
  cafe: "Cafe",
  juice_shop: "Juice Shop",
  retail_hub: "Retail Selling Hub",
  catering: "Catering / Cloud Kitchen",
  other: "Other",
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    badgeClass: string;
    next: OrderStatus | null;
  }
> = {
  Pending: {
    label: "Pending",
    badgeClass: "bg-amber-100 text-amber-800 border border-amber-200",
    next: "Contacted",
  },
  Contacted: {
    label: "Contacted",
    badgeClass: "bg-sky-100 text-sky-800 border border-sky-200",
    next: "Confirmed",
  },
  Confirmed: {
    label: "Confirmed",
    badgeClass: "bg-emerald-100 text-emerald-800 border border-emerald-200",
    next: "Completed",
  },
  Completed: {
    label: "Completed",
    badgeClass: "bg-forest-900/10 text-forest-900 border border-forest-900/15",
    next: null,
  },
};

export function normalizePhone(value: string): string {
  return value.replace(/[^\d+]/g, "").trim();
}

export const PhoneSchema = z
  .string()
  .trim()
  .min(10, "Please enter a valid 10-digit phone or WhatsApp number.")
  .max(18, "Phone number is too long.")
  .refine(
    (val) => {
      const digits = val.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    },
    { message: "Phone number must contain 10 to 15 digits." }
  );

export function sanitizePostgrestSearch(input: string): string {
  return input.replace(/[,().%]/g, " ").trim().slice(0, 80);
}
