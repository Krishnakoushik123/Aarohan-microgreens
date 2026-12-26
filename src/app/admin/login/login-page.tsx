"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  ShieldAlert,
  Sprout,
} from "lucide-react";
import { readApiJson } from "@/lib/api-client";

export function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect") || "/admin/overview";
  const redirect =
    rawRedirect.startsWith("/admin") && rawRedirect !== "/admin/login"
      ? rawRedirect
      : "/admin/overview";
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      await readApiJson<{ success?: boolean; error?: string; details?: string }>(
        response,
        "Invalid credentials"
      );

      router.push(redirect);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="botanical-mesh flex min-h-screen items-center justify-center bg-cream-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-md"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-900 shadow-lg">
            <Sprout className="h-8 w-8 text-lime-300" />
          </div>
          <h1 className="font-serif text-3xl font-semibold text-forest-950">
            Aarohan Admin Portal
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Sign in to manage orders, B2B requests, wholesale enquiries &amp;
            inventory
          </p>
        </div>

        <div className="rounded-3xl border border-forest-900/10 bg-white p-7 shadow-xl sm:p-8">
          {urlError === "config_required" && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">Supabase Configuration Required</p>
                <p className="mt-1">
                  Configure <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
                  <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
                  <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> in{" "}
                  <code className="font-mono">.env.local</code> to enable admin sign-in.
                </p>
              </div>
            </div>
          )}

          {urlError === "forbidden" && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Admin Privileges Required</p>
                <p className="mt-1">
                  Your account does not have admin access. Sign in with an
                  authorised administrator account.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest-900"
              >
                Admin Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@aarohanmicrogreens.in"
                required
                autoComplete="email"
                className="w-full rounded-xl border border-forest-900/15 bg-cream-50 px-4 py-3 text-sm text-forest-950 placeholder:text-stone-500 focus:border-forest-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-900/15"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest-900"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-forest-900/15 bg-cream-50 px-4 py-3 pr-12 text-sm text-forest-950 placeholder:text-stone-500 focus:border-forest-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-900/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-forest-900"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-forest-900 px-6 py-3.5 text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In to Dashboard</span>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-forest-900/10 pt-5 text-xs text-stone-500">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-medium text-forest-900 hover:text-leaf-600"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Storefront</span>
            </Link>
            <span>Authorised access only</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
