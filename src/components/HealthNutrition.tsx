"use client";

import { HeartHandshake, Info, Leaf, Sun } from "lucide-react";
import { NUTRITION_FACTS } from "@/data/microgreens";
import { Reveal } from "@/components/Reveal";

export function HealthNutrition() {
  return (
    <section
      id="nutrition"
      className="scroll-mt-20 bg-cream-100/80 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <Reveal className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-leaf-600">
              Health &amp; Nutrition
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-forest-950 sm:text-5xl">
              Gentle, Everyday Plant Nourishment
            </h2>
            <p className="mt-5 text-base leading-relaxed text-stone-700">
              Microgreens are young edible seedlings harvested shortly after the
              first cotyledon leaves unfold. Because they are eaten fresh and
              uncooked, they retain bright colour, crisp texture, and natural
              vitamins, minerals, and plant polyphenols.
            </p>

            {/* Quick Harvest Highlights */}
            <div className="mt-7 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-forest-900/10 bg-white p-4">
                <p className="font-serif text-3xl font-semibold text-forest-950">
                  7–12
                </p>
                <p className="mt-1 text-xs font-medium text-stone-600">
                  Days from seed to crisp harvest
                </p>
              </div>
              <div className="rounded-2xl border border-forest-900/10 bg-white p-4">
                <p className="font-serif text-3xl font-semibold text-forest-950">
                  100%
                </p>
                <p className="mt-1 text-xs font-medium text-stone-600">
                  Fresh raw garnish—zero heat loss
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-forest-900/10 bg-cream-50 p-5">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-leaf-600" />
                <p className="text-xs leading-relaxed text-stone-700">
                  <span className="font-semibold text-forest-950">
                    Educational Note:
                  </span>{" "}
                  Microgreens complement a varied, balanced diet as fresh whole
                  greens. They are everyday food—not intended to diagnose,
                  treat, or replace medical care.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="space-y-4 lg:col-span-7">
            {NUTRITION_FACTS.map((item, idx) => (
              <Reveal key={item.nutrient} delay={idx * 0.08}>
                <div className="group rounded-3xl border border-forest-900/10 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-leaf-500/35 hover:shadow-md sm:p-7">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cream-100 text-forest-800 transition-colors group-hover:bg-forest-900 group-hover:text-lime-300">
                        {idx === 0 ? (
                          <Sun className="h-5 w-5" />
                        ) : idx === 1 ? (
                          <Leaf className="h-5 w-5" />
                        ) : (
                          <HeartHandshake className="h-5 w-5" />
                        )}
                      </span>
                      <h3 className="font-serif text-2xl font-semibold text-forest-950">
                        {item.nutrient}
                      </h3>
                    </div>
                    <span className="inline-flex w-fit rounded-full border border-forest-900/10 bg-cream-100 px-3.5 py-1 text-xs font-medium text-forest-900">
                      {item.foundIn}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-stone-700 sm:text-base">
                    {item.role}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
