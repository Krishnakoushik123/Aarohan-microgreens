import type { User } from "@supabase/supabase-js";
import { getAdminEmail, getSupabaseAnonKey, getSupabaseUrl } from "./env";

export function isUserAdmin(user: User | null | undefined): boolean {
  if (!user) return false;
  if (user.user_metadata?.role === "admin") return true;
  if (user.app_metadata?.role === "admin") return true;
  const adminEmail = getAdminEmail();
  if (adminEmail && user.email?.toLowerCase() === adminEmail) return true;
  return false;
}

export function isSupabaseUrlConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}
