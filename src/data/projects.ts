import type { ProjectItem } from "@/types/portfolio";

/**
 * Editable draft project entries.
 * Repository URLs and live deployment links are intentionally null until confirmed
 * and supplied by the owner.
 */
export const PROJECTS: ProjectItem[] = [
  {
    id: "vibesexplain",
    name: "VibesExplain",
    tagline: "AI-powered learning application",
    description:
      "An AI-powered learning application designed to help students explore and understand concepts interactively.",
    role: "Role Pending Confirmation",
    category: "AI / Web",
    techStack: ["Web Application", "AI Learning Concept"],
    image: "/images/project-vibesexplain.svg",
    imageAlt: "Architectural preview plate for VibesExplain",
    repoUrl: null,
    demoUrl: null,
    status: "Draft / Planned",
    highlights: [
      "AI-assisted explanation workflow for learners.",
      "Repository, final role, and deployment details pending confirmation.",
    ],
    isDraft: true,
  },
  {
    id: "pocketledger",
    name: "PocketLedger",
    tagline: "Personal expense tracker for university students",
    description:
      "A Next.js personal expense tracker tailored for independent university students, focused on clear daily spending visibility and practical budgeting.",
    role: "Developer (In Progress)",
    category: "Frontend",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS"],
    image: "/images/project-pocketledger.svg",
    imageAlt: "Architectural preview plate for PocketLedger",
    repoUrl: null,
    demoUrl: null,
    status: "In Progress",
    highlights: [
      "Built with Next.js to help students track daily expenses cleanly.",
      "Currently in active development.",
    ],
    isDraft: true,
  },
  {
    id: "cybersecurity-lab-slot",
    name: "Cybersecurity Lab & Notes",
    tagline: "Upcoming security write-ups and network labs",
    description:
      "Reserved showcase archive for Kali Linux labs, networking experiments, and foundational security studies.",
    role: "Researcher (Planned)",
    category: "Cybersecurity",
    techStack: ["Kali Linux", "Linux", "Networking"],
    image: "/images/project-placeholder.svg",
    imageAlt: "Architectural archive plate for cybersecurity notes",
    repoUrl: null,
    demoUrl: null,
    status: "Draft / Planned",
    highlights: [
      "Reserved for ethical hacking labs, CTF notes, and defensive tooling.",
    ],
    isDraft: true,
  },
  {
    id: "academic-frontend-slot",
    name: "Academic & Frontend Archive",
    tagline: "Coursework and web engineering explorations",
    description:
      "Reserved archive for Informatics Engineering coursework, UI engineering prototypes, and collaborative frontend builds at ITERA.",
    role: "Developer (Planned)",
    category: "Academic",
    techStack: ["React", "TypeScript", "Tailwind CSS"],
    image: "/images/project-placeholder.svg",
    imageAlt: "Architectural archive plate for academic work",
    repoUrl: null,
    demoUrl: null,
    status: "Draft / Planned",
    highlights: [
      "Reserved for upcoming academic and frontend projects.",
    ],
    isDraft: true,
  },
];
