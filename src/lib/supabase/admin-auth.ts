import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient, isSupabaseConfigured } from "./server";
import { isUserAdmin } from "./roles";

export { isUserAdmin };

export async function getAdminSessionStatus(): Promise<
  | { status: "authenticated"; user: User }
  | { status: "unauthenticated" | "forbidden" | "unconfigured"; user: null }
> {
  if (!isSupabaseConfigured()) {
    return { status: "unconfigured", user: null };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return { status: "unauthenticated", user: null };
    }

    if (!isUserAdmin(user)) {
      return { status: "forbidden", user: null };
    }

    return { status: "authenticated", user };
  } catch {
    return { status: "unauthenticated", user: null };
  }
}

export async function getAdminUser(): Promise<User | null> {
  const result = await getAdminSessionStatus();
  return result.status === "authenticated" ? result.user : null;
}

export async function requireAdmin(): Promise<User> {
  const result = await getAdminSessionStatus();

  if (result.status === "unconfigured") {
    redirect("/admin/login?error=config_required");
  }

  if (result.status === "forbidden") {
    redirect("/admin/login?error=forbidden");
  }

  if (result.status !== "authenticated") {
    redirect("/admin/login");
  }

  return result.user;
}

export async function verifyAdminApi(): Promise<
  { ok: true; user: User } | { ok: false; response: NextResponse }
> {
  const result = await getAdminSessionStatus();

  if (result.status === "unconfigured") {
    return {
      ok: false,
      response: NextResponse.json(
        {
          success: false,
          error: "Supabase authentication is not configured on the server.",
        },
        { status: 503 }
      ),
    };
  }

  if (result.status === "unauthenticated") {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  if (result.status === "forbidden") {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Admin privileges required" },
        { status: 403 }
      ),
    };
  }

  if (result.status !== "authenticated" || !result.user) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  return { ok: true, user: result.user };
}
