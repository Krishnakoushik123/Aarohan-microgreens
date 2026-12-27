import { NextRequest, NextResponse } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { z } from "zod";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env";
import { isUserAdmin } from "@/lib/supabase/roles";

const LoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export async function POST(request: NextRequest) {
  try {
    const supabaseUrl = getSupabaseUrl();
    const supabaseAnonKey = getSupabaseAnonKey();

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Supabase authentication is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
        },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Valid email and password are required.",
        },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const pendingCookies: Array<{
      name: string;
      value: string;
      options: CookieOptions;
    }> = [];

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(
            cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>
          ) {
            cookiesToSet.forEach((cookie) => pendingCookies.push(cookie));
          },
        },
      }
    );

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      const msg = (error?.message || "").toLowerCase();
      const isApiKeyOrUpstreamError =
        Boolean(error?.status && error.status >= 500) ||
        msg.includes("api key") ||
        msg.includes("apikey") ||
        msg.includes("invalid authentication credentials") ||
        msg.includes("fetch failed");

      if (isApiKeyOrUpstreamError) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Supabase authentication failed due to an API key or upstream connection error. Verify NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your environment variables.",
          },
          { status: 503 }
        );
      }

      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (!isUserAdmin(data.user)) {
      await supabase.auth.signOut();
      const forbiddenResponse = NextResponse.json(
        {
          success: false,
          error: "Access denied. Admin privileges required.",
        },
        { status: 403 }
      );
      pendingCookies.forEach(({ name, value, options }) =>
        forbiddenResponse.cookies.set(name, value, options)
      );
      return forbiddenResponse;
    }

    const successResponse = NextResponse.json(
      {
        success: true,
        user: { id: data.user.id, email: data.user.email },
      },
      { status: 200 }
    );
    pendingCookies.forEach(({ name, value, options }) =>
      successResponse.cookies.set(name, value, options)
    );
    return successResponse;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
