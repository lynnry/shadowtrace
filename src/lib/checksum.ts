export type ChecksumComparisonStatus =
  | "empty"
  | "match"
  | "mismatch"
  | "invalid";

export interface ChecksumComparison {
  status: ChecksumComparisonStatus;
  normalizedExpected: string;
}

const SHA256_HEX_LENGTH = 64;

/**
 * Normalizes a pasted SHA-256 digest by trimming, lowercasing, removing an
 * optional `sha256:` / `sha-256:` prefix, and stripping internal whitespace.
 */
export function normalizeChecksumHex(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^sha-?256\s*[:=-]\s*/, "")
    .replace(/\s+/g, "");
}

/**
 * Returns true when the value is a 64-character hexadecimal SHA-256 digest
 * after normalization.
 */
export function isValidSha256Hex(value: string): boolean {
  return new RegExp(`^[0-9a-f]{${SHA256_HEX_LENGTH}}$`).test(
    normalizeChecksumHex(value)
  );
}

/**
 * Compares an expected SHA-256 digest against a computed digest. Empty input
 * yields "empty"; malformed expected input yields "invalid".
 */
export function compareChecksum(
  expected: string,
  actual: string
): ChecksumComparison {
  const normalizedExpected = normalizeChecksumHex(expected);
  if (!normalizedExpected) {
    return { status: "empty", normalizedExpected };
  }
  if (!isValidSha256Hex(normalizedExpected)) {
    return { status: "invalid", normalizedExpected };
  }

  const normalizedActual = normalizeChecksumHex(actual);
  return {
    status:
      normalizedActual === normalizedExpected ? "match" : "mismatch",
    normalizedExpected,
  };
}

/**
 * Formats a byte count using binary-friendly units for compact file metadata.
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const rounded = value >= 100 ? value.toFixed(0) : value.toFixed(1);
  return `${rounded} ${units[unitIndex]}`;
}
