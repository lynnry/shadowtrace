import { decodeBase32Bytes } from "./base32";
import { hasWebCrypto } from "./crypto";

export type TotpAlgorithm = "SHA-1" | "SHA-256" | "SHA-512";

export interface TotpOptions {
  digits?: 6 | 8;
  period?: number;
  algorithm?: TotpAlgorithm;
  timestamp?: number;
}

export interface TotpResult {
  code: string;
  counter: number;
  remainingSeconds: number;
  period: number;
  digits: 6 | 8;
  algorithm: TotpAlgorithm;
}

export const TOTP_DEFAULT_PERIOD = 30;
const TOTP_MIN_PERIOD = 1;
const TOTP_MAX_PERIOD = 300;

/**
 * Returns the RFC 6238 moving factor (time step counter) for a timestamp.
 */
export function getTotpCounter(
  timestampMs: number,
  period = TOTP_DEFAULT_PERIOD
): number {
  if (!Number.isFinite(timestampMs)) {
    throw new RangeError("Timestamp must be a finite number.");
  }
  if (!Number.isInteger(period) || period < TOTP_MIN_PERIOD || period > TOTP_MAX_PERIOD) {
    throw new RangeError(
      `TOTP period must be an integer between ${TOTP_MIN_PERIOD} and ${TOTP_MAX_PERIOD}.`
    );
  }
  return Math.floor(timestampMs / 1000 / period);
}

/**
 * Returns whole seconds remaining in the current time step (1..period).
 */
export function getTotpRemainingSeconds(
  timestampMs: number,
  period = TOTP_DEFAULT_PERIOD
): number {
  const counter = getTotpCounter(timestampMs, period);
  const elapsed = Math.floor(timestampMs / 1000) - counter * period;
  return Math.max(1, period - elapsed);
}

function validateOptions(options: TotpOptions): Required<Omit<TotpOptions, "timestamp">> {
  const digits = options.digits ?? 6;
  const period = options.period ?? TOTP_DEFAULT_PERIOD;
  const algorithm = options.algorithm ?? "SHA-1";

  if (digits !== 6 && digits !== 8) {
    throw new RangeError("TOTP digits must be 6 or 8.");
  }
  if (
    !Number.isInteger(period) ||
    period < TOTP_MIN_PERIOD ||
    period > TOTP_MAX_PERIOD
  ) {
    throw new RangeError(
      `TOTP period must be an integer between ${TOTP_MIN_PERIOD} and ${TOTP_MAX_PERIOD}.`
    );
  }
  if (algorithm !== "SHA-1" && algorithm !== "SHA-256" && algorithm !== "SHA-512") {
    throw new RangeError("Unsupported TOTP algorithm.");
  }

  return { digits, period, algorithm };
}

/**
 * Generates an RFC 6238 TOTP code locally from a Base32 secret. The secret is
 * decoded in memory and never leaves the browser.
 */
export async function generateTotp(
  secretBase32: string,
  options: TotpOptions = {}
): Promise<TotpResult> {
  const { digits, period, algorithm } = validateOptions(options);
  const timestamp =
    options.timestamp === undefined ? Date.now() : options.timestamp;
  if (!Number.isFinite(timestamp)) {
    throw new RangeError("Timestamp must be a finite number.");
  }

  const secretBytes = decodeBase32Bytes(secretBase32);
  if (secretBytes.length === 0) {
    throw new Error("TOTP secret cannot be empty.");
  }
  if (!hasWebCrypto()) {
    throw new Error("Web Crypto API requires HTTPS or localhost.");
  }

  const counter = getTotpCounter(timestamp, period);
  const counterBuffer = new Uint8Array(8);
  const view = new DataView(counterBuffer.buffer);
  view.setUint32(0, Math.floor(counter / 0x100000000), false);
  view.setUint32(4, counter >>> 0, false);

  const keyBytes = new Uint8Array(secretBytes);
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: algorithm },
    false,
    ["sign"]
  );
  const signatureBytes = new Uint8Array(
    await globalThis.crypto.subtle.sign("HMAC", key, counterBuffer)
  );

  const offset = signatureBytes[signatureBytes.length - 1] & 0x0f;
  const binary =
    (((signatureBytes[offset] ?? 0) & 0x7f) << 24) |
    (((signatureBytes[offset + 1] ?? 0) & 0xff) << 16) |
    (((signatureBytes[offset + 2] ?? 0) & 0xff) << 8) |
    ((signatureBytes[offset + 3] ?? 0) & 0xff);
  const code = (binary >>> 0) % 10 ** digits;

  return {
    code: String(code).padStart(digits, "0"),
    counter,
    remainingSeconds: getTotpRemainingSeconds(timestamp, period),
    period,
    digits,
    algorithm,
  };
}
