# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""Score for 'The Non-GMO Master Cookbook: The Receipt'.

90 bpm grid, 90 beats = 60 s.
Act 1 (beats 0-27), D minor: low drone with a creeping semitone cluster, a lament pad,
  a heart monitor beeping on every beat from the ECG (beat 10), a heartbeat underneath,
  then a flatline tone (24-27) and one beat of silence.
Act 2 (beat 28, the knife), D major: Afro groove (kick, rim, shaker in 3-3-2, hats),
  bass, warm pad, an mbira riff; lighter under the honest receipt (62-72), full again on the
  end card (72) and a held chord to close.

    MOTION_REEL_SKILL=<skill> uv run receipt/audio/score.py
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
BPM, BEATS = 90.0, 90
DUR = BEATS * 60 / BPM
CHOP = 28
seed(11)


def monitor_beep(length=0.13, f=988.0):
    n = int(length * SR); t = tvec(n)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return x * np.clip(t / 0.004, 0, 1) * np.clip((length - t) / 0.01, 0, 1) * 0.35


def flatline(length, f=988.0):
    n = int(length * SR); t = tvec(n)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return x * np.clip(t / 0.004, 0, 1) * np.clip((length - t) / 0.004, 0, 1) * 0.35


def heartbeat():
    n = int(0.5 * SR); t = tvec(n)
    def thump(d): return np.sin(2 * np.pi * (46 + 40 * np.exp(-t / 0.03)) * t) * np.exp(-t / d)
    out = thump(0.09)
    k = int(0.21 * SR); out[k:] += 0.65 * thump(0.08)[: n - k]
    return out


def drone(note, length, cutoff=380):
    n = int(length * SR); t = tvec(n); f = hz(note)
    x = saw(f, n) + saw(f * 1.004, n) + 0.6 * np.sin(2 * np.pi * f * t)
    x = sweep_filter(x, cutoff * (1 + 0.5 * np.sin(2 * np.pi * 0.08 * t)), "lowpass", 1.0)
    return x * adsr(n, 2.5, 0.5, 1.0, 0.05) * 0.4


def mbira(note, length=1.4):
    n = int(length * SR); t = tvec(n); f = hz(note)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.55) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.09)
    x += 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.03)
    return x * (1 - np.exp(-t / 0.0015)) * 0.5


def shaker(accent=1.0):
    n = int(0.09 * SR); t = tvec(n)
    x = filt(rng.standard_normal(n), "bandpass", [5000, 11000])
    return x * (1 - np.exp(-t / 0.006)) * np.exp(-t / 0.03) * accent


def rim():
    n = int(0.12 * SR); t = tvec(n)
    x = np.sin(2 * np.pi * 1650 * t) * np.exp(-t / 0.012) + filt(rng.standard_normal(n), "bandpass", [1500, 5000]) * np.exp(-t / 0.008)
    return x * 0.6


music = Bus(DUR, BPM)
B = 60 / BPM

# ------------------------------------------------------------------ act 1: the receipt
music.add(np.stack([drone('D1', CHOP * B - 1.5 * B)] * 2), 0, gain=0.55)
music.add(np.stack([drone('D2', (CHOP - 12) * B - 1.5 * B, 520)] * 2), 12, gain=0.25)
music.add(np.stack([drone('Eb2', (CHOP - 16) * B - 1.5 * B, 700)] * 2), 16, gain=0.16)   # the cluster creeps in
LAMENT = [(0, ['D3', 'F3', 'A3']), (6, ['Bb2', 'D3', 'F3']), (12, ['G2', 'Bb2', 'D3']), (18, ['A2', 'C#3', 'E3'])]
for b, ch in LAMENT:
    music.add(pad_chord(ch, 6 * B + 0.8, (500, 1100), attack=1.2, release=0.6, voices=5, detune=0.07), b, gain=0.32)
for b in np.arange(10, 24, 1.0):
    music.add(monitor_beep(), b, gain=0.55, pan=0.1)
    music.add(heartbeat(), b, gain=0.75 + 0.02 * (b - 10))
music.add(flatline(3 * B), 24, gain=0.55, pan=0.1)
music.add(sub_drop(2.0, 64, 30), 8, gain=0.7)

# ------------------------------------------------------------------ act 2: two kitchens
CHORDS = [(['D3', 'F#3', 'A3', 'D4'], 'D2'), (['B2', 'D3', 'F#3', 'B3'], 'B1'), (['G2', 'B2', 'D3', 'G3'], 'G1'), (['A2', 'C#3', 'E3', 'A3'], 'A1')]
END = 90


def bar_chord(b):
    return CHORDS[int((b - CHOP) // 4) % 4]


for b in range(CHOP, 84, 4):
    ch, root = bar_chord(b)
    music.add(pad_chord(ch, 4 * B + 0.6, (900, 1800), attack=0.3, release=0.5, voices=5, detune=0.09), b, gain=0.34)
music.add(pad_chord(['D3', 'F#3', 'A3', 'D4', 'E4'], 6 * B + 2.5, (1600, 700), attack=0.4, release=2.0), 84, gain=0.42)

RIFF = [(0, 'A5'), (0.75, 'F#5'), (1.5, 'D5'), (2, 'E5'), (2.5, 'F#5'), (3.25, 'A5')]
RIFF2 = [(0, 'B5'), (0.75, 'A5'), (1.5, 'F#5'), (2.5, 'E5'), (3, 'D5')]
cache = {}
for b in range(CHOP, 84):
    bar = b - (b - CHOP) % 4
    pos = b - bar
    light = 60 <= b < 72                        # under the book pages' end + honest receipt: lighter
    drop = 60 <= b < 62                         # two-beat break before the new receipt
    ch, root = bar_chord(bar)
    # bass: root on 0, octave push on 1.5 and 2.5
    if not drop:
        for off, oct_ in ((0, 0), (1.5, 1), (2.5, 0)):
            if pos == int(off):
                nt = root if not oct_ else root[:-1] + str(int(root[-1]) + 1)
                music.add(bass_note(nt, 0.9 * B, 700), b + off - pos, gain=0.42 if not light else 0.25)
        if pos == 1:
            music.add(bass_note(root[:-1] + str(int(root[-1]) + 1), 0.45 * B, 700), bar + 1.5, gain=0.3 if not light else 0.18)
            music.add(bass_note(root, 0.9 * B, 700), bar + 2.5, gain=0.4 if not light else 0.24)
    # drums
    if not drop and not light:
        if pos in (0, 2):
            music.add(kick(), b, gain=0.8)
        if pos == 1:
            music.add(kick(soft=True), b + 0.75, gain=0.5)
        if pos in (1, 3):
            music.add(rim(), b, gain=0.35, pan=-0.2)
            music.add(clap(tight=True), b, gain=0.25)
    for s16 in range(4):
        if drop:
            break
        acc = 1.0 if (pos * 4 + s16) % 8 in (0, 3, 6) else 0.45
        music.add(shaker(acc), b + s16 / 4, gain=0.22, pan=0.25)
        if s16 % 2 == 0 and not light:
            music.add(hat(), b + s16 / 4 + 0.5 * 0, gain=0.12, pan=-0.3)
    # mbira riff every bar, alternating figures
    if pos == 0 and not drop:
        fig = RIFF if ((bar - CHOP) // 4) % 2 == 0 else RIFF2
        for off, nt in fig:
            if nt not in cache:
                cache[nt] = mbira(nt)
            music.add(cache[nt], bar + off, gain=0.3, pan=0.15)

# structural weight
music.add(crash(2.4), CHOP, gain=0.35)
music.add(sub_drop(2.0, 70, 28), CHOP, gain=0.8)
music.add(riser(2 * B), 60, gain=0.3)
music.add(crash(2.4), 72, gain=0.3)
music.add(sub_drop(1.6, 64, 30), 72, gain=0.6)
for k, nt in enumerate(['D5', 'A5', 'F#5', 'D6']):
    music.add(mbira(nt, 2.2), 84 + k * 0.5, gain=0.35, pan=0.1)

x = music.x[:, : int(DUR * SR)]
x = reverb(x, wet=0.28, length=2.4, decay=0.7)
t = tvec(x.shape[1])
silence = ~((t >= 27 * B) & (t < CHOP * B))      # one beat of true silence before the knife
x = x * silence
x = x * np.clip((DUR - t) / 2.0, 0, 1)
x = x / (np.abs(x).max() + 1e-9) * 0.85
sf.write(FILM / 'audio/music.wav', x.T, SR)

period = 60 / BPM
bj = dict(bpm=BPM, period=period, offset=0.0, beats=[k * period for k in range(BEATS + 1)],
          downbeats=[k * period for k in range(0, BEATS + 1, 4)], duration=DUR,
          sections=[dict(name='receipt', start=0), dict(name='flatline', start=24 * period), dict(name='chop', start=CHOP * period),
                    dict(name='montage', start=36 * period), dict(name='pages', start=52 * period), dict(name='honest receipt', start=62 * period),
                    dict(name='end card', start=72 * period)],
          source='score.py: D minor drone + monitor -> flatline -> D major Afro groove, 90 bpm')
(FILM / 'beats.json').write_text(json.dumps(bj, indent=1))
print('-> receipt/audio/music.wav', round(x.shape[1] / SR, 2), 's')
