import type { AchievementItem } from "@/types/portfolio";

/**
 * Editable placeholder credential entries.
 * No awards, certificate names, or verification links are fabricated.
 * Replace these slots with your verified certificates in public/certificates/.
 */
export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "cert-slot-cybersecurity",
    title: "Cybersecurity Credential Record",
    issuer: "Issuer Pending",
    date: "Pending Upload",
    category: "Cybersecurity",
    description:
      "Reserved record for a verified cybersecurity workshop, CTF participation, or Linux and networking credential.",
    previewType: "image",
    previewSrc: "/certificates/certificate-placeholder.svg",
    credentialUrl: null,
    isPlaceholder: true,
  },
  {
    id: "cert-slot-frontend",
    title: "Frontend Engineering Record",
    issuer: "Issuer Pending",
    date: "Pending Upload",
    category: "Frontend",
    description:
      "Reserved record for a verified frontend engineering, React, Next.js, or UI architecture credential.",
    previewType: "image",
    previewSrc: "/certificates/certificate-placeholder.svg",
    credentialUrl: null,
    isPlaceholder: true,
  },
  {
    id: "cert-slot-organization",
    title: "Organizational & Committee Record",
    issuer: "ITERA / Student Organization",
    date: "Pending Upload",
    category: "Organization",
    description:
      "Reserved record for verified committee, subdivision leadership, and campus community involvement.",
    previewType: "image",
    previewSrc: "/certificates/certificate-placeholder.svg",
    credentialUrl: null,
    isPlaceholder: true,
  },
];
