# Rebuild: Please Go On (slot B)

This folder holds the Remotion sources for the master, but not the media in `public/` (about 10 MB).
Rebuild `public/` like this.

1. **Project**: copy the `vox-explainer` skill's Remotion template, replace its `src/` with `build/src/`,
   then run `npm install`.
2. **Fonts** → `public/fonts/`, from the `@fontsource` packages (in `files/`):
   - Playfair Display 400/700/900
   - Libre Baskerville 400/700
   - Special Elite 400
   - Archivo Black 400

   See `src/fonts.ts`.
3. **Archive** → `public/archive/`, from `ORIGINAL_ELIZA_IN_MAD_SLIP.pdf` on Commons:
   - `b_printout.jpg`: page 2 at 1280 px, crop x 243–663, y 138–885, scale to 1000 px wide, grayscale.
   - `b_folder_tab.jpg`: page 1, crop the tab and the handwritten note, scale to 1080×600.
   - `b_portrait.jpg`: `Weizenbaum_1982.jpg`, square crop of the face, 640×640.
4. **Sound** → `public/sfx/`:
   `python3 .claude/skills/vox-explainer/scripts/synth_sfx.py batch build/sound_cues.json -d public/sfx --seed 1212`
5. **Narration** → `public/vo/narration.wav`. Choose one:
   - **Today's take**: `channel/tools/make_vo.py script.md out/ --voice af_heart --speed 1.0 --beat-pause 0.6 --sent-pause 0.25`
   - **Channel voice**: ElevenLabs "Zuko". Each piece's `at` time is keyed to a word time in
     `vo_timeline.json`. Re-time the pieces after a new take, using `transcribe.py --json`.
6. **Render**:
   `npx remotion render src/index.ts VoxDocVertical out/B_raw.mp4 --concurrency=1`
   Then master the audio to −14 LUFS / ≤ −1 dBTP and run `check_render.sh`.
