# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""Tragic score for 'Commandments of Health — The Facts'.

96 bpm grid (felt in half time), 48 beats = 30 s, D minor. i - VI - iv - V lament:
slow string pad, a falling piano line, a cello drone, a funeral bell on every clipping,
a heartbeat under the heart-risk clipping, choir swell under the question, final D minor hold.

    MOTION_REEL_SKILL=<skill> uv run vox/audio/score.py
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(os.environ["MOTION_REEL_SKILL"]) / "scripts"))
from dsp import *  # noqa

FILM = Path(__file__).resolve().parents[1]
BPM, BEATS = 96.0, 48
DUR = BEATS * 60 / BPM
seed(7)


def bell(note, length=4.5):
    n = int(length * SR); t = tvec(n); f = hz(note)
    parts = [(0.5, 1.0, 2.2), (1.0, 0.8, 1.6), (1.19, 0.5, 1.2), (1.5, 0.35, 1.0), (2.0, 0.45, 0.8), (2.74, 0.25, 0.5), (3.76, 0.15, 0.35)]
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in parts)
    return x * (1 - np.exp(-t / 0.002)) * 0.35


def piano(note, length=3.0):
    n = int(length * SR); t = tvec(n); f = hz(note)
    x = sum((0.6 ** k) * np.sin(2 * np.pi * f * (k + 1) * t * (1 + 0.0004 * k)) * np.exp(-t / (1.6 / (k + 1))) for k in range(6))
    return x * (1 - np.exp(-t / 0.003)) * 0.5


def cello(note, length):
    n = int(length * SR); t = tvec(n); f = hz(note)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.8, 0, 1)
    x = saw(f * vib, n) * 0.5 + np.sin(2 * np.pi * np.cumsum(f * vib) / SR)
    x = filt(x, "lowpass", 900)
    return x * adsr(n, 0.6, 0.5, 0.85, 0.8) * 0.5


def heartbeat():
    n = int(0.5 * SR); t = tvec(n)
    def thump(d): return np.sin(2 * np.pi * (48 + 40 * np.exp(-t / 0.03)) * t) * np.exp(-t / d)
    out = np.zeros(n); out += thump(0.09)
    k = int(0.22 * SR); out[k:] += 0.7 * thump(0.08)[: n - k]
    return out


music = Bus(DUR, BPM)
# harmony: 8 beats per chord
PROG = [(0, ['D3', 'F3', 'A3', 'D4'], 'D2'), (8, ['Bb2', 'D3', 'F3', 'Bb3'], 'Bb1'), (16, ['G2', 'Bb2', 'D3', 'G3'], 'G1'),
        (24, ['A2', 'C#3', 'E3', 'A3'], 'A1'), (32, ['D3', 'F3', 'A3', 'D4'], 'D2'), (40, ['Bb2', 'D3', 'F3', 'D4'], 'Bb1'), (44, ['D3', 'F3', 'A3', 'D4'], 'D2')]
for i, (b, ch, bs) in enumerate(PROG):
    nxt = PROG[i + 1][0] if i + 1 < len(PROG) else BEATS + 4
    L = (nxt - b) * 60 / BPM + 1.2
    music.add(pad_chord(ch, L, (700, 1500), attack=0.9, release=1.0, voices=5, detune=0.08), b, gain=0.55)
    music.add(cello(bs, L), b, gain=0.6)
# falling piano lament, one note every 2 beats from beat 4
MEL = ['A4', 'F4', 'E4', 'D4', 'D5', 'C5', 'Bb4', 'A4', 'G4', 'Bb4', 'A4', 'G4', 'E4', 'G4', 'F4', 'E4', 'A4', 'F4', 'E4', 'D4']
for k, nt in enumerate(MEL):
    music.add(piano(nt), 4 + 2 * k, gain=0.42, pan=0.15)
# funeral bell on each clipping landing and the end card
for b in (0, 4, 10, 16, 22, 28, 40):
    music.add(bell('D4' if b != 40 else 'D3'), b, gain=0.5 if b else 0.65)
# heartbeat under the heart-risk clipping
for b in np.arange(16, 22, 1.0):
    music.add(heartbeat(), b, gain=0.8)
# choir swell under the question: high open fifths, slow attack
music.add(pad_chord(['A4', 'D5', 'F5', 'A5'], 6 * 60 / BPM + 1.5, (900, 3000), attack=1.6, release=1.2, voices=5, detune=0.05), 34, gain=0.35)
# low booms on structural moments
for b in (0, 35, 40):
    music.add(sub_drop(2.0, 60, 28), b, gain=0.7)

x = music.x[:, : int(DUR * SR)]
x = reverb(x, wet=0.45, length=3.2, decay=1.1)
fade = np.clip((DUR - tvec(x.shape[1])) / 1.5, 0, 1)
x = x * fade / (np.abs(x).max() + 1e-9) * 0.8
sf.write(FILM / 'audio/music.wav', x.T, SR)

# keep the measured grid the film is timed on
bj = json.loads((FILM / 'beats.json').read_text())
period = 60 / BPM
bj.update(bpm=BPM, period=period, offset=0.0, beats=[k * period for k in range(BEATS + 1)],
          downbeats=[k * period for k in range(0, BEATS + 1, 4)], source='score.py tragic lament D minor 96 bpm', duration=DUR)
(FILM / 'beats.json').write_text(json.dumps(bj, indent=1))
print('-> vox/audio/music.wav', x.shape[1] / SR, 's')
