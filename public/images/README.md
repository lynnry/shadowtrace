# Portrait Assets (Spider-Man Cursor Transformation)

The interactive portrait transformation uses two pixel-aligned `800×1000` (4:5) EXIF-stripped JPEG layers:

1. **Owner Portrait**: `public/images/portrait-original.jpg`
2. **Aligned Spider-Man Transformation Layer**: `public/images/portrait-spiderman.jpg`

## Privacy & Alignment Notes

- Both JPEG assets are written cleanly as raw RGB images with all EXIF/camera/location metadata stripped.
- Both layers share identical `800×1000` dimensions and pose geometry so the feathered CSS radial mask smoothly reveals the web-slinger suit, mask, and studio backdrop beneath the pointer.
- Configured in `src/data/profile.ts` under `PROFILE.portrait`.
