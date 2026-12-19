"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Clock, Play, X } from "lucide-react";
import { RECIPES_AND_VIDEOS, type RecipeOrVideo } from "@/data/microgreens";
import { Reveal } from "@/components/Reveal";

export function RecipesVideos() {
  const [filter, setFilter] = useState<"all" | "recipe" | "video">("all");
  const [selectedItem, setSelectedItem] = useState<RecipeOrVideo | null>(null);

  const items = RECIPES_AND_VIDEOS.filter((entry) =>
    filter === "all" ? true : entry.type === filter
  );

  useEffect(() => {
    if (!selectedItem) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedItem]);

  return (
    <section
      id="recipes"
      className="scroll-mt-20 bg-cream-100/75 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-leaf-600">
              Recipes &amp; Guides
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-forest-950 sm:text-5xl">
              Kitchen Guides &amp; Fresh Ideas
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-700">
              Explore quick everyday recipes and practical care guides designed
              around Indian kitchens and busy mornings.
            </p>
          </Reveal>

          <div
            role="tablist"
            aria-label="Filter recipes and guides"
            className="flex items-center gap-1.5 rounded-full border border-forest-900/10 bg-white p-1"
          >
            {(
              [
                { id: "all", label: "All" },
                { id: "recipe", label: "Recipes" },
                { id: "video", label: "Care Guides" },
              ] as const
            ).map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab.id)}
                  className={`relative rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    isActive
                      ? "text-cream-50"
                      : "text-forest-900 hover:text-forest-950"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="recipe-filter-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-forest-900"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div layout className="mt-10 grid gap-6 md:grid-cols-2">
          {items.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.06}>
              <button
                type="button"
                onClick={() => setSelectedItem(item)}
                className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-forest-900/10 bg-white text-left shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-leaf-500/35 hover:shadow-lg sm:flex-row"
              >
                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-cream-100 sm:aspect-auto sm:w-52">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 220px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-forest-950/20 transition-colors group-hover:bg-forest-950/10" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-cream-50/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-forest-900 backdrop-blur-xs">
                    {item.type === "video" ? (
                      <>
                        <Play className="h-3 w-3 fill-forest-900" />
                        Guide
                      </>
                    ) : (
                      <>
                        <BookOpen className="h-3 w-3" />
                        Recipe
                      </>
                    )}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <Clock className="h-3.5 w-3.5 text-leaf-600" />
                      <span>{item.durationOrTime}</span>
                    </div>
                    <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-forest-950 transition-colors group-hover:text-forest-800">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-stone-700">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-forest-900/8 pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {item.microgreensUsed.map((mg) => (
                        <span
                          key={mg}
                          className="rounded-full bg-cream-100 px-2.5 py-0.5 text-xs font-medium text-forest-800"
                        >
                          {mg}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-leaf-600 group-hover:underline">
                      {item.type === "video" ? "View Walkthrough →" : "View Recipe →"}
                    </span>
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </motion.div>
      </div>

      {/* Interactive Recipe / Guide Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/75 p-4 backdrop-blur-sm"
            onClick={() => setSelectedItem(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="recipe-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-forest-900/15 bg-cream-50 p-6 shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close recipe modal"
                className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-forest-900/15 bg-white text-forest-900 transition-colors hover:bg-cream-100"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-forest-950">
                <Image
                  src={selectedItem.image}
                  alt={selectedItem.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 640px"
                  className="object-cover"
                />
                {selectedItem.type === "video" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-forest-950/40 p-4 text-center text-cream-50">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lime-300 text-forest-950 shadow-lg">
                      <Play className="ml-0.5 h-6 w-6 fill-forest-950" />
                    </span>
                    <p className="mt-3 rounded-full bg-forest-950/75 px-3.5 py-1 text-xs font-medium tracking-wide text-cream-100 backdrop-blur-sm">
                      Visual step-by-step care walkthrough
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-forest-900 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-lime-300">
                    {selectedItem.type === "video" ? "Care Guide" : "Recipe"}
                  </span>
                  <span className="text-xs font-medium text-stone-500">
                    {selectedItem.durationOrTime}
                  </span>
                </div>

                <h3
                  id="recipe-modal-title"
                  className="mt-3 font-serif text-3xl font-semibold text-forest-950"
                >
                  {selectedItem.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-700">
                  {selectedItem.summary}
                </p>

                {selectedItem.ingredients && (
                  <div className="mt-6 rounded-2xl border border-forest-900/10 bg-white p-5">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-leaf-600">
                      Ingredients
                    </h4>
                    <ul className="mt-3 space-y-2 text-sm text-forest-950">
                      {selectedItem.ingredients.map((ing) => (
                        <li key={ing} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf-600" />
                          <span>{ing}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-5 rounded-2xl border border-forest-900/10 bg-white p-5">
                  <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-leaf-600">
                    {selectedItem.type === "video"
                      ? "Walkthrough Steps"
                      : "Method"}
                  </h4>
                  <ol className="mt-3 space-y-3 text-sm text-stone-700">
                    {selectedItem.steps.map((step, i) => (
                      <li key={step} className="flex gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cream-100 text-xs font-semibold text-forest-900">
                          {i + 1}
                        </span>
                        <span className="pt-0.5 leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
