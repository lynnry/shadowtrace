"use client";

import { Check, Copy, Download, ExternalLink, Globe, Mail } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_LINKS } from "@/data/contact";
import { PROFILE } from "@/data/profile";
import { buildVcard, buildVcardFilename } from "@/lib/vcard";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/cn";
import { sanitizeExternalUrl } from "@/lib/security";

const VCARD_TEXT = buildVcard();
const VCARD_FILENAME = buildVcardFilename(PROFILE.name);

export function ContactSection() {
  const { copiedKey, copy } = useCopyToClipboard(2200);
  const copied = copiedKey === "email";

  const handleDownloadVcard = () => {
    const blob = new Blob([VCARD_TEXT], {
      type: "text/vcard;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = VCARD_FILENAME;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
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
      className="section-divider relative py-20 sm:py-24"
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
          <SpotlightCard className="overflow-hidden">
            {/* Primary Email Row */}
            <div className="flex flex-col gap-4 border-b border-white/[0.08] p-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#05070D] text-[#367BF0]">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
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
                  onClick={() => copy(CONTACT_EMAIL.address, "email")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-medium transition-colors",
                    copied
                      ? "border-emerald-400/50 bg-emerald-500/12 text-emerald-200"
                      : "border-white/12 bg-transparent text-slate-200 hover:border-white/25 hover:text-white"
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
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-3.5 py-2 font-mono text-xs font-medium text-[#05070D] hover:bg-white transition-colors"
                  >
                    <span>Send</span>
                  </a>
                )}
              </div>
            </div>

            {/* Architectural 3-Column Platform Grid */}
            <div className="grid grid-cols-1 divide-y divide-white/[0.07] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {CONTACT_LINKS.map((item) => {
                const safeHref = sanitizeExternalUrl(item.href);
                const content = (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 group-hover:text-[#367BF0] transition-colors">
                        {renderPlatformIcon(item.platform)}
                      </span>
                      {safeHref && (
                        <ExternalLink
                          className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-200 transition-colors"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="mt-5">
                      <p className="font-display text-sm font-medium text-slate-100">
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
                      className="group block p-6 transition-colors hover:bg-white/[0.02]"
                    >
                      {content}
                    </a>
                  );
                }

                return (
                  <div
                    key={item.id}
                    className="p-6 opacity-60"
                  >
                    {content}
                  </div>
                );
              })}
            </div>

            {/* Offline vCard Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] px-6 py-4 sm:px-7">
              <p className="font-mono text-[10px] leading-relaxed text-slate-500">
                Offline .vcf contact card · verified channels only
              </p>
              <button
                type="button"
                onClick={handleDownloadVcard}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-transparent px-3.5 py-2 font-mono text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:text-white"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save .vcf</span>
              </button>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}
