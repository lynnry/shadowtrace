import type { ProjectItem, ProjectStatus } from "../types/portfolio";

export type ProjectStatusFilter = "All" | ProjectStatus;

export interface ProjectFilterOptions {
  category?: "All" | ProjectItem["category"];
  status?: ProjectStatusFilter;
  query?: string;
}

export const PROJECT_STATUS_FILTERS: readonly ProjectStatusFilter[] = [
  "All",
  "In Progress",
  "Completed",
  "Draft / Planned",
];

/**
 * Filters projects by category, status, and multi-token keyword query across
 * name, tagline, description, role, stack, and highlights.
 */
export function filterProjects(
  projects: readonly ProjectItem[],
  options: ProjectFilterOptions = {}
): ProjectItem[] {
  const category = options.category ?? "All";
  const status = options.status ?? "All";
  const tokens = (options.query ?? "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  return projects.filter((project) => {
    if (category !== "All" && project.category !== category) return false;
    if (status !== "All" && project.status !== status) return false;
    if (tokens.length === 0) return true;

    const haystack = [
      project.name,
      project.tagline,
      project.description,
      project.role,
      project.category,
      project.status,
      ...project.techStack,
      ...project.highlights,
    ]
      .join(" ")
      .toLowerCase();

    return tokens.every((token) => haystack.includes(token));
  });
}
