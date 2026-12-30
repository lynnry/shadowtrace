import { ACHIEVEMENTS } from "../data/achievements";
import { CONTACT_EMAIL, CONTACT_LINKS } from "../data/contact";
import { EXPERIENCES } from "../data/experience";
import { PROFILE } from "../data/profile";
import { PROJECTS } from "../data/projects";
import { SKILL_CATEGORIES } from "../data/skills";
import { sanitizeExternalUrl } from "./security";

/**
 * Builds a safe, filesystem-friendly plain-text resume filename from an owner
 * name. Diacritics are stripped and non-alphanumeric runs collapse to dashes.
 */
export function buildResumeTextFilename(ownerName: string): string {
  const slug = ownerName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "shadowtrace"}-resume.txt`;
}

/**
 * Builds an ATS-friendly plain-text resume from the same verified data modules
 * that render the visual resume route. Placeholder contact data is omitted.
 */
export function buildResumePlainText(): string {
  const lines: string[] = [
    PROFILE.name,
    PROFILE.subtitle,
    `${PROFILE.education.program} — ${PROFILE.education.institution}`,
  ];

  if (!CONTACT_EMAIL.isPlaceholder) {
    lines.push(`Email: ${CONTACT_EMAIL.address}`);
  }
  for (const link of CONTACT_LINKS) {
    if (link.isPlaceholder) continue;
    const href = sanitizeExternalUrl(link.href);
    if (href) {
      lines.push(`${link.label}: ${link.value}`);
    }
  }

  lines.push("", "PROFILE", "-------");
  lines.push(...PROFILE.biography);
  lines.push(`Philosophy: ${PROFILE.philosophy}`);

  lines.push("", "EXPERIENCE", "----------");
  for (const experience of EXPERIENCES) {
    lines.push(
      `${experience.position} — ${experience.organization} (${experience.category} · ${experience.date})`
    );
    lines.push(experience.description);
    if (experience.skills.length > 0) {
      lines.push(`Skills: ${experience.skills.join(", ")}`);
    }
    lines.push("");
  }

  lines.push("PROJECTS", "--------");
  for (const project of PROJECTS) {
    lines.push(
      `${project.name} — ${project.tagline} [${project.status} · ${project.category}]`
    );
    lines.push(project.description);
    lines.push(`Role: ${project.role}`);
    lines.push(`Stack: ${project.techStack.join(", ")}`);
    const repoUrl = sanitizeExternalUrl(project.repoUrl);
    if (repoUrl) lines.push(`Repository: ${repoUrl}`);
    const demoUrl = sanitizeExternalUrl(project.demoUrl);
    if (demoUrl) lines.push(`Demo: ${demoUrl}`);
    lines.push("");
  }

  lines.push("SKILLS", "------");
  for (const category of SKILL_CATEGORIES) {
    lines.push(
      `${category.title}: ${category.skills
        .map((skill) => `${skill.name} (${skill.level})`)
        .join(", ")}`
    );
  }

  lines.push("", "CREDENTIALS & RECORDS", "---------------------");
  for (const certificate of ACHIEVEMENTS) {
    lines.push(
      `${certificate.title} — ${certificate.issuer} (${certificate.date} · ${certificate.category})`
    );
    lines.push(certificate.description);
    const credentialUrl = sanitizeExternalUrl(certificate.credentialUrl);
    if (credentialUrl) {
      lines.push(`Credential: ${credentialUrl}`);
    }
    lines.push("");
  }

  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd()}\n`;
}
