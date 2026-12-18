"""Original music bed + sound effects + voice mix for #0003 (all generated here, no samples)."""
import numpy as np, soundfile as sf, subprocess, os, math
import render3 as R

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
 (0.0, 5.3, Dm, 0.55), (5.3, 11.5, Bb, 0.6), (11.5, 15.2, F_, 0.65), (15.2, 19.3, C_, 0.75),
 (19.3, 26.0, Dm, 0.8), (26.0, 33.0, Bb, 0.85), (33.0, 39.3, F_, 0.85), (39.3, 41.2, C_, 0.9),
 (41.2, 46.1, Dm, 1.15), (46.1, 52.2, Bb, 1.0),
 (52.2, 55.8, Gm, 0.35), (55.8, 62.3, Bb, 0.5),
 (62.6, 65.6, F_, 0.7), (65.6, 68.5, Bb, 1.15), (68.5, 71.7, C_, 1.2), (71.7, T_ + 0.2, Dm, 0.75)]
for i, (t0, t1, ch, lv) in enumerate(plan):
    d = t1 - t0 + 1.6
    for j, m in enumerate(ch):
        y = strings(midi(m), d, a=0.9 if i else 0.05, r=1.6, seed=i * 10 + j)
        g = lv * (0.55 if j == 0 else 0.32)
        addst(y, t0 - 0.2, g, pan=(-0.35, 0.35, -0.2, 0.2)[j])
    if lv >= 0.8:  # cellos/basses an octave down when it gets big
        addst(strings(midi(ch[0] - 12), d, 1.2, 1.6, seed=99 + i), t0 - 0.2, 0.45 * lv)
# --- piano motif: hook, breathing moments, verdict ---
def motif(t0, notes, step, g=0.5):
    for k, m in enumerate(notes):
        if m: addst(piano(midi(m)), t0 + k * step, g, pan=0.15 * ((k % 3) - 1))
motif(0.35, [69, 74, 77, 76, 0, 74, 72, 74], 0.62, 0.42)            # hook (A D F E . D C D)
motif(5.4, [70, 0, 74, 0, 77, 0, 74, 0, 72, 0, 69], 0.55, 0.30)     # stakes
motif(28.9, [74, 77, 81, 0, 79, 77], 0.42, 0.22)                    # "feeds people... like him"
motif(56.0, [70, 0, 0, 69, 0, 0, 70, 0, 0, 72], 0.62, 0.30)         # tension, sparse
motif(65.6, [77, 81, 82, 81, 77, 0, 79, 81, 84, 0, 81, 77, 74], 0.46, 0.48)  # verdict swell
motif(72.0, [69, 74, 77, 76], 0.62, 0.36)                           # back into the hook (loop)
# --- percussion ---
addst(impact(), 0.0, 1.0)                                # scroll-stopper on frame 1
addst(taiko(0.8), st[1] + 0.35, 1.0)                     # ghost city appears
addst(taiko(0.6), A(7), 1.0)                             # URUK
addst(riser(1.4), st[9] - 1.45, 0.35)                    # into DEEP SCAN
addst(impact() * 0.7, st[9] - 0.05, 1.0)
beat = 60 / 76
tb = A(10); k = 0
while tb < 52.0:     # ancient frame-drum groove through the scan
    bp = k % 8
    if bp in (0, 3, 6): addst(frame_dum(), tb, 0.55 + (0.2 if tb > 39 else 0))
    if bp in (2, 5, 7): addst(frame_tek(), tb, 0.16, pan=0.3)
    if bp in (1, 4) and tb > 33: addst(frame_tek(), tb, 0.10, pan=-0.3)
    tb += beat / 2; k += 1
addst(riser(2.2), st[20] - 2.2, 0.35)
addst(taiko(1.2), st[20] + 0.1, 1.0); addst(taiko(0.8), st[20] + 0.1 + beat, 1.0)   # "stack millions" reveal
addst(lowpass(taiko(0.6), 300), st[24] + 0.9, 1.0)
# twist: heartbeat-like pulse, long riser, then a hard silence and a hit on "receipts"
t_rec = st[29]
for j in range(8): addst(frame_dum() * 0.8, st[25] + 0.2 + j * 0.85, 0.5)
addst(riser(t_rec - 0.35 - st[27]), st[27], 0.45)
addst(lowpass(impact(), 160), t_rec - 0.02, 1.0)
addst(taiko(1.3), A(31), 1.0)                              # THE VERDICT
addst(taiko(0.9), st[33], 1.0); addst(taiko(1.0), wt('bookkeeping', st[34]), 1.0)
musL, musR = NL, NR
# silence gap right before "It's receipts"
gate = np.ones(N); i0, i1 = int((t_rec - 0.38) * SR), int((t_rec - 0.03) * SR); gate[i0:i1] = 0.03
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
# mud stomps under hook + loop end (person bob period = pi/5 s)
for t0, t1, g in ((0.0, A(2), 0.35), (R.t_loop0 + 0.6, T_END, 0.25)):
    k0 = int(np.ceil(t0 * 5 / np.pi)); k1 = int(t1 * 5 / np.pi)
    for k in range(k0, k1 + 1): add(sfx, squelch(), k * np.pi / 5, g)
add(sfx, chime(1320)[:int(0.9 * SR)], st[1] + 0.4, 0.14)
add(sfx, scribble(0.9), A(2) + 0.05, 0.12)
add(sfx, thud() * 0.6, st[3] + 0.3, 0.4); add(sfx, scribble(0.25), st[3] + 0.3, 0.12)
add(sfx, thud() * 0.6, st[4] + 0.25, 0.4); add(sfx, scribble(0.25), st[4] + 0.25, 0.12)
add(sfx, pop(), st[6] + 0.2, 0.3)
for k in range(16): add(sfx, tick(900 + 60 * (k % 5)), A(7) + 0.1 + k * 0.1, 0.14)
add(sfx, scan_sfx(), st[9] - 0.62, 0.4)
add(sfx, water(st[14] - st[11]), st[11], 0.09)
tb = wt('barley', st[12])
for k in range(7): add(sfx, pop(), tb + 1.0 + k * 0.12, 0.16)
add(sfx, scribble(0.45), wt('him', st[14]), 0.15)
add(sfx, squelch(), st[16] + 0.3, 0.3); add(sfx, squelch(), st[16] + 0.8, 0.3)
add(sfx, thud(), st[17] + 0.4, 0.45)
add(sfx, chime(880)[:int(1.0 * SR)], wt('sun', st[18]), 0.16)
for k in range(8): add(sfx, tick(700), A(19) + k * 0.18 + 0.1, 0.25)
add(sfx, thud() * 0.8, st[20] + 0.1, 0.5)
add(sfx, whoosh(1.2, 200, 2500), st[20] + 0.1, 0.18)
add(sfx, scan_sfx(), A(22), 0.4)
add(sfx, rain(A(25) - wt('rain', st[24])), wt('rain', st[24]), 0.07)
add(sfx, pop(), wt('beer', st[26]), 0.3); add(sfx, pop(), wt('beer', st[26]) + 0.12, 0.25)
for k in range(6):
    for j in range(3): add(sfx, tick(600), A(27) + 0.25 + k * 0.4 + j * 0.22 - 0.2, 0.3)
add(sfx, thud(), wt('receipts', st[29]) - 0.05, 0.55)
add(sfx, scribble(0.3), wt('poetry', st[28]) + 0.5, 0.14)
add(sfx, chime(660), A(31), 0.3)
for tt_ in (A(33), wt('grain', st[33]), wt('bookkeeping', st[34])): add(sfx, pop(), tt_, 0.25)
for (t0, fn, whip) in R.SH:
    if whip: add(sfx, whoosh(0.32, 500, 6000), t0 - 0.12, 0.30)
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
