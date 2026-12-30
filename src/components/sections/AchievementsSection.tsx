"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  ExternalLink,
  Eye,
  FileText,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ACHIEVEMENTS } from "@/data/achievements";
import type { AchievementItem } from "@/types/portfolio";
import { useModalA11y } from "@/hooks/useModalA11y";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Reveal } from "@/components/animations/Reveal";
import { isSafeLocalAssetPath, sanitizeExternalUrl } from "@/lib/security";
import {
  ACHIEVEMENT_CATEGORY_FILTERS,
  countAchievementsByCategory,
  filterAchievements,
  type AchievementCategoryFilter,
} from "@/lib/achievementsFilter";
import { cn } from "@/lib/cn";

export function AchievementsSection() {
  const [activeCert, setActiveCert] = useState<AchievementItem | null>(null);
  const [activeCategory, setActiveCategory] =
    useState<AchievementCategoryFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const modalRef = useRef<HTMLDivElement>(null);
  const closeModal = useCallback(() => setActiveCert(null), []);

  useModalA11y(Boolean(activeCert), modalRef, closeModal);

  const counts = useMemo(
    () => countAchievementsByCategory(ACHIEVEMENTS),
    []
  );

  const visibleAchievements = useMemo(
    () =>
      filterAchievements(ACHIEVEMENTS, {
        category: activeCategory,
        query: searchQuery,
      }),
    [activeCategory, searchQuery]
  );

  const hasActiveFilters =
    activeCategory !== "All" || searchQuery.trim().length > 0;

  const resetFilters = () => {
    setActiveCategory("All");
    setSearchQuery("");
  };

  return (
    <section
      id="achievements"
      aria-label="Achievements and Certificates"
      className="section-divider relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="05"
            command="vault --list"
            title="Achievements &amp; Certificates"
          />
        </Reveal>

        {/* Vault Category Tabs */}
        <Reveal
          delay={0.04}
          className="mb-5 flex flex-wrap items-center gap-5 border-b border-white/[0.07] font-mono text-xs"
        >
          {ACHIEVEMENT_CATEGORY_FILTERS.map((category) => {
            const active = activeCategory === category;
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
                <span className="text-[10px] text-slate-600">
                  {counts[category]}
                </span>
              </button>
            );
          })}
        </Reveal>

        {/* Vault Search */}
        <Reveal delay={0.05} className="mb-8">
          <label className="relative block w-full sm:max-w-xs">
            <span className="sr-only">Search credential vault</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              maxLength={80}
              placeholder="grep vault..."
              className="w-full rounded-lg border border-white/[0.08] bg-[#080C16] py-2 pl-9 pr-9 font-mono text-xs text-slate-100 placeholder:text-slate-600 transition-colors focus:border-[#367BF0]/60 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear vault search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 transition-colors hover:text-slate-200"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </label>
        </Reveal>

        {visibleAchievements.length === 0 ? (
          <div className="border-y border-white/[0.08] px-4 py-10 text-center font-mono text-xs text-slate-500">
            <p>
              No credential records match the current filter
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
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {visibleAchievements.map((cert, idx) => (
            <Reveal key={cert.id} delay={idx * 0.04}>
              <SpotlightCard as="article" className="group h-full">
                <div className="flex h-full flex-col">
                  {/* Unobstructed Thumbnail Preview */}
                  <button
                    type="button"
                    onClick={() => setActiveCert(cert)}
                    aria-label={`View certificate: ${cert.title}`}
                    className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/[0.07] bg-[#05070D] text-left"
                  >
                    {cert.previewType === "image" &&
                    isSafeLocalAssetPath(cert.previewSrc) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cert.previewSrc}
                        alt={`Preview of ${cert.title}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#05070D] text-slate-400">
                        <FileText className="h-8 w-8 text-[#367BF0]" aria-hidden="true" />
                        <span className="font-mono text-xs">PDF</span>
                      </div>
                    )}
                  </button>

                  {/* Metadata */}
                  <div className="flex flex-1 flex-col p-5">
                    <p className="font-mono text-[11px] text-slate-500">
                      {cert.category} · {cert.date}
                    </p>

                    <h3 className="mt-1.5 font-display text-base font-medium text-slate-50 leading-snug">
                      {cert.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {cert.issuer}
                    </p>

                    <p className="mt-2.5 text-sm text-slate-400 leading-relaxed flex-1 line-clamp-2">
                      {cert.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3.5">
                      <button
                        type="button"
                        onClick={() => setActiveCert(cert)}
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-200 hover:text-[#60A5FA] transition-colors"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </button>

                      {(() => {
                        const safeCredentialUrl = sanitizeExternalUrl(
                          cert.credentialUrl
                        );
                        return safeCredentialUrl ? (
                          <a
                            href={safeCredentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-xs text-slate-300 hover:text-white transition-colors"
                          >
                            <span>Verify</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ) : null;
                      })()}
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
        )}
      </div>

      {/* Certificate Viewer Modal (Image + PDF Support) */}
      <AnimatePresence>
        {activeCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              ref={modalRef}
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl overflow-hidden rounded-xl border border-white/12 bg-[#080C16] shadow-2xl focus:outline-none"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#05070D] px-6 py-3.5">
                <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                  <ShieldCheck className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                  <span>vault://{activeCert.id}</span>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close certificate viewer"
                  className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-slate-100 transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="max-h-[82vh] overflow-y-auto p-6 space-y-5">
                <div className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#05070D]">
                  {isSafeLocalAssetPath(activeCert.previewSrc) ? (
                    activeCert.previewType === "pdf" ? (
                      <iframe
                        src={activeCert.previewSrc}
                        title={activeCert.title}
                        sandbox="allow-same-origin"
                        className="h-[460px] w-full"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={activeCert.previewSrc}
                        alt={activeCert.title}
                        className="w-full object-contain max-h-[480px]"
                      />
                    )
                  ) : (
                    <div className="flex h-60 items-center justify-center font-mono text-xs text-rose-300">
                      Invalid or unsafe credential asset path blocked.
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h3
                    id="cert-modal-title"
                    className="font-display text-xl font-semibold text-slate-50"
                  >
                    {activeCert.title}
                  </h3>
                  <p className="font-mono text-xs text-slate-400">
                    {activeCert.issuer} · {activeCert.date}
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {activeCert.description}
                  </p>
                </div>

                {(() => {
                  const safeModalCredentialUrl = sanitizeExternalUrl(
                    activeCert.credentialUrl
                  );
                  return safeModalCredentialUrl ? (
                    <div className="pt-2">
                      <a
                        href={safeModalCredentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-2 text-xs font-medium text-[#05070D] hover:bg-white transition-colors"
                      >
                        <span>Open Verification</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  ) : null;
                })()}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
