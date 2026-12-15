"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Globe, Mail } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_LINKS } from "@/data/contact";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/cn";
import { sanitizeExternalUrl } from "@/lib/security";

export function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const renderPlatformIcon = (platform: (typeof CONTACT_LINKS)[number]["platform"]) => {
    switch (platform) {
      case "github":
        return <GitHubIcon className="h-5 w-5" />;
      case "linkedin":
        return <LinkedInIcon className="h-5 w-5" />;
      default:
        return <Globe className="h-5 w-5" aria-hidden="true" />;
    }
  };

  return (
    <section
      id="contact"
      aria-label="Contact"
      className="section-divider relative py-16 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="08"
            command="ping aulia"
            title="Contact"
            subtitle="Open to frontend engineering, cybersecurity collaborations, and internship opportunities."
            align="center"
          />
        </Reveal>

        <Reveal delay={0.05}>
          <SpotlightCard className="p-5 sm:p-6">
            <div className="space-y-5">
              {/* Primary Email Copy Row */}
              <div className="flex flex-col gap-3 rounded-xl border border-slate-800/90 bg-[#05070D]/80 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#080D18] text-[#60A5FA]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      Email
                    </p>
                    <p className="truncate font-mono text-sm text-slate-100">
                      {CONTACT_EMAIL.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-medium transition-colors",
                      copied
                        ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                        : "border-slate-700/80 bg-[#080D18] text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200"
                    )}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  {!CONTACT_EMAIL.isPlaceholder && (
                    <a
                      href={`mailto:${CONTACT_EMAIL.address}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#367BF0] px-3.5 py-2 font-mono text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
                    >
                      <span>Send</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Platform Links */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {CONTACT_LINKS.map((item) => {
                  const safeHref = sanitizeExternalUrl(item.href);
                  const content = (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#080D18] text-[#60A5FA] group-hover:border-[#367BF0]/50 group-hover:text-cyan-300 transition-colors">
                          {renderPlatformIcon(item.platform)}
                        </span>
                        {safeHref && (
                          <ExternalLink
                            className="h-3.5 w-3.5 text-slate-500 group-hover:text-cyan-300 transition-colors"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="mt-3">
                        <p className="font-display text-sm font-semibold text-slate-100">
                          {item.label}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-xs text-slate-500">
                          {item.value}
                        </p>
                      </div>
                    </>
                  );

                  if (safeHref) {
                    return (
                      <a
                        key={item.id}
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group rounded-xl border border-slate-800/80 bg-[#05070D]/65 p-4 transition-colors hover:border-[#367BF0]/50"
                      >
                        {content}
                      </a>
                    );
                  }

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-800/60 bg-[#05070D]/45 p-4 opacity-70"
                    >
                      {content}
                    </div>
                  );
                })}
              </div>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}
