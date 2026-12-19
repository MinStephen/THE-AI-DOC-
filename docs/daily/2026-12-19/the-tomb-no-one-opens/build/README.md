# Build files: The Tomb No One Opens

Rebuild on a fresh machine (see CLAUDE.md, "Fresh session setup"):

1. `bash .claude/skills/doc-channel-daily/scripts/new_hybrid_build.sh $SCRATCH/tomb`, then symlink
   `node_modules` from `$SCRATCH/rtest`.
2. Copy in: `props.ts` and `words.ts` → `src/`; `tomb.tsx` → `src/vox/`; and the Moai figure file
   `docs/daily/2026-12-18/the-moai-that-walked/build/moai.tsx` → `src/vox/` (this film uses its `scenery` sky
   and its `clock`). In `src/Root.tsx`, import `filmProps` from `./props` and use it as `defaultProps`.
3. Voice: `python vo.py` (Kokoro `am_michael`, speed 1.05; fix the TTS path at the top), then
   `polish_vo.sh public/vo/vo.wav public/vo/vo_polished.wav`, `transcribe.py public/vo/vo.wav --json words.json`,
   `python3 make_words.py`.
4. Music: download the five Freesound tracks named in `music_plan.json` into `music_src/<id>.mp3`
   (840945, 418210, 608813, 608811, 387223; use each page's HQ preview; all CC0), then
   `fit_music.py music_plan.json -o public/music/bed.wav` and `check_bed.py public/music/bed.wav`.
5. Effects: `synth_sfx.py preset whip|rubber-stamp|callout-tick|part-on-bench` → `public/sfx/whip.wav`,
   `stamp.wav`, `tick.wav`, `clink.wav`. `sfx.json` is the effects list for `remix_audio.py --report`.
6. Stills: `node stills.mjs 3.0 5.6 11.8 …` (writes `out/stills/`). Render:
   `npx remotion render src/index.ts Hybrid out/film.mp4 --concurrency=1 --browser-executable=/opt/pw-browsers/chromium`.
