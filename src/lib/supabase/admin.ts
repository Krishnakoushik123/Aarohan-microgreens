import { createClient } from "@supabase/supabase-js";
import {
  getSupabaseServiceRoleIssue,
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
} from "./env";
import { SupabaseConfigError } from "./server";

export async function createAdminClient() {
  const url = getSupabaseUrl();
  const serviceRoleKey = getSupabaseServiceRoleKey();

  if (!url || !serviceRoleKey) {
    const issue = getSupabaseServiceRoleIssue();
    throw new SupabaseConfigError(
      issue || "Supabase service-role environment variables are not configured."
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
