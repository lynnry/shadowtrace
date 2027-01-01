import { CONTACT_EMAIL, CONTACT_LINKS } from "../data/contact";
import { PROFILE } from "../data/profile";
import { sanitizeExternalUrl } from "./security";

function escapeVcardValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/**
 * Builds a vCard 4.0 contact card using only verified profile data. Placeholder
 * contact channels are omitted, and external links must pass the shared
 * HTTPS/mailto allowlist before being included.
 */
export function buildVcard(): string {
  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:4.0",
    "PRODID:-//Shadowtrace//Portfolio Contact//EN",
    `FN:${escapeVcardValue(PROFILE.name)}`,
    `N:;${escapeVcardValue(PROFILE.name)};;;`,
    `NICKNAME:${escapeVcardValue(PROFILE.shortName)}`,
    `TITLE:${escapeVcardValue(PROFILE.subtitle)}`,
    `ORG:${escapeVcardValue(PROFILE.education.institution)}`,
    `NOTE:${escapeVcardValue(PROFILE.tagline)}`,
  ];

  if (!CONTACT_EMAIL.isPlaceholder && CONTACT_EMAIL.address) {
    lines.push(`EMAIL;TYPE=work:${escapeVcardValue(CONTACT_EMAIL.address)}`);
  }

  for (const link of CONTACT_LINKS) {
    if (link.isPlaceholder) continue;
    const href = sanitizeExternalUrl(link.href);
    if (!href || !href.startsWith("https://")) continue;
    const type = link.platform.replace(/[^a-z0-9-]/gi, "").toLowerCase() || "other";
    lines.push(`URL;TYPE=${type}:${escapeVcardValue(href)}`);
  }

  lines.push("END:VCARD");
  return `${lines.join("\r\n")}\r\n`;
}

/**
 * Builds a safe .vcf filename derived from the owner's name.
 */
export function buildVcardFilename(ownerName: string): string {
  const slug = ownerName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "shadowtrace"}-contact.vcf`;
}
