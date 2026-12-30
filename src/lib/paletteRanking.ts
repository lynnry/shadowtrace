import { filterPaletteItems, type SearchablePaletteItem } from "./paletteSearch";

export interface RankablePaletteItem extends SearchablePaletteItem {
  id: string;
}

export const PALETTE_RECENTS_STORAGE_KEY = "shadowtrace:palette-recents";
export const MAX_RECENT_PALETTE_ITEMS = 5;

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function scoreItem(item: SearchablePaletteItem, query: string): number {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return 0;

  const label = normalizeText(item.label);
  const hint = normalizeText(item.hint);
  const group = normalizeText(item.group);
  const keywords = (item.keywords ?? []).map(normalizeText);
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

  let score = 0;

  if (label === normalizedQuery) {
    score += 100;
  } else if (label.startsWith(normalizedQuery)) {
    score += 70;
  } else if (label.includes(normalizedQuery)) {
    score += 50;
  }

  for (const token of tokens) {
    if (label.split(/\s+/).some((word) => word.startsWith(token))) {
      score += 18;
    } else if (label.includes(token)) {
      score += 12;
    } else if (keywords.some((keyword) => keyword.includes(token))) {
      score += 8;
    } else if (hint.includes(token) || group.includes(token)) {
      score += 4;
    }
  }

  return score;
}

/**
 * Filters palette items and ranks matches within each group. Exact and
 * prefix label matches surface first, keyword aliases next, and recently used
 * actions receive a small tie-break boost. Group ordering follows the input
 * order so the rendered palette stays visually stable.
 */
export function rankPaletteItems<T extends RankablePaletteItem>(
  items: readonly T[],
  query: string,
  recentIds: readonly string[] = []
): T[] {
  const matches = filterPaletteItems(items, query);
  const normalizedQuery = normalizeText(query);
  const recentSet = new Set(recentIds);

  if (!normalizedQuery) {
    return matches;
  }

  const groupOrder: string[] = [];
  for (const item of matches) {
    if (!groupOrder.includes(item.group)) groupOrder.push(item.group);
  }

  const baseIndexes = new Map(
    matches.map((item, index) => [item, index] as const)
  );

  return groupOrder.flatMap((group) => {
    return matches
      .filter((item) => item.group === group)
      .map((item) => ({
        item,
        score:
          scoreItem(item, query) + (recentSet.has(item.id) ? 6 : 0),
        index: baseIndexes.get(item) ?? 0,
      }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map((entry) => entry.item);
  });
}

/**
 * Returns the next most-recent-first id list with duplicate entries removed
 * and the length capped at MAX_RECENT_PALETTE_ITEMS.
 */
export function addRecentPaletteId(
  current: readonly string[],
  id: string,
  limit = MAX_RECENT_PALETTE_ITEMS
): string[] {
  const trimmed = id.trim();
  if (!trimmed || limit <= 0) return [...current].slice(0, Math.max(0, limit));
  return [trimmed, ...current.filter((entry) => entry !== trimmed)].slice(
    0,
    limit
  );
}

/**
 * Parses persisted recent palette ids defensively. Invalid JSON, non-array
 * payloads, and non-string entries are ignored.
 */
export function parseRecentPaletteIds(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seen = new Set<string>();
    const result: string[] = [];
    for (const entry of parsed) {
      if (typeof entry !== "string") continue;
      const trimmed = entry.trim();
      if (!trimmed || seen.has(trimmed)) continue;
      seen.add(trimmed);
      result.push(trimmed);
      if (result.length >= MAX_RECENT_PALETTE_ITEMS) break;
    }
    return result;
  } catch {
    return [];
  }
}
