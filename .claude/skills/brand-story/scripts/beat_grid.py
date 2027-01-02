#!/usr/bin/env python3
"""Measure a real music track and cut the best window for the film.
  python3 beat_grid.py track.mp3 <film> --len 24 [--start S] [--bpm HINT]
Writes <film>/audio/music.wav and <film>/beats.json (beat 0 = time 0). Prints the loudness of each bar so
the story can be placed on the music's real hits. Needs only numpy + ffmpeg."""
import json, subprocess as sp, sys
from pathlib import Path
import numpy as np
def flux(x, sr, h=256, n=1024):
    w = np.hanning(n); k = (len(x) - n) // h; F = np.stack([np.abs(np.fft.rfft(x[i * h:i * h + n] * w)) for i in range(k)])
    L = np.log1p(20 * F); d = np.maximum(np.diff(L, axis=0), 0).sum(1); d = d - np.convolve(d, np.ones(43) / 43, "same"); return np.maximum(d, 0), h / sr, n / 2 / sr + h / sr
def grid(x, sr, hint=None):
    f, dt, off = flux(x, sr); f = f / (f.std() + 1e-9); t = np.arange(len(f)) * dt; best = None
    lo, hi = (hint * .97, hint * 1.03) if hint else (78, 156)
    for step in (.5, .05):
        rng = np.arange(lo, hi, step) if step == .5 or hint else np.arange(best[1] - .6, best[1] + .6, step)
        for bpm in rng:
            z = (f * np.exp(-2j * np.pi * t * bpm / 60)).sum(); z2 = (f * np.exp(-2j * np.pi * t * bpm / 30)).sum()
            s = (abs(z) + .5 * abs(z2)) / f.sum() * (1 if hint else np.exp(-.5 * (np.log2(bpm / 115) / .8) ** 2))
            if best is None or s > best[0]: best = (s, bpm, z)
    s, bpm, z = best; P = 60 / bpm; ph = (-np.angle(z) / (2 * np.pi) * P + off) % P
    return {"bpm": float(bpm), "period": float(P), "phase": float(ph), "score": float(s)}
def decode(p, sr, ch): return np.frombuffer(sp.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", str(ch), "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, ch)
if __name__ == "__main__":
    a = sys.argv[1:]; opt = lambda k, d=None: float(a[a.index(k) + 1]) if k in a else d
    film = Path(a[1]); (film / "audio").mkdir(parents=True, exist_ok=True); SR = 22050; x = decode(a[0], SR, 1)[:, 0]; D = opt("--len", 24.0)
    g = grid(x[:SR * 150], SR, opt("--bpm")); P = g["period"]; n = int((len(x) / SR - g["phase"]) / P)
    at = lambda i: g["phase"] + i * P
    e = np.array([np.sqrt((x[int(at(i) * SR):int(at(i + 1) * SR)] ** 2).mean()) for i in range(n)]); db = 20 * np.log10(e + 1e-6)
    low = np.array([np.abs(np.fft.rfft(x[int(at(i) * SR):int(at(i) * SR) + 2048]))[2:14].sum() for i in range(n)])  # kick weight
    down = int(np.argmax([low[k::4].mean() for k in range(4)])); L = int(np.ceil(D / P))
    if opt("--start") is not None: i0 = int(round((opt("--start") - g["phase"]) / P))
    else:  # start on a bar: fairly full music, with a lift about a third in, no long quiet
        c = [i for i in range(down, max(down + 1, n - L), 4)]
        i0 = max(c, key=lambda i: db[i:i + L].mean() + .8 * (db[i + L // 3:i + L].mean() - db[i:i + max(4, L // 3)].mean()) - .5 * max(0, db.max() - 14 - db[i:i + L].min()))
    st = max(0, at(i0)); y = decode(a[0], 48000, 2)[int(st * 48000):int((st + D) * 48000)].copy()
    y[:240] *= np.linspace(0, 1, 240)[:, None]; fo = int(min(.9, D / 8) * 48000); y[-fo:] *= np.linspace(1, 0, fo)[:, None]
    y *= .7 / np.abs(y).max(); sp.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "48000", "-ac", "2", "-i", "-", str(film / "audio/music.wav")], input=y.astype("<f4").tobytes(), check=True)
    bars = [round(float(db[i0 + k:i0 + k + 4].mean() - db.max()), 1) for k in range(0, L, 4) if i0 + k < n]
    json.dump({"bpm": round(g["bpm"], 3), "period": P, "duration": D, "track_start": round(st, 3), "bar_db": bars, "confidence": round(g["score"], 3)}, open(film / "beats.json", "w"), indent=1)
    print(f"{g['bpm']:.2f} bpm (confidence {g['score']:.2f}), beat {P:.3f}s, bar {4 * P:.2f}s; window {st:.2f}-{st + D:.2f}s"); print("bar loudness vs loudest beat:", bars)
    if g["score"] < .12: print("WARNING: weak beat. Pass --bpm from the track's page, or choose a track with a clear pulse.")
