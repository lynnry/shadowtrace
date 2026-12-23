const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true });

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  hasSignature: boolean;
}

export type JwtExpiryStatus =
  | { state: "missing" }
  | { state: "valid"; expiresAt: Date }
  | { state: "expired"; expiresAt: Date }
  | { state: "invalid" };

function isJsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function decodeBase64UrlSegment(segment: string): string {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const remainder = normalized.length % 4;
  if (remainder === 1) {
    throw new Error("Invalid Base64URL segment length.");
  }
  const padded =
    remainder === 0 ? normalized : normalized + "=".repeat(4 - remainder);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return UTF8_DECODER.decode(bytes);
}

/**
 * Decodes a compact JWS/JWT token locally. This inspects the header and payload
 * only; it never verifies the signature or trusts the claims.
 */
export function decodeJwt(token: string): DecodedJwt {
  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    throw new Error("JWT must contain three dot-separated segments.");
  }

  const [rawHeader, rawPayload, rawSignature] = parts;
  if (!rawHeader || !rawPayload) {
    throw new Error("JWT header and payload segments are required.");
  }

  let header: unknown;
  try {
    header = JSON.parse(decodeBase64UrlSegment(rawHeader));
  } catch {
    throw new Error("JWT header is not valid Base64URL-encoded JSON.");
  }

  let payload: unknown;
  try {
    payload = JSON.parse(decodeBase64UrlSegment(rawPayload));
  } catch {
    throw new Error("JWT payload is not valid Base64URL-encoded JSON.");
  }

  if (!isJsonObject(header) || !isJsonObject(payload)) {
    throw new Error("JWT header and payload must be JSON objects.");
  }

  return {
    header,
    payload,
    signature: rawSignature ?? "",
    hasSignature: Boolean(rawSignature),
  };
}

/**
 * Interprets the numeric `exp` claim (seconds since Unix epoch) if present.
 */
export function getJwtExpiryStatus(
  payload: Record<string, unknown>,
  nowMs: number = Date.now()
): JwtExpiryStatus {
  const exp = payload.exp;
  if (exp === undefined) {
    return { state: "missing" };
  }
  if (typeof exp !== "number" || !Number.isFinite(exp)) {
    return { state: "invalid" };
  }

  const expiresAt = new Date(exp * 1000);
  if (Number.isNaN(expiresAt.getTime())) {
    return { state: "invalid" };
  }

  return exp * 1000 > nowMs
    ? { state: "valid", expiresAt }
    : { state: "expired", expiresAt };
}
