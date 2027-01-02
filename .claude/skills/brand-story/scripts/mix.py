#!/usr/bin/env python3
"""Mix music + voice + effects to a finished track, then measure it.   python3 mix.py <film>
Reads <film>/sound.json: {"music_gain":-7,"music_keys":[[0,-3],[1.8,0]],"sfx":[{"name":"whoosh","at":3.2,"gain":-8}]}
`at` is when the LOUDEST moment of the effect lands, so a hit sits exactly on its frame. `name` = kit sound or a file in
audio/src. Voice comes from voice.json. Writes audio/mix.wav (-14 LUFS) and says how clear each voice line is."""
import json, re, subprocess as sp, sys
from pathlib import Path
import numpy as np
SR = 48000; film = Path(sys.argv[1]); KIT = Path(__file__).resolve().parent.parent / "assets/sfx"; J = json.loads((film / "sound.json").read_text()); D = json.loads((film / "beats.json").read_text())["duration"]; N = int(D * SR)
def load(p): return np.frombuffer(sp.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, 2).copy()
g = lambda d: 10 ** (d / 20); T = np.arange(N) / SR
def put(bus, x, at):
    i = int(round(at * SR)); x = x[max(0, -i):]; i = max(0, i); x = x[:max(0, N - i)]; bus[i:i + len(x)] += x
def band(x, lo=300, hi=4000):  # speech band only
    F = np.fft.rfft(x.mean(1)); f = np.fft.rfftfreq(len(x), 1 / SR); F[(f < lo) | (f > hi)] = 0; return np.fft.irfft(F, len(x))
V, M, S = (np.zeros((N, 2)) for _ in range(3)); lines = json.loads((film / "voice.json").read_text())["lines"] if (film / "voice.json").exists() else []; duck = np.zeros(N)
for L in lines:
    x = load(film / f"audio/vo/{L['id']}.wav"); put(V, x, L["at"]); L["len"] = len(x) / SR; a, b = int((L["at"] - .06) * SR), int((L["at"] + L["len"]) * SR); duck[max(0, a):b] = 1
n = int(.12 * SR); duck = np.convolve(np.pad(duck, (n, n), "edge"), np.hanning(2 * n) / np.hanning(2 * n).sum(), "same")[n:-n][:N]
m = load(film / "audio/music.wav")[:N]; M[:len(m)] = m; keys = J.get("music_keys", [[0, 0]]); M *= g(np.interp(T, [k[0] for k in keys], [k[1] for k in keys]))[:, None] * g(J.get("music_gain", -6))
if lines:  # open a pocket for the voice: whole music down a little, speech range down more
    F = np.fft.rfft(M, axis=0); f = np.fft.rfftfreq(N, 1 / SR); w = np.exp(-.5 * (np.log2(np.maximum(f, 1) / 1300) / .95) ** 2); sp_ = np.fft.irfft(F * w[:, None], N, axis=0)
    M = (M - sp_ * (duck * (1 - g(-9)))[:, None]) * g(-4 * duck)[:, None]
for c in J.get("sfx", []):
    p = next((q for q in [KIT / f"{c['name']}.mp3", *sorted((film / "audio/src").glob(c["name"] + ".*"))] if q.exists()), None)
    if not p: sys.exit(f"No sound called {c['name']}")
    x = load(p); x = x[int(c.get("from", 0) * SR):]; x = x[:int(c["len"] * SR)] if "len" in c else x
    if "len" in c: x[-2400:] *= np.linspace(1, 0, min(2400, len(x)))[:, None]
    pk = 0 if c.get("align") == "start" else np.abs(x).max(1).argmax() / SR; x *= g(c.get("gain", -8)) * .7 / np.abs(x).max()
    if "pan" in c: x *= np.array([min(1, 1 - c["pan"]), min(1, 1 + c["pan"])])
    put(S, x, c["at"] - pk)
S *= g(-7 * duck)[:, None]; bad = 0
for L in lines:
    a, b = int(L["at"] * SR), int((L["at"] + L["len"]) * SR); L["clear"] = 10 * np.log10((band(V[a:b]) ** 2).mean() / ((band((M + S)[a:b]) ** 2).mean() + 1e-12))
    bad += L["clear"] < 8; print(f"voice {L['id']:6s} {L['clear']:5.1f} dB over the music" + ("   TOO BURIED (want 8+)" if L["clear"] < 8 else ""))
X = (M + S + V).astype("<f4"); raw = film / "audio/raw.wav"; sp.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", str(raw)], input=X.tobytes(), check=True)
meas = sp.run(["ffmpeg", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr; q = json.loads(meas[meas.rindex("{"):])
gain = -14 - float(q["input_i"]); sp.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"volume={gain}dB,alimiter=limit=0.84:attack=4:release=60:level=0,aresample={SR}", "-t", str(D), str(film / "audio/mix.wav")], check=True); raw.unlink()
e = sp.run(["ffmpeg", "-i", str(film / "audio/mix.wav"), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; e = e[e.rindex("Summary"):]
print("mix:", re.search(r"I:\s+(\S+ LUFS)", e)[1], "| peak", re.search(r"Peak:\s+(\S+ dBFS)", e)[1], f"| {D}s | {len(lines)} voice lines, {len(J.get('sfx', []))} effects")
sys.exit(1 if bad else 0)
