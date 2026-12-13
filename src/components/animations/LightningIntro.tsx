"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const SESSION_KEY = "shadowtrace_intro_seen";

const BOOT_LINES = [
  { prefix: "[ 0.004 ]", text: "booting shadowtrace://kali-env ..." },
  { prefix: "[ 0.128 ]", text: "verifying subject :: Aulia Rahmania Falah" },
  { prefix: "[ 0.240 ]", text: "initializing electric-blue interface [OK]" },
];

export function LightningIntro() {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const boltGroupRef = useRef<SVGGElement>(null);
  const mainBoltRef = useRef<SVGPathElement>(null);
  const branchBoltRef = useRef<SVGPathElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (reducedMotion) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") {
        return;
      }
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // sessionStorage may be unavailable in restricted contexts
    }

    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const onReplay = () => setVisible(true);
    window.addEventListener("shadowtrace:replay-intro", onReplay);
    return () => window.removeEventListener("shadowtrace:replay-intro", onReplay);
  }, [reducedMotion]);

  useEffect(() => {
    if (!visible || reducedMotion) return;

    const overlay = overlayRef.current;
    const flash = flashRef.current;
    const boltGroup = boltGroupRef.current;
    const mainBolt = mainBoltRef.current;
    const branchBolt = branchBoltRef.current;
    const linesContainer = linesRef.current;

    if (!overlay || !flash || !boltGroup || !mainBolt || !branchBolt || !linesContainer) {
      return;
    }

    gsap.set(overlay, { opacity: 1 });

    const mainLength = mainBolt.getTotalLength();
    const branchLength = branchBolt.getTotalLength();

    gsap.set(mainBolt, {
      strokeDasharray: mainLength,
      strokeDashoffset: mainLength,
    });
    gsap.set(branchBolt, {
      strokeDasharray: branchLength,
      strokeDashoffset: branchLength,
    });
    gsap.set(boltGroup, { opacity: 0 });
    gsap.set(flash, { opacity: 0 });

    const lineNodes = Array.from(linesContainer.children);
    gsap.set(lineNodes, { opacity: 0, x: -10 });

    const tl = gsap.timeline({
      onComplete: () => setVisible(false),
    });

    tl.to(lineNodes, {
      opacity: 1,
      x: 0,
      duration: 0.22,
      stagger: 0.16,
      ease: "power2.out",
    })
      .to(boltGroup, { opacity: 1, duration: 0.04 }, "+=0.14")
      .to(
        mainBolt,
        { strokeDashoffset: 0, duration: 0.18, ease: "power4.in" },
        "<"
      )
      .to(
        branchBolt,
        { strokeDashoffset: 0, duration: 0.14, ease: "power3.in" },
        "-=0.1"
      )
      .to(flash, { opacity: 0.65, duration: 0.06, ease: "power2.in" }, "-=0.04")
      .to(flash, { opacity: 0.12, duration: 0.07 })
      .to(flash, { opacity: 0.48, duration: 0.05 })
      .to([flash, boltGroup], { opacity: 0, duration: 0.28, ease: "power2.out" })
      .to(
        overlay,
        {
          opacity: 0,
          duration: 0.45,
          ease: "power3.inOut",
        },
        "-=0.12"
      );

    tlRef.current = tl;

    return () => {
      tl.kill();
    };
  }, [visible, reducedMotion]);

  if (!visible || reducedMotion) {
    return null;
  }

  const handleSkip = () => {
    tlRef.current?.kill();
    setVisible(false);
  };

  return (
    <div
      ref={overlayRef}
      role="presentation"
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#05070D] overflow-hidden"
    >
      {/* Subtle grid */}
      <div className="absolute inset-0 cyber-grid opacity-30" />

      {/* Electric blue/white flash layer */}
      <div
        ref={flashRef}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(224,242,254,0.85),rgba(54,123,240,0.45)_38%,rgba(5,7,13,0)_74%)]"
      />

      {/* Electric lightning SVG */}
      <svg
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <filter id="lightning-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g ref={boltGroupRef} filter="url(#lightning-glow)">
          <path
            ref={mainBoltRef}
            d="M425 0 L398 118 L434 146 L372 276 L414 302 L346 462 L392 486 L360 600"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            ref={branchBoltRef}
            d="M398 118 L478 188 L452 246 M372 276 L296 340 L318 392"
            fill="none"
            stroke="#367BF0"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>

      {/* Terminal initialization lines */}
      <div className="relative z-10 w-full max-w-md px-6">
        <div
          ref={linesRef}
          className="space-y-2 rounded-xl border border-[#367BF0]/25 bg-[#0A101E]/85 p-5 font-mono text-xs sm:text-sm backdrop-blur-md"
        >
          {BOOT_LINES.map((line) => (
            <p key={line.prefix} className="flex items-start gap-2.5 text-slate-300">
              <span className="shrink-0 text-[#367BF0]">{line.prefix}</span>
              <span>{line.text}</span>
            </p>
          ))}
        </div>
      </div>

      {/* Skip control */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute right-5 bottom-5 z-20 rounded-md border border-slate-700/70 bg-[#0A101E]/80 px-3 py-1.5 font-mono text-xs text-slate-400 transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
      >
        skip_intro →
      </button>
    </div>
  );
}
