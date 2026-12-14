"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "article";
  accent?: "blue" | "cyan" | "crimson";
  showReticles?: boolean;
}

const ACCENT_RGBA = {
  blue: "rgba(54, 123, 240, 0.14)",
  cyan: "rgba(34, 211, 238, 0.13)",
  crimson: "rgba(225, 29, 72, 0.13)",
} as const;

export function SpotlightCard({
  children,
  className,
  as = "div",
  accent = "blue",
  showReticles = true,
}: SpotlightCardProps) {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const card = cardRef.current;
    const spot = spotRef.current;
    if (!card || !spot) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spot.style.background = `radial-gradient(280px circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, ${ACCENT_RGBA[accent]}, transparent 75%)`;
    spot.style.opacity = "1";
  };

  const handlePointerLeave = () => {
    const spot = spotRef.current;
    if (spot) {
      spot.style.opacity = "0";
    }
  };

  const Component = as;

  return (
    <Component
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "cyber-card group/spot relative overflow-hidden rounded-xl",
        className
      )}
    >
      {/* Pointer-tracking surface illumination */}
      <div
        ref={spotRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
      />

      {/* Precision L-shaped corner reticles */}
      {showReticles && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-40 transition-opacity duration-300 group-hover/spot:opacity-100"
        >
          <span className="absolute top-0 left-0 h-2.5 w-2.5 border-t border-l border-cyan-400/70" />
          <span className="absolute top-0 right-0 h-2.5 w-2.5 border-t border-r border-cyan-400/70" />
          <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-cyan-400/70" />
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-cyan-400/70" />
        </div>
      )}

      <div className="relative z-10 h-full">{children}</div>
    </Component>
  );
}
