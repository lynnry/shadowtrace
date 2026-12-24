const FALLBACK_SITE_URL = "https://shadowtrace.example";

function normalizeSiteUrl(candidate: string | undefined): string | null {
  if (!candidate) return null;
  const trimmed = candidate.trim();
  if (!trimmed) return null;

  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return null;
  }
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

/**
 * Public origin for metadata, sitemap, robots, and JSON-LD.
 * Resolution order:
 *   1. NEXT_PUBLIC_SITE_URL (explicit custom domain)
 *   2. VERCEL_PROJECT_PRODUCTION_URL (automatically set by Vercel)
 *   3. Reserved fallback origin so builds stay deterministic without env vars
 */
export function resolveSiteUrl(env: {
  NEXT_PUBLIC_SITE_URL?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
} = {
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
}): string {
  return (
    normalizeSiteUrl(env.NEXT_PUBLIC_SITE_URL) ??
    normalizeSiteUrl(env.VERCEL_PROJECT_PRODUCTION_URL) ??
    FALLBACK_SITE_URL
  );
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "Shadowtrace";
export const SITE_TITLE =
  "Aulia Rahmania Falah — Frontend Developer & Cybersecurity Enthusiast";
export const SITE_DESCRIPTION =
  "Personal developer portfolio of Aulia Rahmania Falah, an Informatics Engineering student at Institut Teknologi Sumatera (ITERA) focused on Frontend Development, Software Engineering, and Cybersecurity.";
