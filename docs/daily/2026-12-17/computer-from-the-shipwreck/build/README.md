# Build files: The Computer From the Shipwreck

Rebuild on a fresh machine (see CLAUDE.md, "Fresh session setup"):

1. `bash .claude/skills/doc-channel-daily/scripts/new_hybrid_build.sh $SCRATCH/antik`, then symlink
   `node_modules` from `$SCRATCH/rtest`.
2. Copy in: `props.ts` and `words.ts` → `src/`, `antikythera.tsx` → `src/vox/`. In `src/Root.tsx`,
   import `filmProps` from `./props` and use it as `defaultProps`.
3. Voice: `python vo.py` (Kokoro `am_michael`, speed 1.05; fix the TTS path at the top), then
   `polish_vo.sh public/vo/vo.wav public/vo/vo_polished.wav`, `transcribe.py public/vo/vo.wav --json words.json`,
   `python3 make_words.py`.
4. Music: download the five Freesound tracks named in `music_plan.json` into `music_src/`
   (hurricane, respect, war_around_us, epic_dark_fantasy, for_her), then `fit_music.py music_plan.json -o public/music/bed.wav`.
5. Effects: `synth_sfx.py preset whip|rubber-stamp|callout-tick` → `public/sfx/whip.wav`, `stamp.wav`, `tick.wav`.
   `sfx.json` is the effects list for `remix_audio.py --report`.
6. Stills: `node stills.mjs 4.9 28.2 …` (writes `out/stills/`). Render: `npm run render -- --browser-executable=/opt/pw-browsers/chromium`.
