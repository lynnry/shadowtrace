"use client";

import { useMemo, useState } from "react";
import { Code2, Cpu, Shield, Wrench } from "lucide-react";
import { SKILL_CATEGORIES } from "@/data/skills";
import type { SkillLevel } from "@/types/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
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
  Learning: "border-slate-700/80 bg-slate-800/70 text-slate-300",
};

const LEVEL_PIPS: Record<SkillLevel, number> = {
  Comfortable: 3,
  Familiar: 2,
  Learning: 1,
};

type LevelFilter = "All" | SkillLevel;

const FILTERS: ReadonlyArray<LevelFilter> = [
  "All",
  "Comfortable",
  "Familiar",
  "Learning",
];

export function SkillsSection() {
  const [activeLevel, setActiveLevel] = useState<LevelFilter>("All");

  const counts = useMemo(() => {
    const allSkills = SKILL_CATEGORIES.flatMap((c) => c.skills);
    return {
      All: allSkills.length,
      Comfortable: allSkills.filter((s) => s.level === "Comfortable").length,
      Familiar: allSkills.filter((s) => s.level === "Familiar").length,
      Learning: allSkills.filter((s) => s.level === "Learning").length,
    };
  }, []);

  return (
    <section
      id="skills"
      aria-label="Technical Skills"
      className="section-divider relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="04"
            command="cat ~/skills.json"
            title="Technical Skills"
            subtitle="An honest, editable snapshot of technologies I work with and actively study—filterable by qualitative readiness rather than arbitrary percentages."
          />
        </Reveal>

        {/* Interactive Readiness Filter Bar */}
        <Reveal
          delay={0.04}
          className="mb-8 flex flex-wrap items-center gap-2 font-mono text-xs"
        >
          {FILTERS.map((level) => {
            const active = activeLevel === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setActiveLevel(level)}
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 transition-all",
                  active
                    ? "border-[#367BF0]/70 bg-[#367BF0]/18 text-cyan-200"
                    : "border-slate-800 bg-[#080D18]/90 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                )}
              >
                <span>{level}</span>
                <span className="rounded bg-[#05070D]/80 px-1.5 py-0.5 text-[10px] text-slate-400">
                  {counts[level]}
                </span>
              </button>
            );
          })}
        </Reveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {SKILL_CATEGORIES.map((category, idx) => {
            const Icon = CATEGORY_ICONS[category.id] ?? Code2;
            const visibleSkills =
              activeLevel === "All"
                ? category.skills
                : category.skills.filter((s) => s.level === activeLevel);

            if (visibleSkills.length === 0) return null;

            return (
              <Reveal key={category.id} delay={idx * 0.05}>
                <SpotlightCard
                  accent={category.id === "cybersecurity" ? "cyan" : "blue"}
                  className="h-full p-6"
                >
                  <div className="flex h-full flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[11px] text-cyan-300/85">
                          $ {category.command}
                        </p>
                        <h3 className="mt-1 font-display text-xl font-semibold text-slate-50">
                          {category.title}
                        </h3>
                      </div>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#367BF0]/30 bg-[#367BF0]/10 text-[#60A5FA]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>

                    <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
                      {category.description}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-slate-800/80 pt-5">
                      {visibleSkills.map((skill) => {
                        const pips = LEVEL_PIPS[skill.level];
                        return (
                          <li
                            key={skill.name}
                            className="flex items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#05070D]/70 px-3.5 py-2.5 transition-colors hover:border-[#367BF0]/40"
                          >
                            <span className="text-sm font-medium text-slate-200">
                              {skill.name}
                            </span>
                            <div className="flex items-center gap-2.5 shrink-0">
                              <span
                                className="inline-flex items-center gap-1"
                                aria-hidden="true"
                              >
                                {[1, 2, 3].map((pip) => (
                                  <span
                                    key={pip}
                                    className={cn(
                                      "h-1.5 w-1.5 rounded-full",
                                      pip <= pips
                                        ? pips === 3
                                          ? "bg-[#367BF0]"
                                          : pips === 2
                                            ? "bg-cyan-400"
                                            : "bg-slate-400"
                                        : "bg-slate-800"
                                    )}
                                  />
                                ))}
                              </span>
                              <span
                                className={cn(
                                  "rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                                  LEVEL_STYLES[skill.level]
                                )}
                              >
                                {skill.level}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
