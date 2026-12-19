"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Sparkles } from "lucide-react";
import { CULINARY_USES } from "@/data/microgreens";
import { Reveal } from "@/components/Reveal";

export function HowToEnjoy() {
  const [activeId, setActiveId] = useState(CULINARY_USES[3].id);
  const activeUse =
    CULINARY_USES.find((item) => item.id === activeId) ?? CULINARY_USES[0];

  return (
    <section
      id="how-to-enjoy"
      className="scroll-mt-20 bg-cream-50 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-leaf-600">
              How to Enjoy
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-forest-950 sm:text-5xl">
              Effortless on Every Indian &amp; Modern Plate
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-stone-700 sm:text-base">
            No extra cooking needed. Rinse gently, pat dry, and finish your
            favourite everyday meals just before serving.
          </p>
        </Reveal>

        {/* Interactive Meal Selector with Animated Pill */}
        <div
          role="tablist"
          aria-label="Meal pairings"
          className="mt-10 flex flex-wrap gap-2"
        >
          {CULINARY_USES.map((use) => {
            const isActive = use.id === activeId;
            return (
              <button
                key={use.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(use.id)}
                className={`relative rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "text-cream-50"
                    : "border border-forest-900/15 bg-white text-forest-900 hover:border-forest-900/35 hover:bg-cream-100"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="culinary-tab-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-forest-900 shadow-sm"
                  />
                )}
                <span className="relative z-10">{use.title}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid items-stretch gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <div className="group relative aspect-[4/3] h-full min-h-[300px] w-full overflow-hidden rounded-3xl border border-forest-900/10 bg-cream-100 shadow-sm">
              <Image
                src="/images/culinary-indian.jpg"
                alt="Fresh crispy dosa and avocado sourdough toast garnished with microgreens"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/85 via-forest-950/35 to-transparent p-6 sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime-300">
                  Serving Inspiration
                </p>
                <p className="mt-1 font-serif text-xl text-cream-50 sm:text-2xl">
                  From crisp morning dosas to vibrant green smoothies
                </p>
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col justify-between rounded-3xl border border-forest-900/10 bg-white p-7 shadow-xs sm:p-10 lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeUse.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
                className="flex h-full flex-col justify-between"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-leaf-600">
                    <Sparkles className="h-3.5 w-3.5" />
                    {activeUse.subtitle}
                  </span>
                  <h3 className="mt-4 font-serif text-3xl font-semibold text-forest-950 sm:text-4xl">
                    {activeUse.title}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-stone-700">
                    {activeUse.description}
                  </p>

                  <div className="mt-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                      Recommended Varieties
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {activeUse.suggestedVarieties.map((variety) => (
                        <span
                          key={variety}
                          className="inline-flex items-center gap-1.5 rounded-full border border-leaf-600/25 bg-cream-50 px-3.5 py-1.5 text-sm font-medium text-forest-900"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-leaf-600" />
                          {variety}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 rounded-2xl border border-forest-900/10 bg-cream-100/75 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-forest-800">
                    Kitchen Tip
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                    {activeUse.prepTip}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
