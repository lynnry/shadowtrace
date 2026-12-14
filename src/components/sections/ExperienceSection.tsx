"use client";

import { useState } from "react";
import { Briefcase, Calendar, ChevronDown, FileBadge2 } from "lucide-react";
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

const CATEGORY_STYLES: Record<ExperienceItem["category"], string> = {
  Frontend: "border-[#367BF0]/40 bg-[#367BF0]/12 text-sky-300",
  Cybersecurity: "border-cyan-400/40 bg-cyan-400/12 text-cyan-200",
  Leadership: "border-rose-500/35 bg-rose-500/10 text-rose-200",
  Organization: "border-slate-600/60 bg-slate-800/60 text-slate-300",
};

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
      aria-label="Experience Timeline"
      className="relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="02"
            command="history --roles"
            title="Experience"
            subtitle="Organizational, frontend engineering, project management, and cybersecurity community roles. All entries are centralized in src/data/experience.ts for easy updates."
          />
        </Reveal>

        {/* Filter bar */}
        <Reveal delay={0.05} className="mb-10 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const active = filter === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                aria-pressed={active}
                className={cn(
                  "rounded-lg border px-3.5 py-1.5 font-mono text-xs transition-all",
                  active
                    ? "border-[#367BF0]/70 bg-[#367BF0]/18 text-cyan-200 shadow-[0_0_16px_-6px_rgba(54,123,240,0.7)]"
                    : "border-sky-400/15 bg-[#0A101E]/80 text-slate-400 hover:border-sky-400/35 hover:text-slate-200"
                )}
              >
                {category}
              </button>
            );
          })}
        </Reveal>

        {/* Timeline */}
        <div className="relative pl-6 sm:pl-9">
          {/* Vertical glowing spine */}
          <div
            className="absolute top-2 bottom-2 left-2 sm:left-3 w-px bg-gradient-to-b from-[#367BF0] via-cyan-400/45 to-transparent"
            aria-hidden="true"
          />

          <div className="space-y-6">
            {filtered.map((item, idx) => {
              const isOpen = expandedId === item.id;
              return (
                <Reveal key={item.id} delay={idx * 0.04}>
                  <article className="relative">
                    {/* Timeline node */}
                    <span
                      className={cn(
                        "absolute -left-[22px] sm:-left-[30px] top-6 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 bg-[#05070D]",
                        isOpen
                          ? "border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]"
                          : "border-[#367BF0]/80"
                      )}
                      aria-hidden="true"
                    />

                    <div className="cyber-card rounded-2xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId((prev) =>
                            prev === item.id ? null : item.id
                          )
                        }
                        aria-expanded={isOpen}
                        className="w-full text-left p-5 sm:p-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                "rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                                CATEGORY_STYLES[item.category]
                              )}
                            >
                              {item.category}
                            </span>
                            {item.isDraft && (
                              <span className="rounded-md border border-amber-400/25 bg-amber-500/8 px-2 py-0.5 font-mono text-[10px] text-amber-200/85">
                                Editable Draft
                              </span>
                            )}
                          </div>

                          <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-50">
                            {item.position}
                          </h3>
                          <p className="inline-flex items-center gap-2 text-sm text-cyan-300/90 font-medium">
                            <Briefcase
                              className="h-3.5 w-3.5 text-[#367BF0]"
                              aria-hidden="true"
                            />
                            <span>{item.organization}</span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{item.date}</span>
                          </span>
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 text-slate-400 transition-transform duration-200",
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
                            transition={{ duration: 0.24, ease: "easeOut" }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-slate-800/80 px-5 pb-6 pt-4 sm:px-6 space-y-4">
                              <p className="text-sm text-slate-300 leading-relaxed">
                                {item.description}
                              </p>

                              <div>
                                <h4 className="font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-2">
                                  Responsibilities
                                </h4>
                                <ul className="space-y-1.5 text-sm text-slate-400">
                                  {item.responsibilities.map((resp, i) => (
                                    <li
                                      key={i}
                                      className="flex items-start gap-2"
                                    >
                                      <span
                                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#367BF0]"
                                        aria-hidden="true"
                                      />
                                      <span>{resp}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                <div className="flex flex-wrap gap-2">
                                  {item.skills.map((skill) => (
                                    <span
                                      key={skill}
                                      className="rounded-md border border-sky-400/18 bg-[#05070D]/80 px-2.5 py-1 font-mono text-[11px] text-slate-300"
                                    >
                                      {skill}
                                    </span>
                                  ))}
                                </div>

                                {item.certificateNote && (
                                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
                                    <FileBadge2
                                      className="h-3.5 w-3.5 text-slate-500"
                                      aria-hidden="true"
                                    />
                                    <span>{item.certificateNote}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
