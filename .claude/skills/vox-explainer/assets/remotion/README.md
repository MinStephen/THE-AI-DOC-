# vox-doc: Remotion template

A data-driven paper world for the vox-explainer skill. All pieces sit on one big canvas, and a
camera path moves across it. 1920×1080 (16:9) or 1080×1920 (9:16), 30 fps.

```bash
npm install
bash make_placeholders.sh            # demo images in public/demo/
npx tsc --noEmit
npm run still                        # one frame: out/still.png
npm run render                       # final 16:9 master (one render tab, see note)
npm run render:vertical              # the same world framed 9:16
npx remotion render src/index.ts VoxDoc out/film.mp4 --concurrency=1 --props=props.json
```

| File | What |
|---|---|
| `src/theme.ts` | Palettes (`paper` reference look, `aidoc` THE AI DOC cyan), font stacks, frame sizes |
| `src/world.tsx` | `World` + camera keys (`smooth`, `whip`, `linear`, `cut`), `PaperGround`, `WindowLight`, `Grain`, `SheetWipe` (+ `coverTime`) |
| `src/pieces.tsx` | `InkTitle`, `Highlight`, `Numerals`, `IconNumber`, `Text`, `TornStrip`, `PaperImage`, `Cutout`, `Tape`, `Polaroid`, `LabelTape`, `Pin`, `Yarn`, `Marker`, `Stamp`, `Splatter`, `Route`, `PaperChart` |
| `src/VoxDoc.tsx` | Turns `{world, camera, pieces, wipes, vo, music, sfx}` into the film; `Piece` is the typed union of every piece |
| `src/sampleProps.ts` | The "Attention" cold open (31 s), timed from `script_timing.py --json` |
| `make_placeholders.sh` | Stand-in pages, photos and cut-outs. Replace them with sourced material |

**Coordinates.** Each piece's `(x, y)` is its center in world pixels. `at` is the second of the
film when it appears. A camera key puts world point `(x, y)` at the center of the frame at
`zoom`. At zoom 1, a 16:9 frame shows 1920×1080 world pixels.

**Rendering note.** Headless Chromium can drop compositor tiles when several render tabs run at
once, which makes a frame come out tiled 3×3. The template avoids the known triggers (no
`filter: drop-shadow`, no full-frame blend modes), but final masters still use
`--concurrency=1`. Draft at default concurrency, then always run
`scripts/check_render.sh out/film.mp4` before uploading.

The full workflow is in `../../references/production-remotion-vox.md`.
