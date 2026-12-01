"""Ibom Air ad audio. Times are ad seconds and match src/theme.ts (beat(n) = 18.92 + n*0.5455).
Music: "Emotional Uplifting Soundtrack - For Her" (MusicByMisterbates, Freesound 596510, CC0), from track 16.0 s so its build lands on the takeoff (18.92 s).
Effects: CC0 Freesound recordings (research/sfx) + synthesised ticks, bells and sub hits. Writes out/mix_raw.wav.
"""
import os, subprocess, wave
import numpy as np
ROOT = os.path.join(os.path.dirname(__file__), '..')
R = lambda *p: os.path.join(ROOT, *p)
SR, DUR = 48000, 60.0
N = int(SR * DUR)
beat = lambda n: 18.92 + n * 0.5455
rng = np.random.default_rng(7)

def load(path, start=0.0, dur=None):
    args = ['ffmpeg', '-v', 'error', '-ss', str(start)] + (['-t', str(dur)] if dur else []) + ['-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(args, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def place(bus, sig, at, gain=1.0):
    i = int(round(at * SR))
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), N - i)
    if n > 0: bus[i:i + n] += sig[:n] * gain
def fade(sig, a=0.02, b=0.05):
    s = sig.copy(); na, nb = int(a * SR), int(b * SR)
    s[:na] *= np.linspace(0, 1, na)[:, None]; s[-nb:] *= np.linspace(1, 0, nb)[:, None]; return s

# ---- music
music = load(R('research/music_596510.mp3'), 16.0, DUR)
music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
g = np.ones(N)
g[:int(1.0 * SR)] = np.linspace(0, 1, int(1.0 * SR))
fo = int(58.6 * SR); g[fo:] = np.linspace(1, 0, N - fo) ** 1.5
music *= g[:, None] * 0.95

fx = np.zeros((N, 2)); cache = {}
def rec(name, at, gain=1.0, peak=False, start=0.0, dur=None):
    key = (name, start, dur)
    if key not in cache: cache[key] = fade(load(R('research/sfx', name + '.wav'), start, dur))
    d = cache[key]
    if peak: at -= np.argmax(np.abs(d).sum(1)) / SR
    place(fx, d, at, gain)
def tick(at, gain=0.12, f=2400):
    t = np.arange(int(0.03 * SR)) / SR; s = np.sin(2 * np.pi * f * t) * np.exp(-t * 180)
    place(fx, np.stack([s, s], 1), at, gain)
def sub(at, gain=0.6, f0=110, f1=38, d=0.7):
    t = np.arange(int(d * SR)) / SR; fr = f1 + (f0 - f1) * np.exp(-t * 18)
    s = np.tanh(1.4 * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5)); place(fx, np.stack([s, s], 1), at, gain)
def bell(at, midi, gain=0.18, d=1.6):
    t = np.arange(int(d * SR)) / SR; f = 440 * 2 ** ((midi - 69) / 12)
    s = np.sin(2 * np.pi * f * t + 1.6 * np.sin(2 * np.pi * f * 3.5 * t) * np.exp(-t * 5)) * np.exp(-t * 3.0)
    place(fx, np.stack([s, s], 1), at, gain)

# 1 | board: flaps rattle while rows settle, PA chime, new row flips
rec('fs_261244', 0.42, 0.9, start=9.5, dur=2.1)
rec('fs_261244', 5.72, 0.9, start=12.0, dur=1.2)
rec('fs_879805', 5.45, 0.55)
rec('whoosh_c', 4.15, 0.25, True)
# 2 | first flight: soft swells on the lines, jet flyby peaking on the takeoff cut
rec('whoosh_deep', 10.6, 0.3); rec('whoosh_c', 14.7, 0.3, True)
rec('fs_431206', beat(0), 0.75, True)
sub(beat(0), 0.75); bell(beat(0) + 0.02, 81, 0.16, 2.2)
# 3 | proof: pass slides in, stamp lands
for n in (0, 4, 8, 12):
    rec('paper_slide', beat(n) - 0.05, 0.5); rec('stamp', beat(n) + 0.6, 0.6)
# 4 | scale
for n in (16, 20, 24, 30, 34, 42): rec('whoosh_b', beat(n), 0.35, True)
for a in (beat(16), beat(20), beat(30)):
    for i in range(16): tick(a + i * 0.07 * (1 + i * 0.04), 0.1)
for i in range(7): rec('pop2', beat(25) + i * 0.08, 0.45)
for i in range(3): rec('pop5', beat(27) + i * 0.1, 0.55)
rec('chime', beat(32), 0.35)
for i in range(6): rec('whoosh_c', beat(34.5) + i * 0.16, 0.12, True)
rec('fs_879806', beat(42) + 0.1, 0.4)
# 5 | experience
for n in (46, 50, 54): rec('whoosh_a', beat(n), 0.4, True)
rec('whoosh_deep', beat(58) - 0.1, 0.45); sub(beat(58), 0.5); bell(beat(58) + 0.05, 76, 0.16, 2.0)
# 6 | end + credit
rec('fs_879805', beat(62) + 0.1, 0.45); bell(beat(62) + 0.6, 83, 0.12, 2.0)
rec('whoosh_deep', beat(71) - 0.15, 0.3); bell(beat(71) + 0.3, 76, 0.12, 1.6)

mix = music + fx * 0.85
pk = np.abs(mix).max(); mix = np.tanh(mix / pk * 1.25) * 0.95
os.makedirs(R('out'), exist_ok=True)
with wave.open(R('out/mix_raw.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
