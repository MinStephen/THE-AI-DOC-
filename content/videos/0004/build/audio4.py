"""Original music bed + sound effects + voice mix for #0004 (all generated here, no samples)."""
import numpy as np, soundfile as sf, subprocess, os, math
import render4 as R

B = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T_END = R.T_END
N = int(T_END * SR) + SR
rng = np.random.default_rng(1)
t_all = np.arange(N) / SR

def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))

def bandpass(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / hi) ** 4) * (1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4))
    return np.fft.irfft(X, len(x))

def env(n, a, r, sus=None):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e

def add(buf, x, t0, g=1.0):
    i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    if i >= len(buf): return
    x = x[:len(buf) - i]; buf[i:i + len(x)] += x * g

# ================= emotional cinematic score (all synthesised here) =================
def midi(m): return 440 * 2 ** ((m - 69) / 12)
T_ = R.T_END
st = R.st; A = R.A; wt = R.wt
NL = np.zeros(N); NR = np.zeros(N)          # music bus L/R
def addst(x, t0, g=1.0, pan=0.0):
    add(NL, x, t0, g * (1 - max(0, pan))); add(NR, x, t0, g * (1 + min(0, pan)))

TL = 4096
def saw_table(f):
    ph = np.arange(TL) / TL; y = np.zeros(TL); h = 1
    while h * f < 6000 and h < 60:
        y += np.sin(2 * np.pi * h * ph) / h; h += 1
    return y / np.max(np.abs(y))
def strings(f, dur, a=1.4, r=1.8, seed=0):
    n = int(dur * SR); tt = np.arange(n) / SR; tab = saw_table(f); rs = np.random.default_rng(seed)
    out = np.zeros(n)
    for v in range(6):
        det = rs.uniform(-0.006, 0.006); vr = rs.uniform(4.6, 5.6); vp = rs.uniform(0, 6.28)
        fr = f * (1 + det) * (1 + 0.0035 * np.sin(2 * np.pi * vr * tt + vp) * np.minimum(1, tt / 1.2))
        ph = np.cumsum(fr) / SR + rs.uniform()
        out += tab[(ph * TL).astype(np.int64) % TL]
    e = np.minimum(1, tt / a) ** 1.6 * np.minimum(1, np.maximum(0, (dur - tt) / r)) ** 2
    return lowpass(out * e / 6, 2600)
def piano(f, dur=3.5):
    n = int(dur * SR); tt = np.arange(n) / SR; y = np.zeros(n)
    for h in range(1, 9):
        fh = f * h * np.sqrt(1 + 0.0004 * h * h)
        y += np.sin(2 * np.pi * fh * tt) * np.exp(-tt * (1.1 + 0.7 * h)) / h ** 1.2
    y += bandpass(rng.normal(0, 1, n), 1500, 6000) * np.exp(-tt * 90) * 0.15
    return y * np.minimum(1, tt * 400)
def taiko(g=1.0):
    d = 1.6; tt = np.arange(int(d * SR)) / SR
    body = np.sin(2 * np.pi * np.cumsum(48 + 70 * np.exp(-tt * 18)) / SR) * np.exp(-tt * 3.2)
    skin = lowpass(rng.normal(0, 1, len(tt)), 900) * np.exp(-tt * 22) * 0.6
    return (body + skin) * g
def frame_dum():
    tt = np.arange(int(0.45 * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(80 + 50 * np.exp(-tt * 30)) / SR) * np.exp(-tt * 9)
def frame_tek():
    x = bandpass(rng.normal(0, 1, int(0.07 * SR)), 2500, 7000); return x / np.max(np.abs(x)) * np.exp(-np.arange(len(x)) / SR * 55)
def impact():
    d = 3.5; tt = np.arange(int(d * SR)) / SR
    sub = np.sin(2 * np.pi * np.cumsum(32 + 90 * np.exp(-tt * 9)) / SR) * np.exp(-tt * 1.4)
    crash = bandpass(rng.normal(0, 1, len(tt)), 300, 5000) * np.exp(-tt * 3.5) * 0.35
    return sub + crash
def riser(d):
    n = int(d * SR); tt = np.arange(n) / SR; k = tt / d
    nz = rng.normal(0, 1, n); y = np.zeros(n); seg = int(0.25 * SR)
    for i in range(0, n, seg):
        lo = 300 + 3000 * k[i]; y[i:i + seg] = bandpass(nz[i:i + seg], lo, lo * 3)
    tone = np.sin(2 * np.pi * np.cumsum(110 * 2 ** (k * 2)) / SR) * 0.4
    return (y / np.max(np.abs(y)) + tone) * k ** 2.2

# --- harmony plan (D minor, cinematic i-VI-III-VII) ---
Dm = [50, 57, 62, 65]; Bb = [46, 53, 58, 62]; F_ = [41, 53, 57, 60]; C_ = [48, 55, 60, 64]; Gm = [43, 55, 58, 62]
plan = [  # (start, end, chord, level)
 (0.0, 5.0, Dm, 0.55), (5.0, 9.8, Bb, 0.6), (9.8, 12.3, C_, 0.7),
 (12.3, 19.0, Dm, 0.8), (19.0, 25.2, Bb, 0.8), (25.2, 29.8, F_, 0.85), (29.8, 34.2, C_, 0.9),
 (34.2, 39.4, Dm, 1.0), (39.4, 42.2, Bb, 1.0), (42.2, 46.8, F_, 1.05), (46.8, 52.0, C_, 1.15),
 (52.0, 58.2, Gm, 0.35), (58.2, 64.2, Bb, 0.5),
 (64.3, 65.7, Bb, 0.9), (65.7, 69.3, F_, 1.1), (69.3, 73.1, C_, 1.15), (73.1, T_ + 0.2, Dm, 0.75)]
for i, (t0, t1, ch, lv) in enumerate(plan):
    d = t1 - t0 + 1.6
    for j, m in enumerate(ch):
        y = strings(midi(m), d, a=0.9 if i else 0.05, r=1.6, seed=i * 10 + j)
        g = lv * (0.55 if j == 0 else 0.32)
        addst(y, t0 - 0.2, g, pan=(-0.35, 0.35, -0.2, 0.2)[j])
    if lv >= 0.8:
        addst(strings(midi(ch[0] - 12), d, 1.2, 1.6, seed=99 + i), t0 - 0.2, 0.45 * lv)
def motif(t0, notes, step, g=0.5):
    for k, m in enumerate(notes):
        if m: addst(piano(midi(m)), t0 + k * step, g, pan=0.15 * ((k % 3) - 1))
motif(0.35, [69, 74, 77, 76, 0, 74, 72, 74], 0.6, 0.42)               # hook
motif(5.2, [70, 0, 74, 0, 77, 0, 74, 0, 72], 0.55, 0.30)              # stakes
motif(52.3, [70, 0, 0, 69, 0, 0, 70, 0, 0, 72], 0.6, 0.30)            # twist, sparse
motif(65.8, [77, 81, 82, 81, 77, 0, 79, 81, 84, 0, 81, 77, 74], 0.46, 0.48)  # verdict swell
motif(73.3, [69, 74, 77, 76], 0.6, 0.36)                              # back into the hook (loop)
# --- percussion ---
addst(impact(), 0.0, 1.0)                                  # scroll-stopper on frame 1
addst(taiko(0.7), st[1] + 0.3, 1.0)
addst(riser(1.4), st[5] - 1.45, 0.35)                      # into DEEP SCAN
addst(impact() * 0.7, st[5] - 0.05, 1.0)
beat = 60 / 96
def kick():
    tt = np.arange(int(0.35 * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-tt * 35)) / SR) * np.exp(-tt * 10)
tb = A(6); k = 0
while tb < 51.8:     # soft electronic pulse through the scan
    bp = k % 8
    if bp in (0, 4) or (bp == 6 and tb > 34): addst(kick(), tb, 0.55 + (0.15 if tb > 34 else 0))
    if bp in (2, 6): addst(frame_tek(), tb, 0.14, pan=0.3)
    if bp % 2 == 1 and tb > 25: addst(frame_tek(), tb, 0.07, pan=-0.3)
    tb += beat / 2; k += 1
addst(taiko(0.9), A(14), 1.0)                              # step 4: the odds
addst(riser(2.0), st[21] + 0.6, 0.30)
addst(taiko(1.1), st[22] - 0.05, 1.0)                      # here's the strange part
for j in range(8): addst(frame_dum() * 0.8, st[22] + 1.4 + j * 0.85, 0.45)   # heartbeat pulse
t_wr = wt('wrong', st[27])
addst(riser(t_wr - 0.35 - st[26]), st[26], 0.4)
addst(lowpass(impact(), 160), t_wr - 0.02, 1.0)
addst(taiko(1.3), A(28), 1.0)                              # THE VERDICT
addst(taiko(0.9), st[32], 1.0)
musL, musR = NL, NR
gate = np.ones(N); i0, i1 = int((t_wr - 0.4) * SR), int((t_wr - 0.03) * SR); gate[i0:i1] = 0.03
gate = np.convolve(gate, np.ones(600) / 600, 'same')
musL *= gate; musR *= gate

def reverb_ir(seed, d=2.2):
    r_ = np.random.default_rng(seed); tt = np.arange(int(d * SR)) / SR
    return lowpass(r_.normal(0, 1, len(tt)), 6000) * np.exp(-tt * 3.0) * 0.02
def conv(x, ir):
    n = len(x) + len(ir); nf = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(ir, nf), nf)[:len(x)]
musL = musL + conv(musL, reverb_ir(1)) * 0.9; musR = musR + conv(musR, reverb_ir(2)) * 0.9
# ---------------- sfx ----------------
sfx = np.zeros(N)
def noise(d): return rng.normal(0, 1, int(d * SR))

def whoosh(d=0.6, lo=300, hi=3000, up=True):
    n = int(d * SR); x = noise(d); tt = np.arange(n) / SR
    y = bandpass(x, lo, hi)
    e = np.sin(np.pi * tt / d) ** 2 if up else np.exp(-tt * 6)
    return y * e / (np.max(np.abs(y)) + 1e-9)

def scan_sfx():
    d = 1.0; n = int(d * SR); tt = np.arange(n) / SR
    sweep = np.sin(2 * np.pi * (300 * tt + 900 * tt ** 2)) * np.exp(-tt * 2.5) * 0.35
    return whoosh(d, 800, 6000) * 0.8 + sweep

def thud():
    d = 0.5; tt = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * (40 + 80 * np.exp(-tt * 25)) * tt) * np.exp(-tt * 8) + bandpass(noise(d), 200, 2000) * np.exp(-tt * 30) * 0.5

def tick(f=2400):
    tt = np.arange(int(0.03 * SR)) / SR
    return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 180)

def pop():
    tt = np.arange(int(0.12 * SR)) / SR
    return np.sin(2 * np.pi * (500 + 900 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 30)

def chime(f=880):
    tt = np.arange(int(1.6 * SR)) / SR
    return sum(np.sin(2 * np.pi * f * k * tt) * np.exp(-tt * (2 + k)) / k for k in (1, 2, 3, 4.2)) * 0.6

def scribble(d=0.35):
    x = bandpass(noise(d), 1500, 5000); tt = np.arange(len(x)) / SR
    return x / np.max(np.abs(x)) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * tt)) * np.sin(np.pi * tt / d)

def projector(d):
    tt = np.arange(int(d * SR)) / SR
    clicks = (np.sin(2 * np.pi * 24 * tt) > 0.92).astype(float)
    y = bandpass(clicks * noise(d) * 3 + noise(d) * 0.15, 300, 5000)
    return y / (np.max(np.abs(y)) + 1e-9)

def water(d):
    y = lowpass(noise(d), 900); tt = np.arange(len(y)) / SR
    y *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * tt) ** 2
    return y / np.max(np.abs(y))

def pluck(f):
    tt = np.arange(int(0.5 * SR)) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 9)

st = R.st; A = R.A; wt = R.wt
def squelch():
    d = 0.22; tt = np.arange(int(d * SR)) / SR
    y = lowpass(noise(d), 700) * np.exp(-tt * 14) + np.sin(2 * np.pi * (120 + 200 * tt) * tt) * np.exp(-tt * 20) * 0.6
    return y / np.max(np.abs(y))
def rain(d):
    y = bandpass(noise(d), 1500, 8000); tt = np.arange(len(y)) / SR
    return y / np.max(np.abs(y)) * np.minimum(1, tt * 3) * np.minimum(1, (d - tt) * 3)
def blip(f=1800):
    tt = np.arange(int(0.07 * SR)) / SR
    return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 60)
def rattle(d=1.1):
    out = np.zeros(int(d * SR)); r_ = np.random.default_rng(7); t0 = 0.0
    while t0 < d - 0.05:
        x = bandpass(r_.normal(0, 1, int(0.03 * SR)), 1200, 6000) * np.exp(-np.arange(int(0.03 * SR)) / SR * 120)
        i = int(t0 * SR); out[i:i + len(x)] += x * (1 - t0 / d); t0 += 0.06 + 0.12 * t0 / d
    return out / np.max(np.abs(out))
add(sfx, chime(1320)[:int(0.9 * SR)], st[1] + 0.3, 0.12)                       # bubble appears
for k in range(8): add(sfx, pop(), A(2) + 0.1 + k * 0.17, 0.12)                # chat bubbles
add(sfx, thud() * 0.6, A(3) + 0.25, 0.35); add(sfx, scribble(0.3), A(3) + 0.95, 0.12)
for k in range(10): add(sfx, pop(), st[4] + k * 0.2, 0.14)                     # tokens one at a time
add(sfx, scan_sfx(), st[5] - 0.62, 0.4)
tc = wt('chopped', st[6])
add(sfx, whoosh(0.45, 2000, 9000), tc - 0.1, 0.22); add(sfx, thud() * 0.4, tc + 0.35, 0.3)
for k in range(8): add(sfx, blip(1500 + 120 * (k % 4)), A(8) + 0.3 + k * 0.12, 0.10)   # numbers stream
for k in range(6): add(sfx, blip(900 + 200 * k), st[11] + k * 0.12, 0.08)              # attention arcs
add(sfx, chime(990)[:int(1.0 * SR)], st[13], 0.14)                             # "flew"
add(sfx, pop(), st[17], 0.25); add(sfx, thud() * 0.5, st[18] + 0.1, 0.25)
add(sfx, pop(), A(19) + 0.55, 0.25)
for k in range(4): add(sfx, blip(1200), st[20] + k * 0.75, 0.12)
add(sfx, whoosh(1.6, 200, 2500), A(21) + 0.2, 0.15)                            # pages pour in
add(sfx, rattle(1.2), st[24] + 0.05, 0.22)                                     # dice
add(sfx, pop(), A(25) + 0.6, 0.2); add(sfx, pop(), A(25) + 1.0, 0.2)
add(sfx, thud(), t_wr - 0.05, 0.5)                                             # WRONG stamp
add(sfx, chime(660), A(28), 0.3)
for k in range(4): add(sfx, pop(), st[31] + 0.3 + k * 0.25, 0.18)              # check marks
for (t0, fn, whip) in R.SH:
    if whip: add(sfx, whoosh(0.32, 500, 6000), t0 - 0.12, 0.28)
add(sfx, thud() * 0.5, T_END - 2.0, 0.35)

# ---------------- voice ----------------
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{B}/vo.wav', '-ar', str(SR), f'{B}/vo48.wav'], check=True)
vo, _ = sf.read(f'{B}/vo48.wav'); vo = vo if vo.ndim == 1 else vo.mean(1)
voice = np.zeros(N); voice[:len(vo)] = vo[:N]
voice = voice + 0.18 * lowpass(voice, 300) + 0.15 * bandpass(voice, 2500, 6500)   # warmth + presence
# compressor (ratio 3:1, fast)
lvl = np.sqrt(np.convolve(voice ** 2, np.ones(480) / 480, 'same')) + 1e-6
thr = np.percentile(lvl[lvl > 0.01], 60)
gain = np.where(lvl > thr, (thr / lvl) ** (1 - 1 / 3), 1.0)
gain = np.convolve(gain, np.ones(240) / 240, 'same')
voice = voice * gain
voice /= np.max(np.abs(voice))
vrev_l = conv(voice, reverb_ir(3, 0.6)) * 0.12; vrev_r = conv(voice, reverb_ir(4, 0.6)) * 0.12   # small room
# ---------------- mix ----------------
active = np.abs(voice) > 0.02
venv = np.convolve(np.abs(voice), np.ones(int(0.12 * SR)) / int(0.12 * SR), 'same')
duck = 1 - 0.55 * np.clip(venv / (np.max(venv) * 0.2), 0, 1)
duck = np.convolve(duck, np.ones(int(0.08 * SR)) / int(0.08 * SR), 'same')
rms = lambda x: np.sqrt(np.mean(x ** 2))
vr = rms(voice[active]); mr = rms(np.concatenate([musL, musR]))
mg = vr / mr * 10 ** (-9 / 20)      # music sits ~9 dB under the voice before ducking
sg = vr / (rms(sfx[np.abs(sfx) > 1e-4]) + 1e-9) * 10 ** (-12 / 20)
L_ = voice + vrev_l + musL * mg * duck + sfx * sg
R_ = voice + vrev_r + musR * mg * duck + sfx * sg
n_ = int(T_END * SR); L_, R_ = L_[:n_], R_[:n_]
fade = int(0.04 * SR); L_[-fade:] *= np.linspace(1, 0, fade); R_[-fade:] *= np.linspace(1, 0, fade)
pk = max(np.max(np.abs(L_)), np.max(np.abs(R_))) * 1.05
sf.write(f'{B}/mix_raw.wav', np.stack([L_, R_], 1) / pk, SR)
sf.write(f'{B}/stem_music_sfx.wav', np.stack([(musL * mg * duck + sfx * sg)[:n_], (musR * mg * duck + sfx * sg)[:n_]], 1) / pk, SR)
d_db = 20 * np.log10(rms((musL * mg * duck)[:n_][active[:n_]]) / vr)
print('music under voice (dB):', round(d_db, 1))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{B}/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.0:LRA=11', '-ar', str(SR), f'{B}/mix.wav'], check=True)
print('audio ok', T_END)
