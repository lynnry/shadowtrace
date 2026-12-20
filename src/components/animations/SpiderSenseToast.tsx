"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ShieldAlert, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useKonamiCode } from "@/hooks/useKonamiCode";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function SpiderSenseToast() {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const trigger = useCallback(() => {
    setActive(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setActive(false), 4500);
  }, []);

  useKonamiCode(trigger);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <AnimatePresence>
      {active && (
        <motion.aside
          role="status"
          aria-live="polite"
          initial={reducedMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed bottom-5 left-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border border-white/12 border-l-2 border-l-rose-500 bg-[#080C16]/95 p-4 shadow-2xl backdrop-blur-md"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-rose-300">
              Spider-Sense
            </p>
            <p className="font-mono text-xs text-slate-300 leading-relaxed">
              Press <span className="text-slate-100">⌘K</span> to search or inspect
              the portrait lens.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActive(false)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-slate-500 hover:bg-white/[0.06] hover:text-slate-100 transition-colors"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
