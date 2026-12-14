"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Award,
  Briefcase,
  Code2,
  Download,
  Eye,
  FileText,
  FolderGit2,
  GraduationCap,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { PROFILE } from "@/data/profile";
import { EXPERIENCES } from "@/data/experience";
import { PROJECTS } from "@/data/projects";
import { SKILL_CATEGORIES } from "@/data/skills";
import { ACHIEVEMENTS } from "@/data/achievements";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { isSafeLocalAssetPath } from "@/lib/security";

export function ResumeSection() {
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewOpen]);

  return (
    <section
      id="resume"
      aria-label="Resume and Curriculum Vitae"
      className="relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="06"
            command="cv --summary"
            title="Resume / CV"
            subtitle="Structured overview of education, experience, projects, technical skills, and credentials—synchronized directly from the portfolio data modules."
          />
        </Reveal>

        <Reveal delay={0.05}>
          <div className="cyber-card rounded-2xl p-6 sm:p-8 space-y-8">
            {/* Top summary + CV Action Controls */}
            <div className="flex flex-col gap-6 border-b border-slate-800/80 pb-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2 max-w-2xl">
                <h3 className="font-display text-2xl font-bold text-slate-50">
                  {PROFILE.name}
                </h3>
                <p className="font-mono text-xs text-cyan-300">
                  {PROFILE.subtitle}
                </p>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {PROFILE.tagline}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-sky-400/30 bg-[#0D1526] px-4 py-2.5 text-sm font-semibold text-cyan-200 hover:border-cyan-400/60 hover:bg-[#111D35] transition-colors"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Preview CV</span>
                </button>

                {PROFILE.cv.available && isSafeLocalAssetPath(PROFILE.cv.filePath) ? (
                  <a
                    href={PROFILE.cv.filePath}
                    download
                    className="inline-flex items-center gap-2 rounded-lg bg-[#367BF0] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_-6px_rgba(54,123,240,0.75)] hover:bg-[#2563EB] transition-colors"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download CV</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    title={PROFILE.cv.placeholderNotice}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/70 px-4 py-2.5 text-sm font-semibold text-slate-400 cursor-not-allowed"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download CV (PDF Pending)</span>
                  </button>
                )}
              </div>
            </div>

            {!PROFILE.cv.available && (
              <div className="flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-500/6 px-4 py-3 text-xs font-mono text-amber-200/85">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                <p>{PROFILE.cv.placeholderNotice}</p>
              </div>
            )}

            {/* Structured CV Grid */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Education */}
              <div className="rounded-xl border border-sky-400/15 bg-[#05070D]/60 p-5 space-y-2">
                <h4 className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-300">
                  <GraduationCap className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                  <span>Education</span>
                </h4>
                <p className="font-display text-base font-semibold text-slate-100">
                  {PROFILE.education.program}
                </p>
                <p className="text-sm text-slate-400">
                  {PROFILE.education.institution}
                </p>
                <p className="font-mono text-xs text-slate-500">
                  {PROFILE.education.status}
                </p>
              </div>

              {/* Experience Summary */}
              <div className="rounded-xl border border-sky-400/15 bg-[#05070D]/60 p-5 space-y-2.5">
                <h4 className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-300">
                  <Briefcase className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                  <span>Experience ({EXPERIENCES.length} Draft Roles)</span>
                </h4>
                <ul className="space-y-1.5 text-sm text-slate-300">
                  {EXPERIENCES.slice(0, 4).map((exp) => (
                    <li key={exp.id} className="flex items-baseline justify-between gap-2">
                      <span className="truncate font-medium">{exp.position}</span>
                      <span className="shrink-0 font-mono text-[11px] text-slate-500">
                        {exp.organization}
                      </span>
                    </li>
                  ))}
                  {EXPERIENCES.length > 4 && (
                    <li className="font-mono text-xs text-slate-500">
                      + {EXPERIENCES.length - 4} more roles in Experience timeline
                    </li>
                  )}
                </ul>
              </div>

              {/* Projects Summary */}
              <div className="rounded-xl border border-sky-400/15 bg-[#05070D]/60 p-5 space-y-2.5">
                <h4 className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-300">
                  <FolderGit2 className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                  <span>Selected Projects</span>
                </h4>
                <ul className="space-y-1.5 text-sm text-slate-300">
                  {PROJECTS.slice(0, 3).map((proj) => (
                    <li key={proj.id} className="flex items-baseline justify-between gap-2">
                      <span className="font-medium">{proj.name}</span>
                      <span className="shrink-0 font-mono text-[11px] text-slate-500">
                        {proj.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Technical Skills & Achievements */}
              <div className="rounded-xl border border-sky-400/15 bg-[#05070D]/60 p-5 space-y-3">
                <h4 className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-300">
                  <Code2 className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                  <span>Skills &amp; Credentials</span>
                </h4>
                <div className="space-y-2 text-xs text-slate-400">
                  {SKILL_CATEGORIES.map((cat) => (
                    <p key={cat.id}>
                      <span className="font-mono text-slate-200">{cat.title}: </span>
                      {cat.skills.map((s) => s.name).join(", ")}
                    </p>
                  ))}
                </div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-500 pt-1">
                  <Award className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
                  <span>
                    {ACHIEVEMENTS.length} credential vault slot(s) configured
                  </span>
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Preview CV Modal */}
      <AnimatePresence>
        {previewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cv-preview-title"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[#367BF0]/35 bg-[#0A101E] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-sky-400/15 bg-[#070C18] px-6 py-4">
                <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
                  <FileText className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                  <span id="cv-preview-title">
                    cv://preview/{PROFILE.shortName.toLowerCase().replace(/\s+/g, "-")}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close CV preview"
                  className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="max-h-[82vh] overflow-y-auto p-6">
                {PROFILE.cv.available && isSafeLocalAssetPath(PROFILE.cv.filePath) ? (
                  <iframe
                    src={PROFILE.cv.filePath}
                    title="Curriculum Vitae PDF Preview"
                    sandbox="allow-same-origin"
                    className="h-[560px] w-full rounded-xl border border-sky-400/15 bg-[#05070D]"
                  />
                ) : (
                  <div className="space-y-6 rounded-xl border border-sky-400/15 bg-[#05070D] p-6">
                    <div className="rounded-lg border border-amber-400/25 bg-amber-500/8 p-3.5 font-mono text-xs text-amber-200/90">
                      PDF Document Not Uploaded Yet — Showing structured web resume
                      outline from local portfolio data. No fabricated credentials
                      are included.
                    </div>

                    <div className="border-b border-slate-800 pb-4">
                      <h3 className="font-display text-2xl font-bold text-slate-50">
                        {PROFILE.name}
                      </h3>
                      <p className="mt-1 text-sm text-cyan-300">
                        {PROFILE.subtitle}
                      </p>
                      <p className="mt-2 text-xs text-slate-400">
                        {PROFILE.education.program} — {PROFILE.education.institution}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-mono text-xs uppercase tracking-wider text-[#60A5FA]">
                        Experience (Draft Entries)
                      </h4>
                      <ul className="space-y-1.5 text-sm text-slate-300">
                        {EXPERIENCES.map((e) => (
                          <li key={e.id}>
                            <span className="font-medium text-slate-100">
                              {e.position}
                            </span>{" "}
                            — {e.organization}{" "}
                            <span className="font-mono text-xs text-slate-500">
                              ({e.date})
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-mono text-xs uppercase tracking-wider text-[#60A5FA]">
                        Projects (Draft Entries)
                      </h4>
                      <ul className="space-y-1.5 text-sm text-slate-300">
                        {PROJECTS.map((p) => (
                          <li key={p.id}>
                            <span className="font-medium text-slate-100">
                              {p.name}
                            </span>{" "}
                            — {p.tagline}{" "}
                            <span className="font-mono text-xs text-slate-500">
                              [{p.status}]
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
