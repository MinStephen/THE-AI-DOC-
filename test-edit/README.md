# Test edit: library graphics on raw footage

- `before_raw.mp4`: 76 s of the raw source (2:09 to 3:25), unedited.
- `after_edit.mp4`: 44 s edit using graphics from `motion-library` (MG-01, MG-08 style, MG-17, MG-18, MG-22, MG-25), word captions, jump cuts with punch-ins, grade and sound design.

Source: "Interview with a Teacher - Glen Caruso", Wikimedia Commons, CC0.

`pipeline/` holds the scripts that made it (paths point at a scratch folder; adjust before reuse):
1. `build.py`: edit list, program timeline, captions and graphic cues from a word-timed transcript -> `data.json`
2. `ov.js` + `renderov.js`: draws every overlay frame (captions, cards, full-screen graphics) with the library code
3. `assemble.py`: cuts and zooms the A-roll, grades, blurs under full-screen graphics, overlays, cleans and levels the voice, adds whooshes
