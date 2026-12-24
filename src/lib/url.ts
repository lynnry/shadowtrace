export type UrlWarningSeverity = "high" | "medium" | "low" | "info";

export interface UrlWarning {
  code: string;
  severity: UrlWarningSeverity;
  message: string;
}

export interface UrlQueryParam {
  key: string;
  value: string;
}

export interface UrlInspection {
  normalizedUrl: string;
  protocol: string;
  hostname: string;
  host: string;
  origin: string;
  port: string;
  pathname: string;
  hash: string;
  query: UrlQueryParam[];
  secure: boolean;
  warnings: UrlWarning[];
}

const TRACKING_KEYS = new Set([
  "fbclid",
  "gclid",
  "msclkid",
  "mc_cid",
  "mc_eid",
  "igshid",
  "yclid",
]);

function isIpLiteral(hostname: string): boolean {
  const bare =
    hostname.startsWith("[") && hostname.endsWith("]")
      ? hostname.slice(1, -1)
      : hostname;
  if (bare.includes(":")) return true;
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(bare);
}

function isTrackingKey(key: string): boolean {
  const lower = key.toLowerCase();
  return lower.startsWith("utm_") || TRACKING_KEYS.has(lower);
}

/**
 * Parses an HTTP(S) URL and returns normalized components plus offline
 * heuristic warnings. No network request is performed and nothing is fetched.
 */
export function inspectUrl(input: string): UrlInspection {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error("Enter a URL to inspect.");
  }

  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error("Enter a valid URL (for example https://example.com).");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http:// and https:// URLs are supported.");
  }

  const warnings: UrlWarning[] = [];

  if (!hasScheme) {
    warnings.push({
      code: "assumed-https",
      severity: "info",
      message: "No scheme supplied — inspected as https://.",
    });
  }

  if (parsed.protocol === "http:") {
    warnings.push({
      code: "insecure-http",
      severity: "high",
      message:
        "Unencrypted HTTP — credentials and page content can be read or modified in transit.",
    });
  }

  if (parsed.username || parsed.password) {
    warnings.push({
      code: "embedded-credentials",
      severity: "high",
      message:
        "Credentials are embedded in the URL (user:pass@host) — avoid sharing or logging it.",
    });
  }

  if (
    parsed.hostname.startsWith("xn--") ||
    parsed.hostname.includes(".xn--")
  ) {
    warnings.push({
      code: "punycode-host",
      severity: "medium",
      message:
        "Punycode host detected — verify the Unicode domain before trusting it.",
    });
  }

  if (isIpLiteral(parsed.hostname)) {
    warnings.push({
      code: "ip-literal",
      severity: "medium",
      message:
        "Host is an IP literal — certificate and hostname validation may behave differently.",
    });
  }

  if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
    warnings.push({
      code: "non-standard-port",
      severity: "low",
      message: `Non-standard port :${parsed.port} — confirm the service is expected.`,
    });
  }

  const query = Array.from(parsed.searchParams.entries()).map(
    ([key, value]) => ({ key, value })
  );

  const trackingKeys = Array.from(
    new Set(query.filter((param) => isTrackingKey(param.key)).map((param) => param.key))
  );
  if (trackingKeys.length > 0) {
    warnings.push({
      code: "tracking-params",
      severity: "low",
      message: `Tracking parameters detected: ${trackingKeys.join(", ")}.`,
    });
  }

  return {
    normalizedUrl: parsed.href,
    protocol: parsed.protocol.replace(/:$/, ""),
    hostname: parsed.hostname,
    host: parsed.host,
    origin: parsed.origin,
    port: parsed.port,
    pathname: parsed.pathname,
    hash: parsed.hash,
    query,
    secure: parsed.protocol === "https:",
    warnings,
  };
}
