# 08 · Hand-off to Claude Code (build, render, deliver)

Projects plans the video. Claude Code builds it: it has the repo, ffmpeg, Remotion, the voice
model and the music tools. When a storyboard is approved, fill in the prompt below and give it to
the owner to paste into a **new** Claude Code session on the repo `MinStephen/THE-AI-DOC-`, branch
`claude/history-documentation-skill-wz6pb6`.

A new, short session costs far less than one long one, so start fresh for each video.

## The prompt (fill in the brackets, paste the files whole)

```
Read CLAUDE.md first. The storyboard below is APPROVED: build the video now (pipeline steps 4–10),
then deliver it. Don't wait for another OK.

Story: [title]
Folder: docs/daily/[YYYY-MM-DD]/[slug]/

1. Save these files into that folder exactly as given:
   - dossier.md  ->  [paste the full dossier]
   - script.md   ->  [paste the full script]
   - storyboard.md -> [paste the full storyboard]
   - youtube.md  ->  [paste the full package; QC lines to be filled in after the render]
   (If the folder already has them, keep the repo copies.)
2. Voice: Kokoro am_michael at 1.05 (no paid credits), polish_vo.sh, word times, SRT.
3. Music: fit_music.py with the storyboard's CC0 tracks (download from Freesound, check each licence
   page), check_bed.py. Effects: the lean set only; remix_audio.py --report before rendering.
4. Build with new_hybrid_build.sh. Add any new figures to the kit. Contact sheet of stills, fix the
   layout, render, master.sh, check_render.sh, make_upload.sh, copy to deliver/.
5. Fill in the QC lines in youtube.md, update the CLAUDE.md status log, commit and push.
6. Send me the upload file and a short summary.
```

## Jobs already waiting
- **The Computer From the Shipwreck (Antikythera).** The dossier, script and storyboard are already
  in the repo at `docs/daily/2026-12-17/computer-from-the-shipwreck/`, approved. Prompt:
  ```
  Read CLAUDE.md first. Build the approved Antikythera video in
  docs/daily/2026-12-17/computer-from-the-shipwreck/ (dossier, script, storyboard are there):
  pipeline steps 4–10, including youtube.md and the SRT. Don't wait for another OK.
  Send me the upload file when it's done.
  ```
- **Pyramids v2 sound.** Already delivered in `deliver/` (on the old cloud machine). If that machine is
  gone, ask Claude Code: "Rebuild the Pyramids v2 sound mix from
  docs/daily/2026-12-14/river-built-pyramids/sound_v2.md and deliver it." It needs the original
  render, so it may mean a re-render.

## What Claude Code sends back
- The upload MP4.
- The QC results: loudness, peak and frame jumps.
- The finished `youtube.md` and `film.en.srt` in the repo.

Copy the final `youtube.md` text into the Project chat if you want help with the title or
description before uploading.
