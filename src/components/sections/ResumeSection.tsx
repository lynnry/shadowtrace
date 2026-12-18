"use client";

import { useEffect, useState } from "react";
import { Download, Eye, FileText, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { PROFILE } from "@/data/profile";
import { EXPERIENCES } from "@/data/experience";
import { PROJECTS } from "@/data/projects";
import { SKILL_CATEGORIES } from "@/data/skills";
import { ACHIEVEMENTS } from "@/data/achievements";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Reveal } from "@/components/animations/Reveal";
import { isSafeLocalAssetPath } from "@/lib/security";

const TOTAL_SKILLS = SKILL_CATEGORIES.reduce(
  (sum, cat) => sum + cat.skills.length,
  0
);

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
      className="section-divider relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading index="06" command="cv --view" title="Resume / CV" />
        </Reveal>

        <Reveal delay={0.04}>
          <SpotlightCard className="p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <h3 className="font-display text-xl font-medium text-slate-50">
                  {PROFILE.name}
                </h3>
                <p className="text-sm text-slate-400">
                  {PROFILE.education.program} — {PROFILE.education.institution}
                </p>
                <p className="font-mono text-xs text-slate-500">
                  {EXPERIENCES.length} roles · {PROJECTS.length} projects ·{" "}
                  {TOTAL_SKILLS} skills · {ACHIEVEMENTS.length} vault slots
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/25 hover:text-white"
                >
                  <Eye className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                  <span>Preview CV</span>
                </button>

                {PROFILE.cv.available &&
                isSafeLocalAssetPath(PROFILE.cv.filePath) ? (
                  <a
                    href={PROFILE.cv.filePath}
                    download
                    className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-2.5 text-sm font-medium text-[#05070D] transition-colors hover:bg-white"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download PDF</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    title={PROFILE.cv.placeholderNotice}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-[#05070D]/60 px-4 py-2.5 text-sm font-medium text-slate-500 cursor-not-allowed"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>PDF Pending</span>
                  </button>
                )}
              </div>
            </div>
          </SpotlightCard>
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
              className="w-full max-w-3xl overflow-hidden rounded-xl border border-white/12 bg-[#080C16] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#05070D] px-6 py-3.5">
                <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                  <FileText className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                  <span id="cv-preview-title">
                    cv://{PROFILE.shortName.toLowerCase().replace(/\s+/g, "-")}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close CV preview"
                  className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-slate-100 transition-colors"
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
                    className="h-[560px] w-full rounded-lg border border-white/[0.08] bg-[#05070D]"
                  />
                ) : (
                  <div className="space-y-6 rounded-lg border border-white/[0.08] bg-[#05070D] p-6">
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
