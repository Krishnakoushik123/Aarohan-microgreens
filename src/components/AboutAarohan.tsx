"use client";

import Image from "next/image";
import { Compass, Eye, Sprout } from "lucide-react";
import { Reveal } from "@/components/Reveal";

export function AboutAarohan() {
  return (
    <section
      id="about"
      className="scroll-mt-20 bg-cream-50 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-forest-900/10 bg-cream-100 shadow-sm">
              <Image
                src="/images/about-farm.jpg"
                alt="Aarohan Microgreens clean local cultivation trays in natural light"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/80 via-forest-950/30 to-transparent p-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-50/92 px-3.5 py-1 text-xs font-semibold text-forest-950 backdrop-blur-xs">
                  <Sprout className="h-3.5 w-3.5 text-leaf-600" />
                  <span>Grown With Care in Small Batches</span>
                </span>
              </div>
            </div>
          </Reveal>

          <div className="space-y-8 lg:col-span-6">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-leaf-600">
                About Aarohan
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-forest-950 sm:text-5xl">
                Rooted in Freshness, Rising Toward Everyday Wellness
              </h2>
              <p className="mt-4 text-base leading-relaxed text-stone-700">
                <span className="font-semibold text-forest-950">Aarohan</span>{" "}
                — meaning <em>ascent</em> — began with a simple idea: fresh,
                nutrient-rich greens shouldn’t have to travel thousands of
                kilometres before reaching an Indian kitchen. We cultivate
                vibrant microgreens locally in clean batches and partner with
                authorised neighbourhood selling hubs for crisp, direct pickup.
              </p>
            </Reveal>

            <div className="grid gap-5 sm:grid-cols-2">
              <Reveal delay={0.08}>
                <div className="h-full rounded-3xl border border-forest-900/10 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-leaf-500/30 hover:shadow-md">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream-100 text-forest-900">
                    <Eye className="h-5 w-5 text-leaf-600" />
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-forest-950">
                    Our Vision
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-700">
                    To make fresh, locally grown microgreens an effortless,
                    trusted staple in Indian households and kitchens—celebrating
                    real food over overly processed shortcuts.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.14}>
                <div className="h-full rounded-3xl border border-forest-900/10 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-leaf-500/30 hover:shadow-md">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream-100 text-forest-900">
                    <Compass className="h-5 w-5 text-leaf-600" />
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-forest-950">
                    Our Mission
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-700">
                    To grow crisp, clean microgreens in small controlled batches
                    and connect families, cafes, and restaurants directly with
                    nearby selling hubs for zero-compromise freshness.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
