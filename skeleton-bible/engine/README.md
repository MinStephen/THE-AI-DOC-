# Free in-house video engine (no credits)

Built 18 Dec 2026 for #0001 when every paid tool was at 0 credits. Everything runs in the cloud container:
picture = HTML canvas animation rendered frame by frame with Playwright; voice = Piper (free, local, voice `en_US-ryan-high`);
music + sound effects = synthesized in Python (numpy/scipy); mix + encode = ffmpeg.
Quality is far below the AI-clip version in the storyboard — use it only when the owner picks it.

Run (from a scratch folder with these files copied in):
```
pip install piper-tts scipy
curl -sL -o voices/en_US-ryan-high.onnx      https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/high/en_US-ryan-high.onnx
curl -sL -o voices/en_US-ryan-high.onnx.json https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/high/en_US-ryan-high.onnx.json
curl -sL -o Anton.ttf  https://raw.githubusercontent.com/google/fonts/main/ofl/anton/Anton-Regular.ttf
curl -sL -o Cinzel.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/cinzel/Cinzel%5Bwght%5D.ttf"
python3 vo.py        # narration -> vo_raw.wav + vo.json (line timings); then deepen with the ffmpeg line in the session log
python3 plan.py      # shot times, captions, verse tags -> plan.json
node test.js 1.5 10  # preview single frames
python3 audio.py     # music + SFX -> bed.wav
node render.js       # frames + mix.wav -> noah.mp4
```
`anim.html` holds the shot functions `S[1..17]` for the Noah story; a new story needs new shot functions (the helpers — skies,
skeletons, ark, animals, waves, captions, verse tags — are reusable). Paths in vo.py point at the session scratch folder: adjust.
