"use client";

import { useEffect, useState } from "react";
import {
  Award,
  Calendar,
  ExternalLink,
  Eye,
  FileText,
  ShieldCheck,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ACHIEVEMENTS } from "@/data/achievements";
import type { AchievementItem } from "@/types/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { isSafeLocalAssetPath, sanitizeExternalUrl } from "@/lib/security";

export function AchievementsSection() {
  const [activeCert, setActiveCert] = useState<AchievementItem | null>(null);

  useEffect(() => {
    if (!activeCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveCert(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeCert]);

  return (
    <section
      id="achievements"
      aria-label="Achievements and Certificate Vault"
      className="relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="05"
            command="vault --list certificates"
            title="Achievements &amp; Certificates"
            subtitle="Digital credential archive supporting image and PDF document previews. Placeholder entries are clearly marked until verified certificates are uploaded."
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {ACHIEVEMENTS.map((cert, idx) => (
            <Reveal key={cert.id} delay={idx * 0.05}>
              <article className="cyber-card group flex h-full flex-col overflow-hidden rounded-2xl">
                {/* Thumbnail Preview */}
                <button
                  type="button"
                  onClick={() => setActiveCert(cert)}
                  aria-label={`View certificate: ${cert.title}`}
                  className="relative aspect-[16/11] w-full overflow-hidden border-b border-sky-400/12 bg-[#070C18] text-left"
                >
                  {cert.previewType === "image" &&
                  isSafeLocalAssetPath(cert.previewSrc) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cert.previewSrc}
                      alt={`Preview of ${cert.title}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#070C18] text-slate-400">
                      <FileText className="h-10 w-10 text-[#367BF0]" aria-hidden="true" />
                      <span className="font-mono text-xs">PDF Certificate</span>
                    </div>
                  )}

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="rounded-md border border-[#367BF0]/35 bg-[#05070D]/85 px-2 py-0.5 font-mono text-[10px] text-cyan-300 backdrop-blur-md">
                      {cert.category}
                    </span>
                    {cert.isPlaceholder && (
                      <span className="rounded-md border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-200 backdrop-blur-md">
                        Placeholder
                      </span>
                    )}
                  </div>
                </button>

                {/* Metadata */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
                    <span>{cert.date}</span>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-50 leading-snug">
                    {cert.title}
                  </h3>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300/90">
                    <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{cert.issuer}</span>
                  </p>

                  <p className="mt-3 text-sm text-slate-400 leading-relaxed flex-1">
                    {cert.description}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveCert(cert)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#367BF0]/40 bg-[#367BF0]/12 px-3 py-1.5 font-mono text-xs text-cyan-200 hover:border-cyan-400/60 hover:bg-[#367BF0]/22 transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View Certificate</span>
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
                          className="inline-flex items-center gap-1 font-mono text-xs text-slate-300 hover:text-cyan-300 transition-colors"
                        >
                          <span>Verify</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="font-mono text-[11px] text-slate-500">
                          Verify link TBD
                        </span>
                      );
                    })()}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Certificate Viewer Modal (Image + PDF Support) */}
      <AnimatePresence>
        {activeCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveCert(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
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
                  <ShieldCheck className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
                  <span>vault://credential/{activeCert.id}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveCert(null)}
                  aria-label="Close certificate viewer"
                  className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="max-h-[82vh] overflow-y-auto p-6 space-y-5">
                <div className="overflow-hidden rounded-xl border border-sky-400/15 bg-[#05070D]">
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
                    className="font-display text-xl font-bold text-slate-50"
                  >
                    {activeCert.title}
                  </h3>
                  <p className="font-mono text-xs text-cyan-300">
                    {activeCert.issuer} • {activeCert.date}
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
                        className="inline-flex items-center gap-2 rounded-lg bg-[#367BF0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
                      >
                        <span>Open Credential Verification</span>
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
