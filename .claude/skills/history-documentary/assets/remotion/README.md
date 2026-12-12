# history-doc: Remotion template

A data-driven Remotion composition for the history-documentary skill. 1080×1920, 30 fps.

```bash
npm install
bash make_placeholders.sh        # demo images in public/demo/
npx tsc --noEmit
npx remotion render src/index.ts HistoryDoc out/film.mp4 --concurrency=1 [--props=props.json]
bash $SKILL/scripts/check_render.sh out/film.mp4   # SKILL=.claude/skills/history-documentary; only planned cuts may jump
```

| File | What |
|---|---|
| `src/theme.ts` | Palettes (`rosso` reference look, `aidoc` THE AI DOC cyan), font stacks, frame size |
| `src/components.tsx` | `Plate`, `ParallaxPortrait` (A), `Diorama` (B), `RackFocus` (E), `IrisWitness` (H), `YearStamp` (F), `GroundYears` (G), `AccentRing` (D), `Caption`, `Callout`, `LowerThird`, `FilmFinish`, `ShotTransition` |
| `src/HistoryDoc.tsx` | Turns a `shots` array (+ VO, bed, SFX) into the film |
| `src/sampleProps.ts` | 16 s demo that touches every shot family |
| `make_placeholders.sh` | Stand-in images, to be replaced with licensed archives and props |

The full workflow is in `../../references/production-remotion.md`.
