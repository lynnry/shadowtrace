"use client";

import { useEffect, useState } from "react";
import { Menu, X, Terminal, Command } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { NAV_ITEMS } from "@/data/profile";
import { cn } from "@/lib/cn";
import { KaliLogo } from "./KaliLogo";

export function Navbar() {
  const [activeId, setActiveId] = useState<string>("home");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleNavClick = (id: string) => {
    setActiveId(id);
    setMobileOpen(false);
  };

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-[#05070D]/82 backdrop-blur-md border-b border-sky-400/15 shadow-[0_8px_30px_-12px_rgba(2,6,23,0.9)]"
          : "bg-transparent border-b border-transparent"
      )}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <a
          href="#home"
          onClick={() => handleNavClick("home")}
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          aria-label="Aulia Rahmania Falah — Home"
        >
          <KaliLogo />
        </a>

        {/* Desktop Nav */}
        <ul className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.filter((item) => item.id !== "resume").map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={cn(
                    "relative px-3 py-2 text-sm font-medium transition-colors rounded-md",
                    isActive
                      ? "text-cyan-300"
                      : "text-slate-300 hover:text-slate-50"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-md border border-[#367BF0]/35 bg-[#367BF0]/12"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="hidden lg:flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("shadowtrace:open-palette"))}
            aria-label="Open command palette (Ctrl+K)"
            className="inline-flex items-center gap-1.5 rounded-md border border-sky-400/20 bg-[#0D1526]/80 px-2.5 py-1.5 font-mono text-xs text-slate-300 transition-colors hover:border-[#367BF0]/60 hover:bg-[#111D35] hover:text-cyan-300"
          >
            <Command className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
            <span>Ctrl K</span>
          </button>
          <a
            href="#terminal"
            className="inline-flex items-center gap-1.5 rounded-md border border-sky-400/20 bg-[#0D1526]/80 px-3 py-1.5 font-mono text-xs text-cyan-300 transition-colors hover:border-[#367BF0]/60 hover:bg-[#111D35]"
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>shell</span>
          </a>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-sky-400/20 bg-[#0D1526]/80 text-slate-200 hover:border-[#367BF0]/50 hover:text-cyan-300 transition-colors"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Mobile Nav Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-b border-sky-400/15 bg-[#05070D]/95 backdrop-blur-xl lg:hidden"
          >
            <div className="mx-auto max-w-6xl px-4 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    className={cn(
                      "flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "border border-[#367BF0]/35 bg-[#367BF0]/12 text-cyan-300"
                        : "text-slate-300 hover:bg-[#0D1526] hover:text-slate-50"
                    )}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-slate-500">
                      $ {item.command}
                    </span>
                  </a>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  window.dispatchEvent(new CustomEvent("shadowtrace:open-palette"));
                }}
                className="mt-2 flex w-full items-center justify-between rounded-lg border border-sky-400/20 bg-[#0D1526]/80 px-3.5 py-2.5 font-mono text-xs text-slate-200"
              >
                <span className="inline-flex items-center gap-2">
                  <Command className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
                  Command Palette
                </span>
                <span className="text-slate-500">Ctrl K</span>
              </button>
              <a
                href="#terminal"
                onClick={() => handleNavClick("terminal")}
                className="mt-2 flex items-center justify-between rounded-lg border border-sky-400/20 bg-[#0D1526]/80 px-3.5 py-2.5 font-mono text-xs text-cyan-300"
              >
                <span className="inline-flex items-center gap-2">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  Interactive Terminal
                </span>
                <span className="text-slate-500">~/shell</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
