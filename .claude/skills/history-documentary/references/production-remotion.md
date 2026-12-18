# Production: from director's package to MP4 (Remotion)

The picture engine is Remotion (React → video). The template in `assets/remotion/` implements
the shot families, the three type voices, film finish and transitions as a data-driven
composition. The shot list becomes a JSON `shots` array, and the film renders from it.
For Remotion mechanics beyond this file, use the installed `remotion:*` skills.

## Contents
1. Set up the project
2. Prepare assets (archives, cut-outs, props)
3. Voice-over and timing
4. Sound effects and bed
5. Encode the shot list
6. Render, master, verify
7. Troubleshooting

---

## 1. Set up the project
```bash
SKILL=.claude/skills/history-documentary
mkdir -p film && cp -r $SKILL/assets/remotion film/<slug> && cd film/<slug>
npm install
bash make_placeholders.sh            # stand-ins in public/demo/ so the sample renders immediately
npx tsc --noEmit                     # type-check
npx remotion studio src/index.ts     # optional live preview (local machine)
```

**Fonts.** For the exact look, load **Bebas Neue** (captions and numbers) and
**Courier Prime** (callouts). For example:
```bash
npm i @remotion/google-fonts@4.0.548
```
```ts
// src/fonts.ts, imported once from Root.tsx
import {loadFont as bebas} from '@remotion/google-fonts/BebasNeue';
import {loadFont as courier} from '@remotion/google-fonts/CourierPrime';
bebas(); courier();
```
Without them, the stacks in `theme.ts` fall back to system faces.

## 2. Prepare assets
Layout under `public/`:
```
public/archive/   genuine photos (licensed, listed in assets.md)
public/cutouts/   transparent PNG subjects cut from archive photos (family A/E)
public/props/     objects, sets, diagrams (photographed, rendered, or AI-generated and labelled)
public/vo/        narration
public/sfx/       synthesized SFX (+ optional drone bed)
public/music/     music bed from make_music.py
```
- **Cut-outs for 2.5D parallax.** Remove the background from the archival photo and keep the
  original as the background plate. Inpaint or blur the hole where the subject was. Options:
  `rembg` (pip), an image-editing connector, or a manual mask. Cutting out *real* photos is fine.
  Generating new faces isn't (see `archives-and-ethics.md`).
- **Resolution.** Plates should be ≥1080×1920 after cropping. Upscale old photos
  conservatively and label them "restored".
- **Props and sets.** Build them as images (see the prompt templates in
  `visual-grammar.md` §8). Prices, years and labels are added as type in Remotion, never baked
  into images.

## 3. Voice-over and timing
1. Run `python3 $SKILL/scripts/script_timing.py script.md --json > timing.json`. This gives
   first-pass beat and sentence times.
2. Generate the VO **per beat** (one file per beat), for example with ElevenLabs
   `creative_generate_speech`, using a voice picked from `creative_list_voices`. Use the same
   voice and settings for every beat.
3. Assemble with real breaths and measure the true beat starts:
   ```bash
   cd public/vo
   ffmpeg -v error -y -f lavfi -i anullsrc=r=48000:cl=mono -t 0.7 _gap.wav
   : > list.txt; t=0
   for f in 01_hook.mp3 02_problem.mp3 03_escalation.mp3; do   # one file per beat, in order
     o="_$(basename "${f%.*}").wav"
     ffmpeg -v error -y -i "$f" -ar 48000 -ac 1 -c:a pcm_s16le "$o"
     d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$o")
     echo "${f%.*} starts at ${t}s"
     printf "file '%s'\nfile '_gap.wav'\n" "$o" >> list.txt
     t=$(python3 -c "print(round($t + $d + 0.7, 2))")
   done
   ffmpeg -v error -y -f concat -safe 0 -i list.txt -c:a pcm_s16le narration.wav
   ```
   The printed start times are the beat starts. Snap each beat's first shot `from` to them.
4. For caption sync, run `transcribe.py narration.wav --json words.json` (word timestamps), and
   start each caption on its first spoken word.

## 4. Sound effects and bed
Write `sound_cues.json` from the cue sheet, then render it:
```bash
python3 $SKILL/scripts/synth_sfx.py batch sound_cues.json -d public/sfx/
python3 $SKILL/scripts/make_music.py --duration <film seconds> --sections "<start:mood:intensity,…>" \
    --hits <reveal s> --vo public/vo/narration.wav -o public/music/bed.wav
python3 $SKILL/scripts/synth_sfx.py drone --dur <film seconds + 2> --root 55 --tone 1100 -o public/sfx/bed.wav   # optional
```
Keep to about 8 cues a minute (`doc-channel-daily/references/sound-mix.md`).
Place each cue in the `sfx` array with its `at` time (seconds), usually aligned to a shot's
`from` or a transition. Volumes are linear 0–1: VO 1.0, the music bed 1.0 (it is already ducked
and levelled), the drone 0.12 (fixed), hero SFX 0.4–0.6.

## 5. Encode the shot list
`props.json` matches `HistoryDocProps` in `src/HistoryDoc.tsx`:
```json
{
  "palette": "rosso",
  "vo": "vo/narration.wav",
  "music": "music/bed.wav",
  "bed": "sfx/bed.wav",
  "shots": [
    {"from": 0, "dur": 1.6, "family": "A", "image": "archive/lamb_room.jpg", "subject": "cutouts/lamb.png", "out": "whip"},
    {"from": 1.5, "dur": 1.7, "family": "B", "image": "props/desk_prints.jpg", "caption": "BOUGHT A FERRARI", "in": "whip"},
    {"from": 7.0, "dur": 1.9, "family": "C", "image": "props/clutch_exploded.jpg",
     "callouts": [{"label": "clutch slipping", "x": 240, "y": 1500, "dotX": 540, "dotY": 1080, "delay": 6}]},
    {"from": 13.0, "dur": 1.8, "family": "D", "image": "props/clutch_drawing.jpg", "ring": {"x": 540, "y": 980, "r": 230},
     "caption": "BUT IT STILL SLIPPED", "out": "dip"},
    {"from": 19.0, "dur": 2.0, "family": "H", "image": "archive/witness.jpg", "witness": {"name": "Valentino Balboni", "role": "his test driver"}},
    {"from": 29.0, "dur": 5.0, "family": "E", "image": "props/factory_night.jpg", "subject": "cutouts/lamb.png",
     "second": "cutouts/enzo.png", "rackAt": 0.5},
    {"from": 47.5, "dur": 3.0, "family": "F", "image": "archive/presentation_1963.jpg", "year": "1963", "title": "LAMBORGHINI"},
    {"from": 60.0, "dur": 2.0, "family": "G", "image": "props/asphalt_miura.jpg", "years": [1966, 1973]}
  ],
  "sfx": [{"src": "sfx/whip_01.wav", "at": 1.45}, {"src": "sfx/clutch_slip.wav", "at": 7.0, "volume": 0.55}]
}
```
Rules of thumb:
- Overlap whip-connected shots by about 0.1–0.15 s, so the blur-out and blur-in cross.
- Captions live on the shot that is on screen when the phrase is spoken.
- Shots hold 1.5–4 s.
- Family C/D images should already show the object well lit on black or paper. The template
  adds motion, rings and callouts.
- Callout coordinates are in the 1080×1920 frame: `dotX/dotY` on the object and `x/y` where the
  label sits.

## 6. Render, master, verify
```bash
npx remotion render src/index.ts HistoryDoc out/film_raw.mp4 --props=props.json --concurrency=1
# in a cloud container with preinstalled Chromium, add: --browser-executable=/opt/pw-browsers/chromium
bash .claude/skills/doc-channel-daily/scripts/master.sh out/film_raw.mp4 out/film.mp4   # -14 LUFS, gentle limiter
ffmpeg -i out/film.mp4 -af ebur128 -f null - 2>&1 | grep -A8 Summary      # expect I ≈ -14 LUFS
bash $SKILL/scripts/check_render.sh out/film.mp4 out/qc                  # format, loudness, frame jumps
bash $SKILL/scripts/study_reference.sh out/film.mp4 out/qc               # contact sheets of YOUR film
```
**Use one render tab for masters.** With several tabs in parallel, headless Chromium can drop
compositor tiles on filter-heavy frames, so a frame comes out tiled 3×3. This template's glows
(rim light, rack focus, accent ring) are filters. In testing, the 16 s sample at default
concurrency had 3 tiled frames. `check_render.sh` lists every abrupt jump and draws them in
`jumps.png`. Every jump should be a planned cut, whip or dip. Draft fast with
`npm run render:draft`, and render the master with `--concurrency=1`.
Read `out/qc/sheets/*.jpg` and compare them with `reference-breakdown.md`. Check that:
- the picture changes every 2–4 s
- the accent appears only where it should
- captions are short
- the last frame matches the first

Fix what's off and re-render. As a speed reference, the 16 s sample at half scale rendered in
about 45 s in a cloud container.

## 7. Troubleshooting
| Symptom | Fix |
|---|---|
| `Could not find a browser` / download blocked | Pass `--browser-executable` pointing at an installed Chromium |
| Blank image | The path must be relative to `public/` (no leading slash), or a full https URL |
| Captions in a plain font | Load the fonts (§1) |
| Cut-out edges halo | Feather the mask 2–3 px, and darken the background plate (`dim`) |
| Audio drifts from picture | Re-measure beat starts from the assembled `narration.wav`, not from the script estimate |
| Render too slow | Render at `--scale=0.5` for drafts. Parallel tabs (`--concurrency`) are faster but can glitch, so keep masters at `--concurrency=1` |
| A frame is tiled 3×3 or striped | Parallel-render glitch: re-render with `--concurrency=1`, and confirm with `check_render.sh` |
