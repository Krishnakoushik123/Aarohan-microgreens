"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Sprout, X, ArrowUpRight, Building2 } from "lucide-react";
import { NAV_LINKS } from "@/data/microgreens";

interface NavbarProps {
  onOpenOrder: (preselectedVariety?: string) => void;
  onOpenB2BOrder: (preselectedVariety?: string) => void;
}

export function Navbar({ onOpenOrder, onOpenB2BOrder }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-forest-900/10 bg-cream-50/90 py-3 shadow-sm backdrop-blur-lg"
          : "bg-gradient-to-b from-forest-950/80 via-forest-950/35 to-transparent py-4 sm:py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="Aarohan Microgreens Home"
        >
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 group-hover:scale-105 ${
              scrolled
                ? "border-forest-800/20 bg-forest-900 text-lime-300 shadow-xs"
                : "border-lime-300/35 bg-forest-900/55 text-lime-300 backdrop-blur-md"
            }`}
          >
            <Sprout className="h-4 w-4" strokeWidth={1.9} />
          </span>
          <div className="flex flex-col">
            <span
              className={`font-serif text-lg font-semibold tracking-wide transition-colors duration-300 sm:text-xl ${
                scrolled ? "text-forest-950" : "text-cream-50"
              }`}
            >
              Aarohan
            </span>
            <span
              className={`-mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] transition-colors duration-300 ${
                scrolled ? "text-leaf-600" : "text-lime-300/90"
              }`}
            >
              Microgreens
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav
          className="hidden items-center gap-6 xl:gap-7 lg:flex"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`group relative py-1 text-sm font-medium tracking-wide transition-colors duration-200 ${
                scrolled
                  ? "text-forest-900/80 hover:text-forest-950"
                  : "text-cream-50/90 hover:text-white"
              }`}
            >
              <span>{link.label}</span>
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left scale-x-0 rounded-full transition-transform duration-300 group-hover:scale-x-100 ${
                  scrolled ? "bg-leaf-600" : "bg-lime-300"
                }`}
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => onOpenB2BOrder()}
            className={`hidden items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-all duration-200 sm:inline-flex border xl:px-5 xl:py-2.5 xl:text-sm ${
              scrolled
                ? "border-forest-900/15 bg-white text-forest-950 hover:border-forest-900/30 hover:bg-cream-100"
                : "border-cream-50/30 bg-forest-950/45 text-cream-50 backdrop-blur-md hover:border-lime-300/50 hover:bg-forest-900/70"
            }`}
          >
            <Building2 className="h-3.5 w-3.5 text-leaf-500 xl:h-4 xl:w-4" />
            <span>B2B Order</span>
          </button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => onOpenOrder()}
            className={`hidden items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold tracking-wide shadow-sm transition-colors duration-200 sm:inline-flex xl:px-5 xl:py-2.5 xl:text-sm ${
              scrolled
                ? "bg-forest-900 text-cream-50 hover:bg-forest-800"
                : "bg-lime-300 text-forest-950 hover:bg-lime-400"
            }`}
          >
            <span>Order Now</span>
            <ArrowUpRight className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors lg:hidden ${
              scrolled
                ? "border-forest-900/15 bg-cream-100 text-forest-950"
                : "border-cream-50/30 bg-forest-950/50 text-cream-50 backdrop-blur-md"
            }`}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="border-b border-forest-900/10 bg-cream-50/98 px-4 pb-6 pt-4 shadow-xl backdrop-blur-xl lg:hidden"
          >
            <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-base font-medium text-forest-900 transition-colors hover:bg-cream-100"
                >
                  {link.label}
                </a>
              ))}
              <div className="grid grid-cols-2 gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenB2BOrder();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-forest-900/15 bg-white px-4 py-3 text-sm font-semibold text-forest-950 transition-colors hover:bg-cream-100"
                >
                  <Building2 className="h-4 w-4 text-leaf-600" />
                  <span>B2B Order</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenOrder();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-full bg-forest-900 px-4 py-3 text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800"
                >
                  <span>Order Now</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
