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
      className="section-divider relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="08"
            command="ping aulia --connect"
            title="Get In Touch"
            subtitle="Open to discussions around frontend engineering, cybersecurity learning, student collaborations, and internship opportunities."
            align="center"
          />
        </Reveal>

        <Reveal delay={0.06}>
          <SpotlightCard className="p-6 sm:p-8">
            <div className="space-y-6">
            {/* Primary Email Copy Card */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#367BF0]/30 bg-[#05070D]/80 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#367BF0]/35 bg-[#367BF0]/12 text-cyan-300">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Direct Email{" "}
                    {CONTACT_EMAIL.isPlaceholder && (
                      <span className="text-amber-300/80">(Placeholder)</span>
                    )}
                  </p>
                  <p className="truncate font-mono text-sm sm:text-base text-slate-100">
                    {CONTACT_EMAIL.address}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-mono text-xs font-medium transition-all",
                    copied
                      ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                      : "border-[#367BF0]/45 bg-[#367BF0]/15 text-cyan-200 hover:border-cyan-400/60 hover:bg-[#367BF0]/25"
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
                      <span>Copy Email</span>
                    </>
                  )}
                </button>

                {!CONTACT_EMAIL.isPlaceholder && (
                  <a
                    href={`mailto:${CONTACT_EMAIL.address}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#367BF0] px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
                  >
                    <span>Send</span>
                  </a>
                )}
              </div>
            </div>

            {/* Platform Links */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {CONTACT_LINKS.map((item) => {
                const safeHref = sanitizeExternalUrl(item.href);
                const content = (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-sky-400/20 bg-[#0D1526] text-[#60A5FA] group-hover:border-cyan-400/50 group-hover:text-cyan-300 transition-colors">
                        {renderPlatformIcon(item.platform)}
                      </span>
                      {safeHref ? (
                        <ExternalLink
                          className="h-4 w-4 text-slate-500 group-hover:text-cyan-300 transition-colors"
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="rounded border border-amber-400/25 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-200/85">
                          Editable
                        </span>
                      )}
                    </div>
                    <div className="mt-4">
                      <p className="font-display text-sm font-semibold text-slate-100">
                        {item.label}
                      </p>
                      <p className="mt-1 truncate font-mono text-xs text-slate-400">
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
                      className="group rounded-xl border border-sky-400/15 bg-[#05070D]/65 p-4 transition-all hover:border-[#367BF0]/50 hover:bg-[#0D1526]/70"
                    >
                      {content}
                    </a>
                  );
                }

                return (
                  <div
                    key={item.id}
                    className="group rounded-xl border border-sky-400/12 bg-[#05070D]/55 p-4"
                  >
                    {content}
                  </div>
                );
              })}
            </div>

            <p className="text-center font-mono text-[11px] text-slate-500">
              Update your public email, GitHub, LinkedIn, and platform URLs in{" "}
              <span className="text-slate-300">src/data/contact.ts</span>.
            </p>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}
