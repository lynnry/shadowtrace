const ALLOWED_EXTERNAL_PROTOCOLS = new Set(["https:", "mailto:"]);

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;
// Stateless companion for `.test()` — global regexes mutate lastIndex and can
// alternate between matches, allowing repeated inputs to bypass the guard.
const CONTROL_CHAR_TEST_RE = /[\u0000-\u001F\u007F]/;
const ANSI_ESCAPE_RE = /\u001B\[[0-9;]*[A-Za-z]/g;

/**
 * Validates and normalizes an external URL or mailto link.
 * Rejects javascript:, data:, http:, protocol-relative, and malformed URLs.
 */
export function sanitizeExternalUrl(
  url: string | null | undefined
): string | null {
  if (!url || typeof url !== "string") {
    return null;
  }

  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith("//") || CONTROL_CHAR_TEST_RE.test(trimmed)) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

/**
 * Ensures a local asset path is strictly rooted under `/` without traversal,
 * protocol-relative prefixes, backslashes, or control characters.
 */
export function isSafeLocalAssetPath(path: string | null | undefined): boolean {
  if (!path || typeof path !== "string") {
    return false;
  }

  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("..") ||
    path.includes("\\") ||
    CONTROL_CHAR_TEST_RE.test(path)
  ) {
    return false;
  }

  return true;
}

/**
 * Strips ANSI escape sequences and ASCII control characters from simulated
 * terminal input, normalizes whitespace, and caps length to 120 characters.
 */
export function sanitizeTerminalInput(raw: string): string {
  if (typeof raw !== "string") {
    return "";
  }

  return raw
    .replace(ANSI_ESCAPE_RE, "")
    .replace(CONTROL_CHARS_RE, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}
