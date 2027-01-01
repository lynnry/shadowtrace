<div align="center">

# Shadowtrace

**Aulia Rahmania Falah — Cybersecurity-Inspired Developer Portfolio**

*Informatics Engineering Student at Institut Teknologi Sumatera (ITERA) · Frontend Developer · Cybersecurity Enthusiast*

[![Next.js](https://img.shields.io/badge/Next.js-16_App_Router-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Motion + GSAP](https://img.shields.io/badge/Motion_%2B_GSAP-Animated_UI-367BF0?style=flat-square)](#core-features)
[![Security Hardened](https://img.shields.io/badge/Security-CSP_%2B_HSTS_%2B_RFC9116-22D3EE?style=flat-square)](./SECURITY.md)

</div>

---

## Overview & Design Philosophy

**Shadowtrace** is a production-ready personal portfolio engineered to unite modern frontend craft with Kali Linux and cybersecurity culture. Rather than relying on excessive neon or generic template layouts, the interface uses disciplined contrast (`#05070D` near-black canvas, deep navy surfaces, Kali electric blue `#367BF0`, cyan `#22D3EE`, and intentional Spider-Man crimson accents), monospace telemetry, and GPU-friendly motion with full `prefers-reduced-motion` support.

> *"Building digital experiences, exploring technology, and learning how to make the digital world more secure."*

---

## Core Features

| Module | Implementation Highlights |
| :--- | :--- |
| **Lightning Introduction** | Once-per-session GSAP terminal boot sequence & forked electric-blue/white SVG lightning reveal with a Skip control, on-demand `replay` support, and `prefers-reduced-motion` bypass. |
| **Spider-Man Cursor Transformation** | Pixel-aligned 800x1000 gallery-framed portrait pair with a detective magnifying glass cursor lens, direct-composited `requestAnimationFrame` radial masking (zero `pointermove` React re-renders), touch-drag support, and an accessible `Inspect` toggle. |
| **Command Palette (`Ctrl+K`) & Shortcuts (`?`)** | Keyboard-first obsidian search modal with grouped Navigate / Workspace / Actions results, multi-token keyword matching (for example `aes`, `jwt`, `print`, or `cv`), relevance-ranked labels with recently used action memory (localStorage, subtle recent marker), deep actions to open the Security Lab tab, interactive shell, security posture route, and resume outline/print view, intro replay, validated external profile links, two-key `g`-chord section jumps (`h a e p s v r t c`), and a `?` keybindings cheat-sheet modal. |
| **Quiet-Luxury Architectural UI** | Subtle 72px hairline grid + tactile film grain (zero ambient blur blobs, glowing orbs, or HUD corner-bracket clutter), flat `#080C16` obsidian cards, `CipherText` hex decode, numbered editorial indices (`01 /`–`08 /`), and a desktop `SectionRail`. |
| **About (`$ whoami`)** | Open-canvas editorial bio (ITERA Informatics Engineering), core focus tags, and philosophy paired asymmetrically with a monochrome Kali identity card. |
| **Experience Ledger** | Open hairline-ruled ledger with underline category tabs (with live per-category counts), multi-token keyword search across roles/responsibilities/skills, editorial index column, empty-state reset, and smooth expansion driven by structured TypeScript data. |
| **Project Showcase** | Underline-tabbed gallery cards (*VibesExplain*, *PocketLedger*, and archival slots) with monochrome obsidian preview plates, keyword search, status chips, default/name/status/stack sorting, a reset empty state, an inspection modal with one-click Markdown summary copy, and verified-only repository/demo links. |
| **Qualitative Skills Matrix** | Open borderless 2x2 architectural matrix (*Programming*, *Frontend*, *Cybersecurity*, *Tools & Databases*) with underline readiness tabs, live skill keyword search, visible-skill summary counter, empty-state reset, and 3-bar signal indicators (`Comfortable`, `Familiar`, `Learning`). |
| **Credential Vault** | Digital archive with underline category tabs and counts, keyword search across titles/issuers/state, archival obsidian plates, and image plus sandboxed PDF certificate previews. |
| **Resume / CV Strip** | Open hairline CV strip with clean structured preview modal, guarded PDF download, and a print-ready `/resume` route (print stylesheet, `Print / Save PDF`, ATS-friendly `Copy plain text`, `.txt` download, and JSON Resume v1.0.0 `.json` export) generated from verified portfolio data with placeholder contacts omitted. |
| **Security Posture Route** | Dedicated `/security` page summarizing transport, application, privacy, and responsible-disclosure controls, with safe links to the RFC 9116 manifest, security policy, and private advisory channel. |
| **Interactive Kali Shell & Crypto Lab** | Single-line `zsh` prompt (`whoami`, `neofetch`, `help`, `about`, `ls`, `cat <file>`, `tree`, `grep <pattern> <file>`, `find <pattern>`, `head <file> [lines]`, `tail <file> [lines]`, `wc <file>`, `stat <file>`, `file <file>`, `du [file]`, `skills`, `projects`, `experience`, `certs`, `security`, `sha256`, `sha512`, `base64 [-d]`, `base32 [-d]`, `hex [-d]`, `json [--min]`, `uuid`, `token [bytes]`, `hmac <secret> <message>`, `totp <secret> [6|8]`, `date`, `echo`, `history`, `replay`, `contact`, `clear`) with a read-only virtual workspace searchable across filenames and contents, file type identification, workspace disk usage totals, downloadable `.txt` session transcript export, cycling `Tab` completion, and sandboxed `sudo`/`rm` guards, paired with a 100% client-side Web Crypto Lab (SHA-256 hasher, Base64/Base32/Hex/URL codec, offline URL heuristic inspector, UUID/hex token forge, HMAC-SHA256/512 signer, PBKDF2 key derivation lab, AES-256-GCM passphrase vault, decode-only JWT inspector, passphrase entropy estimator with secure local password generator, local-only SHA-256 file checksum verifier with paste-to-compare, and RFC 6238 TOTP preview with live countdown). |
| **Telemetry, SEO & Easter Egg** | GPU-accelerated scroll progress bar, floating back-to-top button, dynamic `1200×630` OpenGraph social card (`next/og`), `sitemap.xml` + `robots.txt` with host/sitemap references, Schema.org `Person` + `WebSite` JSON-LD graph, canonical/metadataBase resolution, and a Konami-code Spider-Sense toast. |
| **Installable PWA Metadata** | Web app manifest (`/manifest.webmanifest`) with standalone display, `#05070D` theme/background colors, local SVG/ICO icons, and iOS `appleWebApp` metadata. |
| **Minimal Contact Hub** | One-click email copy interaction, centralized external platform slots, and an offline `.vcf` vCard download generated from verified channels only. |
| **Themed Recovery Boundary** | Route-level `error.tsx` matching the obsidian 404 interface, with safe error message/digest display, `Try Again` retry, and `Return Home` escape hatch. |

---

## Security Posture

Security is treated as a first-class engineering requirement across HTTP transport headers, client input handling, and media hygiene. See [`SECURITY.md`](./SECURITY.md) and [`public/.well-known/security.txt`](./public/.well-known/security.txt) for full disclosure details.

| Layer | Control |
| :--- | :--- |
| **Content Security Policy** | Strict `default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, and `upgrade-insecure-requests` (production) in `next.config.ts`. |
| **Transport & Framing** | `Strict-Transport-Security` (`max-age=63072000; includeSubDomains; preload`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`. |
| **Browser Isolation** | `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `X-DNS-Prefetch-Control: off`, and restrictive `Permissions-Policy`. |
| **Fingerprinting Defense** | `poweredByHeader: false` removes the `X-Powered-By` response header. |
| **URL & Path Validation** | `sanitizeExternalUrl` permits strictly `https:` / `mailto:` protocols; `isSafeLocalAssetPath` blocks path traversal (`..`), backslashes, and protocol-relative URLs. Both reject ASCII control characters with a stateless guard covered by unit tests. |
| **Iframe Sandboxing** | Embedded PDF certificate and CV previews apply `sandbox="allow-same-origin"`. |
| **Terminal Hardening** | `sanitizeTerminalInput` strips ANSI escape sequences and ASCII control characters, caps input at 120 chars, and bounds output history to 60 entries. |
| **Media Privacy** | Portrait JPEG assets in `public/images/` are re-encoded with EXIF/camera/location metadata stripped. |
| **Vulnerability Disclosure** | Standards-compliant RFC 9116 manifest served at `/.well-known/security.txt`. |

---

## Architecture & Project Structure

```text
shadowtrace/
├── public/
│   ├── .well-known/security.txt   # RFC 9116 vulnerability disclosure manifest
│   ├── certificates/              # Verified certificate images & PDFs
│   ├── documents/                 # Owner CV PDF directory
│   └── images/                    # EXIF-stripped portrait pair & project previews
├── src/
│   ├── app/                       # App Router entry, metadata, manifest, sitemap, robots, OG image, error/404, resume/security routes & loading
│   ├── components/
│   │   ├── animations/            # LightningIntro, AmbientParticles, Reveal, CipherText, SpiderPortraitTransform, SpiderSenseToast
│   │   ├── layout/                # PortfolioShell, Navbar, SectionRail, SectionChords, Footer, KaliLogo
│   │   ├── resume/                # Print, copy-text, and .txt download toolbar for the /resume route
│   │   ├── sections/              # Hero, About, Experience, Projects, Skills, Achievements, Resume, Terminal, Contact
│   │   ├── terminal/              # InteractiveTerminal, CyberToolkit, TerminalWorkspace
│   │   └── ui/                    # SectionHeading, SpotlightCard, BrandIcons, CommandPalette, ShortcutsModal, ScrollProgressBar, BackToTopButton
│   ├── data/                      # Centralized portfolio content (profile, experience, projects, skills, achievements, contact)
│   ├── hooks/                     # useReducedMotion, useKonamiCode, useActiveSection, useModalA11y, useCopyToClipboard
│   ├── lib/                       # cn, security, Web Crypto/HMAC/vault/checksum, PBKDF2, Base32, Hex, TOTP, JWT, URL, JSON formatter, virtual FS, project filters/sorting/summary, experience/skill/achievement filters, palette search/ranking, transcripts, resume text/JSON, vCard, site URL, security posture
│   └── types/                     # Shared TypeScript interfaces
├── tests/                         # Node test runner suites for lib helpers
├── next.config.ts                 # Security headers, CSP & Turbopack configuration
└── SECURITY.md                    # Responsible disclosure & security architecture
```

---

## Content Customization Guide

All portfolio content is cleanly separated from UI components so updates require editing only typed data files or dropping assets into `public/`:

| What to Update | Location | Notes |
| :--- | :--- | :--- |
| **Owner Profile & Portrait** | `src/data/profile.ts`, `public/images/` | Portrait assets live at `portrait-original.jpg` & `portrait-spiderman.jpg` (`800×1000`). |
| **CV / Resume PDF** | `public/documents/`, `src/data/profile.ts` | Add `Aulia-Rahmania-Falah-CV.pdf` and set `PROFILE.cv.available = true`. |
| **Experience Timeline** | `src/data/experience.ts` | Replace draft dates, responsibilities, and skills. |
| **Projects Showcase** | `src/data/projects.ts` | Add verified `repoUrl`, `demoUrl` (`https://`), and screenshots. |
| **Technical Skills** | `src/data/skills.ts` | Adjust categories and `Comfortable` / `Familiar` / `Learning` labels. |
| **Certificates & Awards** | `src/data/achievements.ts`, `public/certificates/` | Supports both image and sandboxed PDF previews. |
| **Contact Channels** | `src/data/contact.ts` | Update public email, GitHub, LinkedIn, and cybersecurity profile URLs. |

---

## Development Workflow & Quality Gates

This repository follows a structured **feature-branch workflow** (`feat/*`, `security/*`, `docs/*`) with incremental commits and `--no-ff` merges into `main`:

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Verification checks before every commit
npm run lint         # ESLint (zero errors & warnings)
npx tsc --noEmit     # Strict TypeScript type-checking
npm test             # Unit tests for sanitizers, crypto/HMAC/vault/checksum/PBKDF2, Base32/Hex/TOTP, JWT, URL, JSON formatter, virtual FS (find/head/tail/stat/file/du), project sorting & summaries, ledger/skill/vault filters, palette search/ranking/recents, transcripts, resume text/JSON, vCard, security posture & site URL helpers
npm run build        # Next.js production build & static prerendering
npm run start        # Serve production build locally
```

---

## Deployment

Designed for zero-configuration deployment on **Vercel** using the default Next.js preset (`npm run build`). No backend server, database, or secret environment variables are required.

For canonical URLs, `sitemap.xml`, `robots.txt`, and JSON-LD, the site origin resolves in this order:

1. `NEXT_PUBLIC_SITE_URL` — set this to your production URL (for example `https://your-domain.com`) when deploying on a custom domain.
2. `VERCEL_PROJECT_PRODUCTION_URL` — detected automatically on Vercel deployments.
3. `https://shadowtrace.example` — reserved placeholder used when neither variable is available (for example local builds).

```bash
# Optional: set an explicit production origin
NEXT_PUBLIC_SITE_URL=https://your-domain.com npm run build
```
