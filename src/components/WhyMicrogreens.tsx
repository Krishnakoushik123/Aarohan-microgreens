"use client";

import { MapPin, Sparkles, Sprout, Utensils } from "lucide-react";
import { WHY_PILLARS, type WhyPillar } from "@/data/microgreens";
import { Reveal } from "@/components/Reveal";

function PillarIcon({ name }: { name: WhyPillar["iconName"] }) {
  const iconClass = "h-5 w-5 text-lime-300";
  switch (name) {
    case "sprout":
      return <Sprout className={iconClass} strokeWidth={1.75} />;
    case "sparkles":
      return <Sparkles className={iconClass} strokeWidth={1.75} />;
    case "utensils":
      return <Utensils className={iconClass} strokeWidth={1.75} />;
    case "mapPin":
      return <MapPin className={iconClass} strokeWidth={1.75} />;
  }
}

export function WhyMicrogreens() {
  return (
    <section
      id="why-microgreens"
      className="relative scroll-mt-20 overflow-hidden bg-forest-950 py-20 text-cream-50 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-lime-400/8 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-0 h-80 w-80 rounded-full bg-leaf-500/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-lime-300">
              Why Microgreens
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-cream-50 sm:text-5xl">
              Freshness You Can Taste in Every Handful
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-6">
            <p className="text-base leading-relaxed text-cream-200/85 sm:text-lg">
              Harvested just days after sprouting, microgreens bridge everyday
              Indian home cooking with clean, small-batch cultivation—bringing
              vibrant colour, crunch, and plant nutrition without complicating
              your routine.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_PILLARS.map((pillar, idx) => (
            <Reveal key={pillar.id} delay={idx * 0.06}>
              <div className="glass-forest group flex h-full flex-col rounded-3xl p-7 transition-all duration-300 hover:-translate-y-1 hover:border-lime-300/35 hover:bg-forest-900/80">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-lime-300/25 bg-forest-800/90 transition-transform duration-300 group-hover:scale-105">
                  <PillarIcon name={pillar.iconName} />
                </div>
                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-lime-300">
                  {pillar.subtitle}
                </p>
                <h3 className="mt-2 font-serif text-2xl font-medium text-cream-50">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-cream-200/80">
                  {pillar.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
