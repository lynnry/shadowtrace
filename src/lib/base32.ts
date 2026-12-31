const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const UTF8_ENCODER = new TextEncoder();
const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true });

function encodeBytes(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let output = "";

  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }

  while (output.length % 8 !== 0) {
    output += "=";
  }

  return output;
}

/**
 * Encodes raw bytes using RFC 4648 Base32 with canonical `=` padding.
 */
export function encodeBase32Bytes(bytes: Uint8Array): string {
  return encodeBytes(bytes);
}

/**
 * Decodes RFC 4648 Base32 (case-insensitive, ignoring whitespace and hyphens,
 * padding optional). Throws on invalid characters or impossible lengths.
 */
export function decodeBase32Bytes(encoded: string): Uint8Array {
  const normalized = encoded
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "")
    .replace(/=+$/, "");

  if (!normalized) return new Uint8Array(0);
  if (!/^[A-Z2-7]+$/.test(normalized)) {
    throw new Error("Invalid Base32 input.");
  }

  const remainder = normalized.length % 8;
  if (remainder === 1 || remainder === 3 || remainder === 6) {
    throw new Error("Invalid Base32 input.");
  }

  const output: number[] = [];
  let bits = 0;
  let value = 0;

  for (const char of normalized) {
    const index = BASE32_ALPHABET.indexOf(char);
    if (index < 0) {
      throw new Error("Invalid Base32 input.");
    }
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
      value &= (1 << bits) - 1;
    }
  }

  return Uint8Array.from(output);
}

/**
 * Encodes a UTF-8 string into RFC 4648 Base32 (padded, uppercase).
 */
export function encodeBase32Utf8(value: string): string {
  return encodeBase32Bytes(UTF8_ENCODER.encode(value));
}

/**
 * Decodes RFC 4648 Base32 into a UTF-8 string. Throws when the input is not
 * valid Base32 or does not decode to valid UTF-8.
 */
export function decodeBase32Utf8(encoded: string): string {
  const bytes = decodeBase32Bytes(encoded);
  try {
    return UTF8_DECODER.decode(bytes);
  } catch {
    throw new Error("Invalid Base32 input.");
  }
}
