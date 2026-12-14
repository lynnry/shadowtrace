"use client";

import { useEffect, useState } from "react";
import { Keyboard, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const SHORTCUTS = [
  { keys: ["Ctrl", "K"], description: "Open Command Palette (or ⌘ K on macOS)" },
  { keys: ["?"], description: "Toggle this keyboard shortcuts reference" },
  { keys: ["Esc"], description: "Close active modal, palette, or drawer" },
  { keys: ["↑", "↓"], description: "Navigate command history in Interactive Shell" },
  { keys: ["Tab"], description: "Autocomplete command in Interactive Shell" },
  { keys: ["↑↑↓↓←→←→BA"], description: "Trigger Spider-Sense Kali easter egg" },
] as const;

export function ShortcutsModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }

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
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcuts-modal-title"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-xl border border-[#367BF0]/40 bg-[#0A101E] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#070C18] px-5 py-3.5">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-300">
                <Keyboard className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                <span id="shortcuts-modal-title">keybindings // shadowtrace</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close keyboard shortcuts"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="divide-y divide-slate-800/70 p-4">
              {SHORTCUTS.map((item) => (
                <li
                  key={item.description}
                  className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1"
                >
                  <span className="text-sm text-slate-300">{item.description}</span>
                  <span className="flex items-center gap-1 shrink-0">
                    {item.keys.map((k) => (
                      <kbd
                        key={k}
                        className="rounded border border-slate-700 bg-[#05070D] px-2 py-0.5 font-mono text-[11px] text-cyan-300"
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
