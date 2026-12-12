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
    value: "github.com/lynnry",
    href: "https://github.com/lynnry",
    platform: "github",
    isPlaceholder: false,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    value: "linkedin.com/in/aulia-rahmania-falah-4204ba373",
    href: "https://www.linkedin.com/in/aulia-rahmania-falah-4204ba373",
    platform: "linkedin",
    isPlaceholder: false,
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
