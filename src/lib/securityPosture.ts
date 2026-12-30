export interface SecurityControl {
  id: string;
  layer: string;
  title: string;
  summary: string;
  details: readonly string[];
}

/**
 * Public, static summary of the controls documented in SECURITY.md and
 * implemented in next.config.ts / src/lib/security.ts.
 */
export const SECURITY_CONTROLS: readonly SecurityControl[] = [
  {
    id: "headers",
    layer: "Transport",
    title: "HTTP Security Headers",
    summary:
      "Defense-in-depth response headers applied to every route at the edge.",
    details: [
      "Content-Security-Policy: default-src 'self', frame-ancestors 'none', object-src 'none', base-uri 'self', form-action 'self'.",
      "Strict-Transport-Security: max-age=63072000; includeSubDomains; preload.",
      "X-Frame-Options: DENY and X-Content-Type-Options: nosniff.",
      "Referrer-Policy: strict-origin-when-cross-origin and a restrictive Permissions-Policy.",
      "Cross-Origin-Opener-Policy and Cross-Origin-Resource-Policy locked to same-origin.",
      "X-Powered-By disabled to reduce framework fingerprinting.",
    ],
  },
  {
    id: "application",
    layer: "Application",
    title: "Input & Rendering Guards",
    summary:
      "Every external URL, local asset path, and terminal input passes an allowlist or sanitizer.",
    details: [
      "sanitizeExternalUrl permits only https: and mailto: protocols, blocking javascript:, data:, http:, and protocol-relative links.",
      "isSafeLocalAssetPath rejects path traversal, backslashes, and unsafe local preview paths.",
      "Embedded PDF previews render inside sandbox=\"allow-same-origin\" iframes.",
      "sanitizeTerminalInput strips ANSI escape sequences and control characters, caps input length, and bounds the render buffer.",
      "The interactive shell is simulated and read-only; no backend command execution exists.",
    ],
  },
  {
    id: "privacy",
    layer: "Privacy",
    title: "Local-First Crypto & Media Hygiene",
    summary:
      "Security lab utilities run entirely in the browser, and portrait media ships without camera metadata.",
    details: [
      "SHA-256/SHA-512, HMAC, Base64, JWT decoding, AES-256-GCM vault encryption, and file checksum hashing run locally with Web Crypto.",
      "No file selected in the checksum verifier is uploaded; bytes are hashed in memory only.",
      "Portrait JPEG assets are re-encoded with EXIF, camera, and location metadata stripped.",
      "No backend database, analytics script, or secret runtime environment variable is required.",
    ],
  },
  {
    id: "disclosure",
    layer: "Disclosure",
    title: "Responsible Disclosure",
    summary:
      "A standards-compliant RFC 9116 manifest points researchers to a private reporting channel.",
    details: [
      "Served at /.well-known/security.txt with contact, expiry, preferred languages, policy, and canonical fields.",
      "Private GitHub Security Advisories are the preferred intake channel.",
      "Reports should include reproduction steps, affected path or header, and potential impact.",
    ],
  },
];

export const SECURITY_DISCLOSURE_PATHS = {
  manifest: "/.well-known/security.txt",
  advisoryUrl: "https://github.com/lynnry/shadowtrace/security/advisories/new",
  policyUrl: "https://github.com/lynnry/shadowtrace/blob/main/SECURITY.md",
} as const;
