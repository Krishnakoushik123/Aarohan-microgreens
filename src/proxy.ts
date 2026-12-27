import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env";
import { isUserAdmin } from "@/lib/supabase/roles";

const PUBLIC_ADMIN_PAGE_PATHS = new Set(["/admin/login"]);
const PUBLIC_ADMIN_API_PATHS = new Set([
  "/api/admin/auth/login",
  "/api/admin/auth/logout",
]);

function isSafeAdminRedirect(pathname: string): boolean {
  return (
    pathname.startsWith("/admin") &&
    !pathname.startsWith("//") &&
    pathname !== "/admin/login"
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Never block auth endpoints
  if (PUBLIC_ADMIN_API_PATHS.has(pathname)) {
    return NextResponse.next({ request });
  }

  const isLoginPage = PUBLIC_ADMIN_PAGE_PATHS.has(pathname);
  const isApiAdmin = pathname.startsWith("/api/admin");

  const supabaseUrl = getSupabaseUrl();
  const supabaseAnonKey = getSupabaseAnonKey();

  if (!supabaseUrl || !supabaseAnonKey) {
    if (isApiAdmin) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
        },
        { status: 503 }
      );
    }
    if (isLoginPage) {
      return NextResponse.next({ request });
    }
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("error", "config_required");
    return NextResponse.redirect(loginUrl);
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(
          cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>
        ) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    user = null;
  }

  const adminAuthenticated = isUserAdmin(user);

  // If an authenticated admin visits /admin/login, redirect to overview
  if (isLoginPage) {
    if (adminAuthenticated) {
      return NextResponse.redirect(new URL("/admin/overview", request.url));
    }
    return supabaseResponse;
  }

  if (!user) {
    if (isApiAdmin) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }
    const loginUrl = new URL("/admin/login", request.url);
    if (isSafeAdminRedirect(pathname)) {
      loginUrl.searchParams.set("redirect", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (!adminAuthenticated) {
    if (isApiAdmin) {
      return NextResponse.json(
        { success: false, error: "Admin privileges required" },
        { status: 403 }
      );
    }
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("error", "forbidden");
    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
