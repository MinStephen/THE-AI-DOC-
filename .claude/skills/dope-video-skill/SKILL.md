---
name: dope-video-skill
description: Recreate the style of the user's "dope" reference reel (instagram.com/reel/Dd_t1ZhNAoR). Use when the user says "make it like the dope video", "use the dope video skill", or asks for a video in that reference style. Also use to (re)analyze the reference or any new reference video frame-by-frame with ffmpeg.
---

# Dope Video Skill

Reference: https://www.instagram.com/reel/Dd_t1ZhNAoR/

## Status of the reference breakdown

**PENDING: the reference video has not been analyzed yet.** The cloud session that created this
skill could not reach Instagram (its network blocks the host), and no copy of the file was
available. Do NOT invent the style. Before you make a video "in this style":

1. Get the MP4 file. Ask the user to upload it to the session, or to add it to the repo as
   `.claude/skills/dope-video-skill/reference/reel.mp4`. If the environment allows
   instagram.com, use `yt-dlp -o reel.mp4 <url>`.
2. Run `scripts/analyze.sh reference/reel.mp4 reference/analysis`.
3. Read the outputs (see below) and fill in the **Style Bible** section, then commit it.

## How to study a video (the analysis toolkit)

`scripts/analyze.sh <video> [out_dir] [scene_threshold=0.3]` (needs only ffmpeg/ffprobe) produces:

| Output | What to read from it |
|---|---|
| `summary.txt`, `probe.json` | resolution, aspect ratio, fps, duration, codec, bitrate |
| `shots.txt` | every cut with start→end and shot length: **pacing/rhythm** |
| `cuts/cut_NNN.jpg` | first frame of every shot: **framing, angle, composition** |
| `contact_sheet.jpg` | a frame every 0.5s, time-stamped: the whole video at a glance |
| `frames/` | 2 fps stills: look at these with the Read tool for text, effects and transitions |
| `color.txt` | per-second luma (YAVG/YLOW/YHIGH = contrast), saturation, hue: **the grade** |
| `motion_raw.txt` | frame-difference energy: **camera movement / speed ramps / flash cuts** |
| `audio/loudness.txt` | integrated LUFS and loudness range |
| `audio/silences.txt` | gaps, drops and beat-drop setups |
| `audio/rms.txt` | loudness every 50ms; peaks ≈ beats/hits. **Compare with cuts.txt** to check beat sync |
| `audio/waveform.png`, `spectrogram.png` | music structure, bass hits, risers, whooshes |
| `audio/audio.wav` | 16 kHz mono: transcribe any voiceover (e.g. whisper, or ElevenLabs `creative_transcribe_audio`) |

Tips:
- If fast cuts are missed, re-run with threshold `0.2`. If there are false cuts on flashes or whips, use `0.4`.
- Zoom in on a moment: `ffmpeg -ss 1.2 -t 1 -i in.mp4 -vf fps=15,scale=360:-2,tile=5x3 moment.jpg`
- Exact frame: `ffmpeg -ss 00:00:02.500 -i in.mp4 -frames:v 1 f.png`

Checklist: every detail the Style Bible must answer:
duration · aspect · fps · number of shots and average shot length · hook (0–3s) · camera
angles, lens feel and movement · transitions (hard cut, whip, zoom, flash, match cut) · speed ramps ·
grade (contrast, saturation, warmth, grain, vignette, letterbox) · lighting · on-screen text
(exact words, font, weight, size, position, color, animation in/out, timing) · caption style ·
music (genre, BPM, where the drop lands) · SFX (whoosh, riser, impact, clicks) · voiceover
(script, tone, pace) · cut-to-beat sync · ending, CTA and loop seam.

## Style Bible (fill in after analysis)

- **Format:** _TBD_
- **Duration / shot count / avg shot length:** _TBD_
- **Hook (0–3s):** _TBD_
- **Shot list (timestamped):** _TBD: paste shots.txt with a one-line description per shot_
- **Camera & movement:** _TBD_
- **Transitions & effects:** _TBD_
- **Color grade:** _TBD_ (plus an ffmpeg approximation, e.g. `eq=contrast=..:saturation=..,colorbalance=..,noise=..,vignette`)
- **Typography / text:** _TBD_
- **Audio (music, SFX, VO, beat sync):** _TBD_
- **Ending / loop:** _TBD_
- **Top techniques that make it dope:** _TBD_

## Making a new video in this style

**Rules from the user:** never default to THE AIDOC as the subject; ask what the video is about.
Never substitute text-on-gradient motion graphics for real footage. If no footage, credits or
video-generation tool is available, say you cannot make it and what is needed.


1. Load the Style Bible above. If it still says TBD, run the analysis first.
2. Match the shot count and shot-length rhythm from `shots.txt` and put cuts on the audio peaks.
3. Use the user's own footage, assets and music. Copy the *techniques*, not the reference's
   footage, audio or branding.
4. Build with ffmpeg, Remotion or invideo. Before delivering, run `analyze.sh` on your output and compare
   its `shots.txt` and `color.txt` with the reference.
