# Shadowtrace — Aulia Rahmania Falah Portfolio

A Kali Linux-inspired, cybersecurity-themed personal developer portfolio for **Aulia Rahmania Falah** (Informatics Engineering, Institut Teknologi Sumatera / ITERA).

## Tech Stack

- **Next.js** (App Router, TypeScript)
- **Tailwind CSS v4**
- **Motion for React** (`motion`)
- **GSAP** (Lightning intro timeline)
- **Lucide React**

## Key Features

- **Cinematic Lightning Introduction**: Once-per-session terminal boot sequence and electric blue/white GSAP lightning reveal with Skip control and `prefers-reduced-motion` support.
- **Signature Spider-Man Cursor Transformation**: Dual-layer aligned portrait with `requestAnimationFrame`-smoothed feathered CSS radial masking (zero pointermove React re-renders), touch-drag support, and accessible `Peek Lens` toggle.
- **About (`$ whoami`)**: Academic profile, technology philosophy, and Kali-prompt terminal identity card.
- **Experience Timeline**: Filterable, expandable timeline backed by `src/data/experience.ts`.
- **Projects Showcase**: Project cards with detail inspection modal backed by `src/data/projects.ts`.
- **Technical Skills**: Categorized skills with honest qualitative labels (`Comfortable`, `Familiar`, `Learning`) in `src/data/skills.ts`.
- **Achievements & Certificate Vault**: Digital credential archive supporting image and PDF previews in `src/data/achievements.ts`.
- **Resume / CV Section**: Synchronized structured CV preview modal and PDF download slot.
- **Interactive Terminal**: Client-side simulated Kali shell (`whoami`, `help`, `about`, `skills`, `projects`, `experience`, `contact`, `clear`) with history and Tab autocomplete.
- **Minimal Contact Section**: Copy-email button and editable platform links in `src/data/contact.ts`.

## Replacing Placeholder Assets & Draft Data

1. **Portrait & Spider-Man Transformation Layer**: See `public/images/README.md` and update `PROFILE.portrait` in `src/data/profile.ts`.
2. **CV / Resume PDF**: Place `Aulia-Rahmania-Falah-CV.pdf` in `public/documents/` and set `PROFILE.cv.available = true` in `src/data/profile.ts`.
3. **Certificates**: Add image/PDF certificates to `public/certificates/` and update `src/data/achievements.ts`.
4. **Experience, Projects, Skills & Contact**: Edit the centralized TypeScript files under `src/data/`.

## Development & Production

```bash
npm install
npm run dev      # Start local dev server
npm run lint     # Run ESLint
npx tsc --noEmit # TypeScript check
npm run build    # Production build
npm run start    # Run production server
```

## Deployment (Vercel)

Connect this GitHub repository to Vercel with the default Next.js preset (`npm run build`). No environment variables or backend database are required.
