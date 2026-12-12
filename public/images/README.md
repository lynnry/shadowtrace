# Portrait Assets (Spider-Man Cursor Transformation)

The interactive portrait transformation uses two pixel-aligned `800×1000` (4:5) EXIF-stripped JPEG layers:

1. **Owner Portrait**: `public/images/portrait-original.jpg`
2. **Aligned Spider-Man Transformation Layer**: `public/images/portrait-spiderman.jpg` (upgraded with 3D spherical mask shading, raised/beveled webbing, dimensional lenses, and tactical blue/crimson suit lighting)

## Replacing or Updating Assets

- Both JPEG assets are saved as raw RGB images with all EXIF/camera/location metadata stripped.
- If you later generate an external AI-edited Spider-Man image matching your exact pose, crop/resize it to `800×1000` (EXIF-stripped) and overwrite `public/images/portrait-spiderman.jpg` — the detective magnifying glass lens will automatically use it.
- Configured in `src/data/profile.ts` under `PROFILE.portrait`.
