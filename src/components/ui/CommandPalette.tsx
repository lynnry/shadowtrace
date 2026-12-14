"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Command,
  CornerDownLeft,
  ExternalLink,
  Hash,
  Search,
  Terminal,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { NAV_ITEMS, PROFILE } from "@/data/profile";
import { CONTACT_LINKS } from "@/data/contact";
import { sanitizeExternalUrl } from "@/lib/security";
import { cn } from "@/lib/cn";

interface PaletteItem {
  id: string;
  group: "Navigate" | "Actions";
  label: string;
  hint: string;
  icon: "hash" | "terminal" | "zap" | "external";
  run: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const closePalette = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          if (prev) {
            setQuery("");
            setActiveIndex(0);
          }
          return !prev;
        });
      } else if (e.key === "Escape") {
        closePalette();
      }
    };

    const onOpenEvent = () => {
      setQuery("");
      setActiveIndex(0);
      setOpen(true);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("shadowtrace:open-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("shadowtrace:open-palette", onOpenEvent);
    };
  }, [closePalette]);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const navEntries: PaletteItem[] = [
      ...NAV_ITEMS.map((item) => ({
        id: `nav-${item.id}`,
        group: "Navigate" as const,
        label: item.label,
        hint: `$ ${item.command}`,
        icon: "hash" as const,
        run: () => {
          document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
        },
      })),
      {
        id: "nav-terminal",
        group: "Navigate" as const,
        label: "Interactive Terminal & Crypto Lab",
        hint: "$ ./interactive-shell",
        icon: "terminal" as const,
        run: () => {
          document.getElementById("terminal")?.scrollIntoView({ behavior: "smooth" });
        },
      },
    ];

    const externalActions: PaletteItem[] = CONTACT_LINKS.flatMap((link) => {
      const safeHref = sanitizeExternalUrl(link.href);
      if (!safeHref) return [];
      return [
        {
          id: `ext-${link.id}`,
          group: "Actions" as const,
          label: `Open ${link.label}`,
          hint: link.value,
          icon: "external" as const,
          run: () => {
            window.open(safeHref, "_blank", "noopener,noreferrer");
          },
        },
      ];
    });

    const actions: PaletteItem[] = [
      {
        id: "act-replay-intro",
        group: "Actions" as const,
        label: "Replay Lightning Intro",
        hint: "GSAP boot sequence",
        icon: "zap" as const,
        run: () => {
          window.dispatchEvent(new CustomEvent("shadowtrace:replay-intro"));
        },
      },
      {
        id: "act-shortcuts",
        group: "Actions" as const,
        label: "Keyboard Shortcuts",
        hint: "Press ?",
        icon: "terminal" as const,
        run: () => {
          window.dispatchEvent(new CustomEvent("shadowtrace:open-shortcuts"));
        },
      },
      ...externalActions,
    ];

    return [...navEntries, ...actions];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  const executeItem = (item: PaletteItem | undefined) => {
    if (!item) return;
    closePalette();
    item.run();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      executeItem(filtered[activeIndex]);
    }
  };

  const renderIcon = (kind: PaletteItem["icon"]) => {
    switch (kind) {
      case "terminal":
        return <Terminal className="h-4 w-4 text-cyan-300" aria-hidden="true" />;
      case "zap":
        return <Zap className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />;
      case "external":
        return <ExternalLink className="h-4 w-4 text-slate-400" aria-hidden="true" />;
      default:
        return <Hash className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />;
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closePalette}
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/75 px-4 pt-[14vh] backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#367BF0]/40 bg-[#0A101E] shadow-[0_24px_60px_-15px_rgba(2,6,23,0.95)]"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-sky-400/15 bg-[#070C18] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[#367BF0]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder={`Search sections or commands (${PROFILE.handle})...`}
                aria-label="Filter command palette actions"
                className="w-full bg-transparent font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={closePalette}
                aria-label="Close command palette"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <p className="py-8 text-center font-mono text-xs text-slate-500">
                  No matching commands for &ldquo;{query}&rdquo;
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => executeItem(item)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors",
                        selected
                          ? "border border-[#367BF0]/45 bg-[#367BF0]/14 text-slate-50"
                          : "border border-transparent text-slate-300 hover:bg-[#0D1526]"
                      )}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        {renderIcon(item.icon)}
                        <span className="truncate text-sm font-medium">
                          {item.label}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-slate-400">
                        {item.hint}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between border-t border-slate-800/80 bg-[#070C18] px-4 py-2 font-mono text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Command className="h-3 w-3 text-[#367BF0]" aria-hidden="true" />
                <span>↑↓ navigate ·</span>
                <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                <span>run</span>
              </span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
