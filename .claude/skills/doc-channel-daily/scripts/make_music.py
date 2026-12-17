#!/usr/bin/env python3
"""Original background music that follows the story (numpy only; 48 kHz stereo 16-bit WAV).

The bed is composed procedurally:
- chords from a mood's scale and progression, voiced close together;
- a felt-piano, marimba or pluck line, with bass, light percussion, a pad and a drone;
- strings at full intensity, and a convolution reverb.

Sections follow the edit, with one mood and one intensity per section. Hits land on reveals,
with a short dip (never silence) and a riser before them. With --vo the bed is ducked under the narration and
levelled against it, so the music is clearly heard but never fights the voice. Everything it
writes is original: no licence and no Content ID claim, which matters for Shorts over 1 minute.

Usage:
  make_music.py list
  make_music.py --duration 105 --sections "0:tension:1,7:tension:2,30:curious:2,66:tension:3,95:reflect:1" \
      --hits 30,66 --vo vo.wav -o music.wav
  make_music.py --plan music_plan.json -o music.wav     # the same fields as JSON (duration, key, sections, hits, ...)

Sections take the form "start_s:mood:intensity". Story moods: tension, mystery, curious, wonder,
drive, reflect. Catchy genre moods with a repeating hook: phonk, trap, lofi, epic. The hook is one
two-bar motif per film (from --seed), so it comes back in every genre section: change --seed for
a different hook. The intensity levels are:
  0  pad and drone
  1  + melody (and a light pulse for some moods)
  2  + bass pulse and percussion
  3  + strings and the full kit
All sections share one key (--key, default D), so mood changes stay in harmony.

Levels with --vo: during speech the music sits `--under` LU below the voice (default 7, measured as BS.1770 momentary loudness). The duck
releases in pauses (`--duck` dB, default 5), so the music swells between lines. Import the result
into the edit at volume 1.0, then master the whole mix to -14 LUFS.
"""
import argparse
import json
import math
import sys
import wave

import numpy as np

SR = 48000
NOTE = {"C": 0, "C#": 1, "DB": 1, "D": 2, "D#": 3, "EB": 3, "E": 4, "F": 5, "F#": 6, "GB": 6, "G": 7,
        "G#": 8, "AB": 8, "A": 9, "A#": 10, "BB": 10, "B": 11}
SCALES = {
    "minor": [0, 2, 3, 5, 7, 8, 10],
    "major": [0, 2, 4, 5, 7, 9, 11],
    "dorian": [0, 2, 3, 5, 7, 9, 10],
    "lydian": [0, 2, 4, 6, 7, 9, 11],
    "phrygian": [0, 1, 3, 5, 7, 8, 10],
}
# prog = scale degrees (1-based); bars = bars per chord
MOODS = {
    "tension": dict(scale="minor", bpm=96, prog=[1, 6, 3, 7], bars=1, lead="piano", bass="pulse8",
                    perc="pulse", cut=1100, drone=True, add=0,
                    desc="dark pulse for stakes and escalation (cinematic acts)"),
    "mystery": dict(scale="minor", bpm=74, prog=[1, 4, 6, 5], bars=2, lead="sparse", bass="sustain",
                    perc="heartbeat", cut=800, drone=True, add=9,
                    desc="slow, low, a heartbeat; for the hook and secrets"),
    "curious": dict(scale="dorian", bpm=108, prog=[1, 4, 3, 7], bars=1, lead="marimba", bass="staccato",
                    perc="shaker", cut=1600, drone=False, add=0,
                    desc="light marimba and pizzicato bass for explaining (Vox section)"),
    "wonder": dict(scale="lydian", bpm=90, prog=[1, 2, 6, 5], bars=1, lead="arp", bass="sustain",
                   perc="shaker", cut=2200, drone=False, add=9,
                   desc="bright arpeggios for discovery and breakthroughs"),
    "drive": dict(scale="minor", bpm=118, prog=[1, 7, 6, 7], bars=1, lead="arp16", bass="pulse8",
                  perc="four", cut=1500, drone=True, add=0,
                  desc="propulsive; races, rivalries, countdowns"),
    "reflect": dict(scale="major", bpm=72, prog=[6, 4, 1, 5], bars=2, lead="sparse", bass="sustain",
                    perc="none", cut=1400, drone=False, add=9,
                    desc="warm piano for the ending, the echo and what it means today"),
    # Catchy genre beds: one hook motif (seeded, shared by the whole film) repeats every two bars,
    # so the ear locks on. Genres are styles, not songs: everything here is still original.
    "phonk": dict(scale="phrygian", bpm=128, prog=[1, 1, 2, 7], bars=1, lead="cowbell", bass="808",
                  perc="phonk", cut=900, drone=False, add=0, hook=True,
                  desc="drift-phonk feel: cowbell hook, distorted 808 slides; hype, chases, shocks"),
    "trap": dict(scale="minor", bpm=140, prog=[1, 6, 3, 7], bars=1, lead="bell", bass="808",
                 perc="trap", cut=1200, drone=False, add=0, hook=True,
                 desc="half-time trap: glassy bell hook, 808, hat rolls; tension with swagger"),
    "lofi": dict(scale="major", bpm=82, prog=[2, 5, 1, 6], bars=1, lead="rhodes", bass="sustain",
                 perc="lofi", cut=1300, drone=False, add=7, hook=True,
                 desc="lo-fi: swung drums, electric piano hook, vinyl crackle; explainers, calm curiosity"),
    "epic": dict(scale="minor", bpm=92, prog=[1, 6, 3, 7], bars=1, lead="ostinato", bass="sustain",
                 perc="epic", cut=1800, drone=True, add=0, hook=True,
                 desc="trailer: string ostinato, taiko, hook on top; the big turn, the payoff"),
}
MOTIF = []  # set in main(): [(step 0..15 on an eighth-note grid, chord-tone index, accent)]
RNG = np.random.default_rng(1)


# ---------------------------------------------------------------- helpers
def mtof(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def fft_filter(x, gain_fn):
    """Zero-phase spectral filter; x is (n,) or (ch, n)."""
    n = x.shape[-1]
    X = np.fft.rfft(x, axis=-1)
    f = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(X * gain_fn(f), n=n, axis=-1)


def lp(fc, order=2):
    return lambda f: 1.0 / np.sqrt(1.0 + (f / fc) ** (2 * order))


def hp(fc, order=2):
    return lambda f: (f / fc) ** order / np.sqrt(1.0 + (f / fc) ** (2 * order))


def bp(lo, hi):
    return lambda f: hp(lo)(f) * lp(hi)(f)


_TABLES = {}


def saw_table(nh, N=4096):
    if nh not in _TABLES:
        k = np.arange(1, nh + 1)[:, None]
        ph = np.arange(N)[None, :] / N
        _TABLES[nh] = (np.sin(2 * np.pi * k * ph) / k).sum(0) * (2 / np.pi)
    return _TABLES[nh]


def saw(f, n, phase0=0.0):
    N = 4096
    tbl = saw_table(int(min(160, max(1, 15000 // max(f, 1)))))
    ph = (phase0 + f * np.arange(n) / SR) % 1.0
    x = ph * N
    i = x.astype(np.int64)
    fr = x - i
    return tbl[i % N] * (1 - fr) + tbl[(i + 1) % N] * fr


def add_at(buf, x, t, gain=1.0, pan=0.0):
    """Mix mono x into stereo buf at time t (s) with constant-power pan (-1..1)."""
    i = int(round(t * SR))
    if i >= buf.shape[1] or len(x) == 0:
        return
    if i < 0:
        x = x[-i:]
        i = 0
    n = min(len(x), buf.shape[1] - i)
    a = (pan + 1) * np.pi / 4
    buf[0, i:i + n] += x[:n] * gain * math.cos(a)
    buf[1, i:i + n] += x[:n] * gain * math.sin(a)


def add_st(buf, x, t, gain=1.0):
    i = int(round(t * SR))
    if i >= buf.shape[1]:
        return
    if i < 0:
        x = x[:, -i:]
        i = 0
    n = min(x.shape[1], buf.shape[1] - i)
    buf[:, i:i + n] += x[:, :n] * gain


def env_ar(n, a, r_start=None, r=0.1):
    t = np.arange(n) / SR
    e = np.minimum(1.0, t / max(a, 1e-4))
    if r_start is not None:
        e = e * np.where(t > r_start, np.exp(-(t - r_start) / max(r, 1e-3)), 1.0)
    return e


# ---------------------------------------------------------------- instruments
def piano(f, hold, vel=0.6, ring=False):
    """Felt piano: inharmonic partials, two detuned strings, felt-softened highs, damper on release."""
    T0 = float(np.clip(2.6 * (220.0 / f) ** 0.5, 0.5, 5.0))
    length = (min(T0 * 2.2, 6.0) if ring else hold + 0.35)
    n = int(length * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    B = 0.00035
    bright = 0.45 - 0.3 * vel
    for k in range(1, 11):
        fk = f * k * math.sqrt(1 + B * k * k)
        if fk > 12000:
            break
        a = k ** -1.15 * math.exp(-(k - 1) * bright)
        tau = T0 / (1 + 0.55 * (k - 1))
        ph = RNG.uniform(0, 2 * np.pi)
        out += a * np.exp(-t / tau) * 0.5 * (np.sin(2 * np.pi * fk * t) + np.sin(2 * np.pi * fk * 1.0005 * t + ph))
    out *= np.minimum(1.0, t / 0.004)
    if not ring:
        out *= np.where(t > hold, np.exp(-(t - hold) / 0.09), 1.0)
    thump = RNG.standard_normal(min(n, int(0.03 * SR))) * np.exp(-np.arange(min(n, int(0.03 * SR))) / SR / 0.006)
    thump = np.convolve(thump, np.ones(24) / 24, mode="same")
    out[:len(thump)] += 0.25 * thump
    return out * vel


def marimba(f, vel=0.6):
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    tau1 = 0.45 * (400.0 / f) ** 0.35
    out = (np.sin(2 * np.pi * f * t) * np.exp(-t / tau1)
           + 0.28 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / 0.10)
           + 0.08 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t / 0.035))
    out *= np.minimum(1.0, t / 0.0015)
    click = RNG.standard_normal(int(0.004 * SR)) * np.exp(-np.arange(int(0.004 * SR)) / SR / 0.001)
    out[:len(click)] += 0.15 * click
    return out * vel


def pluck(f, vel=0.6, tau=0.16):
    n = int(min(1.2, tau * 6) * SR)
    t = np.arange(n) / SR
    x = 0.6 * saw(f, n) + 0.4 * saw(f * 1.004, n, 0.3)
    return x * np.exp(-t / tau) * np.minimum(1.0, t / 0.002) * vel


def bass_note(f, length, tau=0.16, vel=0.7, sustain=False):
    n = int(length * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    x = np.tanh(1.4 * x) / np.tanh(1.4)
    if sustain:
        e = np.minimum(1.0, t / 0.25) * np.where(t > length - 0.4, np.clip((length - t) / 0.4, 0, 1), 1.0)
    else:
        e = np.minimum(1.0, t / 0.004) * np.exp(-t / tau)
    return x * e * vel


def strings(freqs, length, vel=0.5):
    n = int(length * SR)
    t = np.arange(n) / SR
    x = np.zeros((2, n))
    for i, f in enumerate(freqs):
        x[0] += saw(f * 2 ** (-6 / 1200), n, 0.1 * i) + 0.7 * saw(f * 2 ** (4 / 1200), n, 0.37 * i)
        x[1] += saw(f * 2 ** (6 / 1200), n, 0.2 * i) + 0.7 * saw(f * 2 ** (-3 / 1200), n, 0.61 * i)
    vib = 1 + 0.08 * np.sin(2 * np.pi * 5.2 * t)
    e = np.minimum(1.0, t / 1.0) * np.where(t > length - 0.8, np.clip((length - t) / 0.8, 0, 1), 1.0)
    return x * e * vib * vel / max(1, len(freqs))


def kick(soft=1.0):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = 46 + 80 * np.exp(-t / 0.03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.26)
    click = RNG.standard_normal(int(0.003 * SR)) * 0.25
    x[:len(click)] += click
    return x * soft


def heartbeat():
    n = int(0.75 * SR)
    t = np.arange(n) / SR
    f = 42 + 28 * np.exp(-t / 0.05)
    one = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    x = one.copy()
    i = int(0.29 * SR)
    x[i:] += 0.7 * one[:n - i]
    return fft_filter(x, lp(220))


def noise_hit(n_s, band, tau, attack=0.0):
    n = int(n_s * SR)
    t = np.arange(n) / SR
    x = fft_filter(RNG.standard_normal(n), band)
    e = np.exp(-t / tau) * (np.minimum(1.0, t / attack) if attack > 0 else 1.0)
    return x * e / (np.abs(x).max() + 1e-9)


def tick(hi=True):
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    f = 3100 if hi else 2350
    return np.sin(2 * np.pi * f * t) * np.exp(-t / 0.004) + 0.4 * np.sin(2 * np.pi * f * 0.53 * t) * np.exp(-t / 0.007)


def tom(f0=95):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.35 * np.exp(-t / 0.04))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22)


def square(f, n, phase0=0.0):
    t = phase0 + np.arange(n) / SR
    x = np.zeros(n)
    k = 1
    while k * f < 9000 and k < 40:
        x += np.sin(2 * np.pi * k * f * t) / k
        k += 2
    return x * (4 / np.pi)


def cowbell(f, vel=0.6):
    """Pitched 808-style cowbell: two squares a fifth-ish apart, band-passed, fast body + short ring."""
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    x = square(f, n) + 0.8 * square(f * 1.48, n)
    x = fft_filter(x, bp(f * 0.9, f * 5))
    e = 0.65 * np.exp(-t / 0.035) + 0.35 * np.exp(-t / 0.2)
    return x * e * np.minimum(1.0, t / 0.001) * vel / 2.2


def glass_bell(f, vel=0.6):
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.7) + 0.45 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.25)
         + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.08))
    return x * np.minimum(1.0, t / 0.002) * vel


def rhodes(f, hold, vel=0.5):
    n = int((hold + 0.5) * SR)
    t = np.arange(n) / SR
    idx = 1.6 * np.exp(-t / 0.25) + 0.25
    x = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    x += 0.18 * np.sin(2 * np.pi * f * 14 * t) * np.exp(-t / 0.02)  # tine
    e = np.minimum(1.0, t / 0.003) * np.exp(-t / 1.6) * np.where(t > hold, np.exp(-(t - hold) / 0.12), 1.0)
    return x * e * vel


def bass808(f, length, glide_from=None, vel=0.8):
    n = int(length * SR)
    t = np.arange(n) / SR
    ff = np.full(n, f)
    if glide_from:
        ff = f + (glide_from - f) * np.exp(-t / 0.06)
    ff = ff * (1 + 0.6 * np.exp(-t / 0.015))
    x = np.sin(2 * np.pi * np.cumsum(ff) / SR)
    x = np.tanh(2.6 * x) / np.tanh(2.6)
    e = np.minimum(1.0, t / 0.003) * np.exp(-t / 0.9) * np.clip((length - t) / 0.04, 0, 1)
    return x * e * vel


def snare(vel=1.0):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05)
    return (0.5 * body + noise_hit(0.3, bp(1500, 9000), 0.11)) * vel


def crackle(n_s, rng):
    n = int(n_s * SR)
    x = fft_filter(rng.standard_normal(n), bp(800, 6000)) * 0.03
    for i in rng.integers(0, n, int(n_s * 9)):
        x[i:i + 40] += rng.uniform(-1, 1) * np.exp(-np.arange(min(40, n - i)) / 6)
    return x


def make_motif(seed):
    """A two-bar hook on an eighth-note grid: always starts on beat 1, mostly stepwise, ends open."""
    r = np.random.default_rng(seed * 7 + 3)
    weights = [1, .35, .75, .5, .85, .35, .75, .55, .9, .35, .75, .5, .8, .45, .55, .2]
    steps = [k for k in range(16) if k == 0 or r.random() < weights[k] * 0.8]
    idx, out = int(r.integers(0, 3)), []
    for k in steps:
        idx = int(np.clip(idx + r.choice([-2, -1, -1, 0, 1, 1, 2]), 0, 5))
        out.append((k, idx, k % 4 == 0))
    return out


def boom():
    n = int(3.2 * SR)
    t = np.arange(n) / SR
    f = 36 + 55 * np.exp(-t / 0.11)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 1.1)
    x += 0.35 * noise_hit(3.2, lp(2500), 0.22)
    return x


def riser(length):
    n = int(length * SR)
    t = np.arange(n) / SR
    p = t / length
    nz = RNG.standard_normal(n)
    y = np.zeros(n)
    acc = 0.0
    fc = 200 * (40 ** p)  # 200 Hz -> 8 kHz
    alpha = 1 - np.exp(-2 * np.pi * fc / SR)
    for i in range(n):  # one-pole sweep; short, so a loop is fine
        acc += alpha[i] * (nz[i] - acc)
        y[i] = acc
    tone = np.sin(2 * np.pi * np.cumsum(180 * 2 ** (2 * p)) / SR) * 0.25
    return (y / (np.abs(y).max() + 1e-9) + tone) * p ** 2.2


def reverb_ir(seconds=2.4, tau=0.36):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = np.stack([RNG.standard_normal(n), RNG.standard_normal(n)]) * np.exp(-t / tau)
    ir = fft_filter(ir, lp(6500, 1))
    pre = int(0.022 * SR)
    ir = np.concatenate([np.zeros((2, pre)), ir], axis=1)
    return ir / np.sqrt((ir ** 2).sum(axis=1, keepdims=True))


def convolve_st(x, ir):
    n = x.shape[1] + ir.shape[1] - 1
    N = 1 << (n - 1).bit_length()
    Y = np.fft.rfft(x, N, axis=1) * np.fft.rfft(ir, N, axis=1)
    return np.fft.irfft(Y, N, axis=1)[:, :x.shape[1]]


# ---------------------------------------------------------------- composition
def chord_pcs(scale, deg, add):
    idx = deg - 1
    pcs = [scale[(idx + 2 * k) % 7] + 12 * ((idx + 2 * k) // 7) for k in range(3)]
    if add == 9:
        pcs.append(scale[(idx + 8) % 7] + 12 * ((idx + 8) // 7))
    elif add == 7:
        pcs.append(scale[(idx + 6) % 7] + 12 * ((idx + 6) // 7))
    return pcs


def voice(pcs, center):
    """Place each pitch class at the octave nearest `center` (close, smooth voicing)."""
    out = []
    for p in pcs:
        m = p + 12 * round((center - p) / 12)
        out.append(m)
    return sorted(out)


def render_section(sec, length, tonic, is_last, hits_rel):
    """Render one section (dry, send) as stereo arrays of `length` + 3 s tail."""
    M = MOODS[sec["mood"]]
    lvl = int(sec["intensity"])
    scale = SCALES[M["scale"]]
    bpm = M["bpm"]
    beat = 60.0 / bpm
    bar = 4 * beat
    chord_len = bar * M["bars"]
    total = length + 3.0
    n = int(total * SR)
    pad = np.zeros((2, n))
    lead = np.zeros((2, n))
    bass = np.zeros((2, n))
    perc = np.zeros((2, n))
    strg = np.zeros((2, n))
    drone = np.zeros((2, n))
    rng = np.random.default_rng(sec.get("seed", 0))
    base = 48 + tonic  # C3 + tonic offset
    n_chords = int(math.ceil(length / chord_len))
    prog = M["prog"]
    hat = noise_hit(0.12, hp(7000), 0.03)
    shaker = noise_hit(0.15, bp(3500, 9000), 0.045, attack=0.012)
    clap = noise_hit(0.25, bp(900, 4000), 0.06)
    kk = kick()
    hb = heartbeat()

    chords = []
    for ci in range(n_chords):
        t0 = ci * chord_len
        deg = prog[ci % len(prog)]
        if is_last and t0 + chord_len >= length - 0.01:
            deg = 1  # end on the tonic chord
        pcs = chord_pcs(scale, deg, M["add"])
        notes = voice(pcs, base + 7)
        root_pc = (scale[(deg - 1) % 7]) + base
        dur = min(chord_len, length - t0)
        chords.append((t0, notes + [notes[0] + 12, notes[1] + 12]))
        # pad: two detuned saws per note, overlapping release into the next chord
        plen = dur + 0.6
        pn = int(plen * SR)
        e = env_ar(pn, 0.5 if M["bpm"] > 85 else 1.0, dur, 0.35)
        for j, m in enumerate(notes):
            f = mtof(m)
            L = saw(f * 2 ** (-7 / 1200), pn, 0.13 * j) + 0.8 * saw(f * 2 ** (5 / 1200), pn, 0.41 * j)
            R = saw(f * 2 ** (7 / 1200), pn, 0.27 * j) + 0.8 * saw(f * 2 ** (-4 / 1200), pn, 0.73 * j)
            add_st(pad, np.stack([L, R]) * e / len(notes), t0)
        # drone: tonic + fifth, low, breathing
        if M["drone"]:
            dn = int((dur + 0.5) * SR)
            td = np.arange(dn) / SR + t0
            dr = (np.sin(2 * np.pi * mtof(base - 24) * td) + 0.45 * np.sin(2 * np.pi * mtof(base - 17) * td))
            dr *= (0.8 + 0.2 * np.sin(2 * np.pi * 0.07 * td)) * env_ar(dn, 0.3, dur, 0.25)
            add_at(drone, dr, t0)
        # strings at full intensity: chord an octave up, slow swell
        if lvl >= 3:
            add_st(strg, strings([mtof(m + 12) for m in notes], dur + 0.8, 0.9), t0)
        # bass
        bf = mtof(root_pc - 12)
        if M["bass"] == "808":
            if lvl >= 1:
                pat = [0, 3, 6] if M["perc"] == "phonk" else [0, 3.5, 7]  # eighth-note positions per bar
                pts = [b * 8 + p for b in range(M["bars"]) for p in pat] if lvl >= 2 else [b * 8 for b in range(M["bars"])]
                prev = None
                for j, p in enumerate(pts):
                    tt = p * beat / 2
                    if tt >= dur - 1e-6:
                        break
                    nxt = pts[j + 1] * beat / 2 if j + 1 < len(pts) else dur
                    f8 = bf * (2 if (lvl >= 3 and j % 3 == 2) else 1)
                    add_at(bass, bass808(f8, min(nxt, dur) - tt + 0.05, glide_from=prev if lvl >= 2 else None), t0 + tt)
                    prev = f8
        elif lvl == 1 or (lvl >= 2 and M["bass"] == "sustain"):
            add_at(bass, bass_note(bf, dur + 0.2, sustain=True, vel=0.55), t0)
        elif lvl >= 2:
            step = beat / 2 if M["bass"] == "pulse8" else beat
            k = 0
            while k * step < dur - 1e-6:
                tt = t0 + k * step
                if M["bass"] == "staccato" and (k % 4) not in (0, 2, 3):
                    k += 1
                    continue
                v = 0.75 if (k % 2 == 0) else 0.55
                add_at(bass, bass_note(bf * (2 if (M["bass"] == "staccato" and k % 4 == 3) else 1), 0.3,
                                       tau=0.13 if M["bass"] == "staccato" else 0.17, vel=v), tt)
                k += 1
        # melody / lead
        tones = notes + [notes[0] + 12, notes[1] + 12]
        if lvl >= 1 and M["lead"] != "none":
            L = M["lead"]
            if L == "piano":
                step = beat if lvl == 1 else beat / 2
                order = [0, 2, 1, 3, 2, 4, 1, 3]
                k = 0
                while k * step < dur - 1e-6:
                    if lvl == 1 and (k % 4) == 3:
                        k += 1
                        continue
                    m = tones[order[k % len(order)] % len(tones)] + 12
                    v = (0.45 if lvl == 1 else 0.55) * (1.15 if k % 4 == 0 else 1.0)
                    add_at(lead, piano(mtof(m), step * 0.95, v), t0 + k * step, 1.0, 0.25 * math.sin(m))
                    if lvl >= 3 and k % 2 == 0:
                        add_at(lead, piano(mtof(m - 12), step * 0.95, v * 0.6), t0 + k * step, 1.0, -0.2)
                    k += 1
            elif L == "sparse":
                slots = [0.0, 2.5] if lvl == 1 else ([0.0, 1.0, 2.0, 3.0] if lvl == 2 else [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5])
                for b in range(M["bars"]):
                    for s in slots:
                        tt = t0 + b * bar + s * beat
                        if tt - t0 >= dur:
                            continue
                        m = tones[int(rng.integers(0, len(tones)))] + 12
                        add_at(lead, piano(mtof(m), beat, 0.5, ring=True), tt, 1.0, 0.3 * math.sin(m))
            elif L == "marimba":
                masks = {1: [1, 0, 0, 1, 0, 0, 1, 0], 2: [1, 0, 1, 1, 0, 1, 0, 1], 3: [1, 1, 1, 1, 1, 1, 1, 1]}
                mask = masks[min(lvl, 3)]
                order = [0, 2, 4, 2, 1, 3, 2, 4]
                k = 0
                while k * beat / 2 < dur - 1e-6:
                    if mask[k % 8]:
                        m = tones[order[k % 8] % len(tones)] + 12
                        add_at(lead, marimba(mtof(m), 0.6 if k % 4 == 0 else 0.45), t0 + k * beat / 2, 1.0, 0.35 * math.sin(m * 1.7))
                    k += 1
            elif L == "rhodes":
                for b in range(M["bars"]):
                    for s_, v in ((0.0, 0.42), (1.5, 0.32)):
                        tt = t0 + b * bar + s_ * beat
                        if tt - t0 < dur:
                            for m in notes:
                                add_at(lead, rhodes(mtof(m), beat * 1.2, v / len(notes) * 2.2), tt, 0.7, 0.15)
            elif L == "ostinato":
                step = beat / 4 if lvl >= 2 else beat / 2
                order = [0, 2, 1, 2, 0, 3, 1, 2]
                k = 0
                while k * step < dur - 1e-6:
                    m = tones[order[k % 8] % len(tones)]
                    add_at(lead, pluck(mtof(m), 0.5 if k % 4 == 0 else 0.36, tau=0.09), t0 + k * step, 0.8, 0.35 * math.sin(k))
                    k += 1
            elif L in ("arp", "arp16"):
                step = beat if lvl == 1 else (beat / 2 if L == "arp" else beat / 4)
                order = [0, 1, 2, 3, 4, 3, 2, 1]
                k = 0
                while k * step < dur - 1e-6:
                    m = tones[order[k % 8] % len(tones)] + 12
                    if lvl >= 3 and k % 4 == 0:
                        add_at(lead, pluck(mtof(m + 12), 0.35), t0 + k * step, 1.0, 0.4)
                    add_at(lead, pluck(mtof(m), 0.55 if k % 4 == 0 else 0.42), t0 + k * step, 1.0, 0.3 * math.sin(k))
                    k += 1
        # percussion
        P = M["perc"]
        swing = 0.12 * beat if P == "lofi" else 0.0
        beats_in = int(round(dur / beat))
        for bi in range(beats_in):
            tt = t0 + bi * beat
            pos = bi % 4
            bar_i = int((tt + 1e-6) // bar)
            if P == "pulse":
                if lvl >= 1:
                    add_at(perc, tick(pos % 2 == 0), tt, 0.10, 0.3)
                if lvl >= 2 and pos == 0:
                    add_at(perc, kk, tt, 0.55)
                if lvl >= 2:
                    add_at(perc, hat, tt + beat / 2, 0.10, 0.2)
                if lvl >= 3 and pos == 2:
                    add_at(perc, kk, tt, 0.45)
                if lvl >= 3 and pos in (1, 3):
                    add_at(perc, clap, tt, 0.16, -0.1)
            elif P == "heartbeat":
                if lvl >= 1 and pos == 0:
                    add_at(perc, hb, tt, 0.7)
                if lvl >= 2 and pos == 2:
                    add_at(perc, tick(False), tt, 0.06)
                if lvl >= 3 and pos == 2:
                    add_at(perc, hb, tt, 0.5)
            elif P == "shaker":
                if lvl >= 1:
                    add_at(perc, shaker, tt, 0.10, 0.25)
                if lvl >= 2:
                    add_at(perc, shaker, tt + beat / 2, 0.07, 0.25)
                    if pos == 0:
                        add_at(perc, kk, tt, 0.40)
                if lvl >= 3 and pos in (1, 3):
                    add_at(perc, clap, tt, 0.13)
            elif P == "phonk":
                add_at(perc, hat, tt, 0.12, 0.2)
                if lvl >= 1:
                    add_at(perc, hat, tt + beat / 2, 0.09, -0.2)
                if lvl >= 3:
                    add_at(perc, hat, tt + beat / 4, 0.06, 0.3)
                    add_at(perc, hat, tt + 3 * beat / 4, 0.06, -0.3)
                if lvl >= 2 and pos in (0,) or (lvl >= 2 and pos == 2 and bar_i % 2 == 1):
                    add_at(perc, kk, tt, 0.6)
                if lvl >= 2 and pos in (1, 3):
                    add_at(perc, clap, tt, 0.24)
                    add_at(perc, snare(), tt, 0.16)
            elif P == "trap":
                if lvl >= 1:
                    add_at(perc, hat, tt, 0.10, 0.2)
                    add_at(perc, hat, tt + beat / 2, 0.08, 0.2)
                if lvl >= 2 and pos == 3 and bar_i % 2 == 1:  # triplet roll into the next bar
                    for r_ in range(6):
                        add_at(perc, hat, tt + r_ * beat / 6, 0.07 + 0.01 * r_, 0.25)
                if lvl >= 3:
                    add_at(perc, hat, tt + beat / 4, 0.05, -0.2)
                    add_at(perc, hat, tt + 3 * beat / 4, 0.05, -0.2)
                if lvl >= 2 and pos == 0:
                    add_at(perc, kk, tt, 0.6)
                if lvl >= 2 and pos == 2:
                    add_at(perc, clap, tt, 0.26)
                    add_at(perc, snare(), tt, 0.14)
                if lvl >= 2 and pos == 3 and bar_i % 2 == 0:
                    add_at(perc, kk, tt - beat / 4, 0.45)
            elif P == "lofi":
                if lvl >= 1:
                    add_at(perc, hat, tt, 0.07, 0.2)
                    add_at(perc, hat, tt + beat / 2 + swing, 0.05, 0.2)
                if lvl >= 2 and pos in (0,):
                    add_at(perc, kk, tt, 0.45)
                if lvl >= 2 and pos == 2:
                    add_at(perc, kk, tt + beat / 2 + swing, 0.32)
                if lvl >= 2 and pos in (1, 3):
                    add_at(perc, snare(0.7), tt, 0.14)
            elif P == "epic":
                if lvl >= 1 and pos in (0, 2):
                    add_at(perc, tom(62), tt, 0.7)
                    add_at(perc, kk, tt, 0.3)
                if lvl >= 2 and pos in (1, 3):
                    add_at(perc, tom(95), tt + beat / 2, 0.35, 0.3)
                if lvl >= 3:
                    add_at(perc, snare(0.6), tt + beat / 2, 0.08, -0.2)
            elif P == "four":
                if lvl >= 1:
                    add_at(perc, hat, tt + beat / 2, 0.10, 0.2)
                if lvl >= 2:
                    add_at(perc, kk, tt, 0.5)
                if lvl >= 3 and pos in (1, 3):
                    add_at(perc, clap, tt, 0.18)
            if lvl >= 3 and pos == 3 and bar_i % 4 == 3 and P != "none":
                add_at(perc, tom(110), tt, 0.25, -0.3)
                add_at(perc, tom(85), tt + beat / 2, 0.25, 0.3)

    # the hook: the film's motif every two bars over the current chord's tones
    if M.get("hook") and lvl >= 1 and MOTIF:
        cyc = 8 * beat  # two bars
        c0 = 0.0
        while c0 < length - 1e-6:
            for k, idx, acc in MOTIF:
                if lvl == 1 and k % 2:
                    continue
                tt = c0 + k * beat / 2
                if tt >= length - 1e-6:
                    break
                tones_now = chords[max(0, min(len(chords) - 1, int(tt // chord_len)))][1]
                m = tones_now[idx % len(tones_now)] + 12
                v = 0.62 if acc else 0.48
                L = M["lead"]
                if L == "cowbell":
                    add_at(lead, cowbell(mtof(m + 12), v), tt, 1.0, 0.15)
                    if lvl >= 3:
                        add_at(lead, cowbell(mtof(m), v * 0.6), tt, 1.0, -0.15)
                elif L == "rhodes":
                    add_at(lead, rhodes(mtof(m + 12), beat * 0.45, v * 0.8), tt + swing * (k % 2), 1.0, 0.25)
                elif L == "ostinato":
                    if lvl >= 2:
                        add_at(lead, piano(mtof(m + 12), beat * 0.45, v), tt, 1.0, 0.2)
                else:
                    add_at(lead, glass_bell(mtof(m + 12), v), tt, 1.0, 0.2)
            c0 += cyc
    if P == "lofi" and lvl >= 1:
        add_at(perc, crackle(length + 0.5, rng), 0.0, 0.5)

    # filters: pad moves between dark and bright; strings soft; lead felt
    cut = M["cut"]
    dark = fft_filter(pad, lp(cut))
    bright = fft_filter(pad, lp(cut * 2.2))
    tt = np.arange(n) / SR
    mix = (0.5 + 0.5 * np.sin(2 * np.pi * 0.06 * tt - 1.5)) * (0.3 + 0.2 * lvl)
    pad = dark * (1 - mix) + bright * mix
    strg = fft_filter(strg, lp(2600))
    if M["lead"] in ("arp", "arp16", "ostinato"):
        lead = fft_filter(lead, lp(2400 if lvl < 3 else 3400))
    bass = fft_filter(bass, lp(900 if M["bass"] != "808" else 2400))
    # crescendo inside busy sections
    swell = 1.0 + (0.35 * np.clip(tt / max(length, 1e-3), 0, 1) if lvl >= 2 else 0.0)
    g = {0: (0.32, 0.0, 0.0, 0.0), 1: (0.26, 0.42, 0.28, 0.6), 2: (0.22, 0.42, 0.40, 0.8), 3: (0.22, 0.48, 0.42, 0.9)}[lvl]
    if M.get("hook"):
        lead = lead * 1.3  # the hook is the point of these moods: keep it on top of the beat
    dry = (pad * g[0] + lead * g[1] + bass * g[2] + perc * g[3] + strg * 0.35 + drone * 0.12) * swell
    send = pad * g[0] * 0.45 + lead * g[1] * 0.5 + perc * g[3] * 0.15 + strg * 0.45
    # dips before hits inside this section: down to DIP_FLOOR over 0.15 s, held 0.3 s before the hit.
    # The channel rule is music all the way through, so the bed dips hard but never goes silent.
    DIP_FLOOR = 0.18  # about -15 dB
    gain = np.ones(n)
    for h in hits_rel:
        a, b = h - 0.45, h - 0.3
        ia, ib, ih = int(max(0, a) * SR), int(max(0, b) * SR), int(max(0, h) * SR)
        if ib > 0:
            if ib > ia:
                gain[ia:ib] *= np.linspace(1, DIP_FLOOR, ib - ia)
            gain[ib:(n if h >= length - 1e-3 else ih)] = DIP_FLOOR  # a hit at the section's end dips its tail too
    return dry * gain, send * gain


# ITU-R BS.1770 K-weighting at 48 kHz (pre-filter shelf + RLB high-pass), applied by magnitude.
_K = [([1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]),
      ([1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621])]


def _kmag(f):
    z = np.exp(-1j * 2 * np.pi * f / SR)
    h = np.ones_like(f, dtype=complex)
    for b, a in _K:
        h *= (b[0] + b[1] * z + b[2] * z * z) / (a[0] + a[1] * z + a[2] * z * z)
    return np.abs(h)


def block_loudness(x, block=0.4, hop=0.1):
    """Momentary loudness (LUFS, 400 ms blocks every 100 ms) of x: (n,) dual-mono or (2, n) stereo."""
    st = np.stack([x, x]) if x.ndim == 1 else x
    y = fft_filter(st, _kmag)
    e = (y ** 2).sum(axis=0)
    c = np.concatenate([[0.0], np.cumsum(e)])
    B, H = int(block * SR), int(hop * SR)
    starts = np.arange(0, max(1, len(e) - B + 1), H)
    ms = (c[starts + B] - c[starts]) / B
    return -0.691 + 10 * np.log10(ms + 1e-12)


def read_wav_mono(path):
    with wave.open(path, "rb") as w:
        sr, ch, sw, n = w.getframerate(), w.getnchannels(), w.getsampwidth(), w.getnframes()
        raw = w.readframes(n)
    if sw == 2:
        x = np.frombuffer(raw, dtype="<i2").astype(np.float64) / 32768
    elif sw == 4:
        x = np.frombuffer(raw, dtype="<i4").astype(np.float64) / 2 ** 31
    else:
        raise SystemExit(f"{path}: unsupported sample width {sw}")
    x = x.reshape(-1, ch).mean(axis=1)
    if sr != SR:
        t_new = np.arange(int(len(x) * SR / sr)) / SR
        x = np.interp(t_new, np.arange(len(x)) / sr, x)
    return x


def duck_curve(vo, n, duck_db, attack=0.05, release=0.45, look=0.08, bridge=0.12):
    """Gain curve (linear) that is 1 in pauses and -duck_db while the voice speaks; also the speech mask.
    Gaps shorter than `bridge` seconds count as speech, so the music does not swell between words.
    A short bridge with a fast release makes the music pump ("breathe") on every pause; for real
    recordings use bridge 0.5, attack 0.12, release 1.0 (fit_music.py's smooth defaults)."""
    hop = int(0.01 * SR)
    m = min(len(vo), n)
    frames = max(1, m // hop)
    rms = np.sqrt(np.array([np.mean(vo[i * hop:(i + 1) * hop] ** 2) for i in range(frames)]) + 1e-12)
    db = 20 * np.log10(rms)
    active = db > (db.max() - 32)
    # bridge tiny gaps (< 120 ms) inside words
    act = active.copy()
    gap = 0
    for i in range(len(act)):
        if not active[i]:
            gap += 1
        else:
            if 0 < gap <= int(round(bridge / 0.01)):
                act[i - gap:i] = True
            gap = 0
    shift = int(look / 0.01)
    act = np.concatenate([act[shift:], np.zeros(shift, bool)])  # look-ahead
    target = np.where(act, -duck_db, 0.0)
    g = np.zeros_like(target)
    cur = 0.0
    ka, kr = 1 - math.exp(-0.01 / attack), 1 - math.exp(-0.01 / release)
    for i, v in enumerate(target):
        cur += (ka if v < cur else kr) * (v - cur)
        g[i] = cur
    gs = np.interp(np.arange(n), np.arange(len(g)) * hop + hop / 2, g)
    mask = np.interp(np.arange(n), np.arange(len(act)) * hop, act.astype(float)) > 0.5
    mask[m:] = False
    return 10 ** (gs / 20), mask


def write_wav(path, x):
    x = np.clip(x, -1, 1)
    data = (x.T * 32767).astype("<i2").tobytes()
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)


def parse_sections(s):
    out = []
    for part in s.split(","):
        part = part.strip()
        if not part:
            continue
        bits = part.split(":")
        if len(bits) != 3 or bits[1] not in MOODS:
            raise SystemExit(f"bad section {part!r}: use start:mood:intensity with mood in {list(MOODS)}")
        out.append({"start": float(bits[0]), "mood": bits[1], "intensity": max(0, min(3, int(bits[2])))})
    return sorted(out, key=lambda d: d["start"])


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", nargs="?", default="make", choices=["make", "list"])
    ap.add_argument("--plan", help="JSON with duration, key, sections, hits, under, duck, seed")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--sections", default="0:tension:1")
    ap.add_argument("--hits", default="", help="comma list of times (s) for a dip + boom")
    ap.add_argument("--key", default="D")
    ap.add_argument("--vo", help="narration WAV: duck and level the music against it")
    ap.add_argument("--under", type=float, default=7.0, help="LU the music sits under the voice during speech (BS.1770 momentary, median)")
    ap.add_argument("--duck", type=float, default=5.0, help="dB of ducking while the voice speaks (released in pauses)")
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("-o", "--out", default="music.wav")
    a = ap.parse_args(argv)

    if a.cmd == "list":
        for k, m in MOODS.items():
            print(f"{k:8s} {m['bpm']:3d} bpm  {m['scale']:6s}  lead={m['lead']:7s} {m['desc']}")
        return 0

    plan = {}
    if a.plan:
        with open(a.plan) as fh:
            plan = json.load(fh)
    global RNG
    seed = int(plan.get("seed", a.seed))
    RNG = np.random.default_rng(seed)
    global MOTIF
    MOTIF = make_motif(seed)
    key = str(plan.get("key", a.key)).upper()
    if key not in NOTE:
        raise SystemExit(f"unknown key {key!r}")
    tonic = NOTE[key]
    secs = plan.get("sections")
    secs = sorted(secs, key=lambda d: d["start"]) if secs else parse_sections(a.sections)
    hits = plan.get("hits") or [float(h) for h in str(a.hits).split(",") if h.strip()]
    vo = read_wav_mono(plan.get("vo", a.vo)) if plan.get("vo", a.vo) else None
    duration = float(plan.get("duration") or a.duration or (len(vo) / SR + 1.0 if vo is not None else 60))
    under = float(plan.get("under", a.under))
    duck = float(plan.get("duck", a.duck))

    n = int((duration + 0.05) * SR)
    dry = np.zeros((2, n + 3 * SR))
    send = np.zeros_like(dry)
    for i, s in enumerate(secs):
        start = s["start"]
        end = secs[i + 1]["start"] if i + 1 < len(secs) else duration
        if end <= start:
            continue
        s = dict(s, seed=seed * 101 + i)
        hits_rel = [h - start for h in hits if start < h <= end + 1e-6]
        d, sd = render_section(s, end - start, tonic, i == len(secs) - 1, hits_rel)
        # the outgoing tail fades out over 0.4 s past the boundary (unless a hit stopped it already)
        L = d.shape[1]
        t = np.arange(L) / SR
        tail = np.clip(1 - (t - (end - start)) / 0.4, 0, 1)
        if i == len(secs) - 1:
            tail = np.clip(1 - (t - (end - start)) / 2.5, 0, 1)  # let the last chord ring
        fade_in = np.minimum(1.0, t / (0.03 if i else 0.4))
        add_st(dry, d * tail * fade_in, start)
        add_st(send, sd * tail * fade_in, start)
    for h in hits:
        if h < duration:
            r = riser(1.5)
            add_at(dry, r[:max(1, len(r) - int(0.3 * SR))], h - 1.5, 0.22)
            b = boom()
            add_at(dry, b, h, 0.9)
            add_at(send, b, h, 0.8)
    wet = convolve_st(send, reverb_ir())
    mixd = dry + 0.5 * wet
    mixd = mixd[:, :n]
    # master: gentle saturation, end fade, peak -3 dBFS before levelling
    end_fade = np.clip((duration - np.arange(n) / SR) / 1.2, 0, 1)
    mixd = np.tanh(1.2 * mixd / (np.abs(mixd).max() + 1e-9)) * end_fade
    mixd *= 10 ** (-3 / 20) / (np.abs(mixd).max() + 1e-9)

    report = {"duration": round(duration, 2), "key": key, "sections": secs, "hits": hits, "seed": seed}
    if vo is not None:
        g, mask = duck_curve(vo, n, duck)
        mixd = mixd * g[None, :]
        vo_pad = np.zeros(n)
        vo_pad[:min(n, len(vo))] = vo[:n]
        lv = block_loudness(vo_pad)
        lm = block_loudness(mixd)
        speech = (lv > max(-70.0, lv.max() - 20.0))
        diff = float(np.median((lv - lm)[speech])) if speech.any() else under
        gain_db = diff - under  # after this, the music sits `under` LU below the voice during speech (median)
        mixd *= 10 ** (gain_db / 20)
        pk = np.abs(mixd).max()
        if pk > 0.89:
            mixd = np.tanh(mixd / 0.89) * 0.89
        vo_db = float(np.median(lv[speech])) if speech.any() else float("nan")
        report.update({"vo_speech_db": round(vo_db, 1), "music_under_voice_db": round(under, 1),
                       "duck_db": duck, "music_gain_db": round(gain_db, 1)})
    else:
        lm = block_loudness(mixd)
        gate = lm > max(-70.0, lm.max() - 20.0)
        gain_db = -20 - float(10 * np.log10(np.mean(10 ** (lm[gate] / 10))))  # about -20 LUFS on its own
        mixd *= 10 ** (gain_db / 20)
        pk = np.abs(mixd).max()
        if pk > 0.89:
            mixd = np.tanh(mixd / 0.89) * 0.89
    if not np.isfinite(mixd).all():
        raise SystemExit("internal error: non-finite samples")
    write_wav(a.out, mixd)
    report["peak_dbfs"] = round(20 * np.log10(np.abs(mixd).max() + 1e-12), 1)
    print(json.dumps(report))
    return 0


if __name__ == "__main__":
    sys.exit(main())
