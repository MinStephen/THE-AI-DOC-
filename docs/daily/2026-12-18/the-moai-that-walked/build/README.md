# Build files: The Statues That Walked

Rebuild on a fresh machine (see CLAUDE.md, "Fresh session setup"):

1. `bash .claude/skills/doc-channel-daily/scripts/new_hybrid_build.sh $SCRATCH/moai`, then symlink
   `node_modules` from `$SCRATCH/rtest`.
2. Copy in: `props.ts` and `words.ts` → `src/`, `moai.tsx` → `src/vox/` (and delete `src/vox/antikythera.tsx` if the scaffold copied it). In `src/Root.tsx`,
   import `filmProps` from `./props` and use it as `defaultProps`.
3. Voice: `python vo.py` (Kokoro `am_michael`, speed 1.05; fix the TTS path at the top), then
   `polish_vo.sh public/vo/vo.wav public/vo/vo_polished.wav`, `transcribe.py public/vo/vo.wav --json words.json`,
   `python3 make_words.py`.
4. Music: download the five Freesound tracks named in `music_plan.json` into `music_src/`
   (wonder 720980, darkwood 789397, building 789402, epic_orchestra 218744, adventure 716478; use each page's HQ preview), then `fit_music.py music_plan.json -o public/music/bed.wav`.
5. Effects: `synth_sfx.py preset whip|rubber-stamp|callout-tick` → `public/sfx/whip.wav`, `stamp.wav`, `tick.wav`.
   `sfx.json` is the effects list for `remix_audio.py --report`.
6. Stills: `node stills.mjs 5.8 33.3 56.5 85.6 …` (writes `out/stills/`). Render: `npm run render -- --browser-executable=/opt/pw-browsers/chromium`.
