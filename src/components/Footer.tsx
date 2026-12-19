"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Mail,
  ShieldCheck,
  Sprout,
  Store,
} from "lucide-react";
import { NAV_LINKS } from "@/data/microgreens";

interface FooterProps {
  onOpenOrder: () => void;
  onOpenB2BOrder: () => void;
}

export function Footer({ onOpenOrder, onOpenB2BOrder }: FooterProps) {
  const year = 2026;

  return (
    <footer
      id="contact"
      className="scroll-mt-20 border-t border-cream-50/10 bg-forest-950 text-cream-100"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <a href="#home" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-lime-300/30 bg-forest-900 text-lime-300">
                <Sprout className="h-5 w-5" />
              </span>
              <div>
                <p className="font-serif text-2xl font-semibold text-cream-50">
                  Aarohan Microgreens
                </p>
                <p className="text-[11px] uppercase tracking-[0.22em] text-lime-300">
                  Small Greens. Big Nutrition.
                </p>
              </div>
            </a>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream-200/75">
              Fresh, locally cultivated microgreens harvested at peak vitality
              and shared through authorised neighbourhood selling hubs—no door
              delivery, zero cold-chain lag.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onOpenOrder}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-lime-300 px-5 py-2.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-lime-400"
              >
                <span>Order Individual Pack</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenB2BOrder}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-cream-50/20 bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800"
              >
                <Building2 className="h-4 w-4 text-lime-300" />
                <span>B2B Bulk Order</span>
              </button>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-lime-300">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-cream-200/80 transition-colors hover:text-cream-50"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Pricing & Contact */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-lime-300">
              Hub Pickup &amp; Contact
            </h3>
            <div className="mt-4 space-y-3 rounded-2xl border border-cream-50/10 bg-forest-900/60 p-4 text-xs text-cream-200/85">
              <div className="flex items-start gap-2.5">
                <Store className="mt-0.5 h-4 w-4 shrink-0 text-lime-300" />
                <span>
                  Individual: Normal Pack ₹30 · Mixed Pack ₹50
                  <br />
                  B2B Kitchens: Normal Pack ₹50 · Mixed Pack ₹70
                </span>
              </div>
              <p className="text-cream-200/70">
                All new orders begin in Pending status. Our team contacts you
                within 24 hours with nearest pickup hub details.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
              <a
                href="mailto:hello@aarohanmicrogreens.in"
                className="inline-flex items-center gap-2 text-cream-100 transition-colors hover:text-lime-300"
              >
                <Mail className="h-4 w-4 text-lime-300" />
                <span>hello@aarohanmicrogreens.in</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-cream-50/10 pt-8 text-xs text-cream-200/65 sm:flex-row sm:items-center">
          <p>© {year} Aarohan Microgreens. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <span>Direct Pickup via Local Selling Hubs · No Door Delivery</span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-cream-200/80 transition-colors hover:text-lime-300"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
