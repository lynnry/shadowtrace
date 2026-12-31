import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ACHIEVEMENTS } from "@/data/achievements";
import { CONTACT_EMAIL, CONTACT_LINKS } from "@/data/contact";
import { EXPERIENCES } from "@/data/experience";
import { PROFILE } from "@/data/profile";
import { PROJECTS } from "@/data/projects";
import { SKILL_CATEGORIES } from "@/data/skills";
import { CopyResumeButton } from "@/components/resume/CopyResumeButton";
import { DownloadResumeButton } from "@/components/resume/DownloadResumeButton";
import { PrintButton } from "@/components/resume/PrintButton";
import {
  buildResumeJsonFilename,
  serializeResumeJson,
} from "@/lib/resumeJson";
import {
  buildResumePlainText,
  buildResumeTextFilename,
} from "@/lib/resumeText";
import { sanitizeExternalUrl } from "@/lib/security";

export const metadata: Metadata = {
  title: "Resume",
  description: `Printable resume outline for ${PROFILE.name}, ${PROFILE.education.program} student at ${PROFILE.education.institution}.`,
};

const VERIFIED_LINKS = CONTACT_LINKS.flatMap((link) => {
  const href = sanitizeExternalUrl(link.href);
  if (!href || link.isPlaceholder) return [];
  return [{ id: link.id, label: link.label, value: link.value, href }];
});

const RESUME_PLAIN_TEXT = buildResumePlainText();
const RESUME_TEXT_FILENAME = buildResumeTextFilename(PROFILE.name);
const RESUME_JSON_TEXT = serializeResumeJson();
const RESUME_JSON_FILENAME = buildResumeJsonFilename(PROFILE.name);

export default function ResumePage() {
  return (
    <main className="resume-print-root relative min-h-screen bg-[#05070D] px-4 py-8 text-slate-100 sm:px-6 sm:py-12 print:bg-white print:p-0 print:text-black">
      <div
        className="pointer-events-none fixed inset-0 -z-10 cyber-grid opacity-35 print:hidden"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-4xl space-y-5 print:max-w-none print:space-y-0">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href="/#resume"
            className="inline-flex items-center gap-2 rounded-lg border border-white/12 px-3.5 py-2 font-mono text-xs text-slate-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
            <span>Back to portfolio</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="hidden font-mono text-[11px] text-slate-500 md:inline">
              /resume · print-ready
            </span>
            <CopyResumeButton text={RESUME_PLAIN_TEXT} />
            <DownloadResumeButton
              text={RESUME_PLAIN_TEXT}
              filename={RESUME_TEXT_FILENAME}
            />
            <DownloadResumeButton
              text={RESUME_JSON_TEXT}
              filename={RESUME_JSON_FILENAME}
              mimeType="application/json;charset=utf-8"
              label="Download JSON"
              downloadedLabel="Downloaded JSON"
            />
            <PrintButton />
          </div>
        </div>

        <article className="rounded-xl border border-white/[0.08] bg-[#080C16] p-6 sm:p-10 print:rounded-none print:border-0 print:bg-white print:p-0">
          <header className="border-b border-white/[0.08] pb-6 print:border-neutral-300">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#60A5FA] print:text-neutral-600">
                  Resume / CV
                </p>
                <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-slate-50 print:text-black">
                  {PROFILE.name}
                </h1>
                <p className="mt-1.5 text-sm text-slate-300 print:text-neutral-700">
                  {PROFILE.subtitle}
                </p>
                <p className="mt-2 font-mono text-xs text-slate-500 print:text-neutral-600">
                  {PROFILE.education.program} — {PROFILE.education.institution}
                </p>
              </div>

              <div className="space-y-1 font-mono text-[11px] text-slate-400 print:text-neutral-700 sm:text-right">
                {VERIFIED_LINKS.map((link) => (
                  <p key={link.id}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-white/15 underline-offset-4 transition-colors hover:text-slate-100 print:decoration-neutral-400"
                    >
                      {link.value}
                    </a>
                  </p>
                ))}
                {!CONTACT_EMAIL.isPlaceholder && (
                  <p>{CONTACT_EMAIL.address}</p>
                )}
              </div>
            </div>
          </header>

          <div className="mt-7 space-y-8 print:mt-5 print:space-y-5">
            <section className="space-y-2.5 break-inside-avoid">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 print:text-neutral-600">
                Profile
              </h2>
              {PROFILE.biography.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-sm leading-relaxed text-slate-300 print:text-neutral-800"
                >
                  {paragraph}
                </p>
              ))}
              <p className="border-l-2 border-[#367BF0]/60 pl-3 text-sm italic leading-relaxed text-slate-400 print:border-neutral-400 print:text-neutral-700">
                {PROFILE.philosophy}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 print:text-neutral-600">
                Experience
              </h2>
              <div className="space-y-3">
                {EXPERIENCES.map((experience) => (
                  <div
                    key={experience.id}
                    className="break-inside-avoid border-b border-white/[0.06] pb-3 last:border-0 last:pb-0 print:border-neutral-200"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="font-display text-sm font-medium text-slate-100 print:text-black">
                        {experience.position}{" "}
                        <span className="text-slate-400 print:text-neutral-600">
                          · {experience.organization}
                        </span>
                      </h3>
                      <span className="font-mono text-[10px] text-slate-500 print:text-neutral-600">
                        {experience.category} · {experience.date}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400 print:text-neutral-700">
                      {experience.description}
                    </p>
                    {experience.skills.length > 0 && (
                      <p className="mt-1.5 font-mono text-[10px] text-slate-500 print:text-neutral-600">
                        {experience.skills.join(" · ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 print:text-neutral-600">
                Projects
              </h2>
              <div className="space-y-3">
                {PROJECTS.map((project) => (
                  <div
                    key={project.id}
                    className="break-inside-avoid border-b border-white/[0.06] pb-3 last:border-0 last:pb-0 print:border-neutral-200"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="font-display text-sm font-medium text-slate-100 print:text-black">
                        {project.name}
                      </h3>
                      <span className="font-mono text-[10px] text-slate-500 print:text-neutral-600">
                        {project.status} · {project.category}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400 print:text-neutral-700">
                      {project.tagline} — {project.description}
                    </p>
                    <p className="mt-1.5 font-mono text-[10px] text-slate-500 print:text-neutral-600">
                      {project.techStack.join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-5 break-inside-avoid sm:grid-cols-2 print:grid-cols-2 print:gap-4">
              <div className="space-y-3">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 print:text-neutral-600">
                  Skills
                </h2>
                <div className="space-y-3">
                  {SKILL_CATEGORIES.map((category) => (
                    <div key={category.id}>
                      <h3 className="font-display text-sm font-medium text-slate-100 print:text-black">
                        {category.title}
                      </h3>
                      <p className="mt-0.5 text-sm leading-relaxed text-slate-400 print:text-neutral-700">
                        {category.skills
                          .map((skill) => `${skill.name} (${skill.level})`)
                          .join(", ")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 print:text-neutral-600">
                  Credentials &amp; Records
                </h2>
                <div className="space-y-3">
                  {ACHIEVEMENTS.map((certificate) => (
                    <div key={certificate.id}>
                      <h3 className="font-display text-sm font-medium text-slate-100 print:text-black">
                        {certificate.title}
                      </h3>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-500 print:text-neutral-600">
                        {certificate.issuer} · {certificate.date} ·{" "}
                        {certificate.category}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </article>
      </div>
    </main>
  );
}
