"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowDownRight, Download } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { AmbientParticles } from "@/components/animations/AmbientParticles";
import { CipherText } from "@/components/animations/CipherText";

interface HeroSectionProps {
  portraitSlot?: ReactNode;
}

const TELEMETRY_SPECS = [
  { key: "INSTITUTION", value: "ITERA" },
  { key: "DISCIPLINE", value: "Informatics Eng." },
  { key: "FOCUS", value: "Frontend & Sec" },
  { key: "ENVIRONMENT", value: "Kali Linux" },
] as const;

export function HeroSection({ portraitSlot }: HeroSectionProps) {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative isolate flex min-h-[calc(100vh-1rem)] items-center overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-20"
    >
      {/* Subtle architectural corner marks */}
      <AmbientParticles />

      {/* Architectural hairline divider */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/[0.06]"
        aria-hidden="true"
      />

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        {/* Left: Editorial Identity, CTAs & Telemetry Strip */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7 space-y-6"
        >
          {/* Minimal monospace identity handle */}
          <p className="font-mono text-xs text-slate-500">
            <span className="text-[#367BF0]">$</span>{" "}
            <CipherText
              text={`${PROFILE.handle}:~/portfolio`}
              className="text-slate-300"
            />
          </p>

          {/* Crisp Editorial Headline */}
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-500">
              Hi, I&apos;m
            </p>
            <h1 className="font-display text-4xl font-semibold tracking-[-0.035em] text-slate-50 sm:text-5xl lg:text-[3.6rem] leading-[1.03]">
              {PROFILE.name}
              <span className="text-[#367BF0]">.</span>
            </h1>
          </div>

          {/* Subtitle */}
          <p className="font-mono text-xs sm:text-[13px] text-slate-300/90 leading-relaxed">
            {PROFILE.subtitle}
          </p>

          {/* Supporting description */}
          <p className="max-w-lg text-[15px] sm:text-base text-slate-400 leading-relaxed">
            {PROFILE.tagline}
          </p>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-lg bg-slate-50 px-5 py-2.5 text-sm font-medium text-[#05070D] transition-colors hover:bg-white"
            >
              <span>Explore My Work</span>
              <ArrowDownRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>

            {PROFILE.cv.available ? (
              <a
                href={PROFILE.cv.filePath}
                download
                className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-transparent px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/25 hover:text-white"
              >
                <Download className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                <span>Download CV</span>
              </a>
            ) : (
              <a
                href="#resume"
                className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-transparent px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/25 hover:text-white"
              >
                <Download className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                <span>Download CV</span>
              </a>
            )}
          </div>

          {/* Minimalist Hairline Spec Row */}
          <dl className="grid grid-cols-2 gap-y-4 gap-x-6 border-t border-white/[0.07] pt-6 sm:grid-cols-4">
            {TELEMETRY_SPECS.map((spec) => (
              <div key={spec.key} className="space-y-1">
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
                  {spec.key}
                </dt>
                <dd className="font-mono text-xs text-slate-200 truncate">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        </motion.div>

        {/* Right: Signature Portrait Slot */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 flex justify-center lg:justify-end"
        >
          {portraitSlot ?? (
            <div className="cyber-card flex aspect-[4/5] w-full max-w-sm items-center justify-center rounded-2xl p-6 text-center font-mono text-xs text-slate-400">
              Interactive Portrait Module
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
