"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowDownRight, Download, Shield, Terminal } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { AmbientParticles } from "@/components/animations/AmbientParticles";

interface HeroSectionProps {
  portraitSlot?: ReactNode;
}

export function HeroSection({ portraitSlot }: HeroSectionProps) {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative isolate flex min-h-screen items-center overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-24"
    >
      {/* Ambient particles and controlled lighting */}
      <AmbientParticles />
      <div
        className="pointer-events-none absolute top-1/3 left-1/4 -z-10 h-72 w-72 rounded-full bg-[#367BF0]/12 blur-[110px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-1/4 right-1/4 -z-10 h-64 w-64 rounded-full bg-cyan-400/8 blur-[100px]"
        aria-hidden="true"
      />

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left: Identity & CTAs */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7 space-y-6"
        >
          {/* Terminal status pill */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#367BF0]/35 bg-[#0A101E]/90 px-4 py-1.5 font-mono text-xs text-cyan-300 shadow-[0_0_24px_-8px_rgba(54,123,240,0.6)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
            </span>
            <span>{PROFILE.handle}:~/portfolio</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">{PROFILE.education.shortInstitution}</span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl leading-[1.08]">
            Hi, I&apos;m{" "}
            <span className="bg-gradient-to-r from-[#60A5FA] via-cyan-300 to-[#367BF0] bg-clip-text text-transparent">
              {PROFILE.name}
            </span>
            .
          </h1>

          {/* Subtitle */}
          <p className="font-mono text-sm sm:text-base text-cyan-200/90 leading-relaxed">
            {PROFILE.subtitle}
          </p>

          {/* Supporting description */}
          <p className="max-w-xl text-base sm:text-lg text-slate-400 leading-relaxed">
            {PROFILE.tagline}
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-lg bg-[#367BF0] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_26px_-6px_rgba(54,123,240,0.75)] transition-all duration-200 hover:bg-[#2563EB] hover:shadow-[0_0_32px_-4px_rgba(54,123,240,0.9)]"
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
                className="inline-flex items-center gap-2 rounded-lg border border-sky-400/25 bg-[#0D1526]/80 px-6 py-3 text-sm font-semibold text-slate-100 transition-all duration-200 hover:border-cyan-400/60 hover:bg-[#111D35] hover:text-cyan-200"
              >
                <Download className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                <span>Download CV</span>
              </a>
            ) : (
              <a
                href="#resume"
                className="inline-flex items-center gap-2 rounded-lg border border-sky-400/25 bg-[#0D1526]/80 px-6 py-3 text-sm font-semibold text-slate-100 transition-all duration-200 hover:border-cyan-400/60 hover:bg-[#111D35] hover:text-cyan-200"
              >
                <Download className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                <span>Download CV</span>
              </a>
            )}
          </div>

          {/* Subtle metadata footer */}
          <div className="flex flex-wrap items-center gap-6 pt-4 text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-2">
              <Shield className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>Kali Linux &amp; Security</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              <span>Frontend Engineering</span>
            </span>
          </div>
        </motion.div>

        {/* Right: Signature Portrait Slot */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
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
