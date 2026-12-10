import type { ContactLink } from "@/types/portfolio";

/**
 * Editable contact channels.
 * Replace placeholder values and set isPlaceholder: false with your chosen public links.
 * No personal email or profile URLs are fabricated here.
 */
export const CONTACT_EMAIL = {
  address: "your.email@example.com",
  isPlaceholder: true,
};

export const CONTACT_LINKS: ContactLink[] = [
  {
    id: "github",
    label: "GitHub",
    value: "github.com/your-username (Editable)",
    href: null,
    platform: "github",
    isPlaceholder: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    value: "linkedin.com/in/your-profile (Editable)",
    href: null,
    platform: "linkedin",
    isPlaceholder: true,
  },
  {
    id: "other-platform",
    label: "Cybersecurity / CTF Profile",
    value: "TryHackMe / HackTheBox / Portfolio Link (Editable)",
    href: null,
    platform: "other",
    isPlaceholder: true,
  },
];
