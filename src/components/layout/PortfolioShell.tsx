import type { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SectionRail } from "./SectionRail";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { BackToTopButton } from "@/components/ui/BackToTopButton";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { ShortcutsModal } from "@/components/ui/ShortcutsModal";
import { SpiderSenseToast } from "@/components/animations/SpiderSenseToast";

interface PortfolioShellProps {
  children: ReactNode;
}

export function PortfolioShell({ children }: PortfolioShellProps) {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#05070D] text-slate-100">
      {/* Skip to content link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-[#367BF0] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      {/* Subtle architectural backdrop: hairline grid + film grain + restrained zenith light */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-0 cyber-grid opacity-70" />
        <div className="absolute inset-0 cyber-noise opacity-[0.035] mix-blend-overlay" />
        <div className="absolute -top-64 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-[#367BF0]/8 blur-[130px]" />
      </div>

      <ScrollProgressBar />
      <Navbar />
      <SectionRail />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Footer />
      <BackToTopButton />
      <CommandPalette />
      <ShortcutsModal />
      <SpiderSenseToast />
    </div>
  );
}
