"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Sprout, X } from "lucide-react";
import { AiAgentAvatar, AiAssistantWidget } from "@/components/AiAssistant";

export function FloatingAiAssistant() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleSelectVariety = useCallback(
    (varietyName: string) => {
      setOpen(false);
      if (pathname === "/") {
        window.dispatchEvent(
          new CustomEvent("aarohan:select-variety", { detail: varietyName })
        );
      } else {
        router.push(`/?variety=${encodeURIComponent(varietyName)}#how-to-purchase`);
      }
    },
    [pathname, router]
  );

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-22 left-4 z-50 w-[min(410px,calc(100vw-2rem))] shadow-2xl sm:left-5"
            role="dialog"
            aria-label="Aarohan Botanical AI Assistant"
          >
            <AiAssistantWidget
              compact
              onClose={() => setOpen(false)}
              onSelectVariety={handleSelectVariety}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent Bottom-Left Floating Button Across All Pages */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={
          open
            ? "Close Aarohan Botanical AI Assistant"
            : "Open Aarohan Botanical AI Assistant"
        }
        aria-expanded={open}
        className="fixed bottom-4 left-4 z-50 flex items-center gap-2.5 rounded-full border border-lime-300/35 bg-forest-950/95 py-2 pl-2 pr-4 text-left text-cream-50 shadow-xl backdrop-blur-md transition-colors hover:bg-forest-900 sm:bottom-5 sm:left-5"
      >
        <div className="relative">
          <AiAgentAvatar size={40} />
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-forest-950 bg-lime-300 text-forest-950"
          >
            <Sprout className="h-2.5 w-2.5" strokeWidth={2.4} />
          </span>
        </div>
        <div className="leading-tight">
          <span className="block font-serif text-sm font-semibold tracking-wide text-cream-50">
            Aarohan AI
          </span>
          <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-lime-300">
            {open ? "Close Guide" : "Ask Greens"}
          </span>
        </div>
        {open && <X className="ml-0.5 h-3.5 w-3.5 text-cream-200/80" />}
      </motion.button>
    </>
  );
}
