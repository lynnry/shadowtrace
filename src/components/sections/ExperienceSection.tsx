"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { EXPERIENCES } from "@/data/experience";
import type { ExperienceItem } from "@/types/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/cn";
import {
  filterExperiences,
  getExperienceCategoryCounts,
  type ExperienceCategoryFilter,
} from "@/lib/experienceFilter";

const AVAILABLE_CATEGORIES = Array.from(
  new Set(EXPERIENCES.map((item) => item.category))
);

const CATEGORIES: ReadonlyArray<ExperienceCategoryFilter> = [
  "All",
  ...AVAILABLE_CATEGORIES,
];

export function ExperienceSection() {
  const [filter, setFilter] = useState<ExperienceCategoryFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(
    EXPERIENCES[0]?.id ?? null
  );

  const counts = useMemo(
    () => getExperienceCategoryCounts(EXPERIENCES),
    []
  );

  const filtered = useMemo(
    () =>
      filterExperiences(EXPERIENCES, {
        category: filter,
        query: searchQuery,
      }),
    [filter, searchQuery]
  );

  const hasActiveFilters = filter !== "All" || searchQuery.trim().length > 0;

  const resetFilters = () => {
    setFilter("All");
    setSearchQuery("");
  };

  return (
    <section
      id="experience"
      aria-label="Experience"
      className="section-divider relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="02"
            command="history --roles"
            title="Experience"
          />
        </Reveal>

        {/* Minimalist Underline Category Filter */}
        <Reveal
          delay={0.04}
          className="mb-8 flex flex-wrap items-center gap-5 border-b border-white/[0.07] font-mono text-xs"
        >
          {CATEGORIES.map((category) => {
            const active = filter === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                aria-pressed={active}
                className={cn(
                  "-mb-px border-b-2 pb-2.5 transition-colors",
                  active
                    ? "border-[#367BF0] text-slate-50"
                    : "border-transparent text-slate-500 hover:text-slate-200"
                )}
              >
                <span>{category}</span>
                <span className="ml-1.5 text-[10px] text-slate-600">
                  {counts[category]}
                </span>
              </button>
            );
          })}
        </Reveal>

        {/* Ledger Search */}
        <Reveal delay={0.05} className="mb-8">
          <label className="relative block w-full sm:max-w-xs">
            <span className="sr-only">Search experience ledger</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              maxLength={80}
              placeholder="grep experience..."
              className="w-full rounded-lg border border-white/[0.08] bg-[#080C16] py-2 pl-9 pr-9 font-mono text-xs text-slate-100 placeholder:text-slate-600 transition-colors focus:border-[#367BF0]/60 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear experience search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 transition-colors hover:text-slate-200"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </label>
        </Reveal>

        {/* Open Architectural Ledger */}
        <Reveal delay={0.06}>
          {filtered.length === 0 ? (
            <div className="border-y border-white/[0.08] px-4 py-10 text-center font-mono text-xs text-slate-500">
              <p>
                No experience entries match the current filter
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
          <div className="divide-y divide-white/[0.06] border-b border-white/[0.08]">
            {filtered.map((item, idx) => {
              const isOpen = expandedId === item.id;
              return (
                <article key={item.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId((prev) =>
                        prev === item.id ? null : item.id
                      )
                    }
                    aria-expanded={isOpen}
                    className="group flex w-full flex-col gap-2 py-5 text-left transition-colors hover:bg-white/[0.015] sm:flex-row sm:items-center sm:justify-between sm:px-2"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className="hidden sm:inline font-mono text-[11px] text-slate-600 shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-base sm:text-lg font-medium text-slate-100 group-hover:text-white transition-colors">
                          {item.position}
                        </h3>
                        <p className="text-sm text-slate-400">
                          {item.organization}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-5 sm:justify-end shrink-0">
                      <span className="font-mono text-[11px] text-slate-500">
                        {item.category}
                      </span>
                      <span className="font-mono text-xs text-slate-500">
                        {item.date}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 text-slate-500 transition-transform duration-200",
                          isOpen && "rotate-180 text-[#367BF0]"
                        )}
                        aria-hidden="true"
                      />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-white/[0.05] bg-[#080C16]/70 px-4 py-5 sm:px-6 space-y-4">
                          <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
                            {item.description}
                          </p>

                          <ul className="space-y-1.5 text-sm text-slate-400">
                            {item.responsibilities.map((resp, i) => (
                              <li key={i} className="flex items-start gap-2.5">
                                <span
                                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#367BF0]"
                                  aria-hidden="true"
                                />
                                <span>{resp}</span>
                              </li>
                            ))}
                          </ul>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {item.skills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded border border-white/[0.08] bg-[#05070D] px-2 py-0.5 font-mono text-[11px] text-slate-400"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </article>
              );
            })}
          </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
