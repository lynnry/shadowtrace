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

export type ProjectSortOption = "default" | "name" | "status" | "stack";

export const PROJECT_SORT_OPTIONS: readonly ProjectSortOption[] = [
  "default",
  "name",
  "status",
  "stack",
];

const STATUS_SORT_ORDER: Record<ProjectStatus, number> = {
  Completed: 0,
  "In Progress": 1,
  "Draft / Planned": 2,
};

function compareByName(a: ProjectItem, b: ProjectItem): number {
  return a.name.localeCompare(b.name, "en", { sensitivity: "base" });
}

/**
 * Returns a sorted copy of the project list. The default order is preserved,
 * while name/status/stack sorts fall back to a case-insensitive name tie-break.
 */
export function sortProjects(
  projects: readonly ProjectItem[],
  sort: ProjectSortOption = "default"
): ProjectItem[] {
  const copy = [...projects];
  if (sort === "default") return copy;

  return copy.sort((a, b) => {
    if (sort === "name") {
      return compareByName(a, b);
    }
    if (sort === "status") {
      return (
        STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status] ||
        compareByName(a, b)
      );
    }
    const stackA = a.techStack[0] ?? "";
    const stackB = b.techStack[0] ?? "";
    return (
      stackA.localeCompare(stackB, "en", { sensitivity: "base" }) ||
      compareByName(a, b)
    );
  });
}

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
