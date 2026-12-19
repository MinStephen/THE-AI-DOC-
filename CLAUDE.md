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
- **Sound** (rules: `doc-channel-daily/references/sound-mix.md`):
  - **Music: emotional and captivating, from the first frame to the last.** For drama, dip it
    (`dips`), never stop it. It sits 6–7 LU under the voice and swells in the pauses. Moods follow
    the acts: wonder, mystery, tension, the revelation swell.
  - **Effects are punctuation, not texture:** about 8 a minute at most (stamps, the reveal hit,
    act-join whooshes, end-card taps). No paper, tape or typing noise under the narration. A viewer
    called the first Pyramids upload "terrible sound" because of 131 effects and pumping music.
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

## Pipeline (tools in `.claude/skills/doc-channel-daily/scripts/` unless named)
1. **Pick the story.** Score it on the rubric in `channel/topics.md` and check for repeats.
   Write `docs/daily/<date>/<slug>/dossier.md` with verified sources.
2. **Script.** Use `# Style: hybrid`, about 280 words for ~110 s, and check it with
   `vox-explainer/scripts/script_timing.py --style hybrid`.
3. **Storyboard.** Write `storyboard.md` and render `storyboard.png`, then wait for the owner's OK.
4. **Voice.** Use ElevenLabs "Octavius" (`OMCB2ADMp3u6hVkSlUNz`) if the owner has credits.
   Otherwise use Kokoro `am_michael` at speed 1.05 (`vo.py`). Get word times with
   `transcribe.py --json`; make the SRT with `make_srt.py`.
5. **Sound.** `polish_vo.sh` the narration, then `fit_music.py plan.json` (real CC0 recordings:
   `pieces`, `dips`, `hits`; its `vo` is the polished file) or `make_music.py --vo` (an original bed).
   The bed covers the end card; `check_bed.py` must pass. Check the effects list with
   `remix_audio.py --report` **before** the render.
6. **Build.** Scaffold with `doc-channel-daily/scripts/new_hybrid_build.sh <dir>`, or reuse
   a scratch build. The worked example is `docs/daily/2026-12-12/six-fake-cases/build/props.ts`:
   - 16 scenes on a grid of regions;
   - `scene(c, r, until, pieces)` with frame coordinates;
   - `shot()` camera whips between regions.
7. **Check stills.** Render about 30 stills at `--scale=0.4` into a contact sheet. Fix the layout
   before the full render, and keep each frame's subject above y ≈ 1380 (captions sit at 1500).
8. **Render** with `--concurrency=1` (about 20 min for 110 s). `master.sh film.mp4 master.mp4`
   (−14 LUFS ±1, peak ≤ −1 dBFS, gentle limiter). Run `vox-explainer/scripts/check_render.sh`. Make the upload copy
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

## Fresh session setup (a new session starts on an empty machine: only the repo survives)
The repo holds all rules, scripts, scripts, the figure kit and every day's files. These live on the machine and
must be recreated (use `$SCRATCH` = the session scratchpad; chromium is preinstalled):
- **Remotion:** a folder `$SCRATCH/rtest` with `npm i remotion @remotion/cli @remotion/google-fonts react react-dom
  typescript @types/react` (versions used: Remotion 4.0.548). Scratch builds symlink its `node_modules`.
  `new_hybrid_build.sh <dir>` scaffolds a build; fonts come from `fetch_fonts.sh`.
- **Python venv** with `kokoro-onnx`, `faster-whisper`, `numpy`, `soundfile`, `scipy`.
- **Kokoro model files** (`kokoro-v1.0.onnx` 325 MB and `voices-v1.0.bin`) in `$SCRATCH/tts/`; the build's `vo.py`
  has the path at the top. If the download is blocked, say so and ask the owner: don't probe hosts.
- **Music:** re-download each track named in `music_plan.json` credits from Freesound (works from here), check the
  licence page, and keep the files in `<build>/music_src/`. Antikythera's five tracks are in
  `07`/`storyboard.md` (Freesound ids 608813, 603711, 608811, 701688, 596510).
- `deliver/` is git-ignored and empty on a new machine: finished MP4s only exist where the owner saved them.
- Commit trailers use the model named in the session's attribution reminder, never a hard-coded one.

## Status log (keep short; newest first)
- 2026-12-19: The first emperor's tomb ("The Tomb No One Opens") built and delivered: Kokoro voice (ElevenLabs had
  27 characters), five CC0 tracks, 8 effects, new figures in `build/tomb.tsx` (mound with cutaway, silhouette emperor,
  terracotta soldiers with flaking paint, lidar truck, bar chart); youtube.md, film.en.srt. Next: pick the next story.
- 2026-12-18: Moai ("The Statues That Walked") built and delivered: Kokoro voice, five new CC0 tracks, 8 effects,
  new figures in `build/moai.tsx` (gradient-lit statues, sky scenery, test rig); first video with the "clearer, more
  attractive" look. youtube.md, film.en.srt. Next: pick the next story.
- 2026-12-18: Antikythera ("The Computer From the Shipwreck") built and delivered: Kokoro voice (ElevenLabs had no
  credits), five CC0 tracks, 8 effects, new figures in `build/antikythera.tsx`; youtube.md, film.en.srt. Next: pick the next story.
- 2026-12-17:
  - Sound fixed after a viewer's "Terrible sound" comment: `sound-mix.md`, `polish_vo.sh`,
    `master.sh`, `remix_audio.py`, smooth ducking; Pyramids v2 in `deliver/` (same picture).
  - Antikythera ("The Computer From the Shipwreck"): dossier, script and storyboard approved (`docs/daily/2026-12-17/`).
  - The Projects kit in `projects/` was made but the owner no longer uses Projects: ignore it. All work now runs
    in Claude Code sessions.
- 2026-12-14: Pyramids built and delivered (Kokoro voice, CC0 score, `vox/ancient.tsx` figures);
  end card and music-throughout rules added.
- 2026-12-13: Six Fake Cases v2 (illustrated); channel moved to ancient secrets.
- 2026-12-12: ELIZA Shorts and Six Fake Cases v1; one hybrid story per video.
