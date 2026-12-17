#!/usr/bin/env python3
"""Fit real, licensed recordings to a film's beat map, then duck and level them under the narration.

make_music.py composes an original bed. This tool does the same job with real music: CC0 or CC BY
tracks from Freesound, Wikimedia Commons or Kevin MacLeod, or a YouTube Audio Library download.
Each piece of the plan puts a stretch of one track on the film's timeline:
- a piece can loop a short loop to fill its section;
- pieces crossfade where their windows overlap;
- a dip drops the music by `db` for a line that must land on its own (the music never goes silent:
  `stops`, hard silences, still exist but the channel no longer uses them), and a hit is a boom on a reveal;
- the voice carve dips the music's 250 Hz to 4 kHz band while the narrator speaks, so a dense
  beat stays clear of the words;
- the result is levelled `under` LU below the voice during speech and ducked `duck` dB while it
  speaks (the same measures as make_music.py), and is played at volume 1 in the edit.

Plan (JSON):
{
  "duration": 109.5,
  "vo": "public/vo/vo.wav",
  "under": 7, "duck": 4, "carve": 2,
  "duck_bridge": 0.5, "duck_attack": 0.12, "duck_release": 1.0,
  "pieces": [
    {"file": "music/trap.mp3", "start": 0, "end": 30.6, "src": 0, "loop": true,
     "fade_in": 0.05, "fade_out": 0.35, "gain_db": 0, "lp": 0, "hp": 0, "sweep_lp": [0, 3.5, 700, 16000]},
    {"file": "music/pluck.mp3", "start": 30.4, "end": 52, "src": 0, "loop": true, "loop_len": 16.0}
  ],
  "dips": [[84.1, 85.9, 10]],
  "hits": [30.5, 85.9],
  "credits": ["'Title' by Author (Freesound, CC0)"]
}
Times are film seconds. `src` is the second of the track where the piece starts playing. `loop`
repeats the stretch from `src` (or `loop_from`) for `loop_len` seconds (default: to the track's end).
`sweep_lp` is [t0, t1, f0, f1], a low-pass that opens from f0 to f1 Hz between film times t0 and t1
(a filtered intro that "drops" into the full track).

Usage:
  fit_music.py plan.json -o public/music/bed.wav
Needs ffmpeg (to decode mp3/ogg) and make_music.py next to it.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_music as mm  # noqa: E402

SR = mm.SR


def decode(path):
    """Any audio file -> (2, n) float64 at 48 kHz."""
    with tempfile.TemporaryDirectory() as td:
        out = os.path.join(td, "x.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-ac", "2", "-ar", str(SR),
                        "-c:a", "pcm_s16le", out], check=True)
        with wave.open(out, "rb") as w:
            raw = w.readframes(w.getnframes())
    x = np.frombuffer(raw, dtype="<i2").astype(np.float64) / 32768
    return x.reshape(-1, 2).T.copy()


def fades(n, fi, fo):
    g = np.ones(n)
    a, b = int(fi * SR), int(fo * SR)
    if a > 0:
        g[:min(a, n)] = np.sin(np.linspace(0, np.pi / 2, a))[:min(a, n)] ** 2
    if b > 0:
        g[max(0, n - b):] *= np.cos(np.linspace(0, np.pi / 2, b))[-min(b, n):] ** 2
    return g


def render_piece(p, cache):
    f = p["file"]
    if f not in cache:
        cache[f] = decode(f)
    tr = cache[f]
    start, end = float(p["start"]), float(p["end"])
    n = int(round((end - start) * SR))
    s0 = int(round(float(p.get("src", 0)) * SR))
    if p.get("loop"):
        lf = int(round(float(p.get("loop_from", p.get("src", 0))) * SR))
        ll = int(round(float(p["loop_len"]) * SR)) if p.get("loop_len") else tr.shape[1] - lf
        seg = tr[:, lf:lf + ll]
        head = tr[:, s0:lf + ll] if s0 < lf + ll else seg
        reps = int(np.ceil(max(0, n - head.shape[1]) / seg.shape[1])) + 1
        y = np.concatenate([head] + [seg] * reps, axis=1)[:, :n]
    else:
        y = tr[:, s0:s0 + n]
        if y.shape[1] < n:
            y = np.concatenate([y, np.zeros((2, n - y.shape[1]))], axis=1)
    if p.get("hp"):
        y = mm.fft_filter(y, mm.hp(float(p["hp"])))
    if p.get("lp"):
        y = mm.fft_filter(y, mm.lp(float(p["lp"])))
    if p.get("sweep_lp"):
        t0, t1, f0, f1 = [float(v) for v in p["sweep_lp"]]
        dark = mm.fft_filter(y, mm.lp(f0, 2))
        t = start + np.arange(n) / SR
        k = np.clip((t - t0) / max(1e-3, t1 - t0), 0, 1) ** 2  # 0 = filtered, 1 = open
        y = dark * (1 - k) + y * k
    y = y * fades(n, float(p.get("fade_in", 0.03)), float(p.get("fade_out", 0.3)))
    return y, start


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("plan")
    ap.add_argument("-o", "--out", default="music.wav")
    a = ap.parse_args(argv)
    plan = json.load(open(a.plan))
    base = os.path.dirname(os.path.abspath(a.plan))
    for p in plan["pieces"]:
        if not os.path.isabs(p["file"]):
            p["file"] = os.path.join(base, p["file"])
    vo = None
    if plan.get("vo"):
        vp = plan["vo"] if os.path.isabs(plan["vo"]) else os.path.join(base, plan["vo"])
        vo = mm.read_wav_mono(vp)
    duration = float(plan.get("duration") or (len(vo) / SR + 1 if vo is not None else
                                              max(p["end"] for p in plan["pieces"])))
    n = int(round(duration * SR))
    mix = np.zeros((2, n + SR))
    cache = {}
    # each piece is normalised to the same loudness first, so gain_db is relative between pieces
    for p in plan["pieces"]:
        y, start = render_piece(p, cache)
        lm = mm.block_loudness(y)
        gate = lm > max(-70.0, lm.max() - 20.0)
        if gate.any():
            y *= 10 ** ((-18 - 10 * np.log10(np.mean(10 ** (lm[gate] / 10)))) / 20)
        mm.add_st(mix, y * 10 ** (float(p.get("gain_db", 0)) / 20), start)
    mix = mix[:, :n]
    # stops: hard silences with 40 ms edges
    g = np.ones(n)
    for s0, s1 in plan.get("stops", []):
        i0, i1 = int(s0 * SR), int(s1 * SR)
        e = int(0.04 * SR)
        g[max(0, i0):min(n, i1)] = 0
        if i0 - e >= 0:
            g[i0 - e:i0] = np.minimum(g[i0 - e:i0], np.linspace(1, 0, e))
        if i1 + e <= n:
            g[i1:i1 + e] = np.minimum(g[i1:i1 + e], np.linspace(0, 1, e))
    # dips: the music keeps playing but drops `db` (default 10) with 0.25 s ramps. Use these for
    # dramatic moments; the channel rule is that the music never goes silent.
    for d in plan.get("dips", []):
        s0, s1 = float(d[0]), float(d[1])
        depth = 10 ** (-abs(float(d[2]) if len(d) > 2 else 10.0) / 20)
        i0, i1 = max(0, int(s0 * SR)), min(n, int(s1 * SR))
        r = int(0.25 * SR)
        seg = np.full(n, 1.0)
        seg[i0:i1] = depth
        if i0 - r >= 0:
            seg[i0 - r:i0] = np.linspace(1, depth, r)
        if i1 + r <= n:
            seg[i1:i1 + r] = np.linspace(depth, 1, r)
        g = np.minimum(g, seg)
    mix *= g[None, :]
    report = {"duration": round(duration, 2), "pieces": len(plan["pieces"]),
              "stops": plan.get("stops", []), "dips": plan.get("dips", []), "hits": plan.get("hits", [])}
    if vo is not None:
        duck = float(plan.get("duck", 4.0))
        under = float(plan.get("under", 7.0))
        carve = float(plan.get("carve", 0.0))
        # smooth ducking: bridge pauses inside a sentence and release slowly, so the music does not
        # pump between words (the "squashing" a viewer heard on the Pyramids film)
        bridge = float(plan.get("duck_bridge", 0.5))
        att = float(plan.get("duck_attack", 0.12))
        rel = float(plan.get("duck_release", 1.0))
        dg, mask = mm.duck_curve(vo, n, duck, attack=att, release=rel, bridge=bridge)
        if carve > 0:
            band = mm.fft_filter(mix, mm.bp(250, 4000))
            cg, _ = mm.duck_curve(vo, n, carve, attack=att, release=rel, bridge=bridge)
            mix = mix + band * (cg[None, :] - 1)
        mix = mix * dg[None, :]
        vo_pad = np.zeros(n)
        vo_pad[:min(n, len(vo))] = vo[:n]
        lv = mm.block_loudness(vo_pad)
        lmx = mm.block_loudness(mix)
        speech = lv > max(-70.0, lv.max() - 20.0)
        diff = float(np.median((lv - lmx)[speech]))
        gain_db = diff - under
        mix *= 10 ** (gain_db / 20)
        report.update({"under_lu": under, "duck_db": duck, "carve_db": carve, "music_gain_db": round(gain_db, 1)})
    # hits go on after levelling, at a fixed level relative to the voice
    hits = plan.get("hits", [])
    if hits:
        mm.RNG = np.random.default_rng(3)
        hb = np.zeros((2, n + 4 * SR))
        for h in hits:
            mm.add_at(hb, mm.boom(), float(h), 1.0)
        ref = np.abs(mix).max() + 1e-9
        mix = mix + hb[:, :n] / (np.abs(hb).max() + 1e-9) * ref * float(plan.get("hit_gain", 0.9))
    end_fade = np.clip((duration - np.arange(n) / SR) / 1.0, 0, 1)
    mix *= end_fade
    pk = np.abs(mix).max()
    if pk > 0.89:
        mix = np.tanh(mix / 0.89) * 0.89
    mm.write_wav(a.out, mix)
    report["peak_dbfs"] = round(20 * np.log10(np.abs(mix).max() + 1e-12), 1)
    if plan.get("credits"):
        report["credits"] = plan["credits"]
    print(json.dumps(report))
    return 0


if __name__ == "__main__":
    sys.exit(main())
