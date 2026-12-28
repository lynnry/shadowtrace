export interface SearchablePaletteItem {
  label: string;
  hint: string;
  group: string;
  keywords?: readonly string[];
}

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Filters command palette entries using token-based keyword matching.
 * Every query token must match the label, hint, group, or item keywords.
 */
export function filterPaletteItems<T extends SearchablePaletteItem>(
  items: readonly T[],
  query: string
): T[] {
  const tokens = normalizeSearchText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [...items];

  return items.filter((item) => {
    const haystack = normalizeSearchText(
      [item.label, item.hint, item.group, ...(item.keywords ?? [])].join(" ")
    );
    return tokens.every((token) => haystack.includes(token));
  });
}
