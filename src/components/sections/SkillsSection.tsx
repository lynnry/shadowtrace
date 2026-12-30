"use client";

import { useMemo, useState } from "react";
import { Code2, Cpu, Search, Shield, Wrench, X } from "lucide-react";
import { SKILL_CATEGORIES } from "@/data/skills";
import type { SkillLevel } from "@/types/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/cn";
import {
  SKILL_LEVEL_FILTERS,
  countSkillsByLevel,
  filterSkillCategories,
  type SkillLevelFilter,
} from "@/lib/skillsFilter";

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

export function SkillsSection() {
  const [activeLevel, setActiveLevel] = useState<SkillLevelFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const counts = useMemo(() => countSkillsByLevel(SKILL_CATEGORIES), []);

  const visibleCategories = useMemo(
    () =>
      filterSkillCategories(SKILL_CATEGORIES, {
        level: activeLevel,
        query: searchQuery,
      }),
    [activeLevel, searchQuery]
  );

  const visibleSkillCount = visibleCategories.reduce(
    (total, category) => total + category.skills.length,
    0
  );

  const hasActiveFilters =
    activeLevel !== "All" || searchQuery.trim().length > 0;

  const resetFilters = () => {
    setActiveLevel("All");
    setSearchQuery("");
  };

  return (
    <section
      id="skills"
      aria-label="Skills"
      className="section-divider relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="04"
            command="cat ~/skills.json"
            title="Skills"
          />
        </Reveal>

        {/* Interactive Underline Readiness Filter Bar */}
        <Reveal
          delay={0.04}
          className="mb-5 flex flex-wrap items-center gap-5 border-b border-white/[0.07] font-mono text-xs"
        >
          {SKILL_LEVEL_FILTERS.map((level) => {
            const active = activeLevel === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setActiveLevel(level)}
                aria-pressed={active}
                className={cn(
                  "-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2.5 transition-colors",
                  active
                    ? "border-[#367BF0] text-slate-50"
                    : "border-transparent text-slate-500 hover:text-slate-200"
                )}
              >
                <span>{level}</span>
                <span className="text-[10px] text-slate-600">
                  {counts[level]}
                </span>
              </button>
            );
          })}
        </Reveal>

        {/* Skill Search + Matrix Summary */}
        <Reveal
          delay={0.05}
          className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <label className="relative block w-full sm:max-w-xs">
            <span className="sr-only">Search skills matrix</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              maxLength={80}
              placeholder="grep skills..."
              className="w-full rounded-lg border border-white/[0.08] bg-[#080C16] py-2 pl-9 pr-9 font-mono text-xs text-slate-100 placeholder:text-slate-600 transition-colors focus:border-[#367BF0]/60 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear skills search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 transition-colors hover:text-slate-200"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </label>
          <p
            aria-live="polite"
            className="font-mono text-[11px] text-slate-500"
          >
            showing {visibleSkillCount} of {counts.All} skills
            {activeLevel !== "All" ? ` · ${activeLevel}` : ""}
          </p>
        </Reveal>

        {visibleCategories.length === 0 ? (
          <div className="border-y border-white/[0.08] px-4 py-10 text-center font-mono text-xs text-slate-500">
            <p>
              No skills match the current filter
              {searchQuery.trim() ? ` for \u201c${searchQuery.trim()}\u201d` : ""}.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 text-slate-300 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white"
              >
                Reset filter
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
            {visibleCategories.map((category, idx) => {
              const Icon = CATEGORY_ICONS[category.id] ?? Code2;

              return (
                <Reveal key={category.id} delay={idx * 0.04}>
                  <div className="flex h-full flex-col border-t border-white/[0.12] pt-5">
                    <div className="flex items-center justify-between gap-3 pb-4">
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className="h-4 w-4 text-[#367BF0]"
                          aria-hidden="true"
                        />
                        <h3 className="font-display text-base font-medium text-slate-50">
                          {category.title}
                        </h3>
                      </div>
                      <span className="font-mono text-[11px] text-slate-500">
                        {category.skills.length}
                      </span>
                    </div>

                    <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                      {category.skills.map((skill) => {
                        const pips = LEVEL_PIPS[skill.level];
                        return (
                          <li
                            key={skill.name}
                            className="flex items-center justify-between gap-3 py-3"
                          >
                            <span className="text-sm text-slate-200">
                              {skill.name}
                            </span>
                            <div className="flex items-center gap-3 shrink-0">
                              <span
                                className="inline-flex items-end gap-[3px]"
                                aria-hidden="true"
                              >
                                {[1, 2, 3].map((pip) => (
                                  <span
                                    key={pip}
                                    className={cn(
                                      "w-[2px] rounded-full",
                                      pip === 1
                                        ? "h-1.5"
                                        : pip === 2
                                          ? "h-2"
                                          : "h-2.5",
                                      pip <= pips
                                        ? pips === 3
                                          ? "bg-[#367BF0]"
                                          : pips === 2
                                            ? "bg-cyan-400"
                                            : "bg-slate-400"
                                        : "bg-white/10"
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
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
