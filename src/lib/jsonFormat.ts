export type JsonFormatMode = "pretty" | "minify";

export type JsonValueKind =
  | "object"
  | "array"
  | "string"
  | "number"
  | "boolean"
  | "null";

export interface JsonFormatResult {
  output: string;
  kind: JsonValueKind;
  /** Number of top-level object keys, or array items for containers. */
  size: number;
  mode: JsonFormatMode;
}

function detectKind(value: unknown): JsonValueKind {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  switch (typeof value) {
    case "object":
      return "object";
    case "string":
      return "string";
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    default:
      return "null";
  }
}

/**
 * Parses a JSON document and returns its pretty-printed or minified form with
 * a small structural summary. Runs entirely in memory with no network access.
 */
export function formatJson(
  input: string,
  mode: JsonFormatMode = "pretty"
): JsonFormatResult {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error("JSON input cannot be empty.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new Error("Invalid JSON input.");
  }

  const output =
    mode === "minify"
      ? JSON.stringify(parsed)
      : JSON.stringify(parsed, null, 2);

  const kind = detectKind(parsed);
  const size =
    kind === "array"
      ? (parsed as unknown[]).length
      : kind === "object"
        ? Object.keys(parsed as Record<string, unknown>).length
        : 0;

  return { output, kind, size, mode };
}

/**
 * Formats a one-line summary such as "object · 3 keys" for a parsed value.
 */
export function describeJsonResult(result: JsonFormatResult): string {
  if (result.kind === "object") {
    return `object · ${result.size} key${result.size === 1 ? "" : "s"}`;
  }
  if (result.kind === "array") {
    return `array · ${result.size} item${result.size === 1 ? "" : "s"}`;
  }
  return result.kind;
}
