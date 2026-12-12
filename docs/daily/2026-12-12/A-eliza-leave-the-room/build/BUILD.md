# Rebuild: Leave the Room (slot A)

This folder holds the Remotion sources for the master, but not the media in `public/` (about 16 MB of
images, fonts and audio). Rebuild `public/` like this.

1. **Project**: copy the `history-documentary` skill's Remotion template, replace its `src/` with
   `build/src/`, then run `npm install`.
2. **Fonts** → `public/fonts/`. Get Bebas Neue 400 and Courier Prime 400/700 as woff2 files from
   `npm pack @fontsource/bebas-neue @fontsource/courier-prime` (in `files/`). See `src/fonts.ts`.
3. **Images**: download from Wikimedia Commons (see `../assets.md`):
   - `ORIGINAL_ELIZA_IN_MAD_SLIP.pdf` pages 1–2 at 1280 px
   - `Weizenbaum_1982.jpg` at 960 px
   - `IBM_7094_console2.agr.JPG` at 1280 px
   - `Teletype_Model_33_Terminal_June_1974.jpg` at 960 px

   Then make the plates:
   `python3 prep_A.py <img_dir> public/p` and `python3 prep_A2.py <img_dir> public/p`.
4. **Sound** → `public/sfx/`:
   `python3 .claude/skills/history-documentary/scripts/synth_sfx.py batch build/sound_cues.json -d public/sfx --seed <n>`
5. **Narration** → `public/vo/narration.wav`. Choose one:
   - **Today's take**: `channel/tools/make_vo.py script.md out/ --voice am_michael --speed 0.94 --beat-pause 0.8 --sent-pause 0.3`
     (Kokoro; set `KOKORO_DIR` to the folder that holds the model files).
   - **Channel voice**: ElevenLabs "Octavius" (see `channel/profile.md`). If the new take's timing
     differs, move the shot `from` times in `src/props.ts` to the new sentence starts.
     `vo_timeline.json` has today's times, for comparison.
6. **Render**:
   `npx remotion render src/index.ts HistoryDoc out/A_raw.mp4 --concurrency=1`
   Then master the audio to −14 LUFS / ≤ −1 dBTP and run `check_render.sh`.
