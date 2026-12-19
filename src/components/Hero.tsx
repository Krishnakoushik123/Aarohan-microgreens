"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Clock3,
  Leaf,
  Sparkles,
  Store,
} from "lucide-react";

interface HeroProps {
  onOpenOrder: (preselectedVariety?: string) => void;
  onOpenB2BOrder: (preselectedVariety?: string) => void;
}

const HERO_HIGHLIGHTS = [
  { icon: Leaf, label: "Harvested at 7–12 Days" },
  { icon: Sparkles, label: "Packs Starting ₹30" },
  { icon: Clock3, label: "Team Callback in 24h" },
  { icon: Store, label: "Local Hub Pickup" },
];

export function Hero({ onOpenOrder, onOpenB2BOrder }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [allowVideo, setAllowVideo] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    const checkVideoSupport = () => {
      if (prefersReducedMotion) {
        if (mounted) setAllowVideo(false);
        return;
      }
      const navConnection = (
        navigator as Navigator & {
          connection?: { saveData?: boolean };
        }
      ).connection;
      if (navConnection?.saveData) {
        if (mounted) setAllowVideo(false);
        return;
      }
      if (mounted) setAllowVideo(true);
    };
    checkVideoSupport();
    return () => {
      mounted = false;
    };
  }, [prefersReducedMotion]);

  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-forest-950 text-cream-50"
    >
      {/* Botanical High-Resolution Background */}
      <div className="absolute inset-0">
        <Image
          src="/images/hero-microgreens.jpg"
          alt="Fresh dewy Aarohan microgreens illuminated by morning sunlight"
          fill
          priority
          sizes="100vw"
          className={`object-cover object-center ${
            !prefersReducedMotion && (!allowVideo || videoFailed)
              ? "scale-105 transition-transform duration-[12000ms] ease-out"
              : ""
          }`}
        />
      </div>

      {/* Looping Ambient Video when motion & data preferences permit */}
      {allowVideo && !videoFailed && (
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/images/hero-microgreens.jpg"
          onError={() => setVideoFailed(true)}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center"
        >
          <source src="/videos/hero-microgreens.webm" type="video/webm" />
        </video>
      )}

      {/* Layered Botanical Overlays for Crisp Editorial Readability */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-forest-950/75 via-forest-950/48 to-forest-950/88"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(155,224,102,0.12),transparent_62%)]"
        aria-hidden="true"
      />

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 pb-20 pt-28 text-center sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-lime-300/30 bg-forest-950/55 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.26em] text-lime-300 shadow-sm backdrop-blur-md"
        >
          <span className="h-2 w-2 rounded-full bg-lime-400 animate-pulse" />
          <span>AAROHAN MICROGREENS</span>
        </motion.div>

        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-4xl font-medium leading-[1.06] tracking-tight text-cream-50 sm:text-6xl lg:text-[4.65rem]"
        >
          Small Greens.{" "}
          <span className="italic text-lime-300">Big Nutrition.</span>
        </motion.h1>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-cream-100/90 sm:text-lg lg:text-xl"
        >
          Fresh, locally grown microgreens harvested at peak vitality—ready to
          elevate everyday Indian breakfasts, bowls, smoothies, and restaurant
          plates.
        </motion.p>

        {/* Action Row */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row"
        >
          <motion.button
            whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            type="button"
            onClick={() => onOpenOrder()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-lime-300 px-8 py-3.5 text-sm font-semibold tracking-wide text-forest-950 shadow-lg shadow-forest-950/30 transition-colors hover:bg-lime-400 sm:w-auto"
          >
            <span>Request Fresh Order</span>
            <ArrowUpRight className="h-4 w-4" />
          </motion.button>

          <a
            href="#microgreens"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-cream-50/35 bg-forest-900/55 px-7 py-3.5 text-sm font-semibold tracking-wide text-cream-50 backdrop-blur-md transition-all duration-200 hover:border-cream-50/65 hover:bg-forest-800/80 sm:w-auto"
          >
            <span>Explore Six Varieties</span>
            <ArrowDown className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={() => onOpenB2BOrder()}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-lime-300/30 bg-forest-950/45 px-6 py-3.5 text-sm font-medium text-lime-300 backdrop-blur-md transition-colors hover:bg-forest-900/80 sm:w-auto"
          >
            <span>Cafes &amp; B2B</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </motion.div>

        {/* Glassmorphic Botanical Pillar Strip */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-2.5 rounded-3xl border border-cream-50/15 bg-forest-950/50 p-3 backdrop-blur-md sm:grid-cols-4 sm:gap-3"
        >
          {HERO_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center gap-2 rounded-2xl bg-forest-900/45 px-3 py-2.5 text-xs font-medium text-cream-100"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-lime-300" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Bottom Scroll Cue */}
      <motion.a
        href="#microgreens"
        aria-label="Scroll to Featured Microgreens"
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.65 }}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 rounded-full border border-cream-50/25 bg-forest-950/50 p-2.5 text-cream-100/85 backdrop-blur-md transition-colors hover:border-lime-300/50 hover:text-lime-300"
      >
        <ArrowDown className="h-4 w-4" />
      </motion.a>
    </section>
  );
}
