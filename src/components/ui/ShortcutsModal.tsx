"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useModalA11y } from "@/hooks/useModalA11y";

const SHORTCUTS = [
  { keys: ["Ctrl", "K"], description: "Open Command Palette (or ⌘ K on macOS)" },
  { keys: ["?"], description: "Toggle this keyboard shortcuts reference" },
  { keys: ["Esc"], description: "Close active modal, palette, or drawer" },
  {
    keys: ["g", "H A E P S V R T C"],
    description: "Jump to a section (press g, then a key)",
  },
  { keys: ["↑", "↓"], description: "Navigate command history in Interactive Shell" },
  { keys: ["Tab"], description: "Cycle matching commands in Interactive Shell" },
  { keys: ["↑↑↓↓←→←→BA"], description: "Trigger Spider-Sense Kali easter egg" },
] as const;

export function ShortcutsModal() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeModal = useCallback(() => setOpen(false), []);

  useModalA11y(open, panelRef, closeModal);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "?" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    const onOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("shadowtrace:open-shortcuts", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("shadowtrace:open-shortcuts", onOpenEvent);
    };
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcuts-modal-title"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-xl border border-white/12 bg-[#080C16] shadow-2xl focus:outline-none"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#05070D] px-5 py-3.5">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-slate-200">
                <Keyboard className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                <span id="shortcuts-modal-title">keybindings // shadowtrace</span>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close keyboard shortcuts"
                className="rounded-md p-1 text-slate-400 hover:bg-white/[0.06] hover:text-slate-100 transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="divide-y divide-white/[0.06] p-5">
              {SHORTCUTS.map((item) => (
                <li
                  key={item.description}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <span className="text-sm text-slate-300">{item.description}</span>
                  <span className="flex items-center gap-1 shrink-0">
                    {item.keys.map((k) => (
                      <kbd
                        key={k}
                        className="rounded border border-white/12 bg-[#05070D] px-2 py-0.5 font-mono text-[11px] text-slate-200"
                      >
                        {k}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
