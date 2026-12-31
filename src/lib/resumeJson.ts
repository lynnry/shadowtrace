import { ACHIEVEMENTS } from "../data/achievements";
import { CONTACT_EMAIL, CONTACT_LINKS } from "../data/contact";
import { EXPERIENCES } from "../data/experience";
import { PROFILE } from "../data/profile";
import { PROJECTS } from "../data/projects";
import { SKILL_CATEGORIES } from "../data/skills";
import type { SkillLevel } from "../types/portfolio";
import { buildResumeTextFilename } from "./resumeText";
import { sanitizeExternalUrl } from "./security";

export interface JsonResumeProfile {
  network: string;
  username?: string;
  url: string;
}

export interface JsonResumeBasics {
  name: string;
  label: string;
  email?: string;
  summary: string;
  profiles: JsonResumeProfile[];
}

export interface JsonResumeWork {
  name: string;
  position: string;
  summary: string;
  highlights: string[];
  keywords: string[];
}

export interface JsonResumeProject {
  name: string;
  description: string;
  highlights: string[];
  keywords: string[];
  roles: string[];
  type: string;
  url?: string;
}

export interface JsonResumeSkill {
  name: string;
  level: SkillLevel;
  keywords: string[];
}

export interface JsonResumeEducation {
  institution: string;
  area: string;
  studyType: string;
}

export interface JsonResumeCertificate {
  name: string;
  date: string;
  issuer: string;
  url?: string;
}

export interface JsonResume {
  $schema: string;
  basics: JsonResumeBasics;
  work: JsonResumeWork[];
  projects: JsonResumeProject[];
  skills: JsonResumeSkill[];
  education: JsonResumeEducation[];
  certificates: JsonResumeCertificate[];
}

const JSON_RESUME_SCHEMA =
  "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json";

const LEVEL_RANK: Record<SkillLevel, number> = {
  Comfortable: 3,
  Familiar: 2,
  Learning: 1,
};

function deriveUsername(url: string): string | undefined {
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split("/").filter(Boolean);
    const last = segments.at(-1);
    return last ? decodeURIComponent(last) : undefined;
  } catch {
    return undefined;
  }
}

function highestLevel(levels: readonly SkillLevel[]): SkillLevel {
  let highest: SkillLevel = "Learning";
  for (const level of levels) {
    if (LEVEL_RANK[level] > LEVEL_RANK[highest]) {
      highest = level;
    }
  }
  return highest;
}

/**
 * Builds a JSON Resume (v1.0.0 schema) document exclusively from the typed
 * portfolio data modules. Placeholder contact details and unsafe URLs are
 * omitted so the export never fabricates personal information.
 */
export function buildResumeJson(): JsonResume {
  const profiles: JsonResumeProfile[] = CONTACT_LINKS.flatMap((link) => {
    if (link.isPlaceholder) return [];
    const href = sanitizeExternalUrl(link.href);
    if (!href || !href.startsWith("https://")) return [];
    const username = deriveUsername(href);
    return [
      {
        network: link.label,
        ...(username ? { username } : {}),
        url: href,
      },
    ];
  });

  const basics: JsonResumeBasics = {
    name: PROFILE.name,
    label: PROFILE.subtitle,
    ...(!CONTACT_EMAIL.isPlaceholder
      ? { email: CONTACT_EMAIL.address }
      : {}),
    summary: `${PROFILE.biography.join(" ")} ${PROFILE.philosophy}`,
    profiles,
  };

  const work: JsonResumeWork[] = EXPERIENCES.map((experience) => ({
    name: experience.organization,
    position: experience.position,
    summary: experience.description,
    highlights: [...experience.responsibilities],
    keywords: [...experience.skills],
  }));

  const projects: JsonResumeProject[] = PROJECTS.map((project) => {
    const url =
      sanitizeExternalUrl(project.repoUrl) ??
      sanitizeExternalUrl(project.demoUrl) ??
      undefined;
    return {
      name: project.name,
      description: `${project.tagline} — ${project.description}`,
      highlights: [...project.highlights],
      keywords: [...project.techStack],
      roles: [project.role],
      type: project.category,
      ...(url ? { url } : {}),
    };
  });

  const skills: JsonResumeSkill[] = SKILL_CATEGORIES.map((category) => ({
    name: category.title,
    level: highestLevel(category.skills.map((skill) => skill.level)),
    keywords: category.skills.map((skill) => skill.name),
  }));

  const education: JsonResumeEducation[] = [
    {
      institution: PROFILE.education.institution,
      area: PROFILE.education.program,
      studyType: PROFILE.education.status,
    },
  ];

  const certificates: JsonResumeCertificate[] = ACHIEVEMENTS.map(
    (certificate) => {
      const url = sanitizeExternalUrl(certificate.credentialUrl);
      return {
        name: certificate.title,
        date: certificate.date,
        issuer: certificate.issuer,
        ...(url ? { url } : {}),
      };
    }
  );

  return {
    $schema: JSON_RESUME_SCHEMA,
    basics,
    work,
    projects,
    skills,
    education,
    certificates,
  };
}

/**
 * Serializes the JSON Resume document with two-space indentation and a
 * trailing newline for clean diffs and downloads.
 */
export function serializeResumeJson(): string {
  return `${JSON.stringify(buildResumeJson(), null, 2)}\n`;
}

/**
 * Builds a safe JSON Resume filename derived from the owner's name.
 */
export function buildResumeJsonFilename(ownerName: string): string {
  return buildResumeTextFilename(ownerName).replace(/\.txt$/, ".json");
}
