# Certificates & Credentials Directory

Place your verified certificate images (`.png`, `.jpg`, `.webp`) or PDF documents (`.pdf`) in this folder, then register them in `src/data/achievements.ts`.

Each entry in `src/data/achievements.ts` supports:
- `previewType`: `"image"` or `"pdf"`
- `previewSrc`: e.g. `"/certificates/my-certificate.pdf"` or `"/certificates/my-certificate.webp"`
- `credentialUrl`: optional verification URL (`string | null`)
- `isPlaceholder`: set to `false` once replaced with your real credential
