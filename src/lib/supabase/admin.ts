import { createClient } from "@supabase/supabase-js";
import { SupabaseConfigError, isSupabaseAdminConfigured } from "./server";

export async function createAdminClient() {
  if (!isSupabaseAdminConfigured()) {
    throw new SupabaseConfigError(
      "Supabase service-role environment variables are not configured."
    );
  }

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
