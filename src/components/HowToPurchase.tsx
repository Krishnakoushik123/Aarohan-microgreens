"use client";

import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock3,
  PhoneCall,
  Sprout,
  Store,
} from "lucide-react";
import { PURCHASE_STEPS } from "@/data/microgreens";
import {
  B2B_PACK_PRICES,
  B2B_PACK_WEIGHTS_G,
  CUSTOMER_PACK_PRICES,
  CUSTOMER_PACK_WEIGHTS_G,
} from "@/lib/business-rules";
import { Reveal } from "@/components/Reveal";

interface HowToPurchaseProps {
  onOpenOrder: (preselectedVariety?: string) => void;
  onOpenB2BOrder: (preselectedVariety?: string) => void;
}

export function HowToPurchase({
  onOpenOrder,
  onOpenB2BOrder,
}: HowToPurchaseProps) {
  return (
    <section
      id="how-to-purchase"
      className="scroll-mt-20 bg-cream-50 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-leaf-600">
            How to Purchase
          </p>
          <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-forest-950 sm:text-5xl">
            Fresh From Our Nearest Selling Hub
          </h2>
          <p className="mt-4 text-base leading-relaxed text-stone-700 sm:text-lg">
            We do not run door delivery. Submit a quick order request with your
            contact number and our team will connect within 24 hours to arrange
            direct pickup from the nearest partner hub.
          </p>
        </Reveal>

        {/* 4-Step Hub Pickup Flow */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PURCHASE_STEPS.map((item, idx) => (
            <Reveal key={item.step} delay={idx * 0.06}>
              <div className="relative flex h-full flex-col justify-between rounded-3xl border border-forest-900/10 bg-white p-7 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-leaf-500/35 hover:shadow-md">
                <div>
                  <span className="font-serif text-4xl font-semibold text-leaf-600/35">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-forest-950">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-stone-700">
                    {item.description}
                  </p>
                </div>
                <div className="mt-6 h-1 w-12 rounded-full bg-gradient-to-r from-leaf-600 to-lime-400" />
              </div>
            </Reveal>
          ))}
        </div>

        {/* Transparent Pack Pricing & Direct Request CTA */}
        <Reveal delay={0.12} className="mt-12">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Individual Household Card */}
            <div className="flex flex-col justify-between rounded-3xl border border-forest-900/15 bg-forest-900 p-7 text-cream-50 shadow-sm sm:p-9 lg:col-span-7">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-lime-300/25 bg-forest-800 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-lime-300">
                  <Sprout className="h-3.5 w-3.5" />
                  <span>Individual Household Packs</span>
                </div>
                <h3 className="mt-4 font-serif text-3xl font-medium text-cream-50">
                  Simple Hub Pickup — Starting at ₹{CUSTOMER_PACK_PRICES.normal}
                </h3>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-cream-50/15 bg-forest-950/60 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-lime-300">
                      Normal Pack
                    </p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-cream-50">
                      ₹{CUSTOMER_PACK_PRICES.normal}
                    </p>
                    <p className="mt-1 text-xs text-cream-200/80">
                      {CUSTOMER_PACK_WEIGHTS_G.normal}g single variety of your choice
                    </p>
                  </div>
                  <div className="rounded-2xl border border-cream-50/15 bg-forest-950/60 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-lime-300">
                      Mixed Pack
                    </p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-cream-50">
                      ₹{CUSTOMER_PACK_PRICES.mixed}
                    </p>
                    <p className="mt-1 text-xs text-cream-200/80">
                      {CUSTOMER_PACK_WEIGHTS_G.mixed}g assorted fresh varieties
                    </p>
                  </div>
                </div>

                <ul className="mt-6 grid gap-3 text-sm text-cream-200/90 sm:grid-cols-2">
                  <li className="flex items-start gap-2.5">
                    <Store className="mt-0.5 h-4 w-4 shrink-0 text-lime-300" />
                    <span>No door delivery—pick up fresh from a partner hub.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-lime-300" />
                    <span>All requests start Pending; team calls within 24 hours.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-lime-300" />
                    <span>Only your name, phone, and locality needed.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime-300" />
                    <span>Zero delivery fees or hidden charges.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => onOpenOrder()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-lime-300 px-6 py-3.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-lime-400 sm:w-auto"
                >
                  <span>Submit Individual Order Request</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* B2B Partner Pricing Card */}
            <div className="flex flex-col justify-between rounded-3xl border border-forest-900/15 bg-white p-7 shadow-xs sm:p-9 lg:col-span-5">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-cream-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-forest-900">
                  <Building2 className="h-3.5 w-3.5 text-leaf-600" />
                  <span>Restaurants, Cafes &amp; Juice Shops</span>
                </div>
                <h3 className="mt-4 font-serif text-3xl font-semibold text-forest-950">
                  Kitchen &amp; B2B Packs
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-700">
                  Dedicated B2B packs curated for plating garnishes, gourmet
                  sandwiches, cold-pressed juice blends, and salad bars.
                </p>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between rounded-2xl border border-forest-900/10 bg-cream-50 px-4 py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-forest-950">
                        B2B Normal Pack
                      </p>
                      <p className="text-xs text-stone-500">
                        {B2B_PACK_WEIGHTS_G.normal}g single variety
                      </p>
                    </div>
                    <span className="font-serif text-2xl font-semibold text-forest-950">
                      ₹{B2B_PACK_PRICES.normal}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-forest-900/10 bg-cream-50 px-4 py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-forest-950">
                        B2B Mixed Pack
                      </p>
                      <p className="text-xs text-stone-500">
                        {B2B_PACK_WEIGHTS_G.mixed}g assorted varieties
                      </p>
                    </div>
                    <span className="font-serif text-2xl font-semibold text-forest-950">
                      ₹{B2B_PACK_PRICES.mixed}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onOpenB2BOrder()}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-forest-900 px-5 py-3.5 text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800"
                >
                  <span>Place B2B Order</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <a
                  href="#wholesale"
                  className="inline-flex items-center justify-center rounded-full border border-forest-900/20 px-5 py-3.5 text-sm font-semibold text-forest-900 transition-colors hover:bg-cream-100"
                >
                  Wholesale Form
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
