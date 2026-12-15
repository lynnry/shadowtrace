"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { EXPERIENCES } from "@/data/experience";
import type { ExperienceItem } from "@/types/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/cn";

const AVAILABLE_CATEGORIES = Array.from(
  new Set(EXPERIENCES.map((item) => item.category))
);

const CATEGORIES: ReadonlyArray<"All" | ExperienceItem["category"]> = [
  "All",
  ...AVAILABLE_CATEGORIES,
];

type CategoryFilter = (typeof CATEGORIES)[number];

export function ExperienceSection() {
  const [filter, setFilter] = useState<CategoryFilter>("All");
  const [expandedId, setExpandedId] = useState<string | null>(
    EXPERIENCES[0]?.id ?? null
  );

  const filtered =
    filter === "All"
      ? EXPERIENCES
      : EXPERIENCES.filter((item) => item.category === filter);

  return (
    <section
      id="experience"
      aria-label="Experience"
      className="section-divider relative py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="02"
            command="history --roles"
            title="Experience"
          />
        </Reveal>

        {/* Minimalist Category Filter */}
        <Reveal delay={0.04} className="mb-6 flex flex-wrap gap-1.5">
          {CATEGORIES.map((category) => {
            const active = filter === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                aria-pressed={active}
                className={cn(
                  "rounded-md border px-3 py-1 font-mono text-xs transition-colors",
                  active
                    ? "border-[#367BF0]/70 bg-[#367BF0]/15 text-slate-50"
                    : "border-slate-800 bg-[#080D18] text-slate-400 hover:border-slate-700 hover:text-slate-200"
                )}
              >
                {category}
              </button>
            );
          })}
        </Reveal>

        {/* Scannable Hairline Ledger */}
        <Reveal delay={0.06}>
          <div className="divide-y divide-slate-800/80 overflow-hidden rounded-xl border border-slate-800/90 bg-[#080D18]/90">
            {filtered.map((item) => {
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
                    className="flex w-full flex-col gap-2 px-5 py-4 text-left transition-colors hover:bg-[#0B1221]/80 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >
                    <div className="min-w-0">
                      <h3 className="font-display text-base sm:text-lg font-semibold text-slate-100">
                        {item.position}
                      </h3>
                      <p className="text-sm text-slate-400">
                        {item.organization}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end shrink-0">
                      <span className="font-mono text-[11px] text-cyan-300/80">
                        {item.category}
                      </span>
                      <span className="font-mono text-xs text-slate-500">
                        {item.date}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 text-slate-500 transition-transform duration-200",
                          isOpen && "rotate-180 text-cyan-300"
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
                        <div className="border-t border-slate-800/60 bg-[#05070D]/55 px-5 py-4 sm:px-6 space-y-3.5">
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {item.description}
                          </p>

                          <ul className="space-y-1 text-sm text-slate-400">
                            {item.responsibilities.map((resp, i) => (
                              <li key={i} className="flex items-start gap-2">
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
                                className="rounded border border-slate-800 bg-[#080D18] px-2 py-0.5 font-mono text-[11px] text-slate-300"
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
        </Reveal>
      </div>
    </section>
  );
}
