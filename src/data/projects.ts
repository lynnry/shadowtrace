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
      "An AI-powered learning application designed to help students explore and understand concepts interactively. Exact role, final tech stack, repository, and live deployment will be updated once confirmed.",
    role: "Role TBD (Editable Draft)",
    category: "AI / Web",
    techStack: ["Web Application", "AI Learning Concept", "Stack TBD"],
    image: "/images/project-vibesexplain.svg",
    imageAlt: "Placeholder interface preview for VibesExplain",
    repoUrl: null,
    demoUrl: null,
    status: "Draft / Planned",
    highlights: [
      "AI-assisted explanation workflow for learners.",
      "Editable draft: replace with confirmed architecture, role, and links in src/data/projects.ts.",
    ],
    isDraft: true,
  },
  {
    id: "pocketledger",
    name: "PocketLedger",
    tagline: "Personal expense tracker for independent university students",
    description:
      "A Next.js-based personal expense tracker concept tailored for university students living independently, focusing on clear daily spending visibility and practical budgeting.",
    role: "Frontend / Fullstack Developer (In Progress)",
    category: "Frontend",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS"],
    image: "/images/project-pocketledger.svg",
    imageAlt: "Placeholder interface preview for PocketLedger",
    repoUrl: null,
    demoUrl: null,
    status: "In Progress",
    highlights: [
      "Built with Next.js to help students track daily expenses cleanly.",
      "Currently in progress — repository and live demo links will be added upon completion.",
    ],
    isDraft: true,
  },
  {
    id: "cybersecurity-lab-slot",
    name: "Cybersecurity Lab & Notes (Placeholder)",
    tagline: "Editable slot for security write-ups, CTF tools, or network labs",
    description:
      "Reserved showcase slot for upcoming Kali Linux labs, networking experiments, or cybersecurity learning projects. Replace this placeholder when ready to publish.",
    role: "Author / Researcher (Placeholder)",
    category: "Cybersecurity",
    techStack: ["Kali Linux", "Linux", "Networking"],
    image: "/images/project-placeholder.svg",
    imageAlt: "Placeholder preview for upcoming cybersecurity project",
    repoUrl: null,
    demoUrl: null,
    status: "Draft / Planned",
    highlights: [
      "Ready to showcase ethical hacking labs, CTF notes, or defensive tooling.",
    ],
    isDraft: true,
  },
  {
    id: "academic-frontend-slot",
    name: "Academic & Frontend Showcase (Placeholder)",
    tagline: "Editable slot for coursework or web engineering projects",
    description:
      "Reserved showcase slot for Informatics Engineering coursework, UI engineering prototypes, or collaborative frontend applications at ITERA.",
    role: "Developer (Placeholder)",
    category: "Academic",
    techStack: ["React", "TypeScript", "Tailwind CSS"],
    image: "/images/project-placeholder.svg",
    imageAlt: "Placeholder preview for upcoming academic or frontend project",
    repoUrl: null,
    demoUrl: null,
    status: "Draft / Planned",
    highlights: [
      "Replace with verified academic or frontend projects in src/data/projects.ts.",
    ],
    isDraft: true,
  },
];
