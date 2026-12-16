# How #0001 was made (all free tools, no credits)

- **Voice:** Kokoro (open-source, Apache-2.0), voice `am_fenrir`, via `kokoro-onnx` → `tts.py`.
  "Merer" is fed as "Mairer" so it's said MEH-rer; captions still show "Merer".
- **Pronunciation check:** faster-whisper `small.en` → `asr.py` (also gives word timings for captions).
- **Picture:** drawn frame by frame in code with skia-python → `lib.py` (helpers), `scenes.py` (24 shots),
  `render.py` (timing, captions, grain, cut punch-ins, whip blurs). Host = real photo `brand/channel-art/profile-original-1254.png`.
- **Sound:** music, sound effects and mix all generated in `audio.py` (no samples). Mixed to −14 LUFS.
- **Swap in your own voice:** record the script, then mix your recording over `../audio/music-and-sfx.m4a`
  (or send it to Claude to re-time the captions and scenes to it).

Scripts expect to run from a scratch folder that holds `vo.wav`, `vo_words.json` and the Kokoro model files.
