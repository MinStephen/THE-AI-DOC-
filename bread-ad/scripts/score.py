"""Original soundtrack for the Swap with Bread 20 s ad, synthesised from scratch (no samples).
Afro-electronic / future-bass at 120 BPM, locked to the cut map. Output: 48 kHz stereo WAV.
Run:  python3 scripts/score.py public/audio/score.wav
"""
import sys, wave
import numpy as np

SR = 48000
DUR = 20.0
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



# ---------------- real CC0 recordings (research/sfx, see CREDITS.md) ----------------
import os
SFX_DIR = os.path.join(os.path.dirname(__file__), '..', 'research', 'sfx')
def rec(name):
    with wave.open(os.path.join(SFX_DIR, name + '.wav')) as w:
        d = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2) / 32768
    return d
def place_rec(name, at, gain=1.0, align_peak=False, bus='fx'):
    d = rec(name)
    if align_peak:  # put the loudest moment exactly on the cue
        at -= np.argmax(np.abs(d).sum(1)) / SR
    place_st(d[:, 0], d[:, 1], max(0, at), gain, bus)

# ---------------- arrangement (C# minor / E major, 120 BPM, bar = 2 s) ----------------
CH = {'vi': [49, 52, 56, 61], 'IV': [45, 49, 52, 57], 'I': [52, 56, 59, 64], 'V': [47, 51, 54, 59]}
ROOT = {'vi': 37, 'IV': 33, 'I': 40, 'V': 35}
KICK_HITS = []
fr = lambda n: n / 30

def groove(b0, bars, level='full', prog=('vi', 'IV', 'I', 'V')):
    for b in range(bars):
        t_bar = b0 + b * 2.0
        ch = prog[b % len(prog)]
        for i in range(16):
            t0 = t_bar + i * BEAT / 4
            sw = 0.02 if i % 2 else 0
            if level in ('full', 'drive') and i % 4 == 0:
                place(kick(), t0, 0.9); KICK_HITS.append(t0)
            if level == 'full' and i in (4, 12):
                place(clap(), t0, 0.5)
            if level == 'full':
                place(hat(open_=(i % 4 == 2)), t0 + sw, 0.13 if i % 4 == 2 else 0.08, pan=0.3)
            place(shaker(), t0 + sw, (0.08 if i % 2 else 0.04) * (0.6 if level == 'soft' else 1), pan=-0.35)
            if i in (3, 6, 10, 13, 15):  # amapiano log drum
                place(log_drum(ROOT[ch] + (12 if i == 15 else 0)), t0 + sw, 0.5 if level != 'soft' else 0.32, bus='music')
            if i in (2, 7, 10) and level != 'drive':  # piano-ish stabs
                stab = supersaw([m + 12 for m in CH[ch]], 0.18, cutoff=3200 if level == 'full' else 1400, voices=3, detune=0.06) * env(0.18, 0.003, 0.08)
                place(stab, t0 + sw, 0.34 if level == 'full' else 0.22, bus='music')
        pad = supersaw(CH[ch], 2.0, cutoff=2400 if level == 'full' else 1100) * np.minimum(1, t_(2.0) / 0.04) * np.minimum(1, (2.0 - t_(2.0)) / 0.05)
        place(pad, t_bar, 0.16 if level == 'full' else 0.12, bus='music')

# 0.0–1.5  WHAT / ARE / YOU / SWAPPING?
for k, n in enumerate([0, 7, 14, 22]):
    place(slam(0.85 if k < 3 else 1.1), fr(n), pan=[-.3, .3, -.2, 0][k])
place(sub(1.4, hz(25), 0.9), 0, 0.8)
place_rec('whoosh_c', fr(22), 0.5, align_peak=True)
place(riser(0.75, 300, 7000, (56, 68)), 0.75, 0.35)
# 1.5–2.5  tabs: Cash -> Airtime -> Crypto
place(slam(0.7), 1.5)
for n in (45 + 4, 45 + 12):
    place_rec('click2', fr(n), 0.8)
for n in (45 + 0, 45 + 9, 45 + 17):
    place_rec('pop2', fr(n + 3), 0.9)
groove(1.5, 1, 'drive', prog=('vi',))  # half-bar of kick drive under the tabs (runs into the founder bar)
# 2.5–5.0  founder: pulled back so the quote reads
place_rec('whoosh_deep', 2.5, 0.55, align_peak=False)
groove(2.5, 1, 'soft', prog=('vi',)); groove(4.5, 1, 'soft', prog=('IV',))
for k in range(13):  # soft taps as quote words land
    place_rec('pop4', fr(75 + 16 + k * 2.6), 0.25)
place(riser(0.6, 400, 8000, (52, 64)), 4.4, 0.4)
# 5.0–6.5  Bread Africa -> Swap with Bread
place_rec('whoosh_a', fr(150 + 11), 0.8, align_peak=True)
place(slam(1.0), fr(150 + 20)); place(sub(0.9, hz(28)), fr(150 + 20), 0.7)
place(bell(76, 1.2, 0.4), fr(150 + 20), 0.25); place(bell(80, 1.2, 0.4), fr(150 + 21), 0.2)
# 6.5–12.5  full groove under the product
groove(6.5, 3, 'full')
for n, w in ((195, 'whoosh_b'), (240, 'whoosh_a'), (270, 'whoosh_c'), (300, 'whoosh_b')):
    place_rec(w, fr(n), 0.6, align_peak=True)
for n in (195 + 3, 240 + 3, 270 + 3):
    place_rec('pop5', fr(n), 0.8); place(slam(0.5), fr(n))
for n in (300 + 19, 300 + 38, 300 + 56):  # phone step changes
    place_rec('click2', fr(n), 0.9)
# 12.5–14.0  NO SIGN-UPS / NO WALLET CONNECTIONS / WEB-BASED
for n in (375, 390, 405):
    place(slam(1.0), fr(n)); place_rec('whoosh_c', fr(n), 0.4, align_peak=True)
groove(12.5, 1, 'drive', prog=('I',))
place(riser(0.6, 500, 9000, (64, 76)), 13.4, 0.45)
# 14.0–15.0  Payment Received
place_rec('register', 14.0, 0.75)
place_rec('chime', fr(420 + 8), 0.7)
groove(14.0, 1, 'drive', prog=('V',))
place(riser(0.9, 300, 10000, (59, 83)), 14.1, 0.5)
# 15.0–17.0  hero: three slices drop, the peak
for k, n in enumerate((450, 456, 462)):
    place(kick(0.5, 200, 38, 1.3), fr(n), 1.0); place(sub(0.7, hz(27 + k * 2)), fr(n), 0.6)
place_rec('whoosh_deep', 14.9, 0.5)
groove(15.0, 1, 'full', prog=('I',))
place(supersaw([52, 56, 59, 64, 68], 2.0, cutoff=6000) * np.exp(-t_(2.0) * 0.8), 15.0, 0.3, bus='music')
for n in (450 + 18, 450 + 22, 450 + 26):
    place_rec('pop2', fr(n), 0.6)
# 17.0–20.0  end card sting (E major add9, bright), gold pulse shimmer
sting = np.zeros(int(3.0 * SR))
for m, g in [(52, 0.5), (59, 0.45), (64, 0.4), (66, 0.3), (68, 0.4), (76, 0.25)]:
    b = bell(m, 3.0, 0.35); sting[:len(b)] += b * g
pad = supersaw([52, 56, 59, 66], 3.0, cutoff=2600) * np.exp(-t_(3.0) * 1.1) * np.minimum(1, t_(3.0) / 0.01)
place(reverb(sting * 0.55 + pad * 0.3, 2.4, 0.45, seed=4), 17.0, 0.9)
place(sub(1.5, hz(28), 0.9), 17.0, 0.7); place(kick(0.5, 150, 40), 17.0, 0.7)
place_rec('chime', fr(510 + 16), 0.45)
hold = supersaw([52, 59, 64, 68], 2.8, cutoff=1800, voices=5) * np.minimum(1, t_(2.8) / 0.3) * np.exp(-t_(2.8) * 0.9)
place(hold, 17.05, 0.22)
for k in range(4):
    place(log_drum(40, 0.5), 17.0 + 0.5 + k * 0.5, 0.25 * (1 - k / 4), bus='fx')
place_rec('click2', fr(510 + 7), 0.4)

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
