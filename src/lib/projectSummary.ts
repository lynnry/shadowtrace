import type { ProjectItem } from "../types/portfolio";
import { sanitizeExternalUrl } from "./security";

/**
 * Builds a portable Markdown summary for a project using its verified fields.
 * Repository and demo links are included only when they pass the shared URL
 * allowlist, matching the gallery's link safeguards.
 */
export function buildProjectMarkdown(project: ProjectItem): string {
  const lines: string[] = [
    `## ${project.name}`,
    "",
    `> ${project.tagline}`,
    "",
    `**Status:** ${project.status} · **Category:** ${project.category} · **Role:** ${project.role}`,
    "",
    project.description,
  ];

  if (project.highlights.length > 0) {
    lines.push("", "### Highlights");
    for (const highlight of project.highlights) {
      lines.push(`- ${highlight}`);
    }
  }

  if (project.techStack.length > 0) {
    lines.push(
      "",
      "### Tech Stack",
      project.techStack.map((tech) => `\`${tech}\``).join(", ")
    );
  }

  const safeRepo = sanitizeExternalUrl(project.repoUrl);
  const safeDemo = sanitizeExternalUrl(project.demoUrl);
  const repoUrl = safeRepo?.startsWith("https://") ? safeRepo : null;
  const demoUrl = safeDemo?.startsWith("https://") ? safeDemo : null;
  if (repoUrl || demoUrl) {
    lines.push("", "### Links");
    if (repoUrl) lines.push(`- Repository: ${repoUrl}`);
    if (demoUrl) lines.push(`- Demo: ${demoUrl}`);
  }

  return `${lines.join("\n").trimEnd()}\n`;
}

/**
 * Builds a safe Markdown filename for a project summary.
 */
export function buildProjectSummaryFilename(project: Pick<ProjectItem, "name">): string {
  const slug = project.name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "project"}-summary.md`;
}
