#!/usr/bin/env python3
"""Original soft romantic piano piece for the Giftarious Empire showcase video (no samples, all synthesized).
D major, ~66.8 bpm, 16 bars + a final ringing chord that lands as the board swirls into the crest (57.5 s)."""
import numpy as np, wave, sys, os
SR = 48000
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 64.0
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', 'media', 'music.wav')
BAR = 57.5 / 16; BEAT = BAR / 4
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
mf = lambda m: 440 * 2 ** ((m - 69) / 12)

def add(sig, t0, pan=0.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if j <= i: return
    s = sig[:j - i]; L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))

def piano(m, vel, hold):
    f = mf(m); ln = hold + 2.5; t = np.arange(int(ln * SR)) / SR
    tau0 = np.clip(2.8 * (220 / f) ** 0.45, 0.6, 5.0); B = 0.00018; s = np.zeros_like(t)
    bright = 0.6 + 0.6 * vel
    for k in range(1, 9):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > 16000: break
        a = (1 / k ** 1.5) * (bright ** (k - 1))
        s += a * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * np.exp(-t / (tau0 / (1 + 0.45 * (k - 1))))
    env = np.minimum(1, t / 0.006)
    rel = np.where(t > hold, np.exp(-(t - hold) / 0.35), 1.0)   # pedal lifts at the chord change
    return s * env * rel * vel * 0.32

def pad(ms, t0, ln, vol=0.05):
    t = np.arange(int((ln + 2.0) * SR)) / SR; s = np.zeros_like(t)
    for m in ms:
        f = mf(m)
        for d in (-0.0016, 0, 0.0017):
            s += np.sin(2 * np.pi * f * (1 + d) * t + rng.uniform(0, 6.28)) + 0.18 * np.sin(4 * np.pi * f * (1 + d) * t)
    env = np.clip(t / 1.4, 0, 1) * np.where(t > ln, np.exp(-(t - ln) / 0.9), 1)
    s = s * env / (3 * len(ms))
    # gentle low-pass
    a = 0.12; y = np.empty_like(s); acc = 0.0
    for i in range(0, len(s), 64):
        seg = s[i:i + 64]
        for k in range(len(seg)): acc += a * (seg[k] - acc); y[i + k] = acc
    add(y * vol * 3.2, t0, 0)

def chime(m, t0, vol=0.12, pan=0.0):
    f = mf(m); t = np.arange(int(2.6 * SR)) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.25) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.1))
    add(s * np.exp(-t / 0.9) * np.minimum(1, t / 0.003) * vol, t0, pan)

CH = {'D': (50, 4), 'Bm': (47, 3), 'G': (43, 4), 'A': (45, 4), 'F#m': (54, 3), 'Em': (52, 3), 'Asus': (45, 5)}
PROG = ['D', 'Bm', 'G', 'A', 'D', 'F#m', 'G', 'A', 'Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em', 'Asus']
for b, name in enumerate(PROG):
    r, third = CH[name]; t0 = b * BAR
    if r > 50: r -= 12
    pad([r + 12, r + 12 + third + (0 if name != 'Asus' else 0), r + 19], t0, BAR, vol=0.05 if b < 8 else 0.065)
    if b == 0: continue                       # bar 0: pad + twinkle only, under the crest reveal
    add(piano(r - 12 + (12 if r < 45 else 0), 0.5, BAR * 0.98), t0, -0.25)
    add(piano(r - 5 + (12 if r < 45 else 0), 0.32, BAR * 0.48), t0 + 2 * BEAT, -0.2)
    arp = [r, r + 7, r + 12, r + 12 + third, r + 19, r + 12 + third, r + 12, r + 7]
    for i, m in enumerate(arp):
        v = 0.3 + (0.06 if i in (0, 4) else 0) + rng.uniform(-0.03, 0.03)
        add(piano(m, v, BAR - i * BEAT / 2), t0 + i * BEAT / 2 + rng.uniform(0, 0.012), 0.15 + 0.03 * (i % 3))
# melody from bar 8
MEL = {8: [(66, 2), (64, 1), (62, 1)], 9: [(59, 3), (62, 1)], 10: [(69, 2), (66, 2)], 11: [(64, 3), (61, 1)],
       12: [(62, 2), (66, 1), (71, 1)], 13: [(69, 2), (67, 1), (66, 1)], 14: [(67, 2), (64, 2)], 15: [(64, 1), (66, 1), (67, 1), (69, 1)]}
for b, notes in MEL.items():
    t = b * BAR
    for m, beats in notes:
        add(piano(m + 12, 0.42, beats * BEAT * 1.05), t, 0.05); t += beats * BEAT
# intro twinkle over the crest
for i, m in enumerate([86, 90, 93, 98, 93]):
    chime(m, 0.35 + i * 0.32, 0.05, -0.4 + 0.2 * i)
# board assembling (48 s): soft rising sparkle; swirl into the crest (55 s): glissando
for i, m in enumerate([81, 85, 88, 93, 97, 100]):
    chime(m, 48.0 + i * 0.22, 0.045, -0.5 + 0.2 * i)
for i in range(14):
    chime(86 + [0, 2, 4, 7, 9, 11, 12, 14, 16, 19, 21, 23, 24, 26][i], 55.0 + i * 0.16, 0.035, np.sin(i))
# final chord: D add9, long ring
FT = 16 * BAR
for m, v in [(38, 0.5), (50, 0.42), (57, 0.34), (62, 0.34), (64, 0.3), (66, 0.32), (69, 0.3), (78, 0.3)]:
    add(piano(m, v, 6.0), FT + (m - 38) * 0.004, 0.1)
pad([50, 57, 62, 66], FT, 4.5, vol=0.07)
chime(90, FT + 0.1, 0.06, 0.3); chime(93, FT + 0.5, 0.045, -0.3); chime(98, FT + 1.1, 0.035, 0.2)

# reverb: stereo decaying-noise impulse, low-passed
irn = int(3.2 * SR); ti = np.arange(irn) / SR
def ir():
    n = rng.standard_normal(irn) * np.exp(-ti / 0.85)
    k = np.ones(24) / 24; return np.convolve(n, k, 'same') * np.minimum(1, ti / 0.02)
def conv(x, h):
    n = 1 << int(np.ceil(np.log2(len(x) + len(h))))
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[:len(x)]
hl, hr = ir(), ir()
wl, wr = conv(L, hl), conv(R, hr); g = np.max(np.abs(np.concatenate([L, R]))) / max(np.max(np.abs(np.concatenate([wl, wr]))), 1e-9)
L2 = L + 0.42 * g * wl; R2 = R + 0.42 * g * wr
# fade out the tail
fo = np.ones(N); tt = np.arange(N) / SR; fo[tt > DUR - 3.0] = np.clip((DUR - tt[tt > DUR - 3.0]) / 3.0, 0, 1) ** 1.5
fi = np.minimum(1, tt / 0.4)
L2 *= fo * fi; R2 *= fo * fi
pk = max(np.max(np.abs(L2)), np.max(np.abs(R2))); L2 *= 0.89 / pk; R2 *= 0.89 / pk
data = (np.stack([L2, R2], 1) * 32767).astype('<i2')
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())
print('music', OUT, DUR, 's')
