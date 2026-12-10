# Portrait Assets (Spider-Man Cursor Transformation)

The interactive portrait transformation uses two perfectly aligned 4:5 portrait layers:

1. **Original Portrait**: `public/images/portrait-original.svg` (currently a documented placeholder)
2. **Transformed Web-Slinger Artwork**: `public/images/portrait-spiderman.svg` (currently a documented original Spider-Man-inspired placeholder with matching pose & silhouette)

## How to Replace with Your Final Assets

1. Export your portrait photo (recommended 4:5 aspect ratio, e.g., `800x1000` or `1200x1500` `.jpg` / `.webp`) to `public/images/portrait-original.webp`.
2. Export your matching Spider-Man-inspired transformation artwork with the **exact same dimensions, framing, and pose** to `public/images/portrait-spiderman.webp`.
3. Update `PROFILE.portrait` in `src/data/profile.ts`:
   - Set `isPlaceholder: false`
   - Update `originalSrc` and `transformedSrc` to point to the new files.
