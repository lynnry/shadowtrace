# Security Policy

## Supported Versions

| Version / Branch | Supported |
| :--- | :--- |
| `main` (production) | Yes |
| Active feature branches | Best effort |

## Implemented Security Controls

Shadowtrace is a static-first Next.js App Router portfolio hardened with defense-in-depth measures across HTTP headers, client rendering, and media assets:

- **HTTP Security Headers (`next.config.ts`)**:
  - Strict `Content-Security-Policy` (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests` in production).
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Frame-Options: DENY` & `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy` disabling camera, microphone, geolocation, browsing-topics, payment, and USB APIs
  - `Cross-Origin-Opener-Policy: same-origin` & `Cross-Origin-Resource-Policy: same-origin`
  - `X-DNS-Prefetch-Control: off` & `X-Powered-By` header disabled (`poweredByHeader: false`)
- **Application & Input Hardening (`src/lib/security.ts`)**:
  - Protocol allowlist (`https:` / `mailto:`) via `sanitizeExternalUrl` on all external links (blocks `javascript:`, `data:`, `http:`, and protocol-relative URLs).
  - Path traversal & protocol-relative guard via `isSafeLocalAssetPath` for local preview assets and PDF documents.
  - `sandbox="allow-same-origin"` applied to embedded PDF `<iframe>` previews.
  - Simulated interactive terminal input sanitized via `sanitizeTerminalInput` (ANSI escape/control-character stripping, `maxLength={120}`, bounded 60-entry render buffer). No real shell execution or backend endpoints exist.
- **Media & Privacy Hygiene**:
  - All portrait image assets in `public/images/` are re-encoded with EXIF/camera/location metadata stripped.

## Reporting a Vulnerability

If you discover a security issue or misconfiguration in this repository, please report it responsibly without public exploitation:

1. Open a private GitHub Security Advisory at [github.com/lynnry/shadowtrace/security/advisories/new](https://github.com/lynnry/shadowtrace/security/advisories/new).
2. Include steps to reproduce, affected path/header/component, and potential impact.
3. Allow reasonable time for review and remediation before public disclosure.
