"""Original soundtrack for the Phoenix MFB 15 s ad, synthesised from scratch (no samples).
Afro-electronic / future-bass at 120 BPM, locked to the cut map. Output: 48 kHz stereo WAV.
Run:  python3 scripts/score.py public/audio/score.wav
"""
import sys, wave
import numpy as np

SR = 48000
DUR = 15.0
N = int(SR * DUR)
BPM = 120
BEAT = 60 / BPM
rng = np.random.default_rng(7)

L = np.zeros(N); R = np.zeros(N)
music_L = np.zeros(N); music_R = np.zeros(N)  # bus that gets sidechained


def t_(d):
    return np.arange(int(d * SR)) / SR


def place(sig, at, gain=1.0, pan=0.0, bus='fx'):
    i = int(at * SR)
    if i >= N:
        return
    s = sig[: N - i] * gain
    lg, rg = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    if bus == 'music':
        music_L[i:i + len(s)] += s * lg; music_R[i:i + len(s)] += s * rg
    else:
        L[i:i + len(s)] += s * lg; R[i:i + len(s)] += s * rg


def place_st(sl, sr_, at, gain=1.0, bus='fx'):
    i = int(at * SR)
    n = min(len(sl), N - i)
    if n <= 0:
        return
    tl, tr = (music_L, music_R) if bus == 'music' else (L, R)
    tl[i:i + n] += sl[:n] * gain; tr[i:i + n] += sr_[:n] * gain


def fft_filter(x, lo=0, hi=SR / 2, slope=1.0):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo > 0:
        m *= 1 / (1 + (lo / np.maximum(f, 1)) ** (4 * slope))
    if hi < SR / 2:
        m *= 1 / (1 + (f / hi) ** (4 * slope))
    return np.fft.irfft(X * m, len(x))


def sweep_filter(x, f0, f1, q=1.5, block=1024):
    """band-pass whose centre moves exponentially from f0 to f1 (overlap-add)."""
    out = np.zeros(len(x) + block * 3)
    win = np.hanning(block * 2)
    nb = max(1, len(x) // block)
    for b in range(nb + 1):
        s = b * block
        seg = x[s:s + block * 2]
        if len(seg) == 0:
            break
        seg = np.pad(seg, (0, block * 2 - len(seg))) * win
        fc = f0 * (f1 / f0) ** (b / max(1, nb))
        X = np.fft.rfft(seg)
        f = np.fft.rfftfreq(block * 2, 1 / SR)
        bw = fc / q
        X *= np.exp(-0.5 * ((f - fc) / bw) ** 2)
        out[s:s + block * 2] += np.fft.irfft(X, block * 2)
    return out[:len(x)] * 0.9


def env(d, a=0.002, decay=0.2, curve=1.0):
    t = t_(d)
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / decay) ** curve
    return e


def noise(d):
    return rng.standard_normal(int(d * SR))


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def reverb(x, decay=1.6, mix=0.25, pre=0.012, seed=1):
    r = np.random.default_rng(seed)
    n = int(decay * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / decay)
    ir = fft_filter(ir, 200, 7000)
    ir = np.concatenate([np.zeros(int(pre * SR)), ir])
    ir /= np.sqrt(np.sum(ir ** 2))
    m = len(x) + len(ir)
    y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:len(x)]
    return x * (1 - mix) + y * mix * 0.6


# ---------------- instruments ----------------
def kick(d=0.45, f0=160, f1=44, punch=1.0):
    t = t_(d)
    f = f1 + (f0 - f1) * np.exp(-t * 32)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 7.5)
    click = noise(0.006) * np.linspace(1, 0, int(0.006 * SR)) * 0.5 * punch
    s[:len(click)] += click
    return np.tanh(s * 1.6)


def sub(d=1.0, f=hz(30), decay=0.7):
    t = t_(d)
    return np.tanh(1.8 * np.sin(2 * np.pi * f * t) * np.exp(-t / decay)) * np.minimum(1, t / 0.004)


def clap(d=0.25):
    s = np.zeros(int(d * SR))
    for k, off in enumerate([0, 0.011, 0.022]):
        n = noise(d - off) * env(d - off, 0.001, 0.012 if k < 2 else 0.11)
        s[int(off * SR):] += n
    return fft_filter(s, 900, 4200) * 1.4


def hat(open_=False):
    d = 0.18 if open_ else 0.05
    return fft_filter(noise(d), 7500) * env(d, 0.001, 0.07 if open_ else 0.012)


def shaker():
    d = 0.08
    return fft_filter(noise(d), 4500, 11000) * env(d, 0.012, 0.025)


def log_drum(m, d=0.42):
    t = t_(d)
    f = hz(m) * (1 + 0.9 * np.exp(-t * 40))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.35 * np.sin(2 * ph)
    return np.tanh(2.4 * s * np.exp(-t * 6)) * 0.8


def supersaw(notes, d, cutoff=5200, voices=7, detune=0.18):
    t = t_(d)
    s = np.zeros(len(t))
    for m in notes:
        for v in range(voices):
            dt = (v - (voices - 1) / 2) / ((voices - 1) / 2) * detune
            f = hz(m + dt)
            ph = (f * t + rng.random()) % 1
            s += 2 * ph - 1
    s /= (len(notes) * voices) ** 0.6
    return fft_filter(s, 120, cutoff)


def bell(m, d=1.6, bright=1.0):
    t = t_(d)
    f = hz(m)
    mod = np.sin(2 * np.pi * f * 3.5 * t) * 2.2 * bright * np.exp(-t * 5)
    return np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 3.2) * np.minimum(1, t / 0.002)


def coin():
    return (bell(95, 0.9, 0.6) * 0.6 + np.pad(bell(100, 0.83, 0.6), (int(0.07 * SR), 0))[:int(0.9 * SR)] * 0.7)


def tap():
    d = 0.04
    t = t_(d)
    return (np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 260) + fft_filter(noise(d), 3000) * np.exp(-t * 400) * 0.6)


def metal_lock(d=0.7):
    t = t_(d)
    parts = [(420, 1), (1162, 0.6), (2268, 0.45), (3740, 0.3), (5100, 0.2)]
    s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * (6 + i * 3)) for i, (f, a) in enumerate(parts))
    s[:int(0.01 * SR)] += fft_filter(noise(0.01), 2000) * 0.8
    return s * 0.6


def whoosh(d=0.45, f0=300, f1=5000, peak=0.7):
    n = noise(d)
    s = sweep_filter(n, f0, f1, q=1.3)
    t = t_(d)
    e = np.where(t < peak * d, (t / (peak * d)) ** 2, np.exp(-(t - peak * d) / (d * 0.12)))
    return s * e * 2.2


def riser(d, f0=200, f1=7000, pitch=(48, 72)):
    s = whoosh(d, f0, f1, peak=0.98) * 0.7
    t = t_(d)
    f = hz(pitch[0]) * (hz(pitch[1]) / hz(pitch[0])) ** (t / d)
    tone = (2 * ((np.cumsum(f) / SR) % 1) - 1)
    tone = fft_filter(tone, 200, 6000) * (t / d) ** 2 * 0.35
    return s + tone


def slam(gain=1.0):
    k = kick(0.6, 220, 38, 1.5)
    c = fft_filter(noise(0.12), 1200, 9000) * env(0.12, 0.001, 0.03)
    s = np.zeros(len(k)); s[:len(c)] += c * 0.9
    return (k + s) * gain


def glitch(d=0.25, seed=3):
    r = np.random.default_rng(seed)
    s = np.zeros(int(d * SR))
    step = int(SR * BEAT / 8)
    for i in range(0, len(s), step):
        if r.random() < 0.7:
            f = r.choice([220, 440, 880, 1760, 330])
            seg = np.sign(np.sin(2 * np.pi * f * t_(step / SR))) * 0.5
            seg = np.round(seg * 4) / 4
            s[i:i + step] += seg[: len(s[i:i + step])] * np.linspace(1, 0.3, len(seg))[: len(s[i:i + step])]
    return fft_filter(s, 300, 6000) * 0.6


def rev_cymbal(d=0.5):
    n = fft_filter(noise(d), 5000)
    t = t_(d)
    return n * (t / d) ** 3 * 0.8


# ---------------- arrangement ----------------
# key: F# minor. bars of 2 s at 120 BPM. grid starts at 0.0.
F = 66  # F#4
CH = {
    'i': [54, 57, 61, 64],    # F#m7  (F#3 A3 C#4 E4)
    'VI': [50, 54, 57, 61],   # Dmaj7
    'III': [57, 61, 64, 68],  # A add9-ish
    'VII': [52, 56, 59, 64],  # E
}
KICK_HITS = []

# --- 0.0–2.0 intro: slams and stamp (no groove yet, sound design leads)
place(slam(1.1), 0.0)
place(sub(1.2), 0.0, 0.8)
for t0, p in [(0.30, -0.3), (0.50, 0.0), (0.70, 0.3)]:
    place(slam(0.75), t0, pan=p)
    place(tap(), t0 - 0.02, 0.4, pan=-p)
for t0 in np.arange(0.05, 0.6, 0.0625):  # UI tick flicker
    if rng.random() < 0.55:
        place(tap(), t0, 0.18, pan=rng.uniform(-0.7, 0.7))
place(riser(0.55, 400, 6000, (60, 72)), 0.72, 0.35)
place(metal_lock(0.9), 1.27, 0.8)
place(sub(0.8, hz(33)), 1.27, 0.7)
place(kick(0.4), 1.27, 0.7)
place(glitch(0.1, 5), 1.64, 0.7)
shatter = fft_filter(noise(0.5), 2500) * env(0.5, 0.001, 0.09)
place(shatter, 1.73, 0.6, pan=-0.2)
place(shatter[::-1][::-1] * 0.8, 1.75, 0.5, pan=0.3)
for k in range(8):
    place(bell(96 + rng.integers(-5, 6), 0.4, 0.3), 1.74 + k * 0.025, 0.12, pan=rng.uniform(-0.8, 0.8))
place(rev_cymbal(0.25), 1.75, 0.6)

# --- groove: 2.0 → 12.37 (freeze), with a break before the drop at 11.1
def drum_bar(b0, full=True, fill=False):
    for i in range(16):
        t0 = b0 + i * BEAT / 4
        if t0 >= 12.37:
            return
        swing = 0.018 if i % 2 else 0
        if i in (0, 4, 8, 12):
            place(kick(), t0, 0.95); KICK_HITS.append(t0)
        if i in (4, 12) and full:
            place(clap(), t0, 0.55)
        if full:
            place(hat(open_=(i % 4 == 2)), t0 + swing, 0.16 if i % 4 == 2 else 0.11, pan=0.25)
            place(shaker(), t0 + swing, 0.09 if i % 2 else 0.05, pan=-0.35)
        if i in (3, 6, 10, 14):  # amapiano-style log drum on the off-beats
            place(log_drum([42, 42, 45, 40][(i // 4) % 4]), t0 + swing, 0.55, bus='music')
    if fill:
        place(glitch(BEAT, int(b0 * 10)), b0 + 3 * BEAT, 0.5)

for b0 in [2.0, 4.0, 6.0, 8.0]:
    drum_bar(b0, full=True, fill=(b0 in (4.0, 8.0)))
# bar 10.0–11.1: pull back to kick + shaker + riser (posters) with glitch fills on poster cuts
for t0 in [10.0, 10.5]:
    place(kick(), t0, 0.8); KICK_HITS.append(t0)
for t0 in [10.10, 10.37, 10.60, 10.87]:
    place(glitch(0.12, int(t0 * 100)), t0, 0.55, pan=rng.uniform(-0.5, 0.5))
    place(slam(0.4), t0, 0.8)
for k in range(8):
    place(kick(0.2, 200, 60, 0.6), 10.6 + k * 0.0625, 0.25 + k * 0.05)  # snare-roll style build
place(riser(1.1, 250, 9000, (54, 78)), 10.0, 0.7)
# drop at 11.1 → freeze at 12.37
DROP = 11.1
for i in range(10):
    t0 = DROP + i * BEAT / 2
    if t0 >= 12.37:
        break
    if i % 2 == 0:
        place(kick(0.45, 180, 40, 1.2), t0, 1.0); KICK_HITS.append(t0)
    else:
        place(clap(), t0, 0.6)
    place(hat(), t0 + BEAT / 4, 0.12, pan=0.3)
    place(log_drum(42 if i % 4 < 2 else 45), t0 + BEAT / 4 * 3, 0.6, bus='music')

# chords (music bus, sidechained)
prog = [(2.0, 'i'), (4.0, 'VI'), (6.0, 'III'), (8.0, 'VII')]
for t0, c in prog:
    s = supersaw(CH[c], 2.0, cutoff=3800)
    e = np.minimum(1, t_(2.0) / 0.01) * np.minimum(1, (2.0 - t_(2.0)) / 0.05)
    # future-bass chops: 8th-note stabs on the "and"s in bar 2 and 4
    place(s * e, t0, 0.33, bus='music')
build = supersaw(CH['i'], 1.1, cutoff=1400) * np.linspace(0.2, 1, int(1.1 * SR))
place(build, 10.0, 0.3, bus='music')
drop = np.concatenate([supersaw(CH['VI'] + [62 + 12], 0.64, cutoff=7000), supersaw(CH['VII'] + [64 + 12], 0.63, cutoff=7000)])
place(drop * np.minimum(1, (len(drop) / SR - t_(len(drop) / SR)) / 0.02), DROP, 0.48, bus='music')
place(sub(1.27, hz(26), 2.0), DROP, 0.9)
place(sub(1.27, hz(38), 2.0), DROP, 0.25)
place(slam(1.2), DROP, 1.0)
# bass line (music bus) under the groove
for t0, m in [(2.0, 30), (4.0, 26), (6.0, 33), (8.0, 28)]:
    for k in range(4):
        tt = t0 + k * BEAT + BEAT / 2
        place(np.tanh(2 * np.sin(2 * np.pi * hz(m + 12) * t_(0.4)) * env(0.4, 0.005, 0.18)), tt, 0.35, bus='music')

# --- cut-specific sound design
place(whoosh(0.35, 500, 7000), 2.62, 0.75, pan=-0.4)       # logo sweeps in (cut 03)
place(tap(), 2.05, 0.35); place(tap(), 2.12, 0.25)
place(whoosh(0.28, 300, 8000, 0.85), 2.86, 0.9, pan=0.6)   # whip pan out
place(slam(0.6), 3.10)
for t0 in (3.10, 3.20, 3.30):
    place(tap(), t0, 0.4, pan=rng.uniform(-.5, .5))
dot = np.sin(2 * np.pi * np.cumsum(np.linspace(600, 1500, int(0.5 * SR))) / SR) * np.linspace(0.1, 0.5, int(0.5 * SR))
place(dot, 4.20, 0.18)                                      # dot travelling along the arc
place(coin(), 4.70, 0.75)                                   # lands
place(whoosh(0.2, 2000, 600), 5.10, 0.6)
boing_t = t_(0.25)
place(np.sin(2 * np.pi * np.cumsum(220 * np.exp(-boing_t * 6)) / SR) * env(0.25, 0.003, 0.1), 5.43, 0.5)
place(np.sin(2 * np.pi * np.cumsum(180 + 600 * boing_t) / SR) * env(0.25, 0.003, 0.12), 5.57, 0.5)
place(coin(), 5.62, 0.35)
for k, t0 in enumerate((6.13, 6.33, 6.53, 6.73)):           # bill icons stamp
    place(slam(0.45), t0)
    place(bell(83 + [0, 4, 7, 12][k], 0.5, 0.4), t0 + 0.01, 0.28)
for t0 in (7.0, 7.27, 7.5, 7.77):                           # word barrage
    place(slam(0.7), t0)
place(whoosh(0.5, 400, 9000, 0.7), 7.25, 0.9, pan=-0.6)      # logo streak
for k, t0 in enumerate([8.15, 8.25, 8.35, 8.45, 8.55]):      # bars rise
    place(tap(), t0, 0.3, pan=-0.6 + k * 0.3)
place(riser(0.45, 800, 6000, (72, 84)), 8.32, 0.25)
place(metal_lock(0.5), 8.77, 0.5); place(coin(), 8.78, 0.5)
for t0, p in ((9.33, -0.6), (9.50, 0.0), (9.67, 0.6)):
    place(metal_lock(0.35), t0, 0.35, pan=p); place(tap(), t0, 0.4, pan=p)
place(metal_lock(1.0), 9.90, 0.9); place(sub(0.6, hz(31)), 9.90, 0.6)   # shield lock
place(bell(85, 1.0, 0.5), 9.92, 0.3)

# --- cut 12: wing sweep + peak, freeze, flash to white
wing = whoosh(1.25, 120, 2500, 0.35)
place_st(wing * np.linspace(1, 0.4, len(wing)), wing * np.linspace(0.4, 1, len(wing)), DROP + 0.02, 0.9)
FREEZE = 12.37
# tape-stop flavour on the freeze: a falling tone and a short reverb'd hit
ts = t_(0.35)
place(np.sin(2 * np.pi * np.cumsum(220 * np.exp(-ts * 5)) / SR) * env(0.35, 0.002, 0.2), FREEZE, 0.35)
place(slam(0.6), FREEZE)
place(rev_cymbal(0.4), 12.62, 0.9)
place(riser(0.25, 3000, 12000, (84, 96)), 12.75, 0.25)

# --- end card sting at 13.0: clean, bright, F# minor resolving up to A major add9
sting = np.zeros(int(2.0 * SR))
for m, g in [(57, 0.5), (64, 0.45), (69, 0.4), (71, 0.3), (73, 0.4), (81, 0.25)]:
    b = bell(m, 2.0, 0.35)
    sting[:len(b)] += b * g
pad = supersaw([57, 61, 64, 71], 2.0, cutoff=2600) * np.exp(-t_(2.0) * 1.4) * np.minimum(1, t_(2.0) / 0.01)
place(reverb(sting * 0.55 + pad * 0.3, 2.2, 0.45, seed=4), 13.0, 0.9, bus='fx')
place(sub(1.5, hz(33), 0.9), 13.0, 0.7)
place(kick(0.5, 150, 40), 13.0, 0.7)
place(bell(88, 1.0, 0.5) * 0.5, 13.47, 0.35, pan=-0.4)        # gold pulse shimmer
place(bell(93, 1.0, 0.5) * 0.5, 13.55, 0.3, pan=0.4)

# ---------------- mix ----------------
# sidechain the music bus to kicks
duck = np.ones(N)
for k in KICK_HITS:
    i = int(k * SR)
    n = int(0.22 * SR)
    seg = 1 - 0.65 * np.exp(-np.arange(n) / (0.07 * SR))
    j = min(N, i + n)
    duck[i:j] = np.minimum(duck[i:j], seg[: j - i])
L += music_L * duck; R += music_R * duck
# stereo widening for the chord bus via tiny delay already in pan; add global space
L = reverb(L, 1.2, 0.14, seed=11); R = reverb(R, 1.25, 0.14, seed=12)
# fade the tail
fade = np.ones(N); fn = int(0.6 * SR); fade[-fn:] = np.linspace(1, 0, fn) ** 2
L *= fade; R *= fade
# master: gentle glue + soft clip
pk = max(np.abs(L).max(), np.abs(R).max())
L, R = L / pk * 1.4, R / pk * 1.4
L, R = np.tanh(L), np.tanh(R)
pk = max(np.abs(L).max(), np.abs(R).max())
L, R = L / pk * 0.93, R / pk * 0.93

out = sys.argv[1] if len(sys.argv) > 1 else 'score.wav'
data = (np.stack([L, R], 1) * 32767).astype(np.int16)
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())
print('wrote', out, data.shape[0] / SR, 's')
