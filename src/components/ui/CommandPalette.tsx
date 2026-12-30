"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Command,
  CornerDownLeft,
  ExternalLink,
  FileText,
  Hash,
  Search,
  Shield,
  Terminal,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { NAV_ITEMS, PROFILE } from "@/data/profile";
import { CONTACT_LINKS } from "@/data/contact";
import { useModalA11y } from "@/hooks/useModalA11y";
import {
  PALETTE_RECENTS_STORAGE_KEY,
  addRecentPaletteId,
  parseRecentPaletteIds,
  rankPaletteItems,
} from "@/lib/paletteRanking";
import { sanitizeExternalUrl } from "@/lib/security";
import { cn } from "@/lib/cn";

interface PaletteItem {
  id: string;
  group: "Navigate" | "Workspace" | "Actions";
  label: string;
  hint: string;
  keywords?: readonly string[];
  icon: "hash" | "terminal" | "zap" | "external" | "shield" | "file";
  run: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  const closePalette = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  useModalA11y(open, panelRef, closePalette);

  useEffect(() => {
    const syncRecents = () => {
      try {
        setRecentIds(
          parseRecentPaletteIds(
            window.localStorage.getItem(PALETTE_RECENTS_STORAGE_KEY)
          )
        );
      } catch {
        // Storage may be blocked; recents simply stay in-memory.
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        syncRecents();
        setOpen((prev) => {
          if (prev) {
            setQuery("");
            setActiveIndex(0);
          }
          return !prev;
        });
      }
    };

    const onOpenEvent = () => {
      syncRecents();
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
  }, []);

  const items = useMemo<PaletteItem[]>(() => {
    const navEntries: PaletteItem[] = [
      ...NAV_ITEMS.map((item) => ({
        id: `nav-${item.id}`,
        group: "Navigate" as const,
        label: item.label,
        hint: `$ ${item.command}`,
        keywords: ["section", "jump", "go to", item.id, item.command],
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
        keywords: ["shell", "console", "zsh", "commands", "crypto"],
        icon: "terminal" as const,
        run: () => {
          document.getElementById("terminal")?.scrollIntoView({ behavior: "smooth" });
        },
      },
    ];

    const workspaceActions: PaletteItem[] = [
      {
        id: "ws-security-lab",
        group: "Workspace" as const,
        label: "Open Security Lab",
        hint: "crypto-utils · local",
        keywords: [
          "crypto",
          "vault",
          "aes",
          "hash",
          "hmac",
          "jwt",
          "url",
          "password",
          "tools",
        ],
        icon: "shield" as const,
        run: () => {
          window.dispatchEvent(
            new CustomEvent("shadowtrace:open-workspace", {
              detail: { tab: "lab" },
            })
          );
        },
      },
      {
        id: "ws-shell",
        group: "Workspace" as const,
        label: "Open Interactive Shell",
        hint: PROFILE.handle,
        keywords: ["terminal", "zsh", "console", "prompt", "transcript"],
        icon: "terminal" as const,
        run: () => {
          window.dispatchEvent(
            new CustomEvent("shadowtrace:open-workspace", {
              detail: { tab: "shell" },
            })
          );
        },
      },
      {
        id: "ws-resume-preview",
        group: "Workspace" as const,
        label: "Preview Resume Outline",
        hint: "cv --view",
        keywords: ["cv", "outline", "preview", "modal", "profile"],
        icon: "file" as const,
        run: () => {
          window.dispatchEvent(new CustomEvent("shadowtrace:open-resume-preview"));
        },
      },
      {
        id: "ws-resume-print",
        group: "Workspace" as const,
        label: "Open Printable Resume",
        hint: "/resume",
        keywords: ["cv", "print", "pdf", "download", "ats"],
        icon: "file" as const,
        run: () => {
          window.open("/resume", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "ws-security-posture",
        group: "Workspace" as const,
        label: "Open Security Posture",
        hint: "/security",
        keywords: [
          "headers",
          "csp",
          "hsts",
          "disclosure",
          "rfc 9116",
          "privacy",
          "hardening",
        ],
        icon: "shield" as const,
        run: () => {
          window.open("/security", "_blank", "noopener,noreferrer");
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
          keywords: ["social", "profile", "contact", link.platform],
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
        keywords: ["animation", "lightning", "boot", "hero", "replay"],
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
        keywords: ["help", "keyboard", "hotkeys", "bindings", "g chord"],
        icon: "terminal" as const,
        run: () => {
          window.dispatchEvent(new CustomEvent("shadowtrace:open-shortcuts"));
        },
      },
      ...externalActions,
    ];

    return [...navEntries, ...workspaceActions, ...actions];
  }, []);

  const filtered = useMemo(
    () => rankPaletteItems(items, query, recentIds),
    [items, query, recentIds]
  );

  const recentSet = useMemo(() => new Set(recentIds), [recentIds]);

  const executeItem = (item: PaletteItem | undefined) => {
    if (!item) return;
    const nextRecents = addRecentPaletteId(recentIds, item.id);
    setRecentIds(nextRecents);
    try {
      window.localStorage.setItem(
        PALETTE_RECENTS_STORAGE_KEY,
        JSON.stringify(nextRecents)
      );
    } catch {
      // Ignore storage failures; in-memory recents still work.
    }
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
        return <Terminal className="h-4 w-4 text-slate-300" aria-hidden="true" />;
      case "zap":
        return <Zap className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />;
      case "external":
        return <ExternalLink className="h-4 w-4 text-slate-400" aria-hidden="true" />;
      case "shield":
        return <Shield className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />;
      case "file":
        return <FileText className="h-4 w-4 text-slate-300" aria-hidden="true" />;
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
            ref={panelRef}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-xl border border-white/12 bg-[#080C16] shadow-2xl focus:outline-none"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-white/[0.08] bg-[#05070D] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[#367BF0]" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder={`Search sections or commands (${PROFILE.handle})...`}
                aria-label="Filter command palette actions"
                className="w-full bg-transparent font-mono text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={closePalette}
                aria-label="Close command palette"
                className="rounded-md p-1 text-slate-400 hover:bg-white/[0.06] hover:text-slate-100 transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
              {filtered.length === 0 ? (
                <p className="py-8 text-center font-mono text-xs text-slate-500">
                  No matching commands for &ldquo;{query}&rdquo;
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const selected = idx === activeIndex;
                  const previousGroup = filtered[idx - 1]?.group;
                  const showGroup = idx === 0 || previousGroup !== item.group;
                  return (
                    <Fragment key={item.id}>
                      {showGroup && (
                        <p
                          className={cn(
                            "px-3.5 pb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-600",
                            idx === 0 ? "pt-1" : "pt-3"
                          )}
                        >
                          {item.group}
                        </p>
                      )}
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => executeItem(item)}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-left transition-colors",
                          selected
                            ? "border border-white/15 bg-white/[0.06] text-slate-50"
                            : "border border-transparent text-slate-400 hover:bg-white/[0.03] hover:text-slate-200"
                        )}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          {renderIcon(item.icon)}
                          <span className="truncate text-sm font-medium">
                            {item.label}
                          </span>
                          {recentSet.has(item.id) && (
                            <span
                              title="Recently used"
                              aria-label="Recently used"
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#367BF0]"
                            />
                          )}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-slate-500">
                          {item.hint}
                        </span>
                      </button>
                    </Fragment>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between border-t border-white/[0.07] bg-[#05070D] px-4 py-2 font-mono text-[10px] text-slate-500">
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
