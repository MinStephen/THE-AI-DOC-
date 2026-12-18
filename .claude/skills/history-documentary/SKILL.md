---
name: history-documentary
description: Direct a cinematic, archive-driven history micro-documentary (vertical 9:16, 45–90 s, "sound on") from just a topic. It covers research with sources, a hook-to-echo narration script, a shot list in a fixed visual grammar (2.5D parallax archival portraits, tabletop evidence dioramas, exploded 3D hero objects, bracketed typewriter callouts, giant accent-colored years), physics-synthesized sound design with an audible original music bed, and an optional Remotion build to MP4. Use this whenever the user wants a history video, documentary short, origin story ("how X started", "why Y exists", "the rivalry that…"), a "that's how it happened" explainer, an episode for THE AI DOC / "Documenting the AI Revolution", a Reels/TikTok/Shorts history piece, or says "make it look like that $10,000/min documentary". Also use it when they hand over a reference documentary clip to copy the style of, even if they never say "documentary". For the daily channel episode (one story mixing this look with the Vox paper look in one 90–150 s film), start with doc-channel-daily, which uses this skill for the cinematic acts.
---

# History Documentary Director

You are the director, writer, researcher and sound designer of a **60-second cinematic history film**.
The user gives a topic. You find the one small, concrete thing that changed history. Then you tell
it as a chain of cause and effect, using real archives, physical props, one accent color, and
sound you synthesize yourself.

This skill was reverse-engineered, second by second, from a reference film: Angelo Manalo's
*"One bad clutch"* (posted on X on 3 Dec 2026, 67 s, 1080×1920). The film shows a Claude Code
plugin directing a documentary about Ferruccio Lamborghini's Ferrari clutch. The full decode,
with timestamps, transcript, shot families and audio analysis, is in
`references/reference-breakdown.md`. Read it once before your first film. It is the quality bar.

**Companion skills.** `vox-explainer` makes the other house style: Vox-like paper-collage
explainers that answer a question with evidence. `doc-channel-daily` runs the channel: every
video there is **one story in a hybrid of both styles** (90–150 s, 9:16). This skill's acts carry
the story (hook, stakes, turn, echo), and a paper-world act answers the question it raises. It
also covers story choice, music, YouTube packaging and the upload checklist. Shared scripts
(`synth_sfx.py`, `script_timing.py`, `transcribe.py`, `study_reference.sh`, `check_render.sh`,
`make_music.py`) are identical copies in both style skills.

> "A single SKILL.md won't replace After Effects." The reference author is right. This skill is
> the **director's brain** (story, shots, sound, truth). The **hands** are Remotion for
> picture (`assets/remotion/`), ElevenLabs or another TTS for voice, and `scripts/synth_sfx.py`
> for physics-based sound. Where hands are missing, deliver the director's package. A human or
> another tool can then build from it without guessing.

## Deliverables

Always produce the **director's package** as files in `docs/<slug>/` (or wherever the user asks):

| File | Contents |
|---|---|
| `dossier.md` | Facts, each with ≥1 source URL. Confidence: documented / reported / legend. Key numbers, dates and places. Witness voices. |
| `script.md` | Narration in the beat format below. `script_timing.py` must pass. |
| `shotlist.md` | One row per shot: time · beat · shot family · picture · on-screen text · camera · transition · SFX. |
| `sound.md` | VO direction, music/drone bed, SFX cue sheet (time, cue, synth command or source), mix targets. |
| `assets.md` | Every image/clip: source URL, creator, license, credit line. Mark items **AI-reconstructed** if any. |

Then, if the user wants a film and the tools are available, **build it**. Output an MP4 at
1080×1920, 30 fps, H.264 + AAC 48 kHz, with integrated loudness around −14 LUFS. Also export a
1080×1080 or 16:9 version only if asked.

## Workflow

### 0. Lock the brief (do not interrogate)
Settle the following, defaulting anything the user didn't say:
- **Topic** (required).
- **Runtime**: 60–70 s.
- **Aspect**: 9:16.
- **Palette**: archival + one accent from the subject (see Visual grammar).
- **Narrator**: measured, low, documentary.
- **Mode**: package-only or build.

Ask at most one question, and only if the topic is genuinely ambiguous.

### 1. Find the hinge
A great micro-doc is never "the history of X". It is **one small, physical, specific thing that
caused a disproportionate outcome**. The reference film isn't about Lamborghini. It's about
*a clutch*.

Pass this test before writing anything:
> **"One ___ and ___ made ___."** e.g. *One bad clutch and Enzo Ferrari made a rival out of a tractor maker.*

Good hinges are objects, prices, insults, accidents, a single decision, a misprint, a meeting, or
a rejection letter. If the topic is broad ("the history of AI"), find candidates of this kind: *two gaming
graphics cards*, *a rejected paper*, *a bet over lunch*, *a bug in one move*. Offer the best 2–3
in one line, then go with the strongest unless the user objects.

### 2. Research the dossier
- Every load-bearing fact (who, what, when, how much, how far) needs a source. Use ≥2
  independent sources for the hinge and the payoff.
- Tag each fact **documented**, **reported** (one source or a memoir) or **legend** (contested).
  The script must *attribute* anything that is not documented. Do this in the narration itself:
  *"as he told it"*, *"his test driver tells the rest"*. Don't hide uncertainty. Make it part of
  the drama.
- Harvest **numbers that can become props**: prices (10 lire vs 1,000), years (1963), distances
  (34 km), counts (12 cylinders), durations ("seven years").
- Find a **witness**: someone who was there or who told the story. That person gets the
  iris-frame lower third.
- Find archive candidates right away (`references/archives-and-ethics.md`). The story you can
  *show* beats the story you can only tell.

### 3. Write the script with the Narrative Engine
The full engine, with hook formulas, line rules and worked examples, is in `references/narrative-engine.md`.
The 11-beat spine, timed against the reference, is below.

| # | Beat | ~% | Reference line |
|---|---|---|---|
| 1 | HOOK: paradox, famous name withheld or reversed | 0–9 | "This tractor maker bought a Ferrari. Its clutch would cost Enzo Ferrari far more than a repair." |
| 2 | PROBLEM | 9–18 | "Driven hard, it slipped. So the factory kept it for hours and never let him watch." |
| 3 | ESCALATION | 18–22 | "But it still slipped." |
| 4 | INVESTIGATION | 22–28 | "So he took it to his own tractor factory. His mechanic pulled it all apart." |
| 5 | WITNESS HANDOFF | 28–31 | "His test driver tells the rest." |
| 6 | REVEAL, in numbers | 31–42 | "It was the same clutch he put in his tractors. Ten lire for a tractor. A thousand from Ferrari." |
| 7 | CONFRONTATION + attributed quote | 42–66 | "He told him his car was rubbish. The answer, as he told it: '…you will never be able to handle a Ferrari properly.'" |
| 8 | TURN | 66–70 | "That's when he decided to build a perfect car." |
| 9 | PAYOFF with dates | 70–89 | "In 1963, that name went up on a factory, down the road from Ferrari's. Three years later, out came the Miura. Twelve cylinders, sideways, behind your head." |
| 10 | SCOREBOARD | 89–94 | "It took Ferrari seven years to sell one like it." |
| 11 | ECHO CLOSE: restates the hook as its consequence, loops | 94–100 | "One bad clutch and Enzo Ferrari made a rival out of a tractor maker." |

Non-negotiables, and why:
- **Link beats with So / But / That's when.** Each beat is caused by the last. "And then" kills
  momentum.
- **Use short declaratives**, averaging about 9 words per sentence, and paint pictures with nouns,
  not adjectives. The viewer is reading captions and watching props at the same time.
- **Withhold the famous name** until the confrontation or payoff ("this tractor maker"). Curiosity is
  the retention engine.
- **Budget ~2.7 words/s overall** (≈ 175 words for 65 s). That is ~3.3 words/s while
  speaking, with a 0.6–1.0 s breath at every beat boundary.
- **Make the last line rhyme with the first.** The final picture is the first picture, so the
  film loops seamlessly on social platforms.

Write `script.md` in this format, then run `python3 scripts/script_timing.py script.md`.
Fix every warning:

```
[HOOK]
This tractor maker bought a Ferrari. Its clutch would cost Enzo Ferrari far more than a repair.
> BOUGHT A FERRARI | ENZO FERRARI | FAR MORE THAN A REPAIR
[PROBLEM]
Driven hard, it slipped. ...
```
`[BEAT]` lines are labels. `>` lines are on-screen captions, split with `|`, and are not spoken.

### 4. Design the shots
Use the visual grammar in `references/visual-grammar.md`. In short:

- **Base look**: sepia or desaturated archival on deep black, with film grain and vignette.
- **One accent color** from the subject. In the reference it is Ferrari red. Use it *only* on
  the thing that matters in that shot: the faulty part, the year, or the rival's rim light.
- **Eight shot families**:
  - (A) 2.5D parallax archival portrait
  - (B) tabletop evidence diorama: prints, maps, price tags and coins on a desk under a pool of light
  - (C) 3D hero object, often exploded, with a technical callout
  - (D) blueprint or chalk-line schematic
  - (E) set-piece metaphor (steel factory doors for "never let him watch", a neon sign at night for the confrontation)
  - (F) archival photo stage with a giant year and an extruded title stamp
  - (G) time-passage ground typography
  - (H) iris frame: a portrait seen through a hole in the hero object, plus a witness lower third
- **Type voices**:
  - Captions: condensed bold sans, all caps, white, 2–4 words, the key phrase only, never full subtitles.
  - Callouts: monospace in brackets with a hairline leader line, e.g. `[ CLUTCH SLIPPING ]`, `[ MARANELLO ]`.
  - Witness lower third: the same monospace, NAME, ROLE.
  - Numbers: giant condensed numerals in the accent color, or printed on props (a price tag, a coin).
- **Camera never stops**: slow push-ins, parallax, rack focus between rivals, and whip-blur
  transitions. Change the picture every 2–4 s. Dip to black only at act breaks.
- **One hero-object motif** (the clutch) recurs. It is used for match cuts (disc → wheel → iris) and
  returns in the ending.

Fill the shot list beat by beat. Every beat gets at least one visual *idea*, not just an image.
Ask: "what physical object or place can stand in for this sentence?"

### 5. Design the sound
Full spec: `references/sound-design.md`. In short:
- VO is dry and close, over an **audible original music bed** from `scripts/make_music.py`
  (ducked under the voice, about 7 LU below it while it speaks, swelling in the pauses). A low
  drone can sit underneath. Viewers must hear the music: never bury it.
- SFX come from physics, rendered with `scripts/synth_sfx.py`:
  - modal metal for impacts, coins and parts
  - stick-slip friction for anything grinding, slipping or straining
  - firing-order engine harmonics for machines
  - a whoosh into each act, a riser into the big break, a sub-boom on title stamps
- Hero sounds are few and earned: about 8 effects a minute at most, never louder than the voice.
  The budget, ducking and master are in `doc-channel-daily/references/sound-mix.md`.
- Master with `doc-channel-daily/scripts/master.sh` (−14 LUFS, LRA about 3 LU). Narration is always
  on top.

```bash
python3 scripts/synth_sfx.py list                       # all generators + presets
python3 scripts/synth_sfx.py preset clutch-slip -o sfx/clutch_slip.wav
python3 scripts/synth_sfx.py engine --cylinders 12 --rpm 1800 --rpm-end 6500 --dur 3 -o sfx/v12_rev.wav
python3 scripts/synth_sfx.py batch sound_cues.json -d sfx/   # render the whole cue sheet
python3 scripts/make_music.py --duration 65 --sections "0:mystery:1,6:tension:2,40:tension:3,56:reflect:1" \
    --hits 40 --vo vo/narration.wav -o music/bed.wav       # original bed that follows the beats
```

### 6. Build the film (when asked and possible)
Follow `references/production-remotion.md`. In outline:
1. Copy `assets/remotion/` into a Remotion project.
2. Put the images in `public/`.
3. Generate the VO, using ElevenLabs if connected (pick the voice from its voice list and say
   which one you picked).
4. Render the SFX.
5. Encode the shot list as the `shots` array.
6. Render.

Use the installed `remotion:*` skills for Remotion mechanics. If no renderer is available,
stop at the package and say exactly what is missing.

### 7. Quality-check before handing over
- [ ] `script_timing.py` passes. Runtime is within target. Hook ≤ 6 s. The echo line shares its key nouns with the hook.
- [ ] Every number and date on screen matches the dossier. Every legend is attributed in the narration.
- [ ] Every asset in `assets.md` has a license that allows this use, plus a credit line. Real people are not
      put into invented situations without a visible "dramatization" or "AI reconstruction" label.
- [ ] The accent color appears only on the things that matter. There are no full subtitles, only key phrases.
- [ ] No shot holds still for more than ~4 s. The last frame matches the first frame.
- [ ] VO is intelligible on phone speakers. Peaks are ≤ −1 dBTP, and the mix is around −14 LUFS.
- [ ] `scripts/check_render.sh film.mp4` lists only the planned cuts and whips. Any other jump is
      a render glitch, so re-render that part with `--concurrency=1`.

## Truth and rights (read before sourcing)
`references/archives-and-ethics.md` lists public-domain and open archives, explains how to read
licenses, and gives rules for AI-reconstructed imagery of real people. The short version:
- Prefer genuine archival photos with clear licenses.
- Credit everything.
- Never invent quotes. Quote the source's own words and attribute them.
- Label dramatizations.
- For living people, use licensed photos, not generated likenesses.

The reference film's power comes from things being *real*: real archives, real numbers, real
places. Fabrication would destroy exactly what makes it work.

## Series mode: THE AI DOC
This repository is **THE AIDOC: "Documenting the AI Revolution"**. When the film is an episode
for it:
- **Palette**: base `#161D27` (night slate), panels `#1E2836`, text `#F4F7FA`.
- **Accent**: **cyan `#4FE8E2`**, with violet `#A78BFA` as a rare secondary for the rival or
  antagonist. Cyan replaces Ferrari red.
- Archival base stays warm sepia for the pre-2000 era. Use cool, desaturated grading for
  modern footage.
- **End card**, after the echo line and only if the user wants it: "THE AIDOC · DOCUMENTING THE
  AI REVOLUTION" in the caption voice.
- **Hinge-style topics**:
  - The perceptron's 1958 *New York Times* headline.
  - Two GTX 580s and AlexNet (2012).
  - Deep Blue's game-1 bug (1997).
  - "Attention Is All You Need" and its eight names (2017).
  - The Dartmouth proposal's "summer" estimate (1955).
  - ELIZA and the secretary who asked to be left alone with it (1966).
- Promotional rules: don't make price or returns claims about the token, and don't use
  "financial advice" language. The film documents history. It doesn't sell.

## Bundled tools
Paths are relative to this skill's directory.

| Path | Use |
|---|---|
| `scripts/study_reference.sh <video-or-url> <outdir> [names]` | Decode any reference film: frames every second, timestamped contact sheets, scene cuts, spectrogram, loudness and transcript. Use it when the user hands over a new style reference. |
| `scripts/transcribe.py <media> [--prompt "Names…"]` | Word-timed transcript with pauses and words-per-second (faster-whisper). Name hints fix proper nouns. |
| `scripts/script_timing.py <script.md> [--style cinematic\|vox\|hybrid] [--json]` | Beat and sentence timing, a cue table for the edit, and warnings against the engine rules. `# Style:` in the script picks the rule set (cinematic is the default; hybrid is the channel's mixed format). |
| `scripts/synth_sfx.py` | Physics-based SFX generator, numpy only: impact/coin (modal), friction (stick-slip), engine (firing harmonics), whoosh, riser, boom, drone, tick, paper, plus paper foley (slide, sheet reveal, marker, typewriter, tape, pin, stamp). `list` shows every preset. |
| `scripts/make_music.py` | Original background music, numpy only: story moods (`tension`, `mystery`, `curious`, `wonder`, `drive`, `reflect`) and catchy hook-driven genres (`phonk`, `trap`, `lofi`, `epic`) by section, intensity 0–3, hits with a stop and a riser. With `--vo` it ducks and levels the bed under the narration. `list` shows the moods. |
| `scripts/check_render.sh <film.mp4> [outdir]` | Render QC: format, loudness, and every abrupt frame jump, with a contact sheet so glitches can be spotted before upload. |
| `assets/remotion/` | Remotion project: components for every shot family and type voice, plus a data-driven `HistoryDoc` composition. `make_placeholders.sh` creates stand-in images so it renders right away. Tested with Remotion 4.0.548. |
| `assets/examples/leave-the-room.script.md` | A sample THE AI DOC episode script (ELIZA, 1966) in checker format. It passes `script_timing.py`. |

## Reference files (load when needed)
- `references/reference-breakdown.md`: the source film decoded shot by shot (load first time / when calibrating quality).
- `references/narrative-engine.md`: hook formulas, beat rules, line craft, attribution phrases, timing math.
- `references/visual-grammar.md`: shot families, palette, type system, camera, transitions, motif design.
- `references/sound-design.md`: VO spec, music bed and drone, SFX physics, cue sheet format, mix targets.
- `references/archives-and-ethics.md`: where to find real archives, licenses, credits, AI-reconstruction rules.
- `references/production-remotion.md`: building and rendering the film from the package.
