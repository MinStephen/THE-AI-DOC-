# CLAUDE.md: standing brief for this repo

This repo runs a YouTube **history and documentary channel**: history's secrets, investigated.
Read this file first. Load the skills and references only when you need them, to save context.

## What we make
- **One story per video.** A 9:16 Short, 1080×1920, 30 fps, **90–150 s** (never 3:00 or more).
  **Two different stories a day.**
- **Niche:** viral ancient secrets and "how did they do that?": Giza, the longest river,
  lost tombs, ancient machines. Modern tech stories (such as Six Fake Cases) are an occasional strand.
  The pitch slate is in `channel/pitches-ancient-secrets.md`; scored stories are in `channel/topics.md`.
- **Style:** a Vox-style paper world told as an investigation:
  - a case file and a cork board;
  - CLUE cards every 15–20 s;
  - theories tested on screen and stamped BUSTED, POSSIBLE or EVIDENCE;
  - an evidence-led reveal.
- **Pictures:**
  - Draw every person, place, vehicle and object the narration names as a **coloured paper
    cut-out in code** (`fig` pieces, `vox/illo.tsx`).
  - **Everything moves.** Use at least 2 devices from the motion plan per scene: orbit dive,
    scan reveal, time-lapse, cutaway, theory board, living diorama, route race, scale check,
    document unroll, guide character, clue cards.
  - Real documents appear only as taped evidence. Never build the film from static document slides.
- **Burned-in karaoke captions** (the `captions` prop) on every video.
- **Music:**
  - **Emotional and captivating, playing from the first frame to the last.** No silent gaps:
    for a dramatic moment, dip the music (`dips`), never stop it.
  - Under speech the music sits about 6–7 LU below the voice; it swells in the pauses.
  - Match the mood to the act: wonder, then mystery, then tension, then the revelation swell.
- **Sound effects are punctuation, not texture** (a viewer called the first Pyramids upload "terrible
  sound"): about 8 a minute at most (stamps, reveal hits, act-join whooshes, end-card taps), no
  paper/tape/typing noise under the narration, synthetic sounds at volume 0.15–0.3. Smooth ducking
  (fit_music defaults), polished narration, gentle limiter. Check with `remix_audio.py --report`.
- **End card:** every video ends with a visual-only **subscribe + bell** animation (`endCard`
  prop, about 3.5 s after the last word). It is not in the script and has no narration. The
  music keeps playing under it.
- **Start with the storyboard.** Write the storyboard and get it approved before building.

## Rules that never bend
- Every fact has a source, and the payoff has two. Never invent quotes, numbers or URLs.
  Where scholars disagree, say so on screen.
- People are generic cartoons labelled by role or name. Never draw a likeness of a real person,
  a real logo or a real livery. Never show realistic AI imagery of real people.
- **Music licences:** use CC0 or CC BY only (Freesound; Kevin MacLeod), or original music made by
  `make_music.py`. Credit every track, even CC0 ones. Never bake in a downloaded commercial song,
  a "type beat", or a TikTok sound. Trending library sounds are added in the YouTube app at upload.
- Keep the owner's email private. Don't spend paid credits (ElevenLabs, vidIQ) without asking.
  Never retry an ElevenLabs generation call.
- Don't retry a proxy 403, and don't probe hosts. Wikimedia upload, Openverse and Flickr are
  rate-limited from this environment. Freesound and storage.courtlistener.com work.

## Pipeline (tools live in `.claude/skills/`)
1. **Pick the story.** Score it on the rubric in `channel/topics.md` and check for repeats.
   Write `docs/daily/<date>/<slug>/dossier.md` with verified sources.
2. **Script.** Use `# Style: hybrid`, about 280 words for ~110 s, and check it with
   `script_timing.py --style hybrid`.
3. **Storyboard.** Write `storyboard.md` and render `storyboard.png`, then wait for the owner's OK.
4. **Voice.** Use ElevenLabs "Octavius" (`OMCB2ADMp3u6hVkSlUNz`) if the owner has credits.
   Otherwise use Kokoro `am_michael` at speed 1.05 (`vo.py`). Get word times with
   `transcribe.py --json`; make the SRT with `make_srt.py`.
5. **Music.** First polish the narration (the ffmpeg chain in doc-channel-daily step 6). Run `fit_music.py plan.json` for real CC0 recordings (`dips`, `hits`, `pieces`),
   or `make_music.py --vo` for an original bed. The bed must cover the end card too.
6. **Build.** Scaffold with `doc-channel-daily/scripts/new_hybrid_build.sh <dir>`, or reuse
   a scratch build. The worked example is `docs/daily/2026-12-12/six-fake-cases/build/props.ts`:
   - 16 scenes on a grid of regions;
   - `scene(c, r, until, pieces)` with frame coordinates;
   - `shot()` camera whips between regions.
7. **Check stills.** Render about 30 stills at `--scale=0.4` into a contact sheet. Fix the layout
   before the full render, and keep each frame's subject above y ≈ 1380 (captions sit at 1500).
8. **Render** with `--concurrency=1` (about 20 min for 110 s). Master with
   `aresample=192000,volume=+XdB,alimiter=limit=0.84:attack=5:release=150,aresample=48000`, AAC 256k, `+faststart`,
   to −14 LUFS ±1 and a peak of −1 dBTP or lower. Run `check_render.sh`. Make the upload copy
   with `make_upload.sh` and copy it to `deliver/`.
9. **Package `youtube.md`:** 3 titles plus the chosen one, a description with every source and
   credit, hashtags, the disclosure decision, and the SRT.
10. **Commit and push** to `claude/history-documentation-skill-wz6pb6`. Never commit MP4s or
    `__pycache__`. The `deliver/` folder is git-ignored.

## Where things are
- Skills:
  - `doc-channel-daily` (the channel and the hybrid format; `references/hybrid-format.md`);
  - `vox-explainer` (the paper world, `illo.tsx` kit, `references/production-remotion-vox.md`);
  - `history-documentary` (cinematic segments).
- Channel: `channel/profile.md`, `channel/topics.md`, `channel/pitches-ancient-secrets.md`.
- Each day's work: `docs/daily/<date>/<slug>/` holds the dossier, script, storyboard, youtube.md,
  film.en.srt and `build/` (props.ts, music_plan.json, vo.py).
- Scratch builds: `$SCRATCH/<slug>/`, with `node_modules` symlinked from `$SCRATCH/rtest/node_modules`.
  Chromium is at `/opt/pw-browsers/chromium`.

## Status log (keep short; newest first)
- 2026-12-17:
  - Viewer comment "Terrible sound" on the Pyramids upload. Fixed: lean effects, smooth ducking, voice polish, gentler
    limiter (see `docs/daily/2026-12-14/river-built-pyramids/sound_v2.md`). v2 in `deliver/`, same picture.
  - Antikythera ("The Computer From the Shipwreck"): dossier, script, storyboard done. **Waiting for the owner's OK.**
- 2026-12-14:
  - Music-throughout rule built in: `dips` (not stops), `check_bed.py`, emotional CC0 scores listed in the skill.
  - Subscribe + bell `endCard` added to the kit; Six Fake Cases v3 has it.
  - Pyramids approved and built: Kokoro narration, CC0 score (4 szegvari/Prellball tracks), new ancient-world
    figures (`vox/ancient.tsx`, now in the kit and the scaffold), youtube.md and SRT. Delivered: `deliver/2026-12-14_River-Built-the-Pyramids_112s_upload.mp4` (−14.3 LUFS).
  - Next: the second story of the day from `channel/pitches-ancient-secrets.md`.
- 2026-12-13:
  - Six Fake Cases v2 delivered: illustrated, with captions.
  - Channel moved to ancient secrets.
  - Next: the Pyramids storyboard ("The River That Built the Pyramids"), then the rest of the slate.
- 2026-12-12: the ELIZA Shorts and Six Fake Cases v1 were made; the format moved to one hybrid
  story per video.
