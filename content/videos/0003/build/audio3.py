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
    if i >= len(buf): return
    x = x[:len(buf) - i]; buf[i:i + len(x)] += x * g

# ---------------- music ----------------
def note(f, dur, detune=0.004):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for d in (-detune, detune):
        for h in range(1, 9):
            y += np.sin(2 * np.pi * f * (1 + d) * h * t + h) / h
    return y

def midi(m): return 440 * 2 ** ((m - 69) / 12)

def pluck(f, d=0.9):
    tt = np.arange(int(d * SR)) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(4 * np.pi * f * tt) + 0.25 * np.sin(6 * np.pi * f * tt)) * np.exp(-tt * 5)

music = np.zeros(N)
BPM = 80; beat = 60 / BPM; bar = 4 * beat
chords = [[50, 53, 57, 62], [46, 50, 53, 58], [48, 52, 55, 60], [45, 48, 52, 57]]  # Dm Bb C Am
t = 2.0; ci = 0
while t < T_END - 2.6:
    ch = chords[ci % 4]; dur = bar * 2 + 0.6
    y = sum(note(midi(m), dur) for m in ch[1:]) * 0.16 + note(midi(ch[0] - 12), dur) * 0.33
    y *= env(len(y), 0.9, 1.0)
    add(music, y, t)
    # lyre-like plucks over each chord (old-world colour)
    if 19.0 < t < 66.0:
        pat = [ch[0] + 12, ch[2] + 12, ch[1] + 12, ch[3] + 12, ch[2] + 12, ch[1] + 12, ch[0] + 12, ch[2]]
        for k, m in enumerate(pat * 2):
            add(music, pluck(midi(m)), t + k * beat / 2, 0.10)
    t += bar * 2; ci += 1
music = lowpass(music, 1600)
music *= 0.8 + 0.2 * np.sin(2 * np.pi * t_all / (bar * 2))
drone = (np.sin(2 * np.pi * midi(38) * t_all) + 0.5 * np.sin(2 * np.pi * midi(45) * t_all)) * 0.25
drone *= np.clip(1 - np.abs(t_all - 1.8) / 2.4, 0, 1) + np.clip((t_all - (T_END - 3.6)) / 3.6, 0, 1)
music += drone
kick_t = np.arange(int(0.35 * SR)) / SR
kick = np.sin(2 * np.pi * (48 + 60 * np.exp(-kick_t * 30)) * kick_t) * np.exp(-kick_t * 9)
hat = bandpass(rng.normal(0, 1, int(0.06 * SR)), 6000, 12000) * np.exp(-np.arange(int(0.06 * SR)) / SR * 70)
tb = R.A(10)
while tb < 65.0:
    add(music, kick, tb, 0.5)
    add(music, hat, tb + beat / 2, 0.09)
    tb += beat
music /= np.max(np.abs(music)) + 1e-9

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

# ---------------- voice + mix ----------------
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{B}/vo.wav', '-ar', str(SR), f'{B}/vo48.wav'], check=True)
vo, _ = sf.read(f'{B}/vo48.wav'); vo = vo if vo.ndim == 1 else vo.mean(1)
voice = np.zeros(N); voice[:len(vo)] = vo[:N]
# gentle warmth: tiny low-mid lift (sum of lowpassed copy)
voice = voice + 0.15 * lowpass(voice, 350)
venv = np.convolve(np.abs(voice), np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
duck = 1 - 0.45 * np.clip(venv / (np.max(venv) * 0.25), 0, 1)
mix = voice * 1.0 + music * 0.11 * duck + sfx * 0.9
mix = mix[:int(T_END * SR)]
fade = int(0.04 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
mix /= np.max(np.abs(mix)) * 1.05
stereo = np.stack([mix, mix], 1)
sf.write(f'{B}/mix_raw.wav', stereo, SR)
# stems for later (owner's own voice can replace vo)
sf.write(f'{B}/stem_music_sfx.wav', np.stack([(music * 0.11 * duck + sfx * 0.9)[:int(T_END * SR)]] * 2, 1) / (np.max(np.abs(mix)) * 1.05 + 1e-9), SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{B}/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', str(SR), f'{B}/mix.wav'], check=True)
print('audio ok', T_END)
