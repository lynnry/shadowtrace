const UTF8_ENCODER = new TextEncoder();
const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true });

const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.?";
const PASSWORD_ALPHABET = LOWERCASE + UPPERCASE + DIGITS + SYMBOLS;
const MAX_UINT32_EXCLUSIVE = 0x100000000;

export type DigestAlgorithm = "SHA-256" | "SHA-512";

/**
 * Returns true when the browser/context exposes the Web Crypto SubtleCrypto API.
 * The digest implementation requires a secure context (HTTPS or localhost).
 */
export function hasWebCrypto(): boolean {
  return (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.subtle?.digest === "function"
  );
}

/**
 * Encodes a UTF-8 string into a standard Base64 string.
 */
export function encodeBase64Utf8(value: string): string {
  const bytes = UTF8_ENCODER.encode(value);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

/**
 * Decodes a standard Base64 string into a UTF-8 string.
 * Throws when the input is not valid Base64 or not valid UTF-8.
 */
export function decodeBase64Utf8(encoded: string): string {
  const binary = atob(encoded.trim());
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return UTF8_DECODER.decode(bytes);
}

/**
 * Computes a lowercase hexadecimal digest using the Web Crypto API.
 * Throws when Web Crypto is unavailable or the algorithm is unsupported.
 */
export async function computeDigestHex(
  value: string,
  algorithm: DigestAlgorithm = "SHA-256"
): Promise<string> {
  if (!hasWebCrypto()) {
    throw new Error("Web Crypto API requires HTTPS or localhost.");
  }

  const digest = await globalThis.crypto.subtle.digest(
    algorithm,
    UTF8_ENCODER.encode(value)
  );

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Returns an unbiased cryptographically random integer in [0, maxExclusive)
 * using rejection sampling over crypto.getRandomValues.
 */
export function secureRandomInt(maxExclusive: number): number {
  if (
    !Number.isInteger(maxExclusive) ||
    maxExclusive <= 0 ||
    maxExclusive > MAX_UINT32_EXCLUSIVE
  ) {
    throw new RangeError("maxExclusive must be a positive integer up to 2^32.");
  }
  if (typeof globalThis.crypto?.getRandomValues !== "function") {
    throw new Error("Secure random source unavailable in this context.");
  }

  const unbiasedLimit =
    MAX_UINT32_EXCLUSIVE - (MAX_UINT32_EXCLUSIVE % maxExclusive);
  const buffer = new Uint32Array(1);
  let value = 0;

  do {
    globalThis.crypto.getRandomValues(buffer);
    value = buffer[0] ?? 0;
  } while (value >= unbiasedLimit);

  return value % maxExclusive;
}

/**
 * Generates a random password containing lowercase, uppercase, digit, and
 * symbol characters, shuffled with Fisher-Yates using secure random indexes.
 */
export function generateStrongPassword(length = 20): string {
  if (!Number.isInteger(length) || length < 8) {
    throw new RangeError("Password length must be an integer of at least 8.");
  }

  const groups = [LOWERCASE, UPPERCASE, DIGITS, SYMBOLS];
  const characters: string[] = groups.map(
    (group) => group[secureRandomInt(group.length)] ?? ""
  );

  while (characters.length < length) {
    const index = secureRandomInt(PASSWORD_ALPHABET.length);
    characters.push(PASSWORD_ALPHABET[index] ?? "");
  }

  for (let index = characters.length - 1; index > 0; index -= 1) {
    const swapIndex = secureRandomInt(index + 1);
    const current = characters[index] ?? "";
    characters[index] = characters[swapIndex] ?? "";
    characters[swapIndex] = current;
  }

  return characters.join("");
}
