---
name: doc-channel-daily
description: Run a YouTube documentary channel where every video is one captivating true story told in a hybrid of two styles, cinematic history micro-doc (history-documentary skill) and Vox-style paper explainer (vox-explainer skill), cut together in one 9:16 film of about 90–150 s with catchy background music under the narration (an original hook-driven bed, or a trending Shorts-library sound added at upload). Two videos a day by default, each a different story, never one story split into two videos. The skill covers choosing viral-worthy stories (scored rubric, topic log, no repeats), research, the hybrid script and beat map, the original music bed, the hybrid Remotion build, YouTube packaging (titles, descriptions with sources and credits, hashtags, upload-ready SRT captions), an upload checklist with AI-disclosure and originality safeguards, and a weekly review. Use it whenever the user says "today's video(s)", "daily slate", "next episode", "my channel", "what should I post", "set up my YouTube workflow", or asks to plan, batch, package or review videos in these styles, even if they name only one of the styles.
---

# Daily Documentary Channel

Every video is **one story, told in both styles**:
- **Cinematic acts** (history-documentary) carry the story: the hook, the people, the stakes, the
  turn, the echo.
- **A paper-world act** (vox-explainer) opens when the story raises a question. It answers the
  question with the evidence, then hands back to the story.

| Item | Default |
|---|---|
| Format | One **hybrid** film per story: 9:16 Short, 1080×1920, 30 fps |
| Length | **90–150 s** (sweet spot about 2 min). Hard cap under 3:00, YouTube's Shorts limit |
| Cadence | **2 videos a day, each a different story.** Never split one story into two videos. If quality slips, publish 1 |
| Sound | Narration + **original music bed, clearly audible** (`make_music.py`) + SFX, mastered to −14 LUFS |
| Story bar | Passes the viral rubric below: hook, emotion, twist, relevance, proof |

The style skills hold the craft of each look. This skill holds **the channel**: choosing stories,
avoiding repeats, the hybrid format, music, packaging, publishing rules and the feedback loop.
Read `references/hybrid-format.md` before scripting. Read each style skill's SKILL.md before
designing its acts.

## Files this skill keeps (in the user's repo)
```
channel/profile.md               channel name, niche, audience, voice, palettes, music, publish times
channel/topics.md                published log (newest first) + scored backlog
docs/daily/<date>/<slug>/        one folder per video: dossier, script, shotlist + world, sound,
                                 assets, youtube.md, film.en.srt, build/
```
To scaffold a day, run `scripts/new_day.sh <slug> [<slug2>] [date]`: one slug per story, one
folder each. On first run it creates `channel/profile.md` and `channel/topics.md` from the
templates in `assets/`. It also warns when a slug word matches an earlier production or a logged
topic.

## Daily workflow

### 0. Load the channel (first run: set it up)
Read `channel/profile.md` and `channel/topics.md`. On the first run, fill the profile from what
the user has said, and leave the rest as TODOs. Don't stall on it: defaults are in the template.
Keep **one narrator voice** for the channel, and record its id in the profile. With ElevenLabs,
pick it from `creative_list_voices` and say which one you picked. If ElevenLabs can't be used,
fall back to Kokoro with `channel/tools/make_vo.py` and note it.

### 1. Choose today's stories
1. Draw from the backlog, or generate candidates. If vidIQ is connected, use
   `vidiq_outliers`, `vidiq_keyword_research` and `vidiq_youtube_video_idea` as *signals* of
   demand, never as scripts.
2. Score every candidate on the **viral rubric** (each 1–5):

   | | Criterion | A 5 looks like |
   |---|---|---|
   | **K** | Hook: the first line stops a thumb | a person, a strange act, a stake, in ≤ 12 words ("She asked its creator to leave the room") |
   | **E** | Emotion: a human at the centre, and a feeling | fear, awe, outrage, empathy, absurdity |
   | **T** | Twist: a reversal the viewer won't see coming | the machine wins, the expert is fooled, the joke becomes a lawsuit |
   | **R** | Relevance: it touches the viewer's life today | chatbots, deepfakes, jobs, money, trust |
   | **P** | Proof: real material to show | documents, filings, photos, transcripts the paper world can hold up |
   | **D** | Demand: people already look for it | search or outlier signals, or a famous name |

   Make stories that total **≥ 22/30 with K ≥ 4 and T ≥ 4**. Novelty is a gate, not a score:
   don't repeat a story, hinge or main subject within 90 days unless it's a deliberate sequel.
3. Each story must also pass both style tests:
   - Cinematic: *"One ___ and ___ made ___."*
   - Explainer: *"Everyone knows ___. But ___?"* That question becomes the film's `[QUESTION]`.
4. On a two-video day, pick two **different** stories. Vary the era, the kind of twist, and the
   emotion.

Announce the pick in one line per story (the hook line plus its rubric total), then go.

### 2. Research
Write `dossier.md` as in history-documentary step 2: each fact with a source URL and a confidence
level (documented, reported, legend). Every on-screen fact needs a source, and the answer and the
twist need two. Collect the documents the paper act will show
(pages, filings, transcripts, printouts) with their licences.

### 3. Script the hybrid
Follow `references/hybrid-format.md`. The script has `# Style: hybrid` and `# Target: 110`. Each
beat is tagged with its look: `[QUESTION:vox]`, `[TURN]` (untagged beats take their usual look).
The spine:

| # | Beats | Look | Job |
|---|---|---|---|
| 1 | HOOK | cine | The strangest true moment, cold. It opens a loop the film closes later |
| 2 | PROBLEM, ESCALATION | cine | Who, where, when, what is at stake |
| 3 | QUESTION | **vox** | The question the story raises. The film crosses into paper here, at 15–45 % of the runtime |
| 4 | EVIDENCE, MECHANISM, ANSWER | **vox** | Show the record and the trick, then answer in one clear line |
| 5 | REVEAL, CONFRONTATION, TURN, PAYOFF | cine | Back in the story. The hook's loop closes; the consequence lands |
| 6 | SCOREBOARD | cine or vox | What it changed, with the name or number |
| 7 | ECHO | cine | The hook's words return, so the Short loops |

Run `scripts/script_timing.py script.md --style hybrid` (it ships with both style skills) until it
passes. Keep any stretch without a turn under about 20 s: switch look, show new evidence, or
drop a number.

### 4. Voice, then timings
Record the narration as one file, then get word times with `transcribe.py --json`. Every visual
time and music section comes from those word times.

### 5. Design both looks
- **Cinematic acts**: a shotlist in the history-documentary way (plate families, captions, years,
  witnesses), per its `visual-grammar.md`.
- **Paper act**: a world in the vox-explainer way (one world, `cameraVertical` keys, pieces stacked
  for a tall frame).
- **Joins**: enter the paper world with `paper` (a sheet wipes across), return to the story with
  `whip` or `dip`, and use `flash` only for a shock. A soft whoosh goes on the **act** joins only,
  not on every camera move (see the sound-mix rules in step 6).

### 6. Music (required) and sound
**Sound-mix rules (from viewer feedback, 2026-12-17).** A viewer called the first Pyramids upload
"terrible sound" and the owner heard "squashing". Measured causes: 131 synthetic paper, tape and
whoosh effects (70 a minute, audible in 43% of the film, loud moments about as loud as the voice),
and music that pumped up and down between words (8 dB in the mids, 14 times a minute). So:
- **Effects are punctuation, not texture.** At most about 8 a minute: verdict stamps, the hit on a
  reveal, one soft whoosh per act join, the end-card taps. No tape, paper-slide, paper-drop,
  desk-thud or typing sounds under the narration. Synthetic noise sounds play at volume 0.15–0.3.
  Check with `remix_audio.py --report`: it fails above 15% coverage or effects louder than the voice.
- **Smooth ducking.** `fit_music.py` now bridges pauses up to 0.5 s and releases over 1 s
  (`duck_bridge`, `duck_attack`, `duck_release`); keep `carve` at 2 dB or less.
- **Polish the narration first** (before `fit_music.py`, which levels the music against it):
  `ffmpeg -i vo.wav -af "highpass=f=70,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=0.125:ratio=2.5:attack=10:release=150:knee=4:makeup=1.6" -c:a pcm_s16le vo_polished.wav`
  (16-bit: `make_music.py` cannot read 24-bit wav).
- **Gentle master limiter:** `alimiter=limit=0.84:attack=5:release=150`, at 192 kHz as before.
- To fix a finished film, re-mix with `remix_audio.py` and mux onto the old picture (`-c:v copy`):
  no re-render.
The music must be **emotional, captivating and clearly heard**: it is half of what keeps people
watching. Owner rules:
- **It plays from the first frame to the last**, end card included. No silent gaps, ever. For a
  line that must land, **dip** the music (`dips` in `fit_music.py`, about 8–10 dB), never stop it.
- **Mood follows the act**: wonder (hook) → mystery (the question) → tension (theories tested) →
  a **revelation swell** on the evidence, then a warm resolve under the echo and end card.
- Prefer cinematic, orchestral, choir or culture-flavoured scores that move people (strings,
  piano, taiko, duduk/oud for Egypt and the Near East) over plain beats.
- Check it: `python3 scripts/check_bed.py music/bed.wav` must print `OK` (no window below −45 dBFS).

There are three routes (details in `references/hybrid-format.md` §6):

**A. Original catchy bed (default, always safe).** Use `scripts/make_music.py` (it ships with all
three skills). The genre moods `phonk`, `trap`, `lofi` and `epic` carry one repeating two-bar
**hook** for the whole film, so the ear locks onto it:
```
make_music.py --duration 108 --key D \
  --sections "0:trap:1,6:trap:2,24:lofi:2,66:trap:2,80:epic:3,92:lofi:1,100:trap:1" \
  --hits 24,80 --vo vo/narration.wav --seed 5 -o music/bed.wav
```
- **Moods by beat**: hook `trap` or `phonk` (or `mystery`); story acts `trap`/`tension`; paper
  act `lofi`/`curious`; the turn `epic`; payoff `wonder`; echo back to the hook's mood, so the
  loop sounds seamless. `drive` suits races and chases. Intensity rises 1 → 3 toward the turn.
- **The hook** comes from `--seed`. Try 2–3 seeds and keep the catchiest; never reuse a seed on
  the channel, so every film has its own tune.

**B. A trending sound, added at upload.** A viral song can only be used legally through
YouTube's own **Shorts audio library** ("Add sound" in the YouTube app). Those songs are
licensed for Shorts, but most can cover only up to 90 s of a 3-minute Short, and some only 60 or
30 s. **Never download a song from the internet and bake it into the video.** It gets a Content
ID claim, and a Short over 1 minute with a claim is blocked. For this route, render a
**sound-ready master**:
- VO + SFX at full level;
- the original bed muted for the first *N* s (the song's allowed length; start the
  `--sections` at *N*), so it takes over when the song ends.
Then write in `youtube.md` which sound to add, where it starts, and the in-app volume (about
15–25 %, so the voice stays on top). The owner picks the trending sound in the app; if vidIQ is
connected, `vidiq_tiktok_trending_sound_search` can show what's trending (it uses credits, so ask
first).
**C. Real recorded music under a free licence.** When the owner wants real music in the file,
fit CC0 or CC BY recordings to the beats with `scripts/fit_music.py plan.json -o music/bed.wav`.
Each piece loops or plays a stretch of one track over a section. The plan also sets dips, hits
and a voice carve, and the result is ducked and levelled like route A. Sources that work from
this environment:
- **Freesound** (filter: CC0): search pages on freesound.org; previews on cdn.freesound.org.
- **Emotional CC0 scores that worked** (Freesound): MusicByMisterbates ("Suspense Orchestral
  Soundtrack - Hurricane" 608813, "Emotional Spiritual Soundtrack - Respect" 603711, "Uplifting
  Dramatic Soundtrack - War Around Us" 608811, "Emotional Uplifting Soundtrack - For Her" 596510),
  Daniel Prellball "Epic Dark Fantasy" 701688 (choir), and szegvari's Egypt cues ("Dark Sahara
  Egypt" 557552, "Egypt action" 593911, "Egypt Detective Flute Orchestra" 609748). Re-check each
  licence on its page before use.
- **Kevin MacLeod** (CC BY) via Wikimedia Commons / Openverse. Wikimedia often rate-limits this
  connection (HTTP 429): retry once later, don't hammer it.
Rules for this route:
- Confirm the licence on each track's own page.
- Skip "type beats" a producer also sells on YouTube, because they are often in Content ID.
- Run `transcribe.py` on each track to catch vocal tags; "Thanks for watching!" on pure music is
  Whisper's usual false reading.
- Credit every track in the description, even CC0.
Worked example: `docs/daily/2026-12-12/six-fake-cases/build/music_plan.json`.

- **Hits** go on the paper entry and on the reveal. The music dips just before each hit, so the
  hit lands, but it never goes silent.
- With `--vo`, the bed is ducked and levelled automatically: about **7 LU under the voice** while
  it speaks, and swelling in the pauses. Import it at volume 1. Don't drop it to "background"
  levels: viewers must hear it.

Then add SFX per the style skills (`sound-design.md`, `sound-vox.md`).

### 7. Build, render, check
1. `scripts/new_hybrid_build.sh docs/daily/<date>/<slug>/build` scaffolds a Remotion project.
   It holds both style components and the `Hybrid` composition.
2. Write the segments (times are film time, taken straight from the word times). Draw every
   person, vehicle and object the narration names as a paper cut-out (`fig` pieces). Tape real
   documents in as evidence. Burn in karaoke captions with the `captions` prop. See "The look that
   competes" in `references/hybrid-format.md`. Check stills at every join and every caption,
   then render with `--concurrency=1`.
   **End card (every video):** set `endCard: {at, dur: 3.6, line: 'NEW CASE EVERY DAY'}` with `at`
   about 0.8 s after the last word, and `duration` = `at + 3.8`. It is visual only, not in the
   script: a torn paper card drops in, a hand taps SUBSCRIBE (it turns to SUBSCRIBED ✓ with
   confetti), then taps the bell (it rings, "ALL NOTIFICATIONS ON"). Add `tick` SFX at `at + 1.15`
   and `at + 2.05`. The music bed must run to the end of `duration`. Check stills at
   `at + 0.3 … at + 3.4`.
3. Master to −14 LUFS and true peak ≤ −1 dBTP, then run `check_render.sh` (it ships with both
   style skills).
4. Make the **upload copy** with `scripts/make_upload.sh film.mp4` and deliver that file. It is
   a phone-safe H.264 (High@4.1, BT.709, no B-frames, no ICC data, index at the front). Mobile
   editors such as the YouTube app's Shorts editor can reject unusual masters with "Your video
   needs to be at least 1 second long". Test the upload copy in the app before publishing.

### 8. Package for YouTube
Fill `youtube.md` per `references/youtube-packaging.md`:
- **Titles**: 3 options, then the chosen one with a reason. Pose the story's paradox and keep the
  twist back.
- **Description**: a hook line, a summary, **every source**, **every credit**, the music credit
  ("Original music made for this channel"), and 2–3 hashtags.
- **Captions**: `python3 scripts/make_srt.py words.json -o film.en.srt`, with
  `--fix "wrong=right,…"` for names.
- **Disclosure**: decide yes or no per `references/channel-rules.md` §2, and write down why.

### 9. Pre-publish checklist (every video)
- [ ] The story scored ≥ 22 with K ≥ 4 and T ≥ 4, and it isn't a repeat (`new_day.sh` notes cleared).
- [ ] `script_timing.py --style hybrid` passes. The film runs 90–150 s and stays under 3:00.
- [ ] The first frame is the story already moving: no logo, no title card.
- [ ] Both looks appear. Each join has a transition and a sound.
- [ ] The music is emotional and audible from the first frame to the last (`check_bed.py` OK),
      ducked under the voice, dipping (never stopping) before each hit. It is original or
      CC0/CC BY, or a Shorts-library sound added in the YouTube app: never a downloaded song baked in.
- [ ] The subscribe + bell end card plays after the last word, with music under it.
- [ ] `check_render.sh` shows only planned jumps, −14 LUFS ±1, and true peak ≤ −1 dBTP.
- [ ] The file delivered is the `make_upload.sh` copy, and it opens in the YouTube app's editor.
- [ ] Each style skill's QC checklist passed for its acts.
- [ ] Sources and credits are in the description. The disclosure decision is recorded. Real
      people are not shown in generated imagery.
- [ ] On a two-video day: different stories, different openings, different title patterns.

### 10. Log
Once published, prepend each video to `channel/topics.md` (date, title, hook, question, era and
subject, rubric score, sources, URL). Move the used backlog rows out of the backlog.

## Weekly review (once a week)
Follow `references/channel-rules.md` §6:
1. Check viewed-vs-swiped, average view duration, and where retention drops (often at a join or
   a long beat).
2. Note which hooks, twists and emotions held viewers. Feed that back into the rubric scores.
3. Optionally, turn the best story of the week into a 16:9 long-form (6–12 min), using the
   vox-explainer full spine with cinematic acts.
4. Refill the backlog to at least 10 scored stories.
5. Write the findings into the top of `channel/topics.md` as a dated note.

## Rules that protect the channel
`references/channel-rules.md` covers these:
- **Originality**: YouTube's "inauthentic content" policy targets mass-produced or templated
  videos. Every video needs its own research, script, visuals and music.
- **Disclosure** of realistic synthetic content.
- **Copyright**: licensed archives, credits for everything. Use original or licensed music only.
  YouTube blocks Shorts longer than 1 minute that carry a Content ID claim, and the generated
  music avoids that.
- **Sensitive history**: respect, sourced tolls, no invented quotes.

## Bundled tools
| Path | Use |
|---|---|
| `scripts/new_day.sh <slug> [<slug2>] [date] [root]` | Scaffold one folder per story with `youtube.md`. Creates the channel files on first run. Warns about repeats |
| `scripts/check_bed.py bed.wav` | Check the bed has no silent holes (the music-throughout rule) |
| `scripts/fit_music.py plan.json -o bed.wav` | Fit real licensed recordings (CC0/CC BY) to the beat map. It handles loops, crossfades, dips, hits, a low-pass "drop" and a voice carve, then ducks and levels the result under the narration like `make_music.py` |
| `scripts/remix_audio.py --public public --sfx sfx.json [--report]` | Re-mix a film's audio offline (vo + bed + sfx) to fix or A/B the sound without re-rendering; `--report` checks sfx coverage and level against the voice |
| `scripts/make_music.py` | Original music bed by sections, moods and hits: story moods plus catchy genre moods (`phonk`, `trap`, `lofi`, `epic`) with a repeating hook. With `--vo` it is ducked and levelled under the narration. `make_music.py list` shows the moods |
| `scripts/make_upload.sh <film.mp4> [out.mp4]` | Phone-safe upload copy (H.264 High@4.1, yuv420p, BT.709, constant 30 fps, no B-frames or ICC data, faststart) that mobile editors accept |
| `scripts/new_hybrid_build.sh <dir>` | Scaffold the hybrid Remotion project: both style components, the `Hybrid` composition, placeholders, fonts |
| `scripts/fetch_fonts.sh [dest]` | Download the ten font faces both looks use (from npm @fontsource) |
| `scripts/make_srt.py words.json [-o out.srt] [--fix a=b,c=d]` | Upload-ready captions from `transcribe.py --json`: balanced lines, numbers kept whole |
| `assets/hybrid/` | The `Hybrid` composition (segments, joins, one VO, one music bed) and a 24 s sample |
| `assets/examples/eliza.hybrid.md` | A hybrid script that passes the checker: cine → paper → cine → paper → cine |
| `assets/channel-profile.template.md` | Channel profile to fill once |
| `assets/topics.template.md` | Published log + scored backlog (viral rubric) |
| `assets/youtube.template.md` | Per-video packaging sheet: titles, description, tags, settings, checks |

The style skills supply the rest: `script_timing.py`, `transcribe.py`, `check_render.sh`,
`synth_sfx.py`, the placeholder makers, and each look's reference files.

## Reference files
- `references/hybrid-format.md`: the hybrid beat map, joins, retention techniques, the music plan, and a worked example.
- `references/youtube-packaging.md`: titles, the first frame, descriptions, captions, limits.
- `references/channel-rules.md`: originality, AI disclosure, copyright and music, sensitive history, cadence, weekly review.
