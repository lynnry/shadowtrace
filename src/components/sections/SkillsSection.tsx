import { Code2, Cpu, Shield, Wrench } from "lucide-react";
import { SKILL_CATEGORIES } from "@/data/skills";
import type { SkillLevel } from "@/types/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/cn";

const CATEGORY_ICONS: Record<string, typeof Code2> = {
  programming: Cpu,
  frontend: Code2,
  cybersecurity: Shield,
  tools: Wrench,
};

const LEVEL_STYLES: Record<SkillLevel, string> = {
  Comfortable: "border-[#367BF0]/45 bg-[#367BF0]/14 text-sky-200",
  Familiar: "border-cyan-400/35 bg-cyan-400/10 text-cyan-200",
  Learning: "border-slate-600/60 bg-slate-800/70 text-slate-300",
};

export function SkillsSection() {
  return (
    <section
      id="skills"
      aria-label="Technical Skills"
      className="relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="04"
            command="cat ~/skills.json"
            title="Technical Skills"
            subtitle="An honest, editable snapshot of technologies I work with and actively study—using qualitative readiness labels rather than arbitrary percentages."
          />
        </Reveal>

        {/* Qualitative Level Legend */}
        <Reveal delay={0.04} className="mb-8 flex flex-wrap items-center gap-3 text-xs font-mono">
          <span className="text-slate-500">Legend:</span>
          {(["Comfortable", "Familiar", "Learning"] as const).map((level) => (
            <span
              key={level}
              className={cn(
                "rounded-md border px-2.5 py-1 text-[11px]",
                LEVEL_STYLES[level]
              )}
            >
              {level}
            </span>
          ))}
        </Reveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {SKILL_CATEGORIES.map((category, idx) => {
            const Icon = CATEGORY_ICONS[category.id] ?? Code2;
            return (
              <Reveal key={category.id} delay={idx * 0.05}>
                <div className="cyber-card flex h-full flex-col rounded-2xl p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[11px] text-cyan-300/85">
                        $ {category.command}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-semibold text-slate-50">
                        {category.title}
                      </h3>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#367BF0]/30 bg-[#367BF0]/10 text-[#60A5FA]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
                    {category.description}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-slate-800/80 pt-5">
                    {category.skills.map((skill) => (
                      <li
                        key={skill.name}
                        className="flex items-center justify-between gap-3 rounded-lg border border-sky-400/10 bg-[#05070D]/65 px-3.5 py-2.5 transition-colors hover:border-[#367BF0]/35"
                      >
                        <span className="text-sm font-medium text-slate-200">
                          {skill.name}
                        </span>
                        <span
                          className={cn(
                            "shrink-0 rounded-md border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                            LEVEL_STYLES[skill.level]
                          )}
                        >
                          {skill.level}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
