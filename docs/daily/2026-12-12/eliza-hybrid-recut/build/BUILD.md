# ELIZA hybrid recut (79.6 s): how it was made

It is one film made from the two 2026-12-12 renders (`../A-eliza-leave-the-room`, `../B-eliza-how-it-fooled-us`).
The owner asked for one story per video, mixing both styles, at 60 s or more. Run everything from the
scratchpad that holds `day1/` (both builds and their VO), `deliver/` (both masters), `tts/` and `venv/`.

1. `venv/bin/python voB.py`: re-voices B's lines 16.09–38.70 s in the channel narrator's voice
   (Kokoro am_michael, speed 1.05). Each sentence is time-stretched with rubberband (tempo 1.00–1.09) to
   B's original sentence slot, so the paper animation stays in sync. Writes `recut/vo/s*.wav` + `b_lines.json`.
2. `venv/bin/python assemble.py`: the film's narration and SFX tracks.
   - Picture map: A 0–16.45 → film 0; B 15.7–39.25 → film 15.95; A 16.0–56.6 → film 39.0.
   - A's riser and boom are dropped, because the music hit at 60.1 replaces them. A whoosh is added on each join.
3. Music:
   `make_music.py --duration 79.6 --key D --sections "0:trap:1,5.3:trap:2,15.95:lofi:2,39.0:trap:2,50.51:epic:2,57.08:epic:3,69.03:lofi:1,73.71:trap:1" --hits 15.95,60.1 --vo recut/vo_full.wav --seed 5`
4. Picture: ffmpeg trims plus `xfade` (`smoothup` 0.5 s at 15.95 into the paper world, `fadeblack` 0.5 s at 39.0 back to the story).
5. Mix VO + SFX + music, master +7.7 dB through a 4×-oversampled limiter → −14.3 LUFS, −1.7 dBTP, LRA 1.9.
   Then run `make_upload.sh master.mp4` for the phone-safe copy (High@4.1, BT.709, no B-frames).
6. Captions: `transcribe.py vo_full.wav --json words.json`, then `make_srt.py words.json --fix "Eliza=ELIZA"`.
   The transcript matches the script word for word.
