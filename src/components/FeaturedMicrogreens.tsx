"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Leaf,
  Sparkles,
  X,
} from "lucide-react";
import { MICROGREENS, type MicrogreenVariety } from "@/data/microgreens";
import {
  CUSTOMER_PACK_PRICES,
  CUSTOMER_PACK_WEIGHTS_G,
  resolvePackPricing,
} from "@/lib/business-rules";
import { Reveal } from "@/components/Reveal";

interface FeaturedMicrogreensProps {
  onSelectVariety: (varietyName: string) => void;
  onSelectB2BVariety: (varietyName: string) => void;
}

interface LiveVariety {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  health_benefits: string[] | null;
  is_available: boolean;
  stock_quantity: number;
  is_premium?: boolean;
  individual_normal_price?: number;
  individual_mixed_price?: number;
  b2b_normal_price?: number;
  b2b_mixed_price?: number;
  individual_normal_weight_g?: number;
  individual_mixed_weight_g?: number;
  b2b_normal_weight_g?: number;
  b2b_mixed_weight_g?: number;
}

type FlavorCategory = "all" | "bold" | "mild" | "crunchy";

const FLAVOR_FILTERS: Array<{ id: FlavorCategory; label: string }> = [
  { id: "all", label: "All Six Varieties" },
  { id: "bold", label: "Peppery & Zesty" },
  { id: "mild", label: "Mild & Sweet" },
  { id: "crunchy", label: "Nutty & Aromatic" },
];

function matchesFlavorCategory(variety: MicrogreenVariety, category: FlavorCategory): boolean {
  if (category === "all") return true;
  if (category === "bold") return ["radish", "mustard"].includes(variety.id);
  if (category === "mild") return ["broccoli", "pea-shoots"].includes(variety.id);
  return ["sunflower", "fenugreek"].includes(variety.id);
}

export function FeaturedMicrogreens({
  onSelectVariety,
  onSelectB2BVariety,
}: FeaturedMicrogreensProps) {
  const [filter, setFilter] = useState<FlavorCategory>("all");
  const [liveMap, setLiveMap] = useState<Record<string, LiveVariety>>({});
  const [detailVariety, setDetailVariety] = useState<
    (MicrogreenVariety & { liveRecord?: LiveVariety }) | null
  >(null);

  useEffect(() => {
    let active = true;
    fetch("/api/varieties")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload?.success || !Array.isArray(payload.data)) return;
        const mapped: Record<string, LiveVariety> = {};
        for (const row of payload.data as LiveVariety[]) {
          mapped[row.name.trim().toLowerCase()] = row;
        }
        setLiveMap(mapped);
      })
      .catch(() => {
        // Storefront cleanly displays botanical catalog if live stock endpoint is unconfigured.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!detailVariety) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailVariety(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [detailVariety]);

  const enrichedVarieties = useMemo(() => {
    return MICROGREENS.map((item) => {
      const live = liveMap[item.name.trim().toLowerCase()];
      return {
        ...item,
        shortDescription: live?.description || item.shortDescription,
        keyNutrients:
          live?.health_benefits && live.health_benefits.length > 0
            ? live.health_benefits
            : item.keyNutrients,
        stockQuantity: live?.stock_quantity,
        liveRecord: live,
      };
    });
  }, [liveMap]);

  const filtered = enrichedVarieties.filter((item) =>
    matchesFlavorCategory(item, filter)
  );

  return (
    <section
      id="microgreens"
      className="scroll-mt-20 botanical-mesh bg-cream-50 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <Reveal className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-leaf-600">
              <Leaf className="h-3.5 w-3.5" />
              <span>Our Fresh Harvest</span>
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-forest-950 sm:text-5xl">
              Six Signature Varieties, Cut Young &amp; Vibrant
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-700 sm:text-lg">
              Individual packs start at <strong className="text-forest-950">₹{CUSTOMER_PACK_PRICES.normal}</strong>{" "}
              (Single {CUSTOMER_PACK_WEIGHTS_G.normal}g) and <strong className="text-forest-950">₹{CUSTOMER_PACK_PRICES.mixed}</strong> (Mixed {CUSTOMER_PACK_WEIGHTS_G.mixed}g).
              Select any green to request fresh hub pickup.
            </p>
          </Reveal>

          {/* Animated Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter microgreens by flavour"
            className="flex flex-wrap gap-2 rounded-2xl border border-forest-900/10 bg-white/80 p-1.5 backdrop-blur-sm"
          >
            {FLAVOR_FILTERS.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab.id)}
                  className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? "text-cream-50"
                      : "text-forest-900/80 hover:text-forest-950"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="variety-filter-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-forest-900"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.05}>
              <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-forest-900/10 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-leaf-500/35 hover:shadow-xl hover:shadow-forest-950/5">
                <div
                  className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-cream-100"
                  onClick={() => setDetailVariety(item)}
                >
                  <Image
                    src={item.image}
                    alt={`${item.name} microgreens (${item.botanicalName})`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-107"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-t ${item.accentTone} opacity-35 transition-opacity group-hover:opacity-20`}
                    aria-hidden="true"
                  />
                  <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full border border-cream-50/40 bg-cream-50/90 px-3 py-1 text-xs font-semibold text-forest-950 backdrop-blur-md">
                    <Clock className="h-3.5 w-3.5 text-leaf-600" />
                    <span>{item.harvestWindow}</span>
                  </div>
                  <div className="absolute right-4 top-4 rounded-full bg-forest-950/80 px-3 py-1 text-xs font-semibold text-lime-300 backdrop-blur-md">
                    From ₹{resolvePackPricing(item.liveRecord, "customer", "normal").price}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-2xl font-semibold text-forest-950">
                        {item.name}
                        {item.localNote && (
                          <span className="ml-2 text-sm font-normal text-leaf-600">
                            ({item.localNote})
                          </span>
                        )}
                      </h3>
                      <p className="text-xs italic text-stone-500">
                        {item.botanicalName}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-leaf-600/20 bg-cream-100 px-3 py-1 text-xs font-medium text-forest-900">
                      {item.flavorProfile}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-stone-700">
                    {item.shortDescription}
                  </p>

                  <div className="mt-5 space-y-3 border-t border-forest-900/8 pt-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                        <Sparkles className="h-3 w-3 text-leaf-600" />
                        Nutrients:
                      </span>
                      {item.keyNutrients.slice(0, 3).map((nutrient) => (
                        <span
                          key={nutrient}
                          className="rounded-md bg-cream-100 px-2 py-0.5 text-xs font-medium text-forest-900"
                        >
                          {nutrient}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-stone-500">
                      <span className="font-semibold text-forest-900">
                        Best in:
                      </span>{" "}
                      {item.bestEnjoyedIn.join(" · ")}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectVariety(item.name)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-forest-900 px-4 py-2.5 text-sm font-semibold text-cream-50 transition-all duration-200 hover:bg-forest-800"
                    >
                      <span>Request {item.name}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDetailVariety(item)}
                      className="rounded-full border border-forest-900/15 bg-cream-50 px-3.5 py-2.5 text-xs font-semibold text-forest-900 transition-colors hover:bg-cream-100"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </motion.div>
      </div>

      {/* Botanical Variety Quick-View Modal */}
      <AnimatePresence>
        {detailVariety && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/70 p-4 backdrop-blur-sm"
            onClick={() => setDetailVariety(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="variety-detail-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-forest-900/15 bg-cream-50 p-6 shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setDetailVariety(null)}
                aria-label="Close variety details"
                className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-forest-900/15 bg-white text-forest-900 transition-colors hover:bg-cream-100"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-cream-100">
                <Image
                  src={detailVariety.image}
                  alt={detailVariety.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 560px"
                  className="object-cover"
                />
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-forest-900 px-3 py-1 text-xs font-semibold text-lime-300">
                    {detailVariety.flavorProfile}
                  </span>
                  <span className="rounded-full border border-forest-900/15 bg-white px-3 py-1 text-xs font-medium text-forest-900">
                    Harvest: {detailVariety.harvestWindow}
                  </span>
                </div>

                <h3
                  id="variety-detail-title"
                  className="mt-3 font-serif text-3xl font-semibold text-forest-950"
                >
                  {detailVariety.name}{" "}
                  {detailVariety.localNote && (
                    <span className="text-lg font-normal text-leaf-600">
                      ({detailVariety.localNote})
                    </span>
                  )}
                </h3>
                <p className="text-xs italic text-stone-500">
                  {detailVariety.botanicalName}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-stone-700">
                  {detailVariety.shortDescription}
                </p>

                <div className="mt-5 grid gap-3 rounded-2xl border border-forest-900/10 bg-white p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      Individual Packs
                    </p>
                    <p className="mt-1 text-sm font-semibold text-forest-950">
                      ₹{resolvePackPricing(detailVariety.liveRecord, "customer", "normal").price} ({resolvePackPricing(detailVariety.liveRecord, "customer", "normal").weightG}g) · ₹{resolvePackPricing(detailVariety.liveRecord, "customer", "mixed").price} Mixed ({resolvePackPricing(detailVariety.liveRecord, "customer", "mixed").weightG}g)
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      Restaurant / Cafe B2B
                    </p>
                    <p className="mt-1 text-sm font-semibold text-forest-950">
                      ₹{resolvePackPricing(detailVariety.liveRecord, "b2b", "normal").price} ({resolvePackPricing(detailVariety.liveRecord, "b2b", "normal").weightG}g) · ₹{resolvePackPricing(detailVariety.liveRecord, "b2b", "mixed").price} Mixed ({resolvePackPricing(detailVariety.liveRecord, "b2b", "mixed").weightG}g)
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {detailVariety.bestEnjoyedIn.map((use) => (
                    <span
                      key={use}
                      className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-3 py-1 text-xs font-medium text-forest-900"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-leaf-600" />
                      {use}
                    </span>
                  ))}
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      const name = detailVariety.name;
                      setDetailVariety(null);
                      onSelectVariety(name);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-forest-900 px-5 py-3 text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800"
                  >
                    <span>Order Individual</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const name = detailVariety.name;
                      setDetailVariety(null);
                      onSelectB2BVariety(name);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-forest-900/20 bg-white px-5 py-3 text-sm font-semibold text-forest-950 transition-colors hover:bg-cream-100"
                  >
                    <Building2 className="h-4 w-4 text-leaf-600" />
                    <span>Order B2B Pack</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
