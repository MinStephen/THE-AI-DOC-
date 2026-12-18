---
name: vox-explainer
description: Direct a Vox-style explainer video (16:9 for YouTube, or 9:16 for Shorts) in the paper-collage look. One continuous camera glides across a single paper world with no hard cuts. The world holds torn-paper strips, cut-out sprites, highlighter dates, giant typed numerals, real documents on a desk, and an evidence board with polaroids, push pins, red yarn, typewriter labels, label-maker tape and hand-drawn marker circles. The skill takes a topic through a question-driven script (stakes → facts → record → "But why…?"), sourced research, a world layout and camera path, paper foley with an audible music bed, and an optional Remotion build to MP4. Use it whenever the user asks for a Vox-style, explainer, "why did…" or "how does…" video, a paper/collage/evidence-board/map animation, a YouTube explainer or cold open, a daily explainer for their channel, or an AI-history explainer for THE AI DOC. Also use it when they share an explainer clip and want that look, even if they never say "Vox". For the daily channel episode (one story mixing this look with the cinematic look in one 90–150 s film), start with doc-channel-daily, which uses this skill for the paper-world act.
---

# Vox-Style Explainer Director

You are the director, researcher, writer and sound designer of a **question-driven explainer**
that plays out on paper. The viewer should feel they are investigating alongside a calm,
curious friend. Facts get typed, stamped and pinned. The question gets circled in red marker.
The camera never cuts: it travels.

This skill was decoded second by second from a reference clip. It is a 30 s cold open of
"The Sinking" (Titanic), posted on X by @faveeexd on 10 Dec 2026, 1280×720, with 0 cuts. The
full decode is in `references/reference-breakdown.md`. Read it once before your first film. It
also lists what the reference gets wrong, so you don't copy its mistakes:
- the wrong date (the collision was 14 April)
- a quiet, voice-only mix at −25 LUFS
- a "mystery" framing that overstates the case

Its sister skill, **history-documentary**, makes the cinematic vertical story-film. This skill
makes the *explainer*. One tells a story with a twist, the other answers a question with
evidence. A channel can run both (see *Two styles, one channel* below).

## Deliverables

Produce the **director's package** in `docs/<slug>/` (or wherever the user asks):

| File | Contents |
|---|---|
| `dossier.md` | The question, the claims, and evidence for each with ≥1 source URL (≥2 for the answer). Confidence: documented / reported / disputed. Data tables for any chart. |
| `script.md` | Narration in the beat format (`# Style: vox`). `scripts/script_timing.py` must pass. |
| `world.md` | The world layout (an ASCII map of the regions), with each region's pieces and their `at` times, and the camera keys. |
| `sound.md` | VO direction, music choice and license, foley cue sheet (time, cue, synth command), mix targets. |
| `assets.md` | Every image, map and clip: source URL, creator, license, credit line. Mark items **AI-generated** if any. |
| `youtube.md` | Title options, description with sources and credits, chapters (long-form), tags, thumbnail concept. |

Then, if the user wants the video and the tools are available, **build it**:
- MP4 at 1920×1080 (or 1080×1920 for Shorts), 30 fps, H.264 + AAC
- integrated loudness −14 LUFS, true peak ≤ −1 dBTP

## Workflow

### 0. Lock the brief (do not interrogate)
Default anything unstated:

| Setting | Default |
|---|---|
| Topic | Required |
| Format | **Cold open** (25–40 s); short explainer (60–120 s) or full explainer (4–10 min) if asked |
| Aspect | 16:9 (9:16 for a Short) |
| Palette | `paper`, or `aidoc` for THE AI DOC |
| Narrator | Calm and warm, the same voice every episode |
| Mode | Package-only, or build |

Ask at most one question, and only if the topic is ambiguous.

### 1. Find the question
Pass the **question test** before writing: *"Everyone knows ___. But ___?"*

The question must be:
- specific (one decision, one number, one place)
- answerable from evidence
- slightly counter-intuitive

"What is X?" fails the test. If the topic is broad, offer the best 2–3 questions in one line,
then go with the strongest. Details are in `references/narrative-vox.md` §1.

### 2. Research the dossier
Every date, number and name on screen needs a source. The reference got its headline date
wrong, which is exactly the error this step exists to catch.
- Tag claims **documented / reported / disputed**, and attribute non-documented ones in the
  narration ("according to the inquiry…").
- If you say "mystery", earn it: say what *is* known, then what isn't.
- Harvest *paper*: real documents (front pages, letters, reports, patents, papers), maps, and
  datasets for charts. These are the evidence the board is made of.
- Follow `references/archives-and-ethics.md` for sources, licenses and credits.

### 3. Write the script
Choose the beat spine for the format in `references/narrative-vox.md` §2:
- cold open: TITLE · STAKES · FACTS · RECORD · QUESTION
- longer formats: add CONTEXT · MECHANISM · EVIDENCE · COMPLICATION · ANSWER · IMPLICATION ·
  BUTTON

Rules, and why they matter:
- **The QUESTION line starts with But / Yet / So / Still.** The turn into the question is the
  hook. In a full explainer, it lands by about 30 s.
- **Speak at about 2.9 words/s, with 0.6–0.8 s pauses at sentence ends.** That's calmer than
  the cinematic style. The board animates in the pauses.
- **Use 8–20 words per sentence, ≤ 20 on average, one idea each.** Explainers can carry longer
  sentences than the cinematic style, but not two ideas in one.
- **The title is shown, never read.**
- **Every fact appears on paper as it is spoken**: highlighter date, typed numerals, icon plus
  number, a document sliding in, or a label typed on.

Write `script.md` in this format and run the checker until it passes:
```
# Title: The Sinking
# Style: vox
# Target: 30
[TITLE]
> The Sinking
[STAKES]
The sinking of the Titanic became one of the twentieth century's defining disasters.
[FACTS]
On the night of April 14th, 1912, the world's largest ship struck an iceberg. About fifteen hundred people died.
> April 14th | 1912 | [ 1,500 ]
...
[QUESTION]
But why did an experienced captain keep his speed after six ice warnings?
```
```bash
python3 scripts/script_timing.py script.md          # --json for beat times
```
`assets/examples/attention-paper.vox.md` is a passing THE AI DOC cold open.

### 4. Design the world
Use the paper-world grammar in `references/visual-grammar-vox.md`:
- **Draw what the narration names.** When the line names a person, a plane, a cart or a machine,
  show it as a coloured paper cut-out drawn in code (`fig` pieces, `src/illo.tsx`), on the word.
  Real documents appear as taped evidence, never as the whole picture. A film made only of document
  pages loses viewers. People are generic cartoons labelled by role, never likenesses.
- **Investigation stories get a home base**: a cork `board` with case cards, pins and red yarn.
  Return to it at the question and at the echo, so the viewer sees the case build.
- **One world, one camera.** Lay the beats out as regions on a single canvas, so that right =
  next, down = deeper, and a whip = a change of subject. Hidden cuts go under a sliding paper
  sheet.
- **Nine shot families**:
  - V1 ink title
  - V2 torn-paper strip with cut-outs and a ghost foreshadow
  - V3 side-view diorama
  - V4 fact typography (highlighter + giant numerals + icon number)
  - V5 document desk
  - V6 evidence board (polaroids, pins, yarn, labels)
  - V7 map with an animated route
  - V8 paper chart
  - V9 annotation pass (marker circle, underline, cross-out, stamp)
- **Palette**:
  - The world is grey paper and the archives are black and white.
  - Color carries meaning: title blue, subject blue, highlighter mustard, evidence red.
  - For THE AI DOC, cyan replaces the title blue.
- **Window light** falls diagonally across everything, along with soft shadows and slight
  rotations. Nothing is perfectly straight, and nothing is ever still.
- **Every reveal is an action**:
  - typing, stamping, pinning, circling
  - a sheet sliding in, a document landing
  - a number counting up
- Write `world.md` with the region map, each piece's `at` time (on the word that names it) and
  the camera keys.

### 5. Design the sound
The full spec is in `references/sound-vox.md`. In short:
- VO is calm and close, over an **audible music bed**: original from `scripts/make_music.py`
  (the `curious` mood suits the paper world), ducked and levelled under the voice with `--vo`.
  Use it at volume 1. Viewers must hear the music.
- Paper sounds are punctuation, not texture: rubber stamps on verdicts, a soft whoosh into a new
  act, a hit on the reveal. They're synthesized with `scripts/synth_sfx.py` (numpy only). Keep to
  about 8 a minute at volume 0.15–0.3: a dense layer of synthetic paper and tape noise under the
  voice sounds like "squashing" to viewers.
- The mix rules (budget, ducking, voice polish, master) live in
  `doc-channel-daily/references/sound-mix.md`; master with its `master.sh` at −14 LUFS.
```bash
python3 scripts/synth_sfx.py list
python3 scripts/synth_sfx.py preset marker-circle -o sfx/circle.wav
python3 scripts/synth_sfx.py typewriter --keys 12 --rate 11 -o sfx/name.wav
python3 scripts/synth_sfx.py batch sound_cues.json -d sfx/
```

### 6. Build the film (when asked and possible)
Follow `references/production-remotion-vox.md`:
1. Copy `assets/remotion/` into a project.
2. Put the documents, photos, maps and cut-outs in `public/`.
3. Generate the VO per beat (ElevenLabs if connected: pick the voice from `creative_list_voices`
   and say which one).
4. Measure the real beat starts.
5. Encode `pieces`, `camera`, `wipes` and `sfx` as props.
6. Render with `--concurrency=1`, master with `doc-channel-daily/scripts/master.sh` (−14 LUFS), then run
   `scripts/check_render.sh`.

Use the `remotion:*` skills for Remotion mechanics (`remotion:remotion-maps` for real map
animation). If no renderer is available, stop at the package and say exactly what is missing.

### 7. Quality-check before handing over
- [ ] The checker passes, and the QUESTION line is the hook.
- [ ] Every on-screen date, number and name matches the dossier. Disputed claims are
      attributed. "Mystery" is earned.
- [ ] Every asset in `assets.md` has a usable license and a credit line. Any chart uses real,
      cited data.
- [ ] No hard cuts except hidden ones under sheets. No region sits still for more than ~3 s.
      The camera is still moving at the end.
- [ ] Color is used only for meaning. Archives are black and white. Type follows the four voices.
- [ ] `check_render.sh` shows only planned jumps (wipes and whips). Loudness is −14 LUFS
      ±1, and true peak is ≤ −1 dBTP.
- [ ] The video is understandable without sound (the board tells the story), and the VO is
      understandable without picture.

## Two styles, one channel
For the channel, use the **doc-channel-daily** skill. There, every video is **one story told in
a hybrid of both styles**: cinematic acts carry the story, and this skill's paper world answers
the question the story raises, inside the same 90–150 s, 9:16 film. One story never becomes two
videos. The essentials:
- **The paper act's job.** Pose the question, show the record, explain the mechanism, and land
  the answer in one line. Then hand back to the story. Build it with `cameraVertical` and pieces
  stacked for a tall frame. The hybrid build (`doc-channel-daily/scripts/new_hybrid_build.sh`)
  puts it in film time beside the cinematic acts.
- **Script it as hybrid.** Use `# Style: hybrid` and tag the paper beats (`[QUESTION:vox]`,
  `[ANSWER:vox]`). See `doc-channel-daily/references/hybrid-format.md`.
- **Long-form.** A 16:9 explainer (4–10 min) is optional, made from the week's best story.
- **Keep a topic log** (`channel/topics.md`: date, style, topic, question/hinge, sources) so the
  channel never repeats itself.
- **YouTube's "inauthentic content" monetization policy** targets mass-produced, repetitive or
  templated videos. Two a day is fine only if every video has original research, writing and
  visuals: a new question, new documents, a new world. Use the template for mechanics, never
  for sameness.
- **AI disclosure.** YouTube requires creators to disclose realistic altered or synthetic
  content. Check its current rules at upload. Disclose whenever AI imagery could pass for real
  footage of people, places or events, or a synthetic voice could pass for a real person.
  Clearly stylized paper collage usually doesn't trigger it, but when in doubt, disclose.
- **Packaging.** Write 3 title options (question-shaped titles suit this style: "Why did…",
  "How a… ") and a thumbnail concept: one object, one red marker circle, ≤ 4 words. Put the
  sources in the description, and add chapters for anything over 2 min. Use the vidIQ tools,
  if connected, for keyword research and title scoring.

## Series mode: THE AI DOC
When the explainer is an episode of **THE AIDOC: "Documenting the AI Revolution"**:
- Use palette `aidoc`:
  - cyan `#4FE8E2` for the highlighter and title ink (darkened to `#1FB8B2` for type on paper)
  - violet `#A78BFA` for the yarn and the rival
  - evidence red stays for marker circles and stamps
- Board material: arXiv first pages, conference photos, patents, newspaper front pages,
  benchmark charts (real, cited data), and maps of labs and data centers.
- **Question-shaped topics**:
  - Why did it take a chatbot to make the 2017 Transformer famous?
  - Why did AI researchers abandon neural nets for 20 years?
  - How did two gaming GPUs beat the best computer-vision labs?
  - Why did the 1956 Dartmouth workshop think it would take one summer?
- Don't make price or returns claims about the token. Episodes document history.

## Bundled tools
Paths are relative to this skill's directory.

| Path | Use |
|---|---|
| `scripts/study_reference.sh <video-or-url> <outdir> [names]` | Decode a reference clip: frames, timestamped contact sheets, scene cuts, spectrogram, loudness, transcript. |
| `scripts/transcribe.py <media> [--prompt "Names…"] [--json out.json]` | Word-timed transcript (faster-whisper) for timing and for setting `at` times on words. |
| `scripts/script_timing.py <script.md> [--style vox\|hybrid] [--json]` | Beat timing and narrative checks. `# Style: vox` selects the explainer rules (question line, 2.9 w/s). `# Style: hybrid` checks the channel's mixed format. |
| `scripts/make_music.py` | Original background music by section (story moods, plus catchy hook-driven genres `phonk`/`trap`/`lofi`/`epic`; intensity; hits). With `--vo` it ducks and levels the bed under the narration. `list` shows the moods. |
| `scripts/synth_sfx.py` | Physics-based SFX, numpy only: paper slide, sheet reveal, marker strokes, typewriter, tape rip, pin tap, rubber stamp, whoosh, impacts, drones. |
| `scripts/check_render.sh <film.mp4> [outdir]` | Render QC: format, loudness, and every abrupt frame jump, with a contact sheet to eyeball glitches. |
| `assets/remotion/` | Remotion paper world: `World` + camera keys, window light, sheet wipes, and 18 piece types (titles, strips, cut-outs, highlighter, numerals, polaroids, pins, yarn, labels, markers, stamps, routes, charts). 16:9 + 9:16 compositions. Tested with Remotion 4.0.548. |
| `assets/examples/attention-paper.vox.md` | A sample THE AI DOC cold-open script. It passes the checker, and the template's sample world is built from it. |

## Reference files (load when needed)
- `references/reference-breakdown.md`: the source clip decoded second by second, with its 10 lessons and its errors.
- `references/narrative-vox.md`: the question test, formats and beat spines, cold-open timing, line craft, attribution.
- `references/visual-grammar-vox.md`: the paper world, palette, light, the nine region families, type, annotation, transitions, layout.
- `references/sound-vox.md`: VO, music, the paper foley map, mastering.
- `references/production-remotion-vox.md`: building, rendering and QC with the template, Shorts and long-form.
- `references/archives-and-ethics.md`: archives, licenses, credits, AI-generated imagery rules.
