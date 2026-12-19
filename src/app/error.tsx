"use client";

import Link from "next/link";
import { RefreshCw, Sprout } from "lucide-react";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream-50 px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-900 text-lime-300">
        <Sprout className="h-8 w-8" />
      </div>
      <h1 className="mt-6 font-serif text-4xl font-semibold text-forest-950">
        Something went sideways
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600">
        We encountered an unexpected issue loading this view. You can retry or
        head back to the Aarohan Microgreens homepage.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full bg-forest-900 px-6 py-3 text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Try Again</span>
        </button>
        <Link
          href="/"
          className="rounded-full border border-forest-900/20 bg-white px-6 py-3 text-sm font-semibold text-forest-900 transition-colors hover:bg-cream-100"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
