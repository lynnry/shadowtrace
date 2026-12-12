"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, Search } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const LENS_RADIUS = 102;
const SVG_SIZE = 264;
const LENS_CENTER = 116;

export function SpiderPortraitTransform() {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const maskLayerRef = useRef<HTMLDivElement>(null);
  const lensOverlayRef = useRef<HTMLDivElement>(null);

  // Mobile / accessible toggle for localized detective magnifier inspect
  const [scanActive, setScanActive] = useState(false);

  // Imperative animation state — zero React re-renders on pointermove
  const stateRef = useRef({
    targetX: 165,
    targetY: 180,
    currentX: 165,
    currentY: 180,
    targetRadius: 0,
    currentRadius: 0,
    isHovering: false,
    rafId: 0 as number,
    running: false,
  });

  const applyMask = useCallback((x: number, y: number, radius: number) => {
    const maskEl = maskLayerRef.current;
    const lensEl = lensOverlayRef.current;
    if (!maskEl || !lensEl) return;

    if (radius <= 1.5) {
      maskEl.style.opacity = "0";
      maskEl.style.maskImage = "none";
      maskEl.style.webkitMaskImage = "none";
      lensEl.style.opacity = "0";
      lensEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(0)`;
      return;
    }

    const r = Math.max(0, radius);
    const grad = `radial-gradient(circle ${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 82%, rgba(0,0,0,0.68) 93%, rgba(0,0,0,0) 100%)`;

    maskEl.style.opacity = "1";
    maskEl.style.maskImage = grad;
    maskEl.style.webkitMaskImage = grad;

    const lensScale = r / LENS_RADIUS;
    lensEl.style.opacity = "1";
    lensEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${lensScale.toFixed(3)})`;
  }, []);

  const startLoop = useCallback(() => {
    const s = stateRef.current;
    if (s.running) return;
    s.running = true;

    const step = () => {
      const ease = reducedMotion ? 1 : 0.18;
      const radiusEase = reducedMotion ? 1 : 0.16;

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

  // Accessible / mobile localized detective magnifier toggle
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const s = stateRef.current;
    if (scanActive) {
      const rect = container.getBoundingClientRect();
      s.targetX = rect.width * 0.44;
      s.targetY = rect.height * 0.38;
      s.targetRadius = Math.min(LENS_RADIUS, rect.width * 0.31);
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
      // Snap initial center so magnifying glass opens cleanly under cursor
      s.currentX = x;
      s.currentY = y;
    }
    s.isHovering = true;
    s.targetX = x;
    s.targetY = y;
    s.targetRadius = Math.min(LENS_RADIUS, rect.width * 0.31);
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
      {/* Outer wrapper stays overflow-visible so the detective handle never clips */}
      <div className="relative">
        {/* Interactive Portrait Frame */}
        <div
          ref={containerRef}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerLeave={handlePointerLeave}
          className="group relative aspect-[4/5] w-full select-none overflow-hidden rounded-2xl border border-[#367BF0]/30 bg-[#070C18] shadow-[0_0_45px_-14px_rgba(54,123,240,0.45)] touch-none cursor-none"
          aria-label="Interactive portrait of Aulia Rahmania Falah. Move the detective magnifying glass or drag across the portrait to reveal the Spider-Man transformation inside the lens."
        >
          {/* Base Layer: Original Portrait */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PROFILE.portrait.originalSrc}
            alt={PROFILE.portrait.originalAlt}
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          {/* Top Layer: Spider-Man Transformation revealed ONLY inside the magnifying glass lens */}
          <div
            ref={maskLayerRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={PROFILE.portrait.transformedSrc}
              alt={PROFILE.portrait.transformedAlt}
              draggable={false}
              className="h-full w-full object-cover object-center"
            />
          </div>

          {/* Top-left telemetry badge */}
          <div className="pointer-events-none absolute top-3.5 left-3.5 flex items-center gap-1.5 rounded-md border border-sky-400/25 bg-[#05070D]/80 px-2.5 py-1 font-mono text-[10px] tracking-wider text-cyan-300 backdrop-blur-md">
            <Search className="h-3 w-3 text-rose-400" aria-hidden="true" />
            <span>MAGNIFY_OR_DRAG :: INSPECT</span>
          </div>

          {/* Subtle vignette border */}
          <div
            className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10"
            aria-hidden="true"
          />
        </div>

        {/* Detective Magnifying Glass Overlay (unclipped above frame) */}
        <div
          ref={lensOverlayRef}
          aria-hidden="true"
          style={{
            width: SVG_SIZE,
            height: SVG_SIZE,
            left: -LENS_CENTER,
            top: -LENS_CENTER,
            opacity: 0,
            transformOrigin: `${LENS_CENTER}px ${LENS_CENTER}px`,
            transform: "translate3d(0px, 0px, 0) scale(0)",
          }}
          className="pointer-events-none absolute z-20 will-change-transform drop-shadow-[0_12px_24px_rgba(2,6,23,0.85)]"
        >
          <svg
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
            width={SVG_SIZE}
            height={SVG_SIZE}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="detective-bezel" x1="20" y1="20" x2="210" y2="210" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#94A3B8" />
                <stop offset="35%" stopColor="#334155" />
                <stop offset="68%" stopColor="#0F172A" />
                <stop offset="100%" stopColor="#64748B" />
              </linearGradient>
              <linearGradient id="detective-handle" x1="184" y1="184" x2="254" y2="254" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="35%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#090D16" />
              </linearGradient>
              <radialGradient id="glass-glint" cx="35%" cy="30%" r="60%">
                <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.24" />
                <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#05070D" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Subtle glass tint & optical curvature inside lens */}
            <circle cx={LENS_CENTER} cy={LENS_CENTER} r={LENS_RADIUS - 2} fill="url(#glass-glint)" />

            {/* Glossy specular lens glare arc */}
            <path
              d="M 48 84 A 76 76 0 0 1 132 42"
              stroke="rgba(240, 249, 255, 0.55)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M 42 104 A 80 80 0 0 1 46 92"
              stroke="rgba(240, 249, 255, 0.45)"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Handle connector neck / ferrule at 45 deg */}
            <path
              d="M 183 183 L 198 198"
              stroke="#94A3B8"
              strokeWidth="14"
              strokeLinecap="butt"
            />
            <path
              d="M 185 185 L 196 196"
              stroke="#367BF0"
              strokeOpacity="0.45"
              strokeWidth="4"
              strokeLinecap="butt"
            />

            {/* Ergonomic detective handle */}
            <path
              d="M 197 197 L 246 246"
              stroke="url(#detective-handle)"
              strokeWidth="20"
              strokeLinecap="round"
            />
            <path
              d="M 200 194 L 247 241"
              stroke="rgba(148, 163, 184, 0.35)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Handle collar band */}
            <path
              d="M 192 204 L 204 192"
              stroke="#CBD5E1"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Outer metallic detective bezel */}
            <circle
              cx={LENS_CENTER}
              cy={LENS_CENTER}
              r={LENS_RADIUS}
              stroke="url(#detective-bezel)"
              strokeWidth="9"
            />

            {/* Electric-blue outer highlight ring */}
            <circle
              cx={LENS_CENTER}
              cy={LENS_CENTER}
              r={LENS_RADIUS + 4.5}
              stroke="#367BF0"
              strokeOpacity="0.55"
              strokeWidth="1.5"
            />

            {/* Subtle crimson inner Spider-Man accent ring */}
            <circle
              cx={LENS_CENTER}
              cy={LENS_CENTER}
              r={LENS_RADIUS - 4.5}
              stroke="#E11D48"
              strokeOpacity="0.65"
              strokeWidth="1.5"
            />

            {/* Detective reticle calibration ticks (12, 3, 6, 9 o'clock) */}
            <g stroke="#22D3EE" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round">
              <line x1={LENS_CENTER} y1={LENS_CENTER - LENS_RADIUS + 6} x2={LENS_CENTER} y2={LENS_CENTER - LENS_RADIUS + 13} />
              <line x1={LENS_CENTER} y1={LENS_CENTER + LENS_RADIUS - 13} x2={LENS_CENTER} y2={LENS_CENTER + LENS_RADIUS - 6} />
              <line x1={LENS_CENTER - LENS_RADIUS + 6} y1={LENS_CENTER} x2={LENS_CENTER - LENS_RADIUS + 13} y2={LENS_CENTER} />
              <line x1={LENS_CENTER + LENS_RADIUS - 13} y1={LENS_CENTER} x2={LENS_CENTER + LENS_RADIUS - 6} y2={LENS_CENTER} />
            </g>
          </svg>
        </div>
      </div>

      {/* Controls & Accessibility Toggle */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-400/15 bg-[#0A101E]/85 px-3.5 py-2.5">
        <div className="min-w-0">
          <p className="font-mono text-[11px] text-slate-300 truncate">
            Detective Magnifier Lens
          </p>
          <p className="text-[11px] text-slate-500">
            Move magnifying glass or touch-drag to reveal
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
          <span>{scanActive ? "Hide Magnifier" : "Peek Magnifier"}</span>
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
