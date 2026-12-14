import { BookOpen, Code2, GraduationCap, Shield } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Reveal } from "@/components/animations/Reveal";

const INTEREST_ICONS = [Shield, Code2, BookOpen];

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="01"
            command="whoami"
            title="About Me"
            subtitle="Background, academic focus, and the principles guiding my work in frontend engineering and cybersecurity."
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Biography, Education, Interests & Philosophy */}
          <Reveal className="lg:col-span-7 space-y-6" delay={0.05}>
            <SpotlightCard className="p-6 sm:p-8">
              <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-cyan-300">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#367BF0]/30 bg-[#367BF0]/10 px-2.5 py-1">
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{PROFILE.education.program}</span>
                </span>
                <span className="text-slate-400">
                  {PROFILE.education.institution}
                </span>
              </div>

              <div className="space-y-4 text-slate-300 leading-relaxed text-base">
                {PROFILE.biography.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {/* Focus Interests */}
              <div className="pt-2">
                <h3
                  id="about-heading"
                  className="font-mono text-xs uppercase tracking-[0.18em] text-slate-400 mb-3"
                >
                  Core Interests
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {PROFILE.interests.map((interest, idx) => {
                    const Icon = INTEREST_ICONS[idx % INTEREST_ICONS.length];
                    return (
                      <span
                        key={interest}
                        className="inline-flex items-center gap-2 rounded-lg border border-sky-400/20 bg-[#05070D]/70 px-3.5 py-2 text-sm text-slate-200"
                      >
                        <Icon
                          className="h-4 w-4 text-[#367BF0]"
                          aria-hidden="true"
                        />
                        <span>{interest}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
              </div>
            </SpotlightCard>

            {/* Personal Technology Philosophy */}
            <SpotlightCard accent="cyan" className="p-6 border-l-2 border-l-cyan-400/70">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300 mb-2">
                Technology Philosophy
              </p>
              <blockquote className="text-sm sm:text-base text-slate-300 leading-relaxed italic">
                &ldquo;{PROFILE.philosophy}&rdquo;
              </blockquote>
            </SpotlightCard>
          </Reveal>

          {/* Right: Terminal Identity Card */}
          <Reveal className="lg:col-span-5" delay={0.12}>
            <SpotlightCard accent="blue">
              {/* Terminal Window Bar */}
              <div className="flex items-center justify-between border-b border-sky-400/15 bg-[#070C18] px-4 py-3">
                <div className="flex items-center gap-2" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  {PROFILE.handle}:~/profile.info
                </span>
                <span className="w-8" aria-hidden="true" />
              </div>

              {/* Terminal Content */}
              <div className="p-6 font-mono text-xs sm:text-sm space-y-4">
                <p className="text-slate-400">
                  <span className="text-[#367BF0]">┌──(</span>
                  <span className="text-cyan-300">{PROFILE.handle}</span>
                  <span className="text-[#367BF0]">)-[</span>
                  <span className="text-slate-200">~</span>
                  <span className="text-[#367BF0]">]</span>
                  <br />
                  <span className="text-[#367BF0]">└─$</span>{" "}
                  <span className="text-slate-100">whoami --verbose</span>
                </p>

                <dl className="space-y-3 border-t border-slate-800/80 pt-4">
                  {PROFILE.terminalCard.map((row) => (
                    <div
                      key={row.label}
                      className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3"
                    >
                      <dt className="w-28 shrink-0 text-[#60A5FA]">
                        {row.label}:
                      </dt>
                      <dd className="text-slate-200">{row.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="flex items-center gap-2 border-t border-slate-800/80 pt-4 text-xs text-slate-500">
                  <span className="text-[#367BF0]">└─$</span>
                  <span className="inline-block h-4 w-2 bg-cyan-400/90 animate-terminal-blink" />
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
