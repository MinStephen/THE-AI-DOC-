---
name: brand-poster-images
description: Create clean, crisp 4K brand images (posters, social cards, carousel slides, story frames, thumbnails) in Stephen Wisdom's motion-ad house style, and study them with FFmpeg. Renders vector type and brand SVGs natively at 2160x3840 (or 2160x2700 / 2160x2160 / 3840x2160), never upscaled; recaptures app screens at 4x pixel density; runs an FFmpeg study (sharpness, contrast, palette, detail, safe area) on every image. Use when asked for brand images, posters, stills, "the sections/frames of the ad as images", "4K images", "carousel", "story slides", "social posts like the video", or "study these images with FFmpeg".
---

# Brand poster images (4K, crisp)

Companion to `brand-motion-ad`. The ad's scenes ARE the posters: a scene rendered at its settled hold frame is a finished image. Worked example: `bread-ad/deliverables/sections-4k/` (13 sections) and `bread-ad/deliverables/sections-4k-study/STUDY.md`.

## Sizes (base canvas x scale 2)
| Use | Base | 4K output |
|---|---|---|
| Story / Reels / TikTok frame (9:16) | 1080x1920 | **2160x3840** |
| Feed post (4:5) | 1080x1350 | 2160x2700 |
| Square / carousel | 1080x1080 | 2160x2160 |
| YouTube / web hero (16:9) | 1920x1080 | 3840x2160 |

## Workflow
1. **Brand first** (same research as brand-motion-ad): the brand's own SVG logo and icons, its fonts loaded locally, colours from its CSS, and its own words. Verify any person's title before it goes on an image.
2. **Bitmaps at source resolution.** For each bitmap, check `native px >= displayed px x scale`:
   - App/web screens: recapture with Playwright at `deviceScaleFactor: 4` (390x844 viewport -> 1560 px wide), crop with ffmpeg, and keep the same aspect so the layout code doesn't change.
   - Photos: use the largest original. If a portrait is only 400 px, say so and ask for 1000 px+. Never sharpen-upscale silently. (Twitter avatars: the no-suffix URL is the original, usually 400 px.)
   - Everything else stays vector (SVG, CSS shapes, text).
3. **Pick the hold frame** for each section (after every entrance, before any exit); about 0.7-0.85 into the cut works for this style. For barrages, pick inside the word you want.
4. **Render**: `node scripts/render4k.mjs <CompositionId> sections.json deliverables/images-4k 2` (PNG, `scale: 2`). For one-off posters, add `<Still>` compositions (see `templates/Posters.tsx`) and render frame 0.
5. **Study with FFmpeg**: `python3 scripts/study.py deliverables/images-4k out/study`. It reports, per image:
   - size (must be exactly the target; flags non-4K)
   - **blur** (`blurdetect`, block 64): crisp flat graphics read about 3-5; above ~6 means something is soft
   - **edge %** (`edgedetect`): detail density
   - **luma / contrast / saturation** (`signalstats`): check the set alternates dark and bright so each card reads as a new beat
   - **detail** (normalised `entropy`): one-idea cards should be low (< 0.2)
   - **palette** (`palettegen`, 6 colours): every colour should be a brand token or a tint of one
   - content box vs. the safe area (x 90-990, y 250-1580 at 1080 base, scaled)
6. **Look at 1:1 crops** of the riskiest areas (the screen in the phone, the photo, the smallest type): `ffmpeg -i img.png -vf crop=900:700:X:Y crop.png`. The numbers don't replace eyes.
7. **Fix and re-render**. Common fixes: an accent rule crossing the text (place rules under the last line's descender), a line running past the margin (smaller size or auto-fit), a speed line over a letter (keep decoration behind and off text), a photo upscaled more than 1.3x (ask for a larger photo).
8. **Deliver**: the PNGs, an overview sheet (`ffmpeg -pattern_type glob -i '*.png' -vf "scale=540:-1:flags=lanczos,tile=7x2:padding=16:margin=16:color=0x0B0716"`), and STUDY.md with the table and plain-language findings. If any fix also applies to the video, re-render the video too.

## House look (what the study found works)
- One idea per image on a flat brand field. Fine grid at 6-10 % opacity, rings and corner ticks as quiet structure.
- Huge geometric type (110-300 px at the 1080 base), the last line or key words in the accent colour, a thin accent rule under it.
- Alternate dark (luma about 40-55), brand-colour (about 105-125) and light (about 215-225) cards across a set.
- Real product UI in a phone, coin/icon pairs from the brand's SVGs, a creator credit card (photo in a glowing ring, NAME, spaced-caps role).

## Traps
- `renderStill` needs `browserExecutable` (preinstalled headless shell) in **both** `selectComposition` and `renderStill`.
- ffmpeg 6 `entropy` keys are per plane: convert with `format=gbrp` and read `normalized_entropy.normal.G`.
- PNG sizes of 0.2-4.6 MB are normal at 4K. Very small files are flat fields, not errors; check them visually anyway.
