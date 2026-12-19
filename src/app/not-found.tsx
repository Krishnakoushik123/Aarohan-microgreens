import Link from "next/link";
import { ArrowLeft, Sprout } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream-50 px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-900 text-lime-300 shadow-md">
        <Sprout className="h-8 w-8" />
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-leaf-600">
        404 · Page Not Found
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-forest-950 sm:text-5xl">
        Fresh greens live back on the main shelf
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600">
        The page you requested isn’t available. Return to Aarohan Microgreens
        to explore varieties, recipes, or submit a hub pickup request.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-forest-900 px-6 py-3 text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Return to Home</span>
      </Link>
    </div>
  );
}
