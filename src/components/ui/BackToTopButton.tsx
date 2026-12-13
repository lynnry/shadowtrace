"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function BackToTopButton() {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 480);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.92 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          aria-label="Scroll back to top"
          className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-1.5 rounded-xl border border-[#367BF0]/35 bg-[#0A101E]/90 px-3.5 py-2.5 font-mono text-xs text-cyan-300 shadow-[0_10px_30px_-8px_rgba(2,6,23,0.9)] backdrop-blur-md transition-colors hover:border-cyan-400/70 hover:bg-[#111D35] hover:text-cyan-200"
        >
          <ArrowUp className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
          <span>top</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
