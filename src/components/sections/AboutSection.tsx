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
      className="relative py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading index="01" command="whoami" title="About" />
        </Reveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Unified Editorial Bio, Interests & Philosophy */}
          <Reveal className="lg:col-span-7" delay={0.04}>
            <SpotlightCard className="p-6 sm:p-7">
              <div className="space-y-5">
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

                <div className="space-y-3 text-slate-300 leading-relaxed text-[15px]">
                  {PROFILE.biography.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                {/* Focus Interests */}
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-4">
                  <span
                    id="about-heading"
                    className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mr-1"
                  >
                    Focus:
                  </span>
                  {PROFILE.interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded border border-slate-800 bg-[#05070D]/80 px-2.5 py-1 font-mono text-xs text-slate-200"
                    >
                      {interest}
                    </span>
                  ))}
                </div>

                {/* Philosophy */}
                <blockquote className="border-l-2 border-[#367BF0]/70 pl-3.5 text-sm text-slate-400 leading-relaxed">
                  &ldquo;{PROFILE.philosophy}&rdquo;
                </blockquote>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Right: Clean Kali Terminal Identity Card (no macOS traffic lights) */}
          <Reveal className="lg:col-span-5" delay={0.08}>
            <SpotlightCard accent="blue">
              <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#070C18] px-4 py-2.5 font-mono text-[11px]">
                <span className="text-slate-400">
                  {PROFILE.handle}:~/profile.info
                </span>
                <span className="text-slate-600">SYS</span>
              </div>

              <div className="p-5 sm:p-6 font-mono text-xs sm:text-[13px] space-y-4">
                <p className="text-slate-400">
                  <span className="text-[#367BF0]">└─$</span>{" "}
                  <span className="text-slate-100">whoami --verbose</span>
                </p>

                <dl className="space-y-2.5 border-t border-slate-800/80 pt-4">
                  {PROFILE.terminalCard.map((row) => (
                    <div
                      key={row.label}
                      className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3"
                    >
                      <dt className="w-28 shrink-0 text-[#60A5FA]">
                        {row.label}
                      </dt>
                      <dd className="text-slate-200">{row.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="flex items-center gap-2 border-t border-slate-800/80 pt-3.5 text-xs text-slate-500">
                  <span className="text-[#367BF0]">└─$</span>
                  <span className="inline-block h-3.5 w-2 bg-cyan-400/85 animate-terminal-blink" />
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
