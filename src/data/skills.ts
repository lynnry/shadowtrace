import type { SkillCategory } from "@/types/portfolio";

/**
 * Editable draft skills list.
 * Adjust proficiency labels ("Comfortable" | "Familiar" | "Learning") or remove/add items
 * to accurately reflect your hands-on experience.
 */
export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "programming",
    title: "Programming",
    command: "cat skills/languages.txt",
    description:
      "Core programming languages explored across coursework and web development.",
    skills: [
      { name: "JavaScript", level: "Comfortable" },
      { name: "TypeScript", level: "Familiar" },
      { name: "Python", level: "Familiar" },
      { name: "Go", level: "Learning" },
      { name: "PHP", level: "Familiar" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend",
    command: "cat skills/frontend.txt",
    description:
      "Modern UI engineering tools for responsive, accessible, and interactive interfaces.",
    skills: [
      { name: "HTML", level: "Comfortable" },
      { name: "CSS", level: "Comfortable" },
      { name: "React", level: "Familiar" },
      { name: "Next.js", level: "Familiar" },
      { name: "Tailwind CSS", level: "Comfortable" },
    ],
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    command: "cat skills/security.txt",
    description:
      "Foundational Linux, networking, and security concepts actively studied and practiced.",
    skills: [
      { name: "Kali Linux", level: "Familiar" },
      { name: "Linux", level: "Familiar" },
      { name: "Networking Fundamentals", level: "Learning" },
      { name: "Ethical Hacking Fundamentals", level: "Learning" },
    ],
  },
  {
    id: "tools",
    title: "Tools & Databases",
    command: "cat skills/tools.txt",
    description:
      "Daily workflow utilities for version control, UI collaboration, and data storage.",
    skills: [
      { name: "Git", level: "Comfortable" },
      { name: "GitHub", level: "Comfortable" },
      { name: "VS Code", level: "Comfortable" },
      { name: "Figma", level: "Familiar" },
      { name: "MySQL / MariaDB", level: "Familiar" },
    ],
  },
];
