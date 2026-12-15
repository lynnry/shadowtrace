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

const LEVEL_TEXT_STYLES: Record<SkillLevel, string> = {
  Comfortable: "text-[#60A5FA]",
  Familiar: "text-cyan-300",
  Learning: "text-slate-400",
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
      aria-label="Skills"
      className="section-divider relative py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="04"
            command="cat ~/skills.json"
            title="Skills"
          />
        </Reveal>

        {/* Interactive Readiness Filter Bar */}
        <Reveal
          delay={0.04}
          className="mb-6 flex flex-wrap items-center gap-1.5 font-mono text-xs"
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
                  "inline-flex items-center gap-1.5 rounded-md border px-3 py-1 transition-colors",
                  active
                    ? "border-[#367BF0]/70 bg-[#367BF0]/15 text-slate-50"
                    : "border-slate-800 bg-[#080D18] text-slate-400 hover:border-slate-700 hover:text-slate-200"
                )}
              >
                <span>{level}</span>
                <span className="text-[10px] text-slate-500">
                  {counts[level]}
                </span>
              </button>
            );
          })}
        </Reveal>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {SKILL_CATEGORIES.map((category, idx) => {
            const Icon = CATEGORY_ICONS[category.id] ?? Code2;
            const visibleSkills =
              activeLevel === "All"
                ? category.skills
                : category.skills.filter((s) => s.level === activeLevel);

            if (visibleSkills.length === 0) return null;

            return (
              <Reveal key={category.id} delay={idx * 0.04}>
                <SpotlightCard
                  accent={category.id === "cybersecurity" ? "cyan" : "blue"}
                  className="h-full p-5"
                >
                  <div className="flex h-full flex-col">
                    <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-800/80">
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className="h-4 w-4 text-[#367BF0]"
                          aria-hidden="true"
                        />
                        <h3 className="font-display text-base font-semibold text-slate-50">
                          {category.title}
                        </h3>
                      </div>
                      <span className="font-mono text-[11px] text-slate-500">
                        {visibleSkills.length}
                      </span>
                    </div>

                    <ul className="divide-y divide-slate-800/60 pt-1">
                      {visibleSkills.map((skill) => {
                        const pips = LEVEL_PIPS[skill.level];
                        return (
                          <li
                            key={skill.name}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <span className="text-sm text-slate-200">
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
                                  "w-20 text-right font-mono text-[11px]",
                                  LEVEL_TEXT_STYLES[skill.level]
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
