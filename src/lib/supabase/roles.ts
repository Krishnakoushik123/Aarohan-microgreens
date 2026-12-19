import type { User } from "@supabase/supabase-js";

export function isUserAdmin(user: User | null | undefined): boolean {
  if (!user) return false;
  if (user.user_metadata?.role === "admin") return true;
  if (user.app_metadata?.role === "admin") return true;
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (adminEmail && user.email?.toLowerCase() === adminEmail) return true;
  return false;
}

export function isSupabaseUrlConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      key &&
      !url.includes("your_supabase") &&
      !key.includes("your_supabase") &&
      (url.startsWith("https://") || url.startsWith("http://"))
  );
}
