import type { NavItem, ProfileInfo } from "@/types/portfolio";

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", command: "./init" },
  { id: "about", label: "About", command: "whoami" },
  { id: "experience", label: "Experience", command: "history" },
  { id: "projects", label: "Projects", command: "ls projects" },
  { id: "skills", label: "Skills", command: "cat skills" },
  { id: "achievements", label: "Achievements", command: "vault" },
  { id: "resume", label: "Resume", command: "cv --view" },
  { id: "contact", label: "Contact", command: "ping" },
];

export const PROFILE: ProfileInfo = {
  name: "Aulia Rahmania Falah",
  shortName: "Aulia R. Falah",
  handle: "aulia@kali",
  headline: "Hi, I'm Aulia Rahmania Falah.",
  subtitle:
    "Informatics Engineering Student | Frontend Developer | Cybersecurity Enthusiast",
  tagline:
    "Building digital experiences, exploring technology, and learning how to make the digital world more secure.",
  education: {
    program: "Informatics Engineering",
    institution: "Institut Teknologi Sumatera (ITERA)",
    shortInstitution: "ITERA",
    status: "Undergraduate Student",
  },
  interests: [
    "Cybersecurity",
    "Frontend Development",
    "Software Engineering",
  ],
  biography: [
    "I am an Informatics Engineering student at Institut Teknologi Sumatera (ITERA) with a strong curiosity for how modern software is designed, engineered, and secured.",
    "On the frontend, I focus on crafting clean, responsive, and thoughtful interfaces. Alongside web engineering, I actively explore Linux environments, networking fundamentals, and ethical hacking concepts to understand security from the ground up.",
  ],
  philosophy:
    "Good software is both usable and resilient. I believe learning by building—while constantly questioning how systems behave under the hood—is the best way to grow as an engineer.",
  terminalCard: [
    { label: "Name", value: "Aulia Rahmania Falah" },
    { label: "Role", value: "Informatics Engineering Student" },
    { label: "Focus", value: "Cybersecurity & Frontend Development" },
    { label: "Environment", value: "Kali Linux Enthusiast" },
    { label: "Status", value: "Always Learning" },
  ],
  cv: {
    available: false,
    filePath: "/documents/Aulia-Rahmania-Falah-CV.pdf",
    lastUpdated: "Pending owner upload",
    placeholderNotice:
      "CV PDF placeholder — replace with your actual PDF at public/documents/Aulia-Rahmania-Falah-CV.pdf and set cv.available = true in src/data/profile.ts.",
  },
  portrait: {
    isPlaceholder: true,
    originalSrc: "/images/portrait-original.svg",
    transformedSrc: "/images/portrait-spiderman.svg",
    originalAlt:
      "Placeholder portrait for Aulia Rahmania Falah — replace with owner portrait photo",
    transformedAlt:
      "Original Spider-Man-inspired red-and-blue web-slinger transformation placeholder aligned with portrait",
    placeholderNotice:
      "Placeholder portrait & Spider-Man-inspired artwork active. Supply your photo and matching transformation layer in public/images/ to finalize.",
  },
};
