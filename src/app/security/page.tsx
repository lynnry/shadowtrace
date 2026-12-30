import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { PROFILE } from "@/data/profile";
import {
  SECURITY_CONTROLS,
  SECURITY_DISCLOSURE_PATHS,
} from "@/lib/securityPosture";
import { sanitizeExternalUrl } from "@/lib/security";

export const metadata: Metadata = {
  title: "Security Posture",
  description: `Security architecture, privacy guarantees, and responsible disclosure for ${PROFILE.name}'s Shadowtrace portfolio.`,
};

export default function SecurityPage() {
  const advisoryUrl = sanitizeExternalUrl(
    SECURITY_DISCLOSURE_PATHS.advisoryUrl
  );
  const policyUrl = sanitizeExternalUrl(SECURITY_DISCLOSURE_PATHS.policyUrl);

  return (
    <main className="relative min-h-screen bg-[#05070D] px-4 py-8 text-slate-100 sm:px-6 sm:py-12">
      <div
        className="pointer-events-none fixed inset-0 -z-10 cyber-grid opacity-35"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 -z-10 cyber-noise opacity-[0.025] mix-blend-overlay"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/#terminal"
            className="inline-flex items-center gap-2 rounded-lg border border-white/12 px-3.5 py-2 font-mono text-xs text-slate-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
            <span>Back to portfolio</span>
          </Link>
          <span className="hidden font-mono text-[11px] text-slate-500 md:inline">
            /security · static posture overview
          </span>
        </div>

        <article className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#080C16]">
          <header className="border-b border-white/[0.08] bg-[#05070D] px-6 py-7 sm:px-10 sm:py-9">
            <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#60A5FA]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Security Posture
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-slate-50 sm:text-4xl">
              Hardened by default.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
              Shadowtrace is a static-first portfolio engineered with strict
              transport headers, explicit input allowlists, local-only crypto
              utilities, and a documented disclosure path. No secret backend,
              analytics pipeline, or remote file upload is required.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 font-mono text-[10px]">
              {["strict-csp", "hsts-preload", "same-origin", "local-crypto", "rfc-9116"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded border border-white/[0.08] bg-[#080C16] px-2 py-1 text-slate-400"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>
          </header>

          <div className="grid gap-px bg-white/[0.06] sm:grid-cols-2">
            {SECURITY_CONTROLS.map((control) => (
              <section
                key={control.id}
                className="bg-[#080C16] p-6 sm:p-7"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="inline-flex items-center gap-2 font-display text-base font-medium text-slate-50">
                    <Lock
                      className="h-4 w-4 text-[#367BF0]"
                      aria-hidden="true"
                    />
                    {control.title}
                  </h2>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    {control.layer}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {control.summary}
                </p>
                <ul className="mt-4 space-y-2 text-xs leading-relaxed text-slate-400">
                  {control.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2.5">
                      <span
                        className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#367BF0]"
                        aria-hidden="true"
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <footer className="border-t border-white/[0.08] bg-[#05070D] px-6 py-6 sm:px-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="font-mono text-xs text-slate-300">
                  Disclosure manifest
                </p>
                <p className="font-mono text-[11px] text-slate-500">
                  RFC 9116 · {SECURITY_DISCLOSURE_PATHS.manifest}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <a
                  href={SECURITY_DISCLOSURE_PATHS.manifest}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 px-3.5 py-2 text-slate-300 transition-colors hover:border-white/25 hover:text-white"
                >
                  <FileText className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
                  <span>View manifest</span>
                </a>
                {advisoryUrl && (
                  <a
                    href={advisoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-3.5 py-2 text-[#05070D] transition-colors hover:bg-white"
                  >
                    <span>Report privately</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                {policyUrl && (
                  <a
                    href={policyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-400 underline decoration-white/15 underline-offset-4 transition-colors hover:text-slate-100"
                  >
                    <span>Security policy</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </footer>
        </article>
      </div>
    </main>
  );
}
