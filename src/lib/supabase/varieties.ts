import type { SupabaseClient } from "@supabase/supabase-js";
import {
  B2B_PACK_PRICES,
  B2B_PACK_WEIGHTS_G,
  CUSTOMER_PACK_PRICES,
  CUSTOMER_PACK_WEIGHTS_G,
} from "@/lib/business-rules";

export const VARIETY_LEGACY_SELECT =
  "id, name, description, price, image_url, health_benefits, is_available, stock_quantity, created_at, updated_at";

export const VARIETY_EXTENDED_SELECT = `${VARIETY_LEGACY_SELECT}, is_premium, individual_normal_price, individual_mixed_price, b2b_normal_price, b2b_mixed_price, individual_normal_weight_g, individual_mixed_weight_g, b2b_normal_weight_g, b2b_mixed_weight_g`;

export interface VarietyCatalogRow {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  health_benefits: string[];
  is_available: boolean;
  stock_quantity: number;
  is_premium: boolean;
  individual_normal_price: number;
  individual_mixed_price: number;
  b2b_normal_price: number;
  b2b_mixed_price: number;
  individual_normal_weight_g: number;
  individual_mixed_weight_g: number;
  b2b_normal_weight_g: number;
  b2b_mixed_weight_g: number;
  created_at: string;
  updated_at: string;
}

export function isMissingColumnError(
  error: { code?: string | null; message?: string | null } | null | undefined
): boolean {
  if (!error) return false;
  const code = error.code || "";
  const msg = (error.message || "").toLowerCase();
  return (
    code === "42703" ||
    code === "PGRST204" ||
    (msg.includes("column") && msg.includes("does not exist")) ||
    msg.includes("could not find the")
  );
}

function toFiniteNumber(value: unknown, fallback: number): number {
  const num = typeof value === "string" ? Number(value) : value;
  return typeof num === "number" && Number.isFinite(num) ? num : fallback;
}

export function normalizeVarietyRow(
  row: Record<string, unknown>
): VarietyCatalogRow {
  const basePrice = toFiniteNumber(row.price, CUSTOMER_PACK_PRICES.normal);
  return {
    id: String(row.id || ""),
    name: String(row.name || ""),
    description: typeof row.description === "string" ? row.description : null,
    price: basePrice,
    image_url: typeof row.image_url === "string" ? row.image_url : null,
    health_benefits: Array.isArray(row.health_benefits)
      ? row.health_benefits.map(String)
      : [],
    is_available: Boolean(row.is_available ?? true),
    stock_quantity: Math.max(0, Math.round(toFiniteNumber(row.stock_quantity, 0))),
    is_premium: Boolean(row.is_premium ?? false),
    individual_normal_price: toFiniteNumber(
      row.individual_normal_price,
      basePrice
    ),
    individual_mixed_price: toFiniteNumber(
      row.individual_mixed_price,
      CUSTOMER_PACK_PRICES.mixed
    ),
    b2b_normal_price: toFiniteNumber(
      row.b2b_normal_price,
      B2B_PACK_PRICES.normal
    ),
    b2b_mixed_price: toFiniteNumber(
      row.b2b_mixed_price,
      B2B_PACK_PRICES.mixed
    ),
    individual_normal_weight_g: Math.max(
      1,
      Math.round(
        toFiniteNumber(
          row.individual_normal_weight_g,
          CUSTOMER_PACK_WEIGHTS_G.normal
        )
      )
    ),
    individual_mixed_weight_g: Math.max(
      1,
      Math.round(
        toFiniteNumber(
          row.individual_mixed_weight_g,
          CUSTOMER_PACK_WEIGHTS_G.mixed
        )
      )
    ),
    b2b_normal_weight_g: Math.max(
      1,
      Math.round(
        toFiniteNumber(row.b2b_normal_weight_g, B2B_PACK_WEIGHTS_G.normal)
      )
    ),
    b2b_mixed_weight_g: Math.max(
      1,
      Math.round(
        toFiniteNumber(row.b2b_mixed_weight_g, B2B_PACK_WEIGHTS_G.mixed)
      )
    ),
    created_at: String(row.created_at || ""),
    updated_at: String(row.updated_at || ""),
  };
}

export async function fetchVarietiesCatalog(
  supabase: SupabaseClient,
  options: { onlyAvailable?: boolean } = {}
): Promise<{
  data: VarietyCatalogRow[];
  error: { code?: string; message: string } | null;
}> {
  let extQuery = supabase
    .from("varieties")
    .select(VARIETY_EXTENDED_SELECT)
    .order("name", { ascending: true });

  if (options.onlyAvailable) {
    extQuery = extQuery.eq("is_available", true);
  }

  const extRes = await extQuery;
  if (!extRes.error) {
    return {
      data: (extRes.data || []).map((r) =>
        normalizeVarietyRow(r as unknown as Record<string, unknown>)
      ),
      error: null,
    };
  }

  if (!isMissingColumnError(extRes.error)) {
    return { data: [], error: extRes.error };
  }

  let legacyQuery = supabase
    .from("varieties")
    .select(VARIETY_LEGACY_SELECT)
    .order("name", { ascending: true });

  if (options.onlyAvailable) {
    legacyQuery = legacyQuery.eq("is_available", true);
  }

  const legacyRes = await legacyQuery;
  if (legacyRes.error) {
    return { data: [], error: legacyRes.error };
  }

  return {
    data: (legacyRes.data || []).map((r) =>
      normalizeVarietyRow(r as unknown as Record<string, unknown>)
    ),
    error: null,
  };
}
