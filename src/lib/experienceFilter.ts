import type { ExperienceItem } from "../types/portfolio";

export type ExperienceCategoryFilter = "All" | ExperienceItem["category"];

export type ExperienceCategoryCounts = Record<ExperienceCategoryFilter, number>;

export interface ExperienceFilterOptions {
  category?: ExperienceCategoryFilter;
  query?: string;
}

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Counts entries per ledger category, including an aggregate "All" total.
 * Known categories with no entries are always present with a zero count.
 */
export function getExperienceCategoryCounts(
  items: readonly ExperienceItem[]
): ExperienceCategoryCounts {
  const counts: ExperienceCategoryCounts = {
    All: items.length,
    Frontend: 0,
    Leadership: 0,
    Cybersecurity: 0,
    Organization: 0,
  };

  for (const item of items) {
    counts[item.category] += 1;
  }

  return counts;
}

/**
 * Filters the experience ledger by category and multi-token keyword query.
 * Tokens can match the role, organization, category, description,
 * responsibilities, skills, or date fields.
 */
export function filterExperiences(
  items: readonly ExperienceItem[],
  options: ExperienceFilterOptions = {}
): ExperienceItem[] {
  const category = options.category ?? "All";
  const tokens = normalizeSearchText(options.query ?? "")
    .split(/\s+/)
    .filter(Boolean);

  return items.filter((item) => {
    if (category !== "All" && item.category !== category) return false;
    if (tokens.length === 0) return true;

    const haystack = normalizeSearchText(
      [
        item.position,
        item.organization,
        item.category,
        item.date,
        item.description,
        ...item.responsibilities,
        ...item.skills,
      ].join(" ")
    );

    return tokens.every((token) => haystack.includes(token));
  });
}
