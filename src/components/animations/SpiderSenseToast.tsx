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
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="fixed bottom-5 left-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border border-rose-500/55 bg-[#0A101E]/95 p-4 shadow-[0_0_28px_-6px_rgba(225,29,72,0.55)] backdrop-blur-md"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-500/40 bg-rose-500/15 text-rose-300">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-300">
              Spider-Sense Triggered
            </p>
            <p className="font-mono text-xs text-slate-300 leading-relaxed">
              Kali Stealth Telemetry active. Press{" "}
              <span className="text-cyan-300">Ctrl+K</span> or inspect the portrait
              with the detective magnifier!
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActive(false)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
