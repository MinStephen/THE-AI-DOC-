"""itel fan ad audio. Ad times match src/theme.ts (g(n) = 9.0 + n*0.6501).
Music: "Cosmic Glow" by Andrewkn (Freesound 391438, CC0) from track 31.95 s, so its drums enter on the reveal at 9.0 s.
Ambience: "Crickets At Night - Raw sound" (Defelozedd94, 522299, CC0); "MOSQUITO_01" (hectorsoto19, 462440, CC0).
Effects: CC0 whooshes/clicks/chime from earlier ads + synthesised fan hum, power-down, glass pings, riser, ticks.
"""
import os, subprocess, wave
import numpy as np
ROOT = os.path.join(os.path.dirname(__file__), '..'); R = lambda *p: os.path.join(ROOT, *p)
SR, DUR = 48000, 57.0; N = int(SR * DUR)
g = lambda n: 9.0 + n * 0.6501
rng = np.random.default_rng(3)
def load(path, start=0.0, dur=None):
    args = ['ffmpeg', '-v', 'error', '-ss', str(start)] + (['-t', str(dur)] if dur else []) + ['-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(args, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def place(bus, sig, at, gain=1.0):
    i = int(round(at * SR))
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), N - i)
    if n > 0: bus[i:i + n] += sig[:n] * gain
def env(points):
    x = np.arange(N) / SR; ts, vs = zip(*points); return np.interp(x, ts, vs)
st = lambda s: np.stack([s, s], 1)
T = np.arange(N) / SR

music = load(R('research/dl_391438.mp3'), 31.95, DUR); music = np.pad(music, ((0, N - len(music)), (0, 0)))[:N]
music *= env([(0, 0), (0.6, 0.75), (2.9, 0.75), (3.05, 0.45), (8.0, 0.55), (9.0, 1.0), (55.2, 1.0), (57, 0)])[:, None]
cr = load(R('research/dl_522299.mp3'), 20, 10); amb = np.zeros((N, 2)); place(amb, cr, 0)
amb *= env([(0, 0), (0.5, 0.35), (8.4, 0.35), (9.0, 0), (DUR, 0)])[:, None]
mos = load(R('research/dl_462440.mp3')); mos = mos[:int(min(len(mos), 2.0 * SR))]
pan = np.linspace(-1, 1, len(mos)); mos = mos * np.stack([(1 - pan) / 2 + 0.3, (1 + pan) / 2 + 0.3], 1)
fx = np.zeros((N, 2)); place(fx, mos * np.linspace(0, 1, len(mos))[:, None] ** 0.5, 4.75, 0.55)
# old fan hum, dying with the power cut at 3.0
hum_env = np.where(T < 3.0, 1.0, np.clip(1 - (T - 3.0) / 1.6, 0, 1) ** 2) * np.clip(T / 0.6, 0, 1)
noise = np.convolve(rng.standard_normal(N), np.ones(60) / 60, 'same')
hum = (0.5 * np.sin(2 * np.pi * 110 * T * (0.6 + 0.4 * hum_env)) * 0.3 + noise * 1.6) * hum_env
fx += st(hum) * 0.18
def rec(name, at, gain=1.0, peak=False):
    d = load(R('research/sfx', name + '.wav'))
    if peak: at -= np.argmax(np.abs(d).sum(1)) / SR
    place(fx, d, at, gain)
def ping(at, gain=0.14, f=1760):
    t = np.arange(int(1.2 * SR)) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9)) * np.exp(-t * 4.5)
    place(fx, st(s), at, gain)
def sweep(at, d, f0, f1, gain=0.2):
    t = np.arange(int(d * SR)) / SR; fr = f0 * (f1 / f0) ** (t / d)
    s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 1.5); place(fx, st(s), at, gain)
def riser(at, d, gain=0.35):
    t = np.arange(int(d * SR)) / SR; x = rng.standard_normal(len(t))
    X = np.fft.rfft(x); fq = np.fft.rfftfreq(len(t), 1 / SR); x = np.fft.irfft(X * (fq > 600) / (1 + (fq / 5000) ** 2), len(t))
    s = x / np.abs(x).max() * (t / d) ** 2.5; place(fx, st(s), at, gain)
def tick(at, gain=0.08):
    t = np.arange(int(0.025 * SR)) / SR; place(fx, st(np.sin(2 * np.pi * 2600 * t) * np.exp(-t * 200)), at, gain)
def thud(at, gain=0.6, f0=140, f1=40, d=0.6):
    t = np.arange(int(d * SR)) / SR; fr = f1 + (f0 - f1) * np.exp(-t * 25)
    place(fx, st(np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 6))), at, gain)
# night
ping(0.35); ping(1.0, 0.1, 2093)
rec('click2', 3.0, 0.8); sweep(3.0, 1.4, 900, 60, 0.18)
riser(7.6, 1.4, 0.4); rec('whoosh_deep', 8.7, 0.4)
# reveal on the drums
thud(9.0, 0.8); ping(9.02, 0.16, 1318); ping(g(1), 0.1, 1760); ping(g(3), 0.1, 2093)
# features: whoosh + ping on each morph, counters tick
for n in (8, 14, 20, 26, 32, 38, 44, 50):
    rec('whoosh_c', g(n), 0.32, True); ping(g(n) + 0.12, 0.12, 1568)
for a in (g(8), g(32), g(38)):
    for i in range(14): tick(a + 0.2 + i * 0.07)
sweep(g(14) + 0.3, 2.1, 300, 1200, 0.07)
for i in range(3): rec('pop5', g(20) + 0.4 + i * 0.45, 0.45)
sweep(g(44) + 0.3, 1.9, 400, 1400, 0.06)
# morning + end + credit
rec('whoosh_deep', g(56) - 0.1, 0.35); ping(g(56), 0.14, 1318); rec('chime', g(56) + 0.6, 0.35)
thud(g(62), 0.5); ping(g(62) + 0.05, 0.14, 1568); rec('click2', g(62) + 0.9, 0.5)
rec('whoosh_deep', g(70) - 0.15, 0.3); ping(g(70) + 0.3, 0.1, 1318)
mix = music + amb + fx * 0.9
pk = np.abs(mix).max(); mix = np.tanh(mix / pk * 1.2) * 0.95
os.makedirs(R('out'), exist_ok=True)
with wave.open(R('out/mix_raw.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
