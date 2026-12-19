# How #0004 was made (free tools, 0 credits)

Same pipeline as #0001–#0003 (see `content/videos/0001/build/README.md`). Shared helpers: `content/videos/0001/build/lib.py`
(scenes4.py adds that folder to the import path). Pronunciation check: `content/videos/0001/build/asr.py`.
- Voice: Kokoro `am_fenrir` (`tts.py`; set `KOKORO_DIR` to the folder holding the model files). "AI" is fed as "A.I." so it's
  said letter by letter; "the bat flew out of the" needs "Take this sentence:" in front or the last "the" comes out as "they".
- Picture: `scenes4.py` (16 shots, a glowing AI chip with a live neural network, token tiles, attention arcs, odds bars,
  dice + temperature, Great Wall myth) + `render4.py` (timing, captions: "AI", "Step 1–4").
  Bottom labels sit at y=1235 (`BOT`) so they never touch the captions.
- Sound: `audio4.py`, the #0003 "emotional score" recipe with a soft electronic pulse instead of frame drums;
  silence-then-hit on "wrong". Music ~15.6 dB under the voice, final −14 LUFS.
- Render: `python3 render4.py part k 4` (k = 0..3 in parallel), join, mux `mix.wav`, then re-encode at CRF 22
  so the file stays well under GitHub's 100 MB limit (~34 MB).
