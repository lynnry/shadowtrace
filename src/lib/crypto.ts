const UTF8_ENCODER = new TextEncoder();
const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true });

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
