"""Build a narration WAV sentence by sentence with Kokoro (open-source, Apache-2.0).
make_vo.py script.md out_dir --voice am_michael [--speed 1.0] [--beat-pause 0.7] [--sent-pause 0.25]
Writes out_dir/vo.wav (48 kHz mono) and out_dir/vo_timeline.json (real sentence/beat times)."""
import argparse, json, subprocess, sys, re
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

SUBS = [(r"\bELIZA\b", "Eliza"), (r"\bWeizenbaum\b", "Wyzenbaum"), (r"\bMIT\b", "M-I-T")]
import os
TIMING = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".claude", "skills", "history-documentary", "scripts", "script_timing.py")
M = os.environ.get("KOKORO_DIR", "tts").rstrip("/") + "/"  # holds kokoro-v1.0.onnx + voices-v1.0.bin

ap = argparse.ArgumentParser()
ap.add_argument("script"); ap.add_argument("out")
ap.add_argument("--voice", default="am_michael"); ap.add_argument("--speed", type=float, default=1.0)
ap.add_argument("--beat-pause", type=float, default=0.7); ap.add_argument("--sent-pause", type=float, default=0.25)
ap.add_argument("--lead", type=float, default=0.15); ap.add_argument("--tail", type=float, default=0.6)
a = ap.parse_args()

d = json.loads(subprocess.run([sys.executable, TIMING, a.script, "--json"], capture_output=True, text=True).stdout)
k = Kokoro(M + "kokoro-v1.0.onnx", M + "voices-v1.0.bin")

def trim(x, sr, thr=0.012):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0: return x
    s = max(0, idx[0] - int(0.02 * sr)); e = min(len(x), idx[-1] + int(0.06 * sr))
    return x[s:e]

sr = 24000
out = [np.zeros(int(a.lead * sr), np.float32)]
t = a.lead; timeline = []; first = True
for b in d["beats"]:
    if not b["sentences"]:
        timeline.append({"beat": b["beat"], "start": round(t, 3), "end": round(t, 3), "sentences": [], "captions": b["captions"]}); continue
    if not first:
        out.append(np.zeros(int(a.beat_pause * sr), np.float32)); t += a.beat_pause
    first = False
    bs = t; sents = []
    for i, s in enumerate(b["sentences"]):
        if i:
            out.append(np.zeros(int(a.sent_pause * sr), np.float32)); t += a.sent_pause
        txt = s["text"]
        for p, r in SUBS: txt = re.sub(p, r, txt)
        y, sr = k.create(txt, voice=a.voice, speed=a.speed, lang="en-us")
        y = trim(y.astype(np.float32), sr)
        sents.append({"text": s["text"], "start": round(t, 3), "end": round(t + len(y) / sr, 3)})
        out.append(y); t += len(y) / sr
    timeline.append({"beat": b["beat"], "start": round(bs, 3), "end": round(t, 3), "sentences": sents, "captions": b["captions"]})
out.append(np.zeros(int(a.tail * sr), np.float32)); t += a.tail
y = np.concatenate(out)
import os; os.makedirs(a.out, exist_ok=True)
sf.write(a.out + "/vo_24k.wav", y, sr)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", a.out + "/vo_24k.wav", "-ar", "48000", "-ac", "1", a.out + "/vo.wav"], check=True)
json.dump({"voice": a.voice, "speed": a.speed, "duration": round(t, 3), "beats": timeline}, open(a.out + "/vo_timeline.json", "w"), indent=1)
print(f"{a.voice} x{a.speed}: {t:.2f}s -> {a.out}/vo.wav")
