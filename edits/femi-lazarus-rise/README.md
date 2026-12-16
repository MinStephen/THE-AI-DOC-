# Femi Lazarus short: "Nobody is coming to help you"

- `femi_lazarus_before.mp4`: the first 72 s of the source clip, unedited (fan repost on TikTok, @voice.of.ruach, "You either rise…", 372K views).
- `femi_lazarus_after.mp4`: 31 s vertical edit (1080×1920, 30 fps, -14 LUFS).
- `frames.jpg`: one frame every 2 s of the edit.

What the edit does:
- Cut from about 72 s down to 31 s: pauses, stammers and side remarks removed; punch-ins on alternate cuts.
- Picture: only the clean part of the source frame is used (the repost's titles, burned-in captions and watermark are cropped off), graded, over a blurred copy of itself.
- The first 3 s of the source carry the repost's own yellow intro text, so the hook shot is blurred and the hook words are built big over it, then fly up to become the title.
- Graphics (moves from `motion-library`): word build + glide (MG-01/MG-39) for the hook and title, blur rise + RGB split (MG-38/MG-32) on "rise or perish", typed glowing mono (MG-33) on "manifest", label stack (MG-31) for the three "no …" lines, highlight sweep (MG-30) with a strike on "survival" and a highlight on "contribution", a slide-up card for 1 Samuel 30:6 (KJV), and the colour-burst dot (MG-25) into the "MOTIVATE YOURSELF." end card.
- Captions: 1 to 4 words, the word being said in gold, key words stay gold.
- Sound: cleaned and levelled voice; music bed "Slow Cinematic Music" by DeVern (CC0, Freesound 384202) ducked under the voice and lifted on the end card. No whooshes or impacts (talking-head rule).

Before posting: get permission from the ministry or the reposting page and credit them; the speech and footage are theirs.

`pipeline/` (paths point at a scratch folder; adjust before reuse): `transcribe.py` (faster-whisper small.en, word times) → `build.py` (cut list, captions, cues → data.json) → `cuts.py` (A-roll pieces) → `renderov.js` + `ov.js` (overlay frames, 1080×1920) → `assemble.py` (picture + sound).
