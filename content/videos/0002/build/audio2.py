"""Original music bed + sound effects + voice mix for #0002 (all generated here, no samples)."""
import numpy as np, soundfile as sf, subprocess, os, math
import render2 as R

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

music = np.zeros(N)
BPM = 84; beat = 60 / BPM; bar = 4 * beat
chords = [[52, 55, 59, 64], [48, 52, 55, 60], [55, 59, 62, 67], [50, 54, 57, 62]]  # Em C G D
t = 3.2; ci = 0
while t < T_END - 3.4:
    ch = chords[ci % 4]; dur = bar * 2 + 0.6
    y = sum(note(midi(m), dur) for m in ch[1:]) * 0.18 + note(midi(ch[0] - 12), dur) * 0.35
    y *= env(len(y), 0.9, 1.0)
    add(music, y, t)
    t += bar * 2; ci += 1
music = lowpass(music, 1400)
# slow "breathing" filter swell
music *= 0.75 + 0.25 * np.sin(2 * np.pi * t_all / (bar * 2))
# low drone under the sepia opening + ending
drone = (np.sin(2 * np.pi * midi(38) * t_all) + 0.5 * np.sin(2 * np.pi * midi(45) * t_all)) * 0.25
drone *= np.clip(1 - np.abs(t_all - 1.6) / 2.0, 0, 1) + np.clip((t_all - (T_END - 3.6)) / 3.6, 0, 1)
music += drone
# soft pulse (kick) + hats through the scan and twist
kick_t = np.arange(int(0.35 * SR)) / SR
kick = np.sin(2 * np.pi * (48 + 60 * np.exp(-kick_t * 30)) * kick_t) * np.exp(-kick_t * 9)
hat = bandpass(rng.normal(0, 1, int(0.06 * SR)), 6000, 12000) * np.exp(-np.arange(int(0.06 * SR)) / SR * 70)
tb = 11.1
while tb < 65.5:
    add(music, kick, tb, 0.55)
    add(music, hat, tb + beat / 2, 0.10)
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

st = R.st
import soundfile as _sf
vo_ref, _vsr = _sf.read(f"{B}/vo.wav"); vo_ref = np.interp(np.arange(int(len(vo_ref) * SR / _vsr)) / SR, np.arange(len(vo_ref)) / _vsr, vo_ref)
def heartbeat():
    tt = np.arange(int(0.5 * SR)) / SR
    b = np.sin(2 * np.pi * 50 * tt) * np.exp(-tt * 18)
    return b + np.concatenate([np.zeros(int(0.18 * SR)), b[:-int(0.18 * SR)]]) * 0.7
def beep(f=1000, d=0.14):
    tt = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * f * tt) * np.minimum(1, (d - tt) * 60) * np.minimum(1, tt * 400)
def crack():
    d = 0.4; tt = np.arange(int(d * SR)) / SR
    return bandpass(noise(d), 1500, 9000) * np.exp(-tt * 14) * 1.2 + thud() [:int(d * SR)] * 0.6
def buzz(d):
    tt = np.arange(int(d * SR)) / SR
    f = 230 + 12 * np.sin(2 * np.pi * 3 * tt)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5
    y = lowpass(y, 2500) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt) ** 2)
    return y / np.max(np.abs(y))
def warp(d):
    tt = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * (300 + 120 * np.sin(2 * np.pi * 0.8 * tt)) * tt) * np.sin(np.pi * tt / d) * 0.6
for k in range(2): add(sfx, tick(1200), 0.2 + k * 0.85, 0.35)
add(sfx, beep(1000), st[1] + 0.15, 0.25)
add(sfx, whoosh(0.8, 300, 4000), R.A(2), 0.25)
add(sfx, thud() * 0.7, st[3] - 0.1, 0.5)
add(sfx, scribble(0.35), st[4], 0.18)
add(sfx, crack(), st[5] + 0.4, 0.55)
add(sfx, scan_sfx(), R.A(6), 0.55)
add(sfx, scan_sfx(), R.A(7) + 0.05, 0.35)
for k in range(10): add(sfx, tick(2200), R.A(7) + 1.0 + k * 0.16, 0.15)
add(sfx, beep(1400, 0.1), st[10], 0.22); add(sfx, beep(1400, 0.1), st[10] + 0.18, 0.22)
tb2 = R.A(11) + 0.2
while tb2 < R.t_black:
    add(sfx, heartbeat(), tb2, 0.55); tb2 += 0.9
add(sfx, whoosh(0.4, 800, 6000), R.t_black + 1.0, 0.4)   # eyes snap open
add(sfx, chime(1320)[:int(0.4 * SR)], st[14], 0.15)
tb3 = st[16] + 0.6
while tb3 < st[18] - 0.2:
    add(sfx, kick * 0.8, tb3, 0.35); tb3 += 0.42
for k in range(3): add(sfx, beep(880, 0.12), st[18] + k * 0.3, 0.25)
add(sfx, warp(3.2), R.A(19), 0.30)
for k in range(12): add(sfx, tick(2800), st[21] + k * 0.07, 0.15)
for k in range(10): add(sfx, bandpass(noise(0.08), 2000, 7000) * np.exp(-np.arange(int(0.08 * SR)) / SR * 40), R.A(22) + 0.6 + k * 0.34, 0.18)
add(sfx, scribble(0.3), st[23] + 0.2, 0.12); add(sfx, scribble(0.3), st[23] + 0.6, 0.12)
add(sfx, chime(523), st[24] + 0.1, 0.18)
add(sfx, buzz(st[30] - R.A(25)) * (1 - 0.8 * np.clip(np.convolve(np.abs(np.interp(np.arange(int((st[30] - R.A(25)) * SR)) / SR + R.A(25), np.arange(len(vo_ref)) / SR, vo_ref)), np.ones(4800) / 4800, "same") * 12, 0, 1)), R.A(25), 0.02)
add(sfx, scan_sfx(), st[27] - 0.3, 0.35)
add(sfx, pop(), R.wt('survived', st[29]) + 0.15, 0.3)
add(sfx, chime(392)[:int(0.8 * SR)], st[30], 0.2)
add(sfx, chime(660), R.A(32), 0.30)
add(sfx, tick(1800), R.A(35) + 0.5, 0.35)
for (t0, fn, whip) in R.SH:
    if whip: add(sfx, whoosh(0.32, 500, 6000), t0 - 0.12, 0.30)
for k in range(3): add(sfx, tick(1200), R.T_END - 2.6 + k * 0.85, 0.3)
add(sfx, thud() * 0.5, T_END - 2.0, 0.35)
# silence the music during the microsleep blackout
gate = np.ones(N); i0, i1 = int(R.t_black * SR), int((R.t_black + 1.0) * SR); gate[i0:i1] = 0.0
music *= np.convolve(gate, np.ones(2400) / 2400, 'same')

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
