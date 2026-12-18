# Production: from script to MP4 (Remotion paper world)

## Contents
1. Set up the project
2. Plan the world (layout before animation)
3. Prepare assets
4. Voice-over and timing
5. Encode the world: pieces, camera, wipes
6. Sound
7. Render, master, QC
8. Vertical (Shorts) version
9. Long-form tips
10. Troubleshooting

---

## 1. Set up the project
```bash
SKILL=.claude/skills/vox-explainer
mkdir -p film && cp -r $SKILL/assets/remotion film/<slug> && cd film/<slug>
npm install
bash make_placeholders.sh            # stand-ins so the sample renders immediately
npx tsc --noEmit
npm run still                        # out/still.png
```
**Fonts.** For the exact look, load these with `npm i @remotion/google-fonts@4.0.548`:
- **Playfair Display**: title and numerals
- **Libre Baskerville**: highlighter phrases
- **Special Elite**: typewriter
- **Archivo Black**: label tape and stamps

```ts
// src/fonts.ts, imported once from Root.tsx
import {loadFont as playfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as baskerville} from '@remotion/google-fonts/LibreBaskerville';
import {loadFont as elite} from '@remotion/google-fonts/SpecialElite';
import {loadFont as archivo} from '@remotion/google-fonts/ArchivoBlack';
playfair(); baskerville(); elite(); archivo();
```
In a cloud container, add `--browser-executable=/opt/pw-browsers/chromium` to every render
and still command.

## 2. Plan the world (layout before animation)
1. List the beats from `script_timing.py --json`, with their start and end times.
2. Give each beat a **region**: a rectangle on the world canvas, about one frame at zoom 1
   (1920×1080), spaced 200–600 px apart. Order the regions so each camera move is short and
   reads naturally:
   - right = next
   - down = deeper (record and evidence)
   - a whip = a change of subject
3. Sketch the layout as an ASCII map in `world.md` (see `visual-grammar-vox.md` §8). Size the
   canvas to fit, for example 6400×3600 for a 30 s cold open, or about 20000×12000 for an 8 min
   explainer.
4. For each region, list its pieces and their `at` times. Each piece appears on the word that
   names it (± 0.2 s).

## 3. Prepare assets
```
public/archive/   genuine documents and photos (licensed, listed in assets.md)
public/cutouts/   transparent PNG objects (ships, cars, bubbles, icons)
public/maps/      base maps (public domain or OSM with credit)
public/vo/        narration
public/sfx/       foley
public/music/     music bed from make_music.py
```
- Pre-grade photos (black and white, contrast) with ffmpeg or an editor, so the template does
  less filtering per frame: `ffmpeg -i in.jpg -vf "hue=s=0,eq=contrast=1.1" out.jpg`.
- Size images close to their on-world size (a 520-px polaroid needs about 600 px of image, not
  4000).
- Prices, dates, names and labels are typed in Remotion (`text`, `label`, `numerals`, polaroid
  `caption`), never baked into images.

## 4. Voice-over and timing
Use the recipe in the history-documentary skill's `production-remotion.md` §3, with **0.6 s**
gaps between beats (the Vox delivery is calmer):
1. Run `script_timing.py script.md --json`, then generate the VO per beat with ElevenLabs
   `creative_generate_speech`, using the same voice for every episode.
2. Assemble with `_gap.wav` and a concat list, and read off the true beat starts.
3. Run `transcribe.py narration.wav --json words.json` for word times. Set each piece's `at` to
   its word.

## 5. Encode the world: pieces, camera, wipes
`props.json` matches `VoxDocProps` (`src/VoxDoc.tsx`). The sample (`src/sampleProps.ts`) is a
complete 31 s example. The shape is:
```json
{
  "palette": "paper", "aspect": "16:9", "world": {"w": 6400, "h": 3600}, "duration": 31,
  "vo": "vo/narration.wav", "music": "music/bed.wav", "musicVolume": 1,
  "wipes": [{"at": 4.3, "dur": 0.9, "from": "right"}],
  "camera": [
    {"t": 0, "x": 860, "y": 620, "zoom": 1.2},
    {"t": 1.6, "x": 1450, "y": 860, "zoom": 1.0},
    {"t": 4.71, "x": 1150, "y": 1960, "zoom": 1.1, "ease": "cut"},
    {"t": 20.75, "x": 4850, "y": 2250, "zoom": 0.86, "ease": "whip"}
  ],
  "pieces": [
    {"kind": "title", "text": "The Sinking", "x": 760, "y": 520, "size": 170, "at": 0.1},
    {"kind": "highlight", "text": "April 14th", "x": 1150, "y": 1730, "size": 100, "at": 5.2},
    {"kind": "numerals", "text": "1912", "x": 1150, "y": 2010, "size": 400, "at": 5.5},
    {"kind": "iconNumber", "icon": "skull", "text": "1,500", "x": 1820, "y": 2060, "at": 9.0},
    {"kind": "polaroid", "src": "archive/smith.jpg", "x": 4250, "y": 2150, "w": 520, "caption": "EDWARD SMITH", "at": 20.9},
    {"kind": "label", "text": "Captain", "x": 4300, "y": 2480, "at": 22.0},
    {"kind": "marker", "shape": "circle", "x": 4250, "y": 2150, "w": 700, "h": 800, "at": 24.0},
    {"kind": "stamp", "icon": "skull", "x": 4500, "y": 2400, "at": 26.0}
  ],
  "sfx": [{"src": "sfx/sheet.wav", "at": 4.3}, {"src": "sfx/whip.wav", "at": 20.2}]
}
```
**Camera keys** (`t`, `x`, `y`, `zoom`, `rot`, `ease`):

| Ease | Use | Timing |
|---|---|---|
| `smooth` (default) | Region-to-region moves | 0.8–1.6 s |
| `linear` | The slow push or drift inside a region, to the next key | Over the whole beat |
| `whip` | A change of subject | 0.45–0.6 s. Motion blur comes on automatically |
| `cut` | Holds the previous key, then jumps at `t`. Hide it under a sheet wipe (`coverTime(wipe)` = `at + 0.45·dur`) | Instant |

Every region needs a `linear` key at its end, so the frame never freezes.

**Pieces.** These are the families from `visual-grammar-vox.md` §4:

| Kind | Family | Key props |
|---|---|---|
| `title` | V1 | `text`, `size`, `at` |
| `strip` | V2 | `w`, `h`, `fill` or `image`, `ghost`, `waves`, `seed` |
| `cutout` | V2/V3 | `src`, `w`, `path` (timed keys), `bob` |
| `highlight` | V4 | `text`, `size`, `dur` |
| `numerals` | V4 | `text`, `mode` (`type`/`count`), `dur` |
| `iconNumber` | V4 | `icon` (`skull`/`person`/`none`), `text` |
| `image` | V5 | `src`, `w`, `from` (slide direction), `bw` |
| `polaroid` | V6 | `src`, `w`, `caption`, `captionAt` |
| `pin` / `yarn` / `label` / `tape` | V6 | Pins at a polaroid's top center (y − 0.61·w); yarn `from`/`to` = pin points |
| `route` | V7 | `points` (world px), `dur`, `dashed`, `head` |
| `chart` | V8 | `bars` [{label, value}], `w`, `h`, `unit`. **Real data only, cited** |
| `marker` | V9 | `shape` (`circle`/`underline`/`arrow`/`cross`), `w`, `h`, `dur` |
| `stamp` / `splatter` | V9 | `text` or `icon` (`skull`/`x`/`question`) |
| `text` | Any | `font` (`body`/`typewriter`/`title`/`numerals`/`label`), `type`, `rate` |

Pieces render in array order, so later pieces sit on top. A polaroid is about `1.22·w` tall.

**Drawn cut-outs (`src/illo.tsx`).** These are the default way to show a person, a vehicle or an object
the narration names. Each one is flat colour shapes under one cut-paper filter: a rough edge, a cream
border, grain and a drop shadow.

| Kind | Key props |
|---|---|
| `fig` | `fig` (below), `x`, `y` (centre), `w`, `at`, `enter` (`pop`/`drop`/`left`/`right`/`bottom`/`none`), `path` (timed keys), `walk`, `sway`, `shake` `[from, to, px]`, `flip`, `edge`, `outAt`, `until`, `z`, `opts` |
| `board` | A cork board with a wooden frame: `x`, `y`, `w`, `h`. Use it as the home base of an investigation story |
| `panel` | A coloured paper backdrop for a region: `fill` or `gradient`, `torn` |
| `chat` | A chat bubble with HTML text: `side` (`user`/`bot`), `text`, `w`, `size`, `hl` and `hlAt` (yellow marker on a substring). Use it for chatbot exchanges, verbatim from the record |

The `fig` names and their `opts`:
- `person`: generic, role-labelled cartoon people. `role` (`lawyer`/`judge`/`passenger`), `skin`, `hair`
  (`short`/`side`/`grey`/`bun`/`curly`), `hairColor`, `suit`, `tie`, `pants`, `glasses`, `seated`.
  - `hold` and `holdL` (`briefcase`/`papers`/`gavel`/`magnifier`/`phone`).
  - `armL` and `armR` take `[t, degrees]` keys; 0 is hanging down, 90 is pointing sideways.
  - `talk` takes `[from, to]` pairs and flaps the mouth.
  - `mood` and `moods` take `[t, mood]` keys (`neutral`/`smile`/`frown`/`shock`).
  - A person 300 wide stands about 630 tall.
- Places and vehicles: `plane`, `cabin`, `seat`, `cart`, `skyline`, `courthouse`, `bench`.
- Evidence:
  - `card` (`title`, `sub`, `xAt` draws a red X)
  - `book` (`lines`, `sub`)
  - `frame` (a polaroid of another fig: `inner: {fig, opts}`, `caption`)
  - `envelope`, `money` (`text`), `hourglass` (`from`, `to`), `shelf`, `bin`
- Machines: `laptop` (`msgs` that type themselves), `phone`, `machine` (a generic robot; `look` keys),
  `tile` (`word`, `bar` 0–1, `hot`). Bars are schematic: never print numbers you didn't source.
- Graphic: `gavel` (`strikes` seconds), `burst` (`text`), `bubble` (`lines`, `tail`, `font`), `question`.

**Ancient world (`src/ancient.tsx`).** Add `import './vox/ancient';` once in `props.ts`; it adds these
to `FIGS`. Every `[from, to]` opt animates between those film seconds. The worked example is
`docs/daily/2026-12-14/river-built-pyramids/build/props.ts`.
- Places:
  - `pyramid`: `build` lays the courses bottom-up; also `light`, `shade`, `cap`, `casing`.
  - `sun` (`color`, `ray`), `earth`, `palm`, `dunes` (`back`, `mid`, `front`).
  - `river` (1200×260 band): `fill`/`dry` grow or shrink the water, `bank` (`'none'` for no bank), `color`.
    A horizontal band reads best. Move it with `path` (e.g. "drifted east"), and lay a sand `panel` under it.
  - `egyptmap`, `branchmap` (`draw`, `pops` [times], `cause`, `river`), `buried` (`reveal`), `cave` (`glow`),
    `tower` (`grow`, `h`, `color`, `roof`): use `tower` for a height comparison.
- People and work: `egyptian` (generic worker or official: `skin`, `kilt`, `armL`/`armR` keys,
  `hold` `pen`/`lever`/`log`, `holdL`, `sash`); `boat` (`crew`, `blocks`, `row`, `sail`, `cargo`; `flip` for
  leftward travel); `block` (`color` `white`/`local`/`granite`, `tag`); `sledge`, `ramp`.
- Evidence and science: `scroll` (`unroll`, `red`), `satellite` (`ping`), `drillsite` (`drill`, `core`),
  `pollen` (`color`, `seed`), `reeds` (`grow`, `n`), `magnifier`, and `ufo` for busted theories.
- `stamp` pieces take `color` (e.g. green for EVIDENCE, amber for POSSIBLE). A stamp on cork or a dark
  backdrop is faint: put it on paper or sky, or use a dark `label` tape (e.g. STILL DEBATED) instead.

People stay generic and are labelled by role (`THE LAWYER`, `THE JUDGE`), or by name on a label tape.
Never draw a likeness of a real person, a real logo or a real livery. A new object is a new `Draw` entry in
`FIGS` with a `viewBox` size and an SVG `draw({t, o})`: flat fills, three or four colours, no outlines.

**Karaoke captions** (the `Hybrid` composition's `captions` prop) burn in 1–3 words at a time, with the
spoken word in yellow. Pass the narration's word times from `transcribe.py --json` (each word as
`{w, s, e}`), at `y` about 1500 for 9:16. Keep the main subject of every frame above y ≈ 1380.

**End card** (the `Hybrid` composition's `endCard` prop, or `<EndCard at dur line handle />` from
`illo.tsx` in any composition): a visual-only subscribe + bell animation, never narrated.
`{at: lastWordEnd + 0.8, dur: 3.6, line: 'NEW CASE EVERY DAY', handle?: '@channel'}`. Timeline from
`at`: the frame dims and a torn paper card drops in (0–0.4 s); a red SUBSCRIBE button pops (0.3 s);
a paper hand taps it at +1.15 s (it turns to grey SUBSCRIBED ✓ with confetti); the bell pops at
+1.5 s and is tapped at +2.05 s (it rings, "ALL NOTIFICATIONS ON"). Put tick SFX on both taps and
let the composition run 0.2 s past `at + dur`, with music under all of it.

## 6. Sound
See `sound-vox.md`. Generate the cue sheet as `sound_cues.json` and render it:
```bash
python3 $SKILL/scripts/synth_sfx.py batch sound_cues.json -d public/sfx/
```
Then list each cue in `sfx` with its `at` time:

| Cue | Sync to |
|---|---|
| Sheet wipe | `at` of the wipe |
| Photo / document | The piece's `at` |
| Marker | `at` (length ≈ `dur`) |
| Typewriter | The typing start |
| Stamp | `at` |
| Whip | 0.1 s before the whip key's start |

Set volumes (linear) to: VO 1.0, a `make_music.py --vo` or `fit_music.py` bed 1.0 (already ducked
and levelled), an unlevelled library track about 0.2–0.35, and effects 0.15–0.3 (stamps about 0.25),
about 8 a minute at most (`doc-channel-daily/references/sound-mix.md`).

## 7. Render, master, QC
```bash
npm run render -- --props=props.json                 # one render tab: see the note below
bash doc-channel-daily/scripts/master.sh out/film.mp4 out/film_master.mp4     # -14 LUFS, gentle limiter
bash $SKILL/scripts/check_render.sh out/film_master.mp4 out/qc
```
`check_render.sh` reports the format and loudness, lists every abrupt frame change, and writes
`out/qc/jumps.png`. Look at it: every jump should be a sheet wipe, a whip or a cut you
planned. Anything else (often a frame tiled 3×3) is a render glitch. Re-render that range or
the whole film with `--concurrency=1`.

**Why one tab.** When several render tabs run in parallel, headless Chromium can drop
compositor tiles on heavy pages. The template avoids the known triggers (`filter: drop-shadow`
on many pieces, full-frame `mix-blend-mode`, large blur filters). In testing, glitches fell from
about 1 in 3 frames to 4 in 930, and to 0 with `--concurrency=1`. If you add pieces, keep the
same rules:
- use box-shadows, or offset copies for clipped shapes
- use normal blending for overlays
- don't put a `filter` on anything that stays on screen

Speed: the 31 s sample took about 2.2 min with two tabs and about 4 min with one, on 4 vCPUs.
Use `npm run render:draft` (half scale) while iterating.

## 8. Vertical (Shorts) version
- `npm run render:vertical` renders `VoxDocVertical` (1080×1920).
- Without `cameraVertical`, it reuses the 16:9 path at 0.75× zoom. That's fine for a draft, but
  wide regions get cropped.
- For a real Short, add `cameraVertical` keys aimed at each region's key piece. Stack the
  region's pieces vertically, or zoom in on one piece at a time.
- YouTube accepts Shorts of up to 3 minutes, but teasers work best short. Use the cold open
  (30–40 s) as the Short, and point to the full video with YouTube's related-video link.
- Burn no captions. YouTube's auto-captions and uploaded SRTs serve viewers better.

## 9. Long-form tips (4–10 min)
- Split the film into **chapters**, with one world (or one region cluster) per chapter. Render
  the chapters separately and concatenate them:
  ```bash
  printf "file '%s'\n" out/ch*.mp4 > list.txt
  ffmpeg -f concat -safe 0 -i list.txt -c copy out/film.mp4
  ```
  This keeps worlds small, and a glitch only costs one chapter's re-render.
- Re-use the board. The EVIDENCE beats are camera moves along the same board, so a returning
  viewer learns the map.
- For a recap, pull back to show the whole board (BUTTON).
- Change the music at chapter boundaries, and drop it for the key reveal.

## 10. Troubleshooting
| Symptom | Fix |
|---|---|
| Frame tiled 3×3 or with stripes | Render with `--concurrency=1`. Check that no new piece uses `filter`/`mix-blend-mode` on large layers |
| Visible rectangles or seams in the paper | Don't tile low-frequency textures. Use one-off gradients (see `PaperGround`) |
| A red dot appears before a marker draws | A round-cap stroke at zero length still paints a dot. `Marker`, `Yarn` and `Splatter` draw nothing until `at`, so keep that pattern in new stroke pieces |
| Text cut at the frame edge | Check the visible world rect: `x ± 960/zoom`, `y ± 540/zoom` (16:9) |
| Whip looks like a dissolve | Shorten it to ≤ 0.6 s and move ≥ 1500 world px |
| Camera "dead" in a region | Add a `linear` key at the region's end (push 3–8%) |
| Blank image | The path must be relative to `public/` (no leading slash), or a full https URL |
