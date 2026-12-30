import type { AchievementItem } from "../types/portfolio";

export type AchievementCategoryFilter =
  | "All"
  | AchievementItem["category"];

export const ACHIEVEMENT_CATEGORY_FILTERS: ReadonlyArray<AchievementCategoryFilter> =
  ["All", "Cybersecurity", "Frontend", "Academic", "Organization"];

export type AchievementCategoryCounts = Record<
  AchievementCategoryFilter,
  number
>;

export interface AchievementFilterOptions {
  category?: AchievementCategoryFilter;
  query?: string;
}

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Counts credential records per vault category, including an aggregate total.
 */
export function countAchievementsByCategory(
  items: readonly AchievementItem[]
): AchievementCategoryCounts {
  const counts: AchievementCategoryCounts = {
    All: items.length,
    Cybersecurity: 0,
    Frontend: 0,
    Academic: 0,
    Organization: 0,
  };

  for (const item of items) {
    counts[item.category] += 1;
  }

  return counts;
}

/**
 * Filters the credential vault by category and multi-token keyword query.
 * The placeholder/verified state is also searchable so draft records can be
 * isolated quickly.
 */
export function filterAchievements(
  items: readonly AchievementItem[],
  options: AchievementFilterOptions = {}
): AchievementItem[] {
  const category = options.category ?? "All";
  const tokens = normalizeSearchText(options.query ?? "")
    .split(/\s+/)
    .filter(Boolean);

  return items.filter((item) => {
    if (category !== "All" && item.category !== category) return false;
    if (tokens.length === 0) return true;

    const haystack = normalizeSearchText(
      [
        item.title,
        item.issuer,
        item.date,
        item.category,
        item.description,
        item.isPlaceholder ? "placeholder pending upload" : "verified",
      ].join(" ")
    );

    return tokens.every((token) => haystack.includes(token));
  });
}
