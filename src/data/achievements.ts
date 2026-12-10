import type { AchievementItem } from "@/types/portfolio";

/**
 * Editable placeholder credential entries.
 * No awards, certificate names, or verification links are fabricated.
 * Replace these slots with your verified certificates in public/certificates/.
 */
export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "cert-slot-cybersecurity",
    title: "Cybersecurity Certificate Slot (Placeholder)",
    issuer: "Issuing Institution TBD",
    date: "Date TBD",
    category: "Cybersecurity",
    description:
      "Placeholder entry for a verified cybersecurity workshop, CTF participation, or Linux/networking credential. Supports both image and PDF previews.",
    previewType: "image",
    previewSrc: "/certificates/certificate-placeholder.svg",
    credentialUrl: null,
    isPlaceholder: true,
  },
  {
    id: "cert-slot-frontend",
    title: "Frontend / Web Engineering Certificate Slot (Placeholder)",
    issuer: "Issuing Institution TBD",
    date: "Date TBD",
    category: "Frontend",
    description:
      "Placeholder entry for a verified frontend development, React/Next.js, or UI engineering certificate. Replace with your actual file in public/certificates/.",
    previewType: "image",
    previewSrc: "/certificates/certificate-placeholder.svg",
    credentialUrl: null,
    isPlaceholder: true,
  },
  {
    id: "cert-slot-organization",
    title: "Committee & Organization Certificate Slot (Placeholder)",
    issuer: "ITERA / Student Organization TBD",
    date: "Date TBD",
    category: "Organization",
    description:
      "Placeholder entry for committee, leadership, or organizational certificates (e.g., PPLK ITERA, Informatics Goes To Festival, LDOP Rising Star, or RAVEN).",
    previewType: "image",
    previewSrc: "/certificates/certificate-placeholder.svg",
    credentialUrl: null,
    isPlaceholder: true,
  },
];
