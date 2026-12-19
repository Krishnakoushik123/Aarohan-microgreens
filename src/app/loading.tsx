import { Sprout } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream-50 px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-900 text-lime-300 shadow-lg">
        <Sprout className="h-8 w-8 animate-pulse" />
      </div>
      <p className="mt-5 font-serif text-2xl font-semibold text-forest-950">
        Aarohan Microgreens
      </p>
      <p className="mt-1.5 text-sm text-stone-600">
        Preparing fresh botanical greens...
      </p>
    </div>
  );
}
