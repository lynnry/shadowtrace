import type { SkillCategory, SkillLevel } from "../types/portfolio";

export type SkillLevelFilter = "All" | SkillLevel;

export const SKILL_LEVEL_FILTERS: ReadonlyArray<SkillLevelFilter> = [
  "All",
  "Comfortable",
  "Familiar",
  "Learning",
];

export type SkillLevelCounts = Record<SkillLevelFilter, number>;

export interface SkillFilterOptions {
  level?: SkillLevelFilter;
  query?: string;
}

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Counts skills across all categories per readiness level, plus an "All" total.
 */
export function countSkillsByLevel(
  categories: readonly SkillCategory[]
): SkillLevelCounts {
  const counts: SkillLevelCounts = {
    All: 0,
    Comfortable: 0,
    Familiar: 0,
    Learning: 0,
  };

  for (const category of categories) {
    for (const skill of category.skills) {
      counts.All += 1;
      counts[skill.level] += 1;
    }
  }

  return counts;
}

/**
 * Filters skill matrices by readiness level and multi-token keyword query.
 * Category metadata (title, command, description) is searchable alongside each
 * skill name, level, and optional note. Categories with no remaining skills
 * are omitted from the returned copy.
 */
export function filterSkillCategories(
  categories: readonly SkillCategory[],
  options: SkillFilterOptions = {}
): SkillCategory[] {
  const level = options.level ?? "All";
  const tokens = normalizeSearchText(options.query ?? "")
    .split(/\s+/)
    .filter(Boolean);

  return categories.flatMap((category) => {
    const categoryContext = normalizeSearchText(
      [
        category.id,
        category.title,
        category.command,
        category.description,
      ].join(" ")
    );

    const skills = category.skills.filter((skill) => {
      if (level !== "All" && skill.level !== level) return false;
      if (tokens.length === 0) return true;

      const haystack = `${categoryContext} ${normalizeSearchText(
        [skill.name, skill.level, skill.note ?? ""].join(" ")
      )}`;
      return tokens.every((token) => haystack.includes(token));
    });

    if (skills.length === 0) return [];
    return [{ ...category, skills }];
  });
}
