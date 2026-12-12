# Portrait Assets (Spider-Man Cursor Transformation)

The interactive portrait transformation uses two pixel-aligned `800×1000` (4:5) EXIF-stripped JPEG layers:

1. **Owner Portrait**: `public/images/portrait-original.jpg`
2. **Aligned OG Spider-Man Transformation Layer**: `public/images/portrait-spiderman.jpg` (hairless classic OG domed cowl, red-and-blue color-blocked suit with raised webbing and chest spider emblem, zero harness/garterbelt, aligned 1:1 to the owner's pose)

## Replacing or Updating Assets

- Both JPEG assets are saved as raw RGB images with all EXIF/camera/location metadata stripped.
- If you later replace `public/images/portrait-spiderman.jpg`, export at `800×1000` (EXIF-stripped) matching the same pose so the detective magnifying glass lens reveals seamlessly.
- Configured in `src/data/profile.ts` under `PROFILE.portrait`.
