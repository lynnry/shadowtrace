import { hasWebCrypto } from "./crypto";

export type KdfHash = "SHA-256" | "SHA-512";

export interface Pbkdf2Options {
  iterations?: number;
  hash?: KdfHash;
  length?: number;
}

export interface Pbkdf2Result {
  hex: string;
  base64: string;
  iterations: number;
  hash: KdfHash;
  length: number;
}

export const PBKDF2_DEFAULT_ITERATIONS = 210_000;
export const PBKDF2_MIN_ITERATIONS = 1_000;
export const PBKDF2_MAX_ITERATIONS = 2_000_000;
export const PBKDF2_MIN_LENGTH = 16;
export const PBKDF2_MAX_LENGTH = 128;

const UTF8_ENCODER = new TextEncoder();

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function validateOptions(options: Pbkdf2Options): Required<Pbkdf2Options> {
  const iterations = options.iterations ?? PBKDF2_DEFAULT_ITERATIONS;
  const hash = options.hash ?? "SHA-256";
  const length = options.length ?? 32;

  if (
    !Number.isInteger(iterations) ||
    iterations < PBKDF2_MIN_ITERATIONS ||
    iterations > PBKDF2_MAX_ITERATIONS
  ) {
    throw new RangeError(
      `Iterations must be an integer between ${PBKDF2_MIN_ITERATIONS} and ${PBKDF2_MAX_ITERATIONS}.`
    );
  }
  if (hash !== "SHA-256" && hash !== "SHA-512") {
    throw new RangeError("Unsupported PBKDF2 hash algorithm.");
  }
  if (
    !Number.isInteger(length) ||
    length < PBKDF2_MIN_LENGTH ||
    length > PBKDF2_MAX_LENGTH
  ) {
    throw new RangeError(
      `Derived key length must be an integer between ${PBKDF2_MIN_LENGTH} and ${PBKDF2_MAX_LENGTH} bytes.`
    );
  }

  return { iterations, hash, length };
}

/**
 * Derives key material locally with PBKDF2 (Web Crypto). The passphrase and
 * salt are encoded as UTF-8 and never leave the browser process.
 */
export async function derivePbkdf2(
  passphrase: string,
  salt: string,
  options: Pbkdf2Options = {}
): Promise<Pbkdf2Result> {
  if (!passphrase) {
    throw new Error("Passphrase cannot be empty.");
  }
  if (!salt) {
    throw new Error("Salt cannot be empty.");
  }
  const { iterations, hash, length } = validateOptions(options);
  if (!hasWebCrypto()) {
    throw new Error("Web Crypto API requires HTTPS or localhost.");
  }

  const keyMaterial = await globalThis.crypto.subtle.importKey(
    "raw",
    UTF8_ENCODER.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derived = await globalThis.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: UTF8_ENCODER.encode(salt),
      iterations,
      hash,
    },
    keyMaterial,
    length * 8
  );
  const bytes = new Uint8Array(derived);

  return {
    hex: bytesToHex(bytes),
    base64: bytesToBase64(bytes),
    iterations,
    hash,
    length,
  };
}
