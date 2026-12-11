"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, Sparkles } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const DEFAULT_RADIUS = 135;

export function SpiderPortraitTransform() {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const maskLayerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  // Mobile / accessible toggle for localized spotlight scan
  const [scanActive, setScanActive] = useState(false);

  // Imperative animation state — zero React re-renders on pointermove
  const stateRef = useRef({
    targetX: 180,
    targetY: 200,
    currentX: 180,
    currentY: 200,
    targetRadius: 0,
    currentRadius: 0,
    isHovering: false,
    rafId: 0 as number,
    running: false,
  });

  const applyMask = useCallback((x: number, y: number, radius: number) => {
    const maskEl = maskLayerRef.current;
    const ringEl = ringRef.current;
    if (!maskEl || !ringEl) return;

    maskEl.style.setProperty("--reveal-x", `${x.toFixed(1)}px`);
    maskEl.style.setProperty("--reveal-y", `${y.toFixed(1)}px`);
    maskEl.style.setProperty("--reveal-radius", `${Math.max(0, radius).toFixed(1)}px`);

    const ringScale = radius > 2 ? radius / DEFAULT_RADIUS : 0;
    ringEl.style.transform = `translate3d(${(x - DEFAULT_RADIUS).toFixed(1)}px, ${(y - DEFAULT_RADIUS).toFixed(1)}px, 0) scale(${ringScale.toFixed(3)})`;
    ringEl.style.opacity = radius > 4 ? "1" : "0";
  }, []);

  const startLoop = useCallback(() => {
    const s = stateRef.current;
    if (s.running) return;
    s.running = true;

    const step = () => {
      const ease = reducedMotion ? 1 : 0.16;
      const radiusEase = reducedMotion ? 1 : 0.14;

      s.currentX += (s.targetX - s.currentX) * ease;
      s.currentY += (s.targetY - s.currentY) * ease;
      s.currentRadius += (s.targetRadius - s.currentRadius) * radiusEase;

      applyMask(s.currentX, s.currentY, s.currentRadius);

      const dx = Math.abs(s.targetX - s.currentX);
      const dy = Math.abs(s.targetY - s.currentY);
      const dr = Math.abs(s.targetRadius - s.currentRadius);

      if (dx > 0.35 || dy > 0.35 || dr > 0.35) {
        s.rafId = requestAnimationFrame(step);
      } else {
        s.currentX = s.targetX;
        s.currentY = s.targetY;
        s.currentRadius = s.targetRadius;
        applyMask(s.currentX, s.currentY, s.currentRadius);
        s.running = false;
      }
    };

    s.rafId = requestAnimationFrame(step);
  }, [applyMask, reducedMotion]);

  useEffect(() => {
    const s = stateRef.current;
    return () => {
      if (s.rafId) cancelAnimationFrame(s.rafId);
    };
  }, []);

  // Accessible / mobile localized spotlight toggle
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const s = stateRef.current;
    if (scanActive) {
      const rect = container.getBoundingClientRect();
      s.targetX = rect.width * 0.5;
      s.targetY = rect.height * 0.4;
      s.targetRadius = Math.min(DEFAULT_RADIUS, rect.width * 0.36);
      startLoop();
    } else if (!s.isHovering) {
      s.targetRadius = 0;
      startLoop();
    }
  }, [scanActive, startLoop]);

  const updatePointerCoords = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

    const s = stateRef.current;
    if (!s.isHovering && s.currentRadius < 2) {
      // Snap initial center so mask opens cleanly under cursor
      s.currentX = x;
      s.currentY = y;
    }
    s.isHovering = true;
    s.targetX = x;
    s.targetY = y;
    s.targetRadius = Math.min(DEFAULT_RADIUS, rect.width * 0.38);
    startLoop();
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    updatePointerCoords(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updatePointerCoords(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    updatePointerCoords(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    const s = stateRef.current;
    s.isHovering = false;
    if (!scanActive) {
      s.targetRadius = 0;
      startLoop();
    }
  };

  return (
    <div className="w-full max-w-[360px] sm:max-w-[390px] space-y-3">
      {/* Interactive Portrait Frame */}
      <div
        ref={containerRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerLeave={handlePointerLeave}
        className="group relative aspect-[4/5] w-full select-none overflow-hidden rounded-2xl border border-[#367BF0]/30 bg-[#070C18] shadow-[0_0_45px_-14px_rgba(54,123,240,0.45)] touch-none cursor-crosshair"
        aria-label="Interactive portrait of Aulia Rahmania Falah. Move cursor or drag finger across the portrait to gradually reveal the Spider-Man-inspired transformation beneath the pointer."
      >
        {/* Base Layer: Original Portrait */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={PROFILE.portrait.originalSrc}
          alt={PROFILE.portrait.originalAlt}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Top Layer: Spider-Man-Inspired Transformation revealed ONLY inside feathered radial cursor mask */}
        <div
          ref={maskLayerRef}
          aria-hidden="true"
          style={
            {
              "--reveal-x": "50%",
              "--reveal-y": "40%",
              "--reveal-radius": "0px",
              maskImage:
                "radial-gradient(circle var(--reveal-radius) at var(--reveal-x) var(--reveal-y), rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 44%, rgba(0,0,0,0.36) 72%, rgba(0,0,0,0) 100%)",
              WebkitMaskImage:
                "radial-gradient(circle var(--reveal-radius) at var(--reveal-x) var(--reveal-y), rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 44%, rgba(0,0,0,0.36) 72%, rgba(0,0,0,0) 100%)",
            } as React.CSSProperties
          }
          className="pointer-events-none absolute inset-0 will-change-[mask-image]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PROFILE.portrait.transformedSrc}
            alt={PROFILE.portrait.transformedAlt}
            draggable={false}
            className="h-full w-full object-cover object-center"
          />
        </div>

        {/* Subtle crimson & electric-blue energy ring around reveal area */}
        <div
          ref={ringRef}
          aria-hidden="true"
          style={{
            width: DEFAULT_RADIUS * 2,
            height: DEFAULT_RADIUS * 2,
            opacity: 0,
            transform: "translate3d(0px, 0px, 0) scale(0)",
          }}
          className="pointer-events-none absolute top-0 left-0 rounded-full border border-rose-500/45 shadow-[0_0_28px_rgba(225,29,72,0.35),inset_0_0_24px_rgba(54,123,240,0.28)] transition-opacity duration-200 will-change-transform"
        />

        {/* Top-left telemetry badge */}
        <div className="pointer-events-none absolute top-3.5 left-3.5 flex items-center gap-1.5 rounded-md border border-sky-400/25 bg-[#05070D]/80 px-2.5 py-1 font-mono text-[10px] tracking-wider text-cyan-300 backdrop-blur-md">
          <Sparkles className="h-3 w-3 text-rose-400" aria-hidden="true" />
          <span>HOVER_OR_DRAG :: REVEAL</span>
        </div>

        {/* Subtle vignette border */}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10"
          aria-hidden="true"
        />
      </div>

      {/* Controls & Placeholder Transparency Notice */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-400/15 bg-[#0A101E]/85 px-3.5 py-2.5">
        <div className="min-w-0">
          <p className="font-mono text-[11px] text-slate-300 truncate">
            Web-Slinger Lens Mask
          </p>
          <p className="text-[11px] text-slate-500">
            Move cursor or touch-drag to transform
          </p>
        </div>

        <button
          type="button"
          onClick={() => setScanActive((prev) => !prev)}
          aria-pressed={scanActive}
          className={cn(
            "shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors",
            scanActive
              ? "border-rose-500/60 bg-rose-500/15 text-rose-200"
              : "border-[#367BF0]/35 bg-[#0D1526] text-cyan-300 hover:border-cyan-400/60"
          )}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{scanActive ? "Hide Lens" : "Peek Lens"}</span>
        </button>
      </div>

      {PROFILE.portrait.isPlaceholder && (
        <p className="rounded-lg border border-amber-400/20 bg-amber-500/5 px-3 py-2 font-mono text-[10px] leading-relaxed text-amber-200/80">
          {PROFILE.portrait.placeholderNotice}
        </p>
      )}
    </div>
  );
}
