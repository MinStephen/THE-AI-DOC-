# Session notes (read this first in a new session)

Short summary of the work so far, so a new session can start here instead of re-reading old chats.
Last updated: 2026-12-17.

## Standing rules from the user
- Never make videos for THE AIDOC unless asked for it by name. If a real video can't be made, say so; no substitutes.
- Full-level whooshes, pops and impacts are for brand commercials only. On talking-head edits use music and voice, or keep effects at least 12 dB down and ducked under the voice.
- Keep personal details private (no name, email or project details sent to outside services).
- When a session gets long, update this file instead of carrying the whole history.

## Motion graphics library (main project)
- Code: `motion-library/site/` (index.html + motion.js … motion5.js, clips/, fonts/, audio/). Notes: `motion-library/README.md`.
- Live page (private artifact): https://claude.ai/artifact/GbTGuZ3x2vrSkpHqhCwFmm
  slug `7e488f66-7702-4402-bc0e-4255de29943c`, latest version `1797370795-207d`. Publish with publish_files, mode patch; call list_files first.
- Contents: 39 MG graphics rebuilt from real videos + 11 DP graphics from the d3motion-pro design pack.
  - MG-01 to MG-17: Nick Saraev, "Surviving the AI Economy" (motion.js, motion2.js)
  - MG-18 to MG-25: EHuanglu AI-made ad (motion3.js)
  - DP-01 to DP-11: design pack, no video (motion4.js)
  - MG-26 to MG-33: Whysaksham 2008 documentary reel; MG-34 to MG-39: gvofeyii fintech ad (motion5.js)
- Each graphic is `G.<key>(ctx, t)` on a 1920×1080 canvas; the page plays it next to `clips/<key>.mp4` (960×540, 30 fps, no audio).
- Audio library page: `site/audio.html` (CC0 sound effects + free-licence music).
- Goal: about 1,000 graphics. Keep adding from high-view X videos.

## How a new batch gets added
1. Get the video from X: `https://api.fxtwitter.com/<user>/status/<id>` gives the MP4 on video.twimg.com.
2. Burst sheets + grid sheets (cyan grid every 120 px in 1920 units), measure positions and timings.
3. Cut 960×540 30 fps clips with `ffmpeg -nostdin`.
4. Write the `G.<key>` functions, add entries to `E` in index.html (k, id, src, name, kind, dur, use, specs), add the SRC text and a Sources-table row.
5. Check rebuild vs clip side by side at the same t (Playwright), fix, run a page check (no errors, no sideways overflow at 390 px).
6. Publish, commit, push to the branch `claude/cool-newton-9o2enu`.

## Network (this environment)
- Works: x.com, api.fxtwitter.com, video.twimg.com, pbs.twimg.com, videos.pexels.com, freesound, huggingface, www.tiktok.com (pages only).
- Network was opened to all domains on 2026-12-16 (TikTok downloads now work with yt-dlp).
- Earlier blocked: YouTube video downloads (needs sign-in), Instagram, Facebook, archive.org, Wikimedia/Flickr (429).
- vidIQ is out of credits: don't call its paid tools.

## Open items
- Femi Lazarus short: done 2026-12-16, in `edits/femi-lazarus-rise/` (31 s vertical edit + before clip + pipeline + README).
  Source: TikTok repost @voice.of.ruach video 7451691606501248289. Remind the user to get permission and credit before posting.
  Reusable for the next sermon clip: same pipeline, swap the source and the cut list in build.py.
  v2 (2026-12-17) in `edits/femi-lazarus-rise/v2/`: user wanted no top/bottom bands (text only on the picture), B-roll from the
  internet, no brand-style end animation, and their credit "STEPHEN WISDOM / FULL STACK DIGITAL CREATIVE" on purple ribbons
  (MG-26 move, room purple #6a2e9a). Use that credit on future edits for this user when a credit is wanted.
- B-roll source that works here: Mixkit (mixkit.co search pages, assets.mixkit.co/videos/<id>/<id>-720.mp4; 1080 only for some).
  Check each clip page's "license" (videoFree). Pexels search returns 403. YouTube needs sign-in from this server (don't work around it).
- About 20 more graphics still to rebuild from Nick's AI Economy video.
- Mine the 57-minute AI Video Editing course (downloaded earlier from X).
- Earlier test edit lives in `test-edit/` (before/after, side-by-side, no-SFX and ducked-SFX versions).
