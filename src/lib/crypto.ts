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
    typeof globalThis.crypto.subtle?.digest === "function" &&
    typeof globalThis.crypto.subtle.importKey === "function" &&
    typeof globalThis.crypto.subtle.sign === "function"
  );
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function secureRandomBytes(length: number): Uint8Array {
  if (!Number.isInteger(length) || length <= 0 || length > 65536) {
    throw new RangeError("Byte length must be an integer between 1 and 65536.");
  }
  if (typeof globalThis.crypto?.getRandomValues !== "function") {
    throw new Error("Secure random source unavailable in this context.");
  }

  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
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

  return bytesToHex(new Uint8Array(digest));
}

/**
 * Computes a lowercase hexadecimal HMAC signature using Web Crypto.
 * The secret is imported as a non-extractable raw HMAC key.
 */
export async function computeHmacHex(
  message: string,
  secret: string,
  algorithm: DigestAlgorithm = "SHA-256"
): Promise<string> {
  if (!secret) {
    throw new Error("HMAC secret cannot be empty.");
  }
  if (!hasWebCrypto()) {
    throw new Error("Web Crypto API requires HTTPS or localhost.");
  }

  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    UTF8_ENCODER.encode(secret),
    { name: "HMAC", hash: algorithm },
    false,
    ["sign"]
  );
  const signature = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    UTF8_ENCODER.encode(message)
  );

  return bytesToHex(new Uint8Array(signature));
}

/**
 * Generates a RFC 9562 version 4 UUID using the platform crypto source.
 * Falls back to getRandomValues when randomUUID() is unavailable.
 */
export function generateUuidV4(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }

  const bytes = secureRandomBytes(16);
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = bytesToHex(bytes);

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

/**
 * Generates a lowercase hexadecimal token from cryptographically random bytes.
 * Default: 24 bytes (48 hex characters / 192 bits).
 */
export function generateHexToken(byteLength = 24): string {
  if (!Number.isInteger(byteLength) || byteLength < 8 || byteLength > 64) {
    throw new RangeError("Token byte length must be an integer between 8 and 64.");
  }
  return bytesToHex(secureRandomBytes(byteLength));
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
