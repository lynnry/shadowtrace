const UTF8_ENCODER = new TextEncoder();
const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true });

/**
 * Encodes a UTF-8 string as lowercase hexadecimal bytes.
 */
export function encodeHexUtf8(value: string): string {
  return Array.from(UTF8_ENCODER.encode(value))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Decodes hexadecimal bytes into a UTF-8 string. Whitespace and an optional
 * leading `0x` prefix are ignored; odd lengths and invalid hex throw.
 */
export function decodeHexUtf8(encoded: string): string {
  const compact = encoded.trim().replace(/\s+/g, "");
  if (!compact) return "";

  const normalized = compact.replace(/^0x/i, "");
  if (!normalized || normalized.length % 2 !== 0) {
    throw new Error("Invalid hex input.");
  }
  if (!/^[0-9a-fA-F]+$/.test(normalized)) {
    throw new Error("Invalid hex input.");
  }

  const bytes = new Uint8Array(normalized.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(
      normalized.slice(index * 2, index * 2 + 2),
      16
    );
  }

  try {
    return UTF8_DECODER.decode(bytes);
  } catch {
    throw new Error("Invalid hex input.");
  }
}
