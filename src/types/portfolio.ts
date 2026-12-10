export interface NavItem {
  id: string;
  label: string;
  command: string;
}

export interface ProfileInfo {
  name: string;
  shortName: string;
  handle: string;
  headline: string;
  subtitle: string;
  tagline: string;
  education: {
    program: string;
    institution: string;
    shortInstitution: string;
    status: string;
  };
  interests: string[];
  biography: string[];
  philosophy: string;
  terminalCard: {
    label: string;
    value: string;
  }[];
  cv: {
    available: boolean;
    filePath: string;
    lastUpdated: string;
    placeholderNotice: string;
  };
  portrait: {
    isPlaceholder: boolean;
    originalSrc: string;
    transformedSrc: string;
    originalAlt: string;
    transformedAlt: string;
    placeholderNotice: string;
  };
}

export interface ExperienceItem {
  id: string;
  position: string;
  organization: string;
  date: string;
  category: "Frontend" | "Leadership" | "Cybersecurity" | "Organization";
  description: string;
  responsibilities: string[];
  skills: string[];
  image?: string;
  certificateNote?: string;
  isDraft: boolean;
}

export type ProjectStatus = "In Progress" | "Draft / Planned" | "Completed";

export interface ProjectItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
  role: string;
  category: "AI / Web" | "Frontend" | "Cybersecurity" | "Academic";
  techStack: string[];
  image: string;
  imageAlt: string;
  repoUrl: string | null;
  demoUrl: string | null;
  status: ProjectStatus;
  highlights: string[];
  isDraft: boolean;
}

export type SkillLevel = "Comfortable" | "Familiar" | "Learning";

export interface SkillItem {
  name: string;
  level: SkillLevel;
  note?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  command: string;
  description: string;
  skills: SkillItem[];
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  category: "Cybersecurity" | "Frontend" | "Academic" | "Organization";
  description: string;
  previewType: "image" | "pdf";
  previewSrc: string;
  credentialUrl: string | null;
  isPlaceholder: boolean;
}

export interface ContactLink {
  id: string;
  label: string;
  value: string;
  href: string | null;
  platform: "github" | "linkedin" | "email" | "portfolio" | "other";
  isPlaceholder: boolean;
}
