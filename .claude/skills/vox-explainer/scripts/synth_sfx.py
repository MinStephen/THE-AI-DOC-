#!/usr/bin/env python3
"""Physics-based procedural sound effects for history documentaries and paper-collage explainers.

Only needs numpy. Writes 48 kHz 16-bit WAV files, peak-normalised to -1 dBFS.

Generators (each is a small physical model):
  impact    modal synthesis of a struck plate/bar (material, size, hardness)
  coin      small steel disc, long ring
  friction  stick-slip (Karnopp) oscillator: slipping clutch, grinding, squeal
  engine    four-stroke firing pulses through exhaust resonances (cylinders, rpm ramp)
  whoosh    band-passed noise with swept centre and optional stereo pan sweep
  riser     rising noise + partial stack that stops dead (into a cut)
  boom      pitch-dropping sub impact with click (year stamps, title slams)
  drone     detuned partial stack with slow breathing + optional tension tone
  tick      tiny hard modal hit (typewriter callouts, pins, counters)
  paper     Poisson crackle through a band-pass (prints, maps, tags)
  slide     paper sliding over paper: surface-friction noise with micro stick-slip grain
  marker    felt-tip marker stroke: high stick-slip squeal riding the stroke speed
  typewriter key strikes (type-bar hit + carriage thump), optional end-of-line bell
  tape      masking-tape tear: accelerating adhesive crackle

Examples:
  synth_sfx.py list
  synth_sfx.py impact --material steel --shape plate --size 0.3 -o clank.wav
  synth_sfx.py friction --dur 2.5 --squeal 900 --judder 14 -o slip.wav
  synth_sfx.py engine --cylinders 12 --rpm 1500 --rpm-end 7000 --dur 3 -o v12.wav
  synth_sfx.py preset clutch-slip -o slip.wav
  synth_sfx.py batch cues.json -d sfx/
"""
from __future__ import annotations

import argparse
import json
import math
import os
import sys
import wave

import numpy as np

SR = 48000

# ---------------------------------------------------------------- utilities


def t_axis(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def env_ad(n: int, attack: float, decay_shape: float = 1.0) -> np.ndarray:
    """Attack (s) then a power-curve release to zero over the remaining samples."""
    a = max(1, int(attack * SR))
    a = min(a, n)
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a)
    rest = n - a
    if rest > 0:
        e[a:] = np.linspace(1, 0, rest) ** decay_shape
    return e


def fade(x: np.ndarray, fin: float = 0.002, fout: float = 0.01) -> np.ndarray:
    n = x.shape[0]
    i, o = min(n, int(fin * SR)), min(n, int(fout * SR))
    w = np.ones(n)
    if i:
        w[:i] = np.linspace(0, 1, i)
    if o:
        w[n - o:] = np.minimum(w[n - o:], np.linspace(1, 0, o))
    return x * (w[:, None] if x.ndim == 2 else w)


def spectral_filter(x: np.ndarray, gain_fn) -> np.ndarray:
    """Zero-phase static filter: multiply the spectrum by gain_fn(freqs)."""
    n = x.shape[0]
    X = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = gain_fn(f)
    if x.ndim == 2:
        g = g[:, None]
    return np.fft.irfft(X * g, n=n, axis=0)


def resonance(f, fc, q):
    """Magnitude of a 2nd-order band-pass peak at fc with quality q."""
    f = np.maximum(f, 1e-3)
    return 1.0 / np.sqrt(1 + (q * (f / fc - fc / f)) ** 2)


def lowpass_gain(f, fc, order=2):
    return 1.0 / np.sqrt(1 + (f / fc) ** (2 * order))


def highpass_gain(f, fc, order=2):
    f = np.maximum(f, 1e-3)
    return 1.0 / np.sqrt(1 + (fc / f) ** (2 * order))


def svf_bandpass(x: np.ndarray, fc: np.ndarray, q: float) -> np.ndarray:
    """Chamberlin state-variable band-pass with per-sample centre frequency."""
    y = np.zeros_like(x)
    low = band = 0.0
    damp = 1.0 / q
    fc = np.clip(fc, 20, SR / 6.5)  # keep the Chamberlin SVF stable
    coef = 2 * np.sin(np.pi * fc / SR)
    for i in range(x.shape[0]):
        f = coef[i]
        low += f * band
        high = x[i] - low - damp * band
        band += f * high
        y[i] = band
    return y


def normalize(x: np.ndarray, peak_db: float = -1.0) -> np.ndarray:
    m = np.max(np.abs(x))
    if m < 1e-12:
        return x
    return x / m * (10 ** (peak_db / 20))


def write_wav(path: str, x: np.ndarray) -> None:
    x = np.clip(x, -1, 1)
    ch = 1 if x.ndim == 1 else x.shape[1]
    pcm = (x * 32767).astype("<i2")
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setnchannels(ch)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


# ---------------------------------------------------------------- models

# Mode frequency ratios.
SHAPES = {
    # free circular plate (Chladni modes, approx.)
    "plate": [1.0, 1.73, 2.33, 3.91, 4.11, 5.55, 6.60, 7.23, 8.75, 9.63],
    # free-free uniform bar (Euler-Bernoulli)
    "bar": [1.0, 2.756, 5.404, 8.933, 13.34, 18.64],
    # thin cylindrical shell / bell-ish
    "shell": [1.0, 1.51, 2.0, 2.52, 3.01, 4.07, 5.12],
    # wooden box / desk (low, dense, heavily damped)
    "box": [1.0, 1.41, 1.73, 2.12, 2.44, 2.89, 3.31],
}

# k: fundamental (Hz) * size (m); t60: decay of fundamental (s); alpha: HF damping exponent
MATERIALS = {
    "steel": {"k": 90.0, "t60": 2.6, "alpha": 0.55},
    "iron": {"k": 75.0, "t60": 0.9, "alpha": 0.8},
    "brass": {"k": 70.0, "t60": 1.9, "alpha": 0.6},
    "aluminium": {"k": 110.0, "t60": 1.4, "alpha": 0.7},
    "glass": {"k": 120.0, "t60": 1.1, "alpha": 0.75},
    "wood": {"k": 45.0, "t60": 0.18, "alpha": 1.1},
}


def modal_hit(material="steel", shape="plate", size=0.3, hardness=0.7, dur=None,
              rng=None, split=0.0025):
    """Sum of exponentially damped modes; strike spectrum set by hardness."""
    rng = rng or np.random.default_rng()
    m = MATERIALS[material]
    ratios = SHAPES[shape]
    f1 = m["k"] / max(size, 1e-3)
    t60 = m["t60"] * min(2.0, max(0.25, size / 0.3) ** 0.5)
    if dur is None:
        dur = min(6.0, t60 * 1.3 + 0.05)
    t = t_axis(dur)
    out = np.zeros_like(t)
    fc_strike = 800 + hardness * 9000  # harder strike excites higher modes
    for k, r in enumerate(ratios):
        f = f1 * r * (1 + rng.normal(0, 0.004))
        if f > SR * 0.45:
            continue
        tau = (t60 / 6.91) * (f1 / f) ** m["alpha"]
        amp = (1.0 / (1 + (f / fc_strike) ** 2)) * (0.9 ** k) * rng.uniform(0.7, 1.0)
        ph = rng.uniform(0, 2 * np.pi)
        # degenerate mode pair, slightly split -> natural beating shimmer
        df = f * split * rng.uniform(0.5, 1.5)
        out += amp * np.exp(-t / tau) * (np.sin(2 * np.pi * f * t + ph)
                                         + 0.6 * np.sin(2 * np.pi * (f + df) * t + ph * 1.3))
    # contact transient: very short filtered noise burst
    n_c = int(0.004 * SR)
    click = rng.normal(0, 1, n_c) * np.exp(-np.arange(n_c) / (0.0008 * SR))
    click = spectral_filter(click, lambda fr: lowpass_gain(fr, fc_strike, 1))
    out[:n_c] += click * (0.3 + 0.7 * hardness)
    return fade(out, 0.0, 0.02)


def gen_impact(a, rng):
    return modal_hit(a.material, a.shape, a.size, a.hardness, a.dur, rng)


def gen_coin(a, rng):
    x = modal_hit("steel", "plate", a.size, 0.95, a.dur, rng, split=0.004)
    # a second, softer bounce ~90 ms later sells "dropped on a desk"
    d = int(0.09 * SR)
    y = np.zeros(len(x) + d)
    y[: len(x)] += x
    y[d:] += 0.45 * modal_hit("steel", "plate", a.size, 0.8, len(x) / SR, rng, split=0.004)
    return y


def gen_tick(a, rng):
    x = modal_hit("steel", "bar", 0.02, 1.0, a.dur, rng)
    thump = modal_hit("wood", "box", 0.25, 0.4, a.dur, rng)
    n = min(len(x), len(thump))
    return x[:n] * 0.6 + thump[:n] * 0.5


def gen_friction(a, rng):
    """Stick-slip: resonator (mass-spring) dragged by a moving surface.

    Karnopp model: while the relative velocity is ~0 and the spring force stays under the
    static limit mu_s*N, the mass sticks to the surface; otherwise kinetic friction
    mu_k*N (with a Stribeck drop) acts against the slip. N and the surface speed are
    modulated by a low "judder" so the squeal grinds the way a slipping clutch does.
    """
    os_ = 4
    dt = 1.0 / (SR * os_)
    n = int(a.dur * SR)
    w0 = 2 * np.pi * a.squeal
    k = w0 * w0
    c = 2 * 0.02 * w0
    mu_s, mu_k, vs = 1.0, 0.55, 0.08
    t = t_axis(a.dur)
    jud = 1 + 0.35 * np.sin(2 * np.pi * a.judder * t) + 0.15 * rng.normal(0, 1, n).cumsum() / np.sqrt(n)
    N = np.clip(jud, 0.2, 2.0)                      # normal force (pedal / clamp load)
    vb = 0.35 * getattr(a, "speed", 1.0) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t + 1.0))  # surface speed
    scale = k * 1e-3  # friction force units (keeps displacements ~1e-3)
    x = v = 0.0
    stuck = True
    out = np.empty(n)
    for i in range(n):
        Ni, vbi = N[i], vb[i]
        f_static = mu_s * Ni * scale
        for _ in range(os_):
            fs = -k * x - c * v
            if stuck:
                if abs(fs) <= f_static:
                    v = vbi  # stuck: the mass rides along with the surface
                else:
                    stuck = False  # breakaway: kinetic friction opposes the spring force
                    v += (fs - math.copysign(mu_k * Ni * scale, fs)) * dt
            else:
                vr = v - vbi
                muk = mu_k + (mu_s - mu_k) * math.exp(-abs(vr) / vs)  # Stribeck drop
                v_new = v + (fs - math.copysign(muk * Ni * scale, vr)) * dt
                if (v_new - vbi) * vr <= 0.0 and abs(fs) <= f_static:
                    stuck, v_new = True, vbi  # relative velocity crossed zero -> re-stick
                v = v_new
            x += v * dt
        out[i] = v
    out -= np.convolve(out, np.ones(256) / 256, mode="same")  # remove DC/drift
    # body: the clutch plate rings (modal) + grinding noise riding the judder
    body = spectral_filter(out, lambda f: 0.6 + resonance(f, a.squeal * 2.3, 6)
                           + 0.5 * resonance(f, a.squeal * 3.9, 8))
    grind = rng.normal(0, 1, n) * (0.5 + 0.5 * np.sin(2 * np.pi * a.judder * t)) ** 2
    grind = spectral_filter(grind, lambda f: resonance(f, 1800, 1.2) * highpass_gain(f, 300))
    y = normalize(body) + 0.35 * normalize(grind)
    y *= env_ad(n, 0.08, 0.6) ** 0.5
    return fade(y, 0.01, 0.15)


def gen_engine(a, rng):
    """Four-stroke engine: firing rate = rpm/60 * cylinders/2."""
    n = int(a.dur * SR)
    t = t_axis(a.dur)
    rpm_end = a.rpm_end if a.rpm_end else a.rpm
    # ease-in-out rpm ramp
    s = 0.5 - 0.5 * np.cos(np.pi * np.clip(t / max(a.dur, 1e-6), 0, 1))
    rpm = a.rpm + (rpm_end - a.rpm) * s
    f_fire = rpm / 60.0 * a.cylinders / 2.0
    phase = np.cumsum(f_fire / SR)
    fires = np.nonzero(np.diff(np.floor(phase)) > 0)[0] + 1
    cyl_gain = rng.uniform(0.75, 1.0, a.cylinders)  # uneven cylinders -> crank/cam subharmonics
    pulses = np.zeros(n)
    for j, idx in enumerate(fires):
        pulses[idx] = cyl_gain[j % a.cylinders] * rng.uniform(0.9, 1.1)
    kern_t = np.arange(int(0.006 * SR)) / SR
    kern = np.exp(-kern_t / 0.0012) * np.sin(2 * np.pi * 180 * kern_t + 0.3)
    x = np.convolve(pulses, kern)[:n]
    load = 0.4 + 0.6 * (rpm - rpm.min()) / max(1.0, np.ptp(rpm))
    x *= 0.6 + 0.4 * load
    # exhaust + intake resonances, brighter at high rpm handled by a mild static tilt
    x = spectral_filter(x, lambda f: (resonance(f, 110, 2.0) + 0.8 * resonance(f, 320, 2.5)
                                      + 0.5 * resonance(f, 900, 3.0) + 0.25 * resonance(f, 2400, 2.0))
                        * lowpass_gain(f, 5000))
    mech = rng.normal(0, 1, n)
    mech = spectral_filter(mech, lambda f: resonance(f, 3200, 1.5)) * 0.05 * load
    y = normalize(x) + mech
    return fade(y, 0.05, 0.25)


def gen_whoosh(a, rng):
    n = int(a.dur * SR)
    t = t_axis(a.dur)
    u = t / a.dur
    fc = a.f_lo * (a.f_hi / a.f_lo) ** np.sin(np.pi * u)  # sweep up then down
    noise = rng.normal(0, 1, n)
    y = svf_bandpass(noise, fc, q=1.4)
    y = spectral_filter(y, lambda f: lowpass_gain(f, a.f_hi * 1.6))  # tame the SVF's HF skirt
    env = np.sin(np.pi * u) ** 2.2
    y = normalize(y * env)
    if a.pan_sweep:
        p = np.clip(u, 0, 1) * np.pi / 2
        return fade(np.stack([y * np.cos(p), y * np.sin(p)], axis=1), 0.005, 0.03)
    return fade(y, 0.005, 0.03)


def gen_riser(a, rng):
    n = int(a.dur * SR)
    t = t_axis(a.dur)
    u = t / a.dur
    fc = 200 * (6000 / 200) ** (u ** 1.6)
    y = svf_bandpass(rng.normal(0, 1, n), fc, q=2.0)
    f0 = 110 * 2 ** (2 * u)  # up two octaves
    ph = 2 * np.pi * np.cumsum(f0) / SR
    tone = sum(np.sin(ph * h) / h for h in (1, 2, 3, 5))
    y = normalize(y) * 0.7 + normalize(tone) * 0.4
    y *= u ** 2.5
    return fade(y, 0.01, 0.004)  # stops dead into the cut


def gen_boom(a, rng):
    t = t_axis(a.dur)
    f = 32 + (90 - 32) * np.exp(-t / 0.08)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / (a.dur / 4.5))
    n_c = int(0.01 * SR)
    click = rng.normal(0, 1, n_c) * np.exp(-np.arange(n_c) / (0.0015 * SR))
    y[:n_c] += 0.5 * click
    hit = modal_hit("iron", "box", 0.6, 0.6, a.dur, rng)
    y = normalize(y) + 0.25 * normalize(hit[: len(y)])
    return fade(y, 0.0, 0.1)


def gen_drone(a, rng):
    t = t_axis(a.dur)
    y = np.zeros_like(t)
    for ratio, amp in ((1, 1.0), (1.5, 0.55), (2, 0.4), (3, 0.18)):
        for det in (-0.3, 0.3):
            f = a.root * ratio + det
            y += amp * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28))
    y *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.07 * t)  # slow breathing
    y = spectral_filter(y, lambda f: lowpass_gain(f, 900))
    y = normalize(y)
    if a.tone:
        y += 0.06 * np.sin(2 * np.pi * a.tone * t) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * t))
    return fade(y, 1.5, 2.0)


def gen_paper(a, rng):
    n = int(a.dur * SR)
    t = t_axis(a.dur)
    env = np.sin(np.pi * np.clip(t / a.dur, 0, 1)) ** 1.5
    rate = 900 * env + 20  # crackle events per second follow the gesture
    events = rng.random(n) < rate / SR
    x = events * rng.normal(0, 1, n)
    kern = np.exp(-np.arange(int(0.002 * SR)) / (0.0003 * SR))
    x = np.convolve(x, kern)[:n] + 0.05 * rng.normal(0, 1, n) * env
    x = spectral_filter(x, lambda f: resonance(f, 3500, 0.8) * highpass_gain(f, 600))
    return fade(normalize(x), 0.005, 0.05)



def gen_slide(a, rng):
    """Paper sliding over paper: band-limited friction noise. The texture is a fast random
    stick-slip grain (40-90 events/s) on top of a smooth swell, ending in a soft settle."""
    n = int(a.dur * SR)
    t = t_axis(a.dur)
    u = t / a.dur
    swell = np.sin(np.pi * np.clip(u * 1.1, 0, 1)) ** 1.3
    grain_rate = rng.uniform(40, 90)
    grain = 0.75 + 0.25 * np.sin(2 * np.pi * grain_rate * t + rng.uniform(0, 6.28)) * rng.uniform(0.6, 1, n)
    x = rng.normal(0, 1, n) * swell * grain
    x = spectral_filter(x, lambda f: resonance(f, 2200, 0.45) * highpass_gain(f, 250) * lowpass_gain(f, 7000))
    settle = modal_hit("wood", "box", 0.6, 0.15, 0.25, rng)
    y = normalize(x)
    k = max(0, n - len(settle))
    y[k:k + len(settle)] += 0.35 * settle[: n - k]
    return fade(y, 0.01, 0.04)


def gen_marker(a, rng):
    """Felt-tip marker: a stiff, light stick-slip squeal whose loudness follows stroke speed
    (a circle is drawn in roughly a.strokes accelerating/decelerating passes)."""
    b = argparse.Namespace(dur=a.dur, squeal=a.squeal if a.squeal != DEFAULTS["squeal"] else 2600.0,
                           judder=rng.uniform(5, 8), speed=6.0)  # fast, light contact -> high squeak
    sq = spectral_filter(gen_friction(b, rng), lambda f: highpass_gain(f, 900))
    n = len(sq)
    t = t_axis(n / SR)
    speed = np.abs(np.sin(np.pi * a.strokes * t / a.dur)) ** 0.7
    felt = spectral_filter(rng.normal(0, 1, n), lambda f: resonance(f, 4500, 0.7) * highpass_gain(f, 1200))
    y = normalize(sq) * 0.45 + normalize(felt) * 0.55
    return fade(y * speed, 0.01, 0.05)


def gen_typewriter(a, rng):
    """Mechanical typewriter: each key is a hard type-bar hit (small steel bar), a platen/
    carriage thump (wood box) and a short rattle; optional bell at the end."""
    gap = 1.0 / max(1.0, a.rate)
    times = np.cumsum(rng.uniform(0.6, 1.4, a.keys) * gap) - gap * 0.6
    dur = float(times[-1] + 0.35 + (0.9 if a.bell else 0))
    n = int(dur * SR)
    y = np.zeros(n)
    for ti in times:
        i = int(ti * SR)
        hit = modal_hit("steel", "bar", rng.uniform(0.03, 0.045), 1.0, 0.12, rng) * rng.uniform(0.7, 1.0)
        thump = modal_hit("wood", "box", 0.35, 0.5, 0.12, rng) * 0.8
        k = min(len(hit), len(thump), n - i)
        if k > 0:
            y[i:i + k] += hit[:k] * 0.5 + thump[:k]
    if a.bell:
        i = int((times[-1] + 0.2) * SR)
        bell = modal_hit("brass", "shell", 0.045, 0.9, 0.9, rng)
        k = min(len(bell), n - i)
        y[i:i + k] += 0.6 * bell[:k]
    return fade(y, 0.0, 0.05)


def gen_tape(a, rng):
    """Masking tape peeled/torn: adhesive release is a dense crackle whose event rate
    accelerates through the tear, high-passed, with a final snap."""
    n = int(a.dur * SR)
    t = t_axis(a.dur)
    u = t / a.dur
    rate = 300 + 5000 * u ** 1.5
    events = rng.random(n) < rate / SR
    x = events * rng.normal(0, 1, n)
    kern = np.exp(-np.arange(int(0.0015 * SR)) / (0.0002 * SR))
    x = np.convolve(x, kern)[:n] * (0.3 + 0.7 * u)
    x = spectral_filter(x, lambda f: highpass_gain(f, 1500) * resonance(f, 5200, 0.6))
    snap = modal_hit("wood", "box", 0.08, 1.0, 0.05, rng)
    y = normalize(x)
    k = max(0, n - len(snap))
    y[k:] += 0.5 * snap[: n - k]
    return fade(y, 0.005, 0.01)


GENERATORS = {
    "impact": gen_impact, "coin": gen_coin, "tick": gen_tick, "friction": gen_friction,
    "engine": gen_engine, "whoosh": gen_whoosh, "riser": gen_riser, "boom": gen_boom,
    "drone": gen_drone, "paper": gen_paper, "slide": gen_slide, "marker": gen_marker,
    "typewriter": gen_typewriter, "tape": gen_tape,
}

# Story presets: name -> (generator, overrides)
PRESETS = {
    "clutch-slip": ("friction", {"dur": 2.4, "squeal": 820, "judder": 13}),
    "metal-clank": ("impact", {"material": "iron", "shape": "plate", "size": 0.35, "hardness": 0.9}),
    "part-on-bench": ("impact", {"material": "steel", "shape": "plate", "size": 0.18, "hardness": 0.7}),
    "desk-thud": ("impact", {"material": "wood", "shape": "box", "size": 0.5, "hardness": 0.3}),
    "coin": ("coin", {"size": 0.022}),
    "callout-tick": ("tick", {"dur": 0.12}),
    "whip": ("whoosh", {"dur": 0.45, "pan_sweep": True}),
    "act-break-riser": ("riser", {"dur": 1.6}),
    "year-stamp": ("boom", {"dur": 2.2}),
    "v12-reveal": ("engine", {"cylinders": 12, "rpm": 1500, "rpm_end": 7200, "dur": 3.2}),
    "v8-idle": ("engine", {"cylinders": 8, "rpm": 800, "dur": 3.0}),
    "factory-motor": ("engine", {"cylinders": 2, "rpm": 1400, "dur": 4.0}),
    "photo-drop": ("paper", {"dur": 0.35}),
    "map-unfold": ("paper", {"dur": 1.2}),
    "doc-bed": ("drone", {"dur": 70, "root": 55, "tone": 1100}),
    # paper-collage / explainer foley (vox-explainer)
    "paper-slide": ("slide", {"dur": 0.7}),
    "sheet-reveal": ("slide", {"dur": 1.1}),
    "marker-circle": ("marker", {"dur": 0.9, "strokes": 2}),
    "marker-underline": ("marker", {"dur": 0.45, "strokes": 1}),
    "typewriter-label": ("typewriter", {"keys": 12, "rate": 11}),
    "typewriter-line": ("typewriter", {"keys": 28, "rate": 12, "bell": True}),
    "tape-rip": ("tape", {"dur": 0.35}),
    "pin-tap": ("impact", {"material": "steel", "shape": "bar", "size": 0.05, "hardness": 0.9, "dur": 0.15}),
    "rubber-stamp": ("impact", {"material": "wood", "shape": "box", "size": 0.45, "hardness": 0.25}),
    "explainer-bed": ("drone", {"dur": 70, "root": 73.4, "tone": 0}),
}

DEFAULTS = {
    "dur": None, "material": "steel", "shape": "plate", "size": 0.3, "hardness": 0.7,
    "squeal": 850.0, "judder": 12.0, "cylinders": 12, "rpm": 2000.0, "rpm_end": None,
    "f_lo": 180.0, "f_hi": 3200.0, "pan_sweep": False, "root": 55.0, "tone": 0.0,
    "strokes": 2, "keys": 12, "rate": 11.0, "bell": False,
}
DUR_DEFAULTS = {"friction": 2.0, "engine": 3.0, "whoosh": 0.6, "riser": 1.5, "boom": 2.0,
                "drone": 30.0, "paper": 0.5, "tick": 0.15, "coin": None, "impact": None,
                "slide": 0.7, "marker": 0.9, "typewriter": None, "tape": 0.35}


def render(kind: str, args: dict, seed: int | None = None) -> np.ndarray:
    if kind == "preset":
        name = args.get("preset")
        if name not in PRESETS:
            raise SystemExit(f"unknown preset {name!r}; try: {', '.join(PRESETS)}")
        kind, over = PRESETS[name]
        args = {**over, **{k: v for k, v in args.items() if k != "preset"}}
    if kind not in GENERATORS:
        raise SystemExit(f"unknown generator {kind!r}; try: {', '.join(GENERATORS)}")
    merged = {**DEFAULTS, **args}
    if merged["dur"] is None:
        merged["dur"] = DUR_DEFAULTS.get(kind)
    if kind == "coin" and args.get("size") is None:
        merged["size"] = 0.022
    ns = argparse.Namespace(**merged)
    rng = np.random.default_rng(seed)
    return normalize(GENERATORS[kind](ns, rng))


def add_common(p):
    p.add_argument("-o", "--out", required=True, help="output .wav path")
    p.add_argument("--seed", type=int, default=None, help="random seed for repeatable output")
    p.add_argument("--dur", type=float, help="duration in seconds")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    sub.add_parser("list", help="list generators and presets")

    p = sub.add_parser("impact", help="modal struck object"); add_common(p)
    p.add_argument("--material", choices=list(MATERIALS), default="steel")
    p.add_argument("--shape", choices=list(SHAPES), default="plate")
    p.add_argument("--size", type=float, default=0.3, help="metres; smaller = higher pitch")
    p.add_argument("--hardness", type=float, default=0.7, help="0 soft mallet .. 1 hard metal")

    p = sub.add_parser("coin", help="small steel disc dropped on a desk"); add_common(p)
    p.add_argument("--size", type=float, default=0.022)

    p = sub.add_parser("tick", help="typewriter/callout tick"); add_common(p)

    p = sub.add_parser("friction", help="stick-slip grinding / slipping clutch"); add_common(p)
    p.add_argument("--squeal", type=float, default=850.0, help="resonator frequency Hz")
    p.add_argument("--judder", type=float, default=12.0, help="load judder rate Hz")

    p = sub.add_parser("engine", help="four-stroke engine"); add_common(p)
    p.add_argument("--cylinders", type=int, default=12)
    p.add_argument("--rpm", type=float, default=2000.0)
    p.add_argument("--rpm-end", type=float, default=None, help="ramp to this rpm")

    p = sub.add_parser("whoosh", help="whip transition"); add_common(p)
    p.add_argument("--f-lo", type=float, default=180.0)
    p.add_argument("--f-hi", type=float, default=3200.0)
    p.add_argument("--pan-sweep", action="store_true", help="stereo left-to-right sweep")

    p = sub.add_parser("riser", help="rise into a cut"); add_common(p)
    p = sub.add_parser("boom", help="sub impact for stamps/slams"); add_common(p)

    p = sub.add_parser("drone", help="documentary bed"); add_common(p)
    p.add_argument("--root", type=float, default=55.0)
    p.add_argument("--tone", type=float, default=0.0, help="optional tension tone Hz, e.g. 1100")

    p = sub.add_parser("paper", help="paper / photo / map handling"); add_common(p)

    p = sub.add_parser("slide", help="paper sliding over paper (sheet reveals)"); add_common(p)

    p = sub.add_parser("marker", help="felt-tip marker stroke (circles, underlines)"); add_common(p)
    p.add_argument("--strokes", type=int, default=2, help="speed passes in the stroke")
    p.add_argument("--squeal", type=float, default=850.0, help="squeal Hz (default 2600 for markers)")

    p = sub.add_parser("typewriter", help="typewriter keys"); add_common(p)
    p.add_argument("--keys", type=int, default=12)
    p.add_argument("--rate", type=float, default=11.0, help="keys per second")
    p.add_argument("--bell", action="store_true", help="end-of-line bell")

    p = sub.add_parser("tape", help="masking tape tear"); add_common(p)

    p = sub.add_parser("preset", help="render a named story preset")
    p.add_argument("preset", choices=list(PRESETS)); add_common(p)

    p = sub.add_parser("batch", help="render a JSON cue list")
    p.add_argument("cues", help='JSON: [{"name": "...", "kind": "...", "args": {...}}, ...]')
    p.add_argument("-d", "--outdir", default="sfx")
    p.add_argument("--seed", type=int, default=None)

    a = ap.parse_args(argv)

    if a.cmd == "list":
        print("generators:", ", ".join(GENERATORS))
        print("materials: ", ", ".join(MATERIALS), "| shapes:", ", ".join(SHAPES))
        print("presets:")
        for k, (g, o) in PRESETS.items():
            print(f"  {k:16s} {g:9s} {o}")
        return 0

    if a.cmd == "batch":
        with open(a.cues) as fh:
            cues = json.load(fh)
        for i, cue in enumerate(cues):
            args = dict(cue.get("args", {}))
            kind = cue["kind"]
            if kind == "preset" and "preset" not in args and "preset" in cue:
                args["preset"] = cue["preset"]
            seed = None if a.seed is None else a.seed + i
            x = render(kind, args, seed)
            path = os.path.join(a.outdir, f"{cue.get('name', f'cue_{i:02d}')}.wav")
            write_wav(path, x)
            print(f"{path}  {x.shape[0] / SR:.2f}s")
        return 0

    args = {k: v for k, v in vars(a).items() if k not in ("cmd", "out", "seed") and v is not None}
    kind = a.cmd
    x = render(kind, args, a.seed)
    write_wav(a.out, x)
    print(f"{a.out}  {x.shape[0] / SR:.2f}s  {'stereo' if x.ndim == 2 else 'mono'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
