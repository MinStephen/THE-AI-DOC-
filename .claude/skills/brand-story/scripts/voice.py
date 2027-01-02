#!/usr/bin/env python3
"""Free narrator (Kokoro, runs on this machine, Apache 2.0, fine for client work).
  python3 voice.py <film> [--voice af_heart] [--speed 1.0] [--audition]
Reads <film>/voice.json: {"voice":"bm_george","speed":1.0,"lines":[{"id":"l1","say":"text","at":1.2}, ...]}
`say` may respell a name so it is pronounced right ("oh-LEH-koo"); put the real spelling in `show`.
A line with "file":"audio/src/line1.m4a" uses that recording (the owner or client speaking) instead of the narrator.
Writes audio/vo/<id>.wav (trimmed, level-matched) and prints each length, so lines can be fitted to the beat.
--audition speaks the first line in several voices."""
import json, subprocess as sp, sys, urllib.request
from pathlib import Path
import numpy as np
try: from kokoro_onnx import Kokoro
except ImportError:
    sp.run([sys.executable, "-m", "pip", "install", "-q", "--root-user-action=ignore", "kokoro-onnx"], check=True); from kokoro_onnx import Kokoro
C = Path.home() / ".cache/brand-story"; C.mkdir(parents=True, exist_ok=True); R = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
for n in ("kokoro-v1.0.int8.onnx", "voices-v1.0.bin"):
    if not (C / n).exists(): print("downloading", n); urllib.request.urlretrieve(R + n, C / (n + ".part")); (C / (n + ".part")).rename(C / n)
a = sys.argv[1:]; film = Path(a[0]); J = json.loads((film / "voice.json").read_text()); opt = lambda k, d: a[a.index(k) + 1] if k in a else d
voice, speed = opt("--voice", J.get("voice", "af_heart")), float(opt("--speed", J.get("speed", 1.0))); k = Kokoro(str(C / "kokoro-v1.0.int8.onnx"), str(C / "voices-v1.0.bin")); out = film / "audio/vo"; out.mkdir(parents=True, exist_ok=True)
def say(text, v, sp_, path):
    x, sr = k.create(text, voice=v, speed=sp_, lang="en-gb" if v[0] == "b" else "en-us"); return tidy(x, sr, path)
def rec(src, path):  # a person's own recording: clean the rumble, then trim and level it the same way
    x = np.frombuffer(sp.run(["ffmpeg", "-v", "error", "-i", str(src), "-af", "highpass=f=80,afftdn=nr=10,loudnorm=I=-18", "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").copy(); return tidy(x, 48000, path)
def tidy(x, sr, path):
    m = np.abs(x) > .012; i, j = np.argmax(m), len(x) - np.argmax(m[::-1]); x = x[max(0, i - sr // 50):j + sr // 8].copy()
    n = sr // 100; x[:n] *= np.linspace(0, 1, n); x[-4 * n:] *= np.linspace(1, 0, 4 * n); act = x[np.abs(x) > .03]; x = np.clip(x * .11 / (np.sqrt((act ** 2).mean()) + 1e-9), -.97, .97)
    sp.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-ar", "48000", str(path)], input=x.astype("<f4").tobytes(), check=True); return len(x) / sr
if "--audition" in a:
    for v in ("af_heart", "af_bella", "bf_emma", "am_michael", "am_fenrir", "bm_george", "bm_fable"): print(v, f"{say(J['lines'][0]['say'], v, speed, out / f'audition_{v}.wav'):.2f}s")
    sys.exit()
prev = 0
for L in J["lines"]:
    d = (rec(film / L["file"], out / f"{L['id']}.wav") if L.get("file") else say(L["say"], L.get("voice", voice), L.get("speed", speed), out / f"{L['id']}.wav")); L["dur"] = round(d, 3); at = L.get("at"); w = len(L["say"].split())
    print(f"{L['id']:6s} {d:5.2f}s {w / d:.1f} words/s  at {at}  ends {at + d:.2f}" + ("   OVERLAPS the line before" if at < prev else "")); prev = at + d
(film / "voice.json").write_text(json.dumps(J, indent=1, ensure_ascii=False))
