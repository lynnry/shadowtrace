"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ExternalLink, Layers, X } from "lucide-react";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import { AnimatePresence, motion } from "motion/react";
import { PROJECTS } from "@/data/projects";
import type { ProjectItem, ProjectStatus } from "@/types/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/cn";
import { sanitizeExternalUrl } from "@/lib/security";

const PROJECT_CATEGORIES = Array.from(
  new Set(PROJECTS.map((item) => item.category))
);

const FILTER_TABS: ReadonlyArray<"All" | ProjectItem["category"]> = [
  "All",
  ...PROJECT_CATEGORIES,
];

const STATUS_DOTS: Record<ProjectStatus, string> = {
  "In Progress": "bg-cyan-400",
  "Draft / Planned": "bg-slate-500",
  Completed: "bg-emerald-400",
};

const STATUS_STYLES: Record<ProjectStatus, string> = {
  "In Progress": "border-cyan-400/30 bg-cyan-400/8 text-cyan-200",
  "Draft / Planned": "border-white/12 bg-white/[0.03] text-slate-300",
  Completed: "border-emerald-400/30 bg-emerald-500/8 text-emerald-200",
};

export function ProjectsSection() {
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<
    "All" | ProjectItem["category"]
  >("All");

  const visibleProjects =
    activeCategory === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <section
      id="projects"
      aria-label="Projects"
      className="section-divider relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="03"
            command="ls -la ~/projects"
            title="Projects"
          />
        </Reveal>

        {/* Category Underline Tabs */}
        <Reveal
          delay={0.04}
          className="mb-8 flex flex-wrap items-center gap-5 border-b border-white/[0.07] font-mono text-xs"
        >
          {FILTER_TABS.map((category) => {
            const active = activeCategory === category;
            const count =
              category === "All"
                ? PROJECTS.length
                : PROJECTS.filter((p) => p.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={active}
                className={cn(
                  "-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2.5 transition-colors",
                  active
                    ? "border-[#367BF0] text-slate-50"
                    : "border-transparent text-slate-500 hover:text-slate-200"
                )}
              >
                <span>{category}</span>
                <span className="text-[10px] text-slate-600">{count}</span>
              </button>
            );
          })}
        </Reveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {visibleProjects.map((project, idx) => (
            <Reveal key={project.id} delay={idx * 0.04}>
              <SpotlightCard
                as="article"
                accent={project.category === "Cybersecurity" ? "cyan" : "blue"}
                className="group h-full"
              >
                <div className="flex h-full flex-col">
                  {/* Clean Unobstructed Preview Image */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/[0.07] bg-[#05070D]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-3 font-mono text-[11px] text-slate-500 mb-2">
                      <span>{project.category}</span>
                      <span className="inline-flex items-center gap-1.5 text-slate-400">
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            STATUS_DOTS[project.status]
                          )}
                          aria-hidden="true"
                        />
                        <span>{project.status}</span>
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-medium text-slate-50 group-hover:text-white transition-colors">
                      {project.name}
                    </h3>

                    <p className="mt-2 text-sm text-slate-400 leading-relaxed flex-1 line-clamp-2">
                      {project.description}
                    </p>

                    {/* Stack */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-white/[0.08] bg-[#05070D] px-2 py-0.5 font-mono text-[11px] text-slate-400"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                      <div className="flex items-center gap-3">
                        {(() => {
                          const safeRepoUrl = sanitizeExternalUrl(project.repoUrl);
                          const safeDemoUrl = sanitizeExternalUrl(project.demoUrl);
                          return (
                            <>
                              {safeRepoUrl && (
                                <a
                                  href={safeRepoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300 hover:text-white transition-colors"
                                >
                                  <GitHubIcon className="h-3.5 w-3.5" />
                                  <span>Code</span>
                                </a>
                              )}
                              {safeDemoUrl && (
                                <a
                                  href={safeDemoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300 hover:text-white transition-colors"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Demo</span>
                                </a>
                              )}
                              {!safeRepoUrl && !safeDemoUrl && (
                                <span className="font-mono text-[11px] text-slate-500">
                                  {project.tagline}
                                </span>
                              )}
                            </>
                          );
                        })()}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelected(project)}
                        className="inline-flex items-center gap-1 font-mono text-xs text-slate-200 hover:text-[#60A5FA] transition-colors shrink-0"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-xl border border-white/12 bg-[#080C16] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#05070D] px-6 py-3.5">
                <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                  <Layers className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                  <span>project://{selected.id}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close project details"
                  className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-slate-100 transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="max-h-[80vh] overflow-y-auto p-6 space-y-5">
                <div className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#05070D]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selected.image}
                    alt={selected.imageAlt}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3
                      id="project-modal-title"
                      className="font-display text-2xl font-semibold text-slate-50"
                    >
                      {selected.name}
                    </h3>
                    <p className="font-mono text-xs text-slate-400 mt-0.5">
                      {selected.role}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider",
                      STATUS_STYLES[selected.status]
                    )}
                  >
                    {selected.status}
                  </span>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  {selected.description}
                </p>

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500 mb-2">
                    Notes &amp; Highlights
                  </h4>
                  <ul className="space-y-1.5 text-sm text-slate-400">
                    {selected.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#367BF0]"
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selected.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-white/[0.08] bg-[#05070D] px-2.5 py-1 font-mono text-xs text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
