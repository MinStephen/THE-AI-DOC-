"""Item7go ad audio. Ad times match src/theme.ts (DROP = 19.19; bb(n) = 31.62 + n*0.4644).
Music: "Noir Now (trailer music)" SondreDrakensson, Freesound 509389, CC0 (documentary; its trailer drop at 19.19 s = the 2012 reveal)
       "Sweet On Me | Afro Dancehall Instrumental" kontraamusic, Freesound 788784, CC0 (brand world, from 31.6 s)
Voice: ElevenLabs "Ifeoma" (research/brandvo.mp3). SFX: CC0 Freesound + synthesised thuds, bells, paper rip. Writes out/mix_raw.wav.
"""
import os, subprocess, wave
import numpy as np
ROOT = os.path.join(os.path.dirname(__file__), '..'); R = lambda *p: os.path.join(ROOT, *p)
SR, DUR = 48000, 58.5; N = int(SR * DUR)
bb = lambda n: 31.62 + n * 0.4644
rng = np.random.default_rng(11)
def load(path, start=0.0, dur=None):
    args = ['ffmpeg', '-v', 'error', '-ss', str(start)] + (['-t', str(dur)] if dur else []) + ['-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(args, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def place(bus, sig, at, gain=1.0):
    i = int(round(at * SR))
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), N - i)
    if n > 0: bus[i:i + n] += sig[:n] * gain
def fade(sig, a=0.01, b=0.04):
    s = sig.copy(); na, nb = max(1, int(a * SR)), max(1, int(b * SR))
    s[:na] *= np.linspace(0, 1, na)[:, None]; s[-nb:] *= np.linspace(1, 0, nb)[:, None]; return s
def env(points):
    x = np.arange(N) / SR; ts, vs = zip(*points); return np.interp(x, ts, vs)

# ---- voice
voice = np.zeros((N, 2))
vo = load(R('research/brandvo.mp3'))
place(voice, fade(vo[:int(2.62 * SR)]), 33.4, 1.0)          # Ready... Set... GO!  (Ready 33.56, Set 34.52, Go 35.24)
place(voice, fade(vo[int(2.74 * SR):]), 51.55 - 2.74 + 2.74, 1.0)  # Item seven go. Feed the nation!
# ---- music
noir = load(R('research/dl_509389.mp3'), 0, 32)
noir = np.pad(noir, ((0, N - len(noir)), (0, 0)))[:N]
noir *= env([(0, 0), (0.6, 0.62), (19.1, 0.62), (19.19, 0.30), (30.8, 0.30), (31.6, 0.0), (DUR, 0)])[:, None]
beat = np.zeros((N, 2)); place(beat, load(R('research/dl_788784.mp3'), 0, DUR - 31.6), 31.60)
vm = np.abs(voice).mean(1); k = int(0.1 * SR)
duck = 1 - 0.5 * np.clip(np.convolve(vm, np.ones(k) / k, 'same') / 0.02, 0, 1)
duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
beat *= (env([(0, 0), (31.55, 0), (31.62, 0.8), (55.4, 0.8), (57.6, 0.0), (DUR, 0)]) * duck)[:, None]
music = noir + beat
# ---- effects
fx = np.zeros((N, 2)); cache = {}
def rec(name, at, gain=1.0, peak=False, start=0.0, dur=None):
    key = (name, start, dur)
    if key not in cache: cache[key] = fade(load(R('research/sfx', name + '.wav'), start, dur))
    d = cache[key]
    if peak: at -= np.argmax(np.abs(d).sum(1)) / SR
    place(fx, d, at, gain)
def typing(at, n, gain=0.32, gap=0.07):
    for i in range(n): rec('type_key1', at + i * gap + rng.uniform(-0.01, 0.01), gain * rng.uniform(0.7, 1.0))
def thud(at, gain=0.5, f0=150, f1=42, d=0.5):
    t = np.arange(int(d * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-t * 30)
    s = np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)); place(fx, np.stack([s, s], 1), at, gain)
def bell(at, midi, gain=0.18, d=1.6):
    t = np.arange(int(d * SR)) / SR; f = 440 * 2 ** ((midi - 69) / 12)
    s = np.sin(2 * np.pi * f * t + 1.6 * np.sin(2 * np.pi * f * 3.5 * t) * np.exp(-t * 5)) * np.exp(-t * 3.0); place(fx, np.stack([s, s], 1), at, gain)
def rip(at, dur=0.6, gain=0.7):
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n)
    X = np.fft.rfft(x); fq = np.fft.rfftfreq(n, 1 / SR); x = np.fft.irfft(X * (fq > 900) / (1 + (fq / 7000) ** 2), n)
    cr = np.convolve((rng.random(n) < 0.004) * rng.uniform(0.5, 1.5, n), np.exp(-np.arange(200) / 30), 'same')
    e = np.minimum(1, t / 0.03) * (0.6 + 0.4 * np.sin(np.pi * t / dur)) * np.exp(-np.maximum(0, t - dur * 0.8) / 0.05)
    s = (x * 0.6 + cr * 0.9) * e; s /= np.abs(s).max(); place(fx, np.stack([s, np.roll(s, 90)], 1), at, gain)
# documentary
typing(0.2, 14); rec('paper_slide', 0.7, 0.5); rec('scribble1', 3.4, 0.35)
rec('whoosh_c', 6.5, 0.2, True)
for a in (8.0, 9.2, 10.4): rec('stickit', a, 0.5)
typing(11.8, 20)
for a in (14.9, 15.3, 15.7): rec('scribble1', a, 0.4)
rec('stamp', 16.2, 0.7)
typing(17.75, 9, 0.4, 0.065)
thud(19.19, 0.75, 120, 36, 0.8); rec('stamp', 19.2, 0.35)
rec('pop2', 19.44, 0.5)
typing(20.9, 12); typing(22.3, 20)
rec('paper_slide', 25.0, 0.5); rec('scribble1', 26.0, 0.35)
for a in (28.2, 28.55, 28.9, 29.25): rec('pop2', a, 0.45)
rec('scribble1', 30.6, 0.35); rip(31.25, 0.6, 0.8)
# brand
thud(31.62, 0.9, 170, 40); bell(31.66, 83, 0.22)
for a in (31.7, 31.92, 32.14): thud(a, 0.45, 120, 50, 0.3)
for a in (33.56, 34.52, 35.24): rec('whoosh_c', a, 0.3, True)
for n in (10, 15, 20): rec('whoosh_b', bb(n), 0.4, True); rec('click2', bb(n) + 0.3, 0.45)
rec('whoosh_deep', bb(25), 0.45)
for n in (28, 29.5, 31): rec('pop5', bb(n), 0.55)
rec('whoosh_a', bb(33), 0.4, True)
rec('fs_353124', bb(33) + 0.5, 0.22, start=2.0, dur=3.6)
thud(bb(33) + 1.3, 0.5); thud(bb(33) + 1.5, 0.4)
rec('pop2', bb(33) + 1.9, 0.55); rec('pop2', bb(33) + 2.1, 0.55)
rec('whoosh_deep', bb(42) - 0.1, 0.4); rec('fs_634690', bb(42) + 0.1, 0.6); rec('chime', bb(42) + 0.9, 0.35)
rec('whoosh_deep', bb(52) - 0.15, 0.3); bell(bb(52) + 0.3, 76, 0.12)
mix = music + voice * 1.05 + fx * 0.85
pk = np.abs(mix).max(); mix = np.tanh(mix / pk * 1.25) * 0.95
os.makedirs(R('out'), exist_ok=True)
with wave.open(R('out/mix_raw.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
