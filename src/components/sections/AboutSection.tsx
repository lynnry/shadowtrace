import { GraduationCap } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Reveal } from "@/components/animations/Reveal";

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading index="01" command="whoami" title="About" />
        </Reveal>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Unified Editorial Bio, Interests & Philosophy */}
          <Reveal className="lg:col-span-7" delay={0.04}>
            <SpotlightCard className="p-6 sm:p-8">
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400">
                  <GraduationCap
                    className="h-3.5 w-3.5 text-[#367BF0]"
                    aria-hidden="true"
                  />
                  <span className="text-slate-200">
                    {PROFILE.education.program}
                  </span>
                  <span className="text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span>{PROFILE.education.institution}</span>
                </div>

                <div className="space-y-3.5 text-slate-300 leading-relaxed text-[15px]">
                  {PROFILE.biography.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                {/* Focus Interests */}
                <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-5">
                  <span
                    id="about-heading"
                    className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500 mr-1"
                  >
                    Focus
                  </span>
                  {PROFILE.interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded border border-white/[0.08] bg-[#05070D] px-2.5 py-1 font-mono text-xs text-slate-300"
                    >
                      {interest}
                    </span>
                  ))}
                </div>

                {/* Philosophy */}
                <blockquote className="border-l border-[#367BF0]/60 pl-4 text-sm text-slate-400 leading-relaxed">
                  &ldquo;{PROFILE.philosophy}&rdquo;
                </blockquote>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Right: Clean Kali Terminal Identity Card */}
          <Reveal className="lg:col-span-5" delay={0.08}>
            <SpotlightCard accent="blue">
              <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3 font-mono text-[11px]">
                <span className="text-slate-400">
                  {PROFILE.handle}:~/profile.info
                </span>
                <span className="text-slate-600">SYS</span>
              </div>

              <div className="p-6 font-mono text-xs sm:text-[13px] space-y-4">
                <p className="text-slate-400">
                  <span className="text-[#367BF0]">$</span>{" "}
                  <span className="text-slate-200">whoami --verbose</span>
                </p>

                <dl className="space-y-3 border-t border-white/[0.07] pt-4">
                  {PROFILE.terminalCard.map((row) => (
                    <div
                      key={row.label}
                      className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3"
                    >
                      <dt className="w-28 shrink-0 text-slate-500">
                        {row.label}
                      </dt>
                      <dd className="text-slate-100">{row.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="flex items-center gap-2 border-t border-white/[0.07] pt-4 text-xs text-slate-500">
                  <span className="text-[#367BF0]">$</span>
                  <span className="inline-block h-3.5 w-1.5 bg-[#367BF0] animate-terminal-blink" />
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
