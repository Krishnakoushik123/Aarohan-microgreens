import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export class SupabaseConfigError extends Error {
  constructor(message = "Supabase environment variables are not configured.") {
    super(message);
    this.name = "SupabaseConfigError";
  }
}

function isValidHttpUrl(value: string | undefined): value is string {
  if (!value) return false;
  if (value.includes("your_supabase")) return false;
  return value.startsWith("https://") || value.startsWith("http://");
}

function isConfiguredSecret(value: string | undefined): value is string {
  return Boolean(value && value.trim().length > 10 && !value.includes("your_supabase"));
}

export function isSupabaseConfigured(): boolean {
  return (
    isValidHttpUrl(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    isConfiguredSecret(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return (
    isValidHttpUrl(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    isConfiguredSecret(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export async function createClient() {
  if (!isSupabaseConfigured()) {
    throw new SupabaseConfigError();
  }

  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Ignored when called from a Server Component where proxy refreshes sessions.
          }
        },
      },
    }
  );
}
