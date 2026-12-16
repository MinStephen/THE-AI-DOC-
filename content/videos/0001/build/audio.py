"""Original music bed + sound effects + voice mix for #0001 (all generated here, no samples)."""
import numpy as np, soundfile as sf, subprocess, os, math
import render as R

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
chords = [[50, 53, 57, 62], [46, 50, 53, 58], [53, 57, 60, 65], [48, 52, 55, 60]]  # Dm Bb F C
t = 4.3; ci = 0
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
drone *= np.clip(1 - np.abs(t_all - 2.2) / 2.4, 0, 1) + np.clip((t_all - (T_END - 3.6)) / 3.6, 0, 1)
music += drone
# soft pulse (kick) + hats through the scan and twist
kick_t = np.arange(int(0.35 * SR)) / SR
kick = np.sin(2 * np.pi * (48 + 60 * np.exp(-kick_t * 30)) * kick_t) * np.exp(-kick_t * 9)
hat = bandpass(rng.normal(0, 1, int(0.06 * SR)), 6000, 12000) * np.exp(-np.arange(int(0.06 * SR)) / SR * 70)
tb = 15.7
while tb < 64.5:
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

add(sfx, projector(2.45) * np.linspace(1, 0.7, int(2.45 * SR)), 0.0, 0.10)
add(sfx, thud(), 2.40, 0.65)                     # freeze + MYTH stamp
add(sfx, whoosh(0.7, 200, 4000), 3.85, 0.45)     # film burn
for k in range(14): add(sfx, tick(2600), 4.6 + k * 0.19 * (1 + k * 0.03), 0.22)   # counter
add(sfx, thud() * 0.6, R.A(3) + 0.75, 0.55)      # seesaw clunk
add(sfx, scribble(), R.w_iron + 0.35, 0.18); add(sfx, scribble(), R.w_pull + 0.25, 0.18)
for w in (R.w_rope, R.w_cop, R.w_mus): add(sfx, pop(), w - 0.05, 0.35)
add(sfx, whoosh(1.1, 300, 5000), R.A(7) - 0.3, 0.35)   # riser into SO HOW
add(sfx, scan_sfx(), R.A(8), 0.55)                     # DEEP SCAN (host)
add(sfx, scan_sfx(), R.A(9) + 0.1, 0.40)               # pyramid scan
add(sfx, scribble(0.5), R.A(9) + 2.3, 0.12)
add(sfx, bandpass(noise(0.9), 2000, 7000) * np.exp(-np.arange(int(0.9 * SR)) / SR * 4), R.A(10) + 2.85, 0.10)  # paper
add(sfx, water(3.6), R.A(12), 0.10)
add(sfx, whoosh(0.8, 300, 3000), R.A(13) + 0.2, 0.25)  # map line draws
add(sfx, lowpass(noise(2.2), 700) * 0.6, R.A(14), 0.12)  # sand scrape
add(sfx, water(1.4) * 0.8, R.A(15) + 0.9, 0.08)
add(sfx, scribble(0.5), R.A(15) + 1.0, 0.12)
add(sfx, pop(), R.A(16) + 1.6, 0.25)
for w in (R.w_str, R.w_zig, R.w_wrap): add(sfx, whoosh(0.35, 600, 5000), w - 0.1, 0.25)
add(sfx, thud(), R.A(21) + 0.3, 0.55)                 # MYTH stamp returns
for w in (R.w_bak, R.w_beer, R.w_bones): add(sfx, chime(1320)[:int(0.4 * SR)], w - 0.05, 0.18)
add(sfx, pop(), R.w_paid, 0.35)
add(sfx, scribble(0.6), R.w_tombs, 0.12)
add(sfx, scan_sfx(), R.A(26) + 0.2, 0.40)             # scan into the chamber
add(sfx, pluck(660), R.w_friends + 0.55, 0.30); add(sfx, pluck(990), R.w_friends + 0.68, 0.25)  # the double-take
add(sfx, chime(660), R.A(28), 0.30)                   # THE VERDICT
add(sfx, scribble(0.3), R.w_al + 0.25, 0.12); add(sfx, scribble(0.3), R.w_sl + 0.25, 0.12)
for w in (R.w_boats, R.w_wet, R.w_fed): add(sfx, tick(1800), w - 0.05, 0.4)
# whip cuts
for (t0, fn, whip) in R.SH:
    if whip: add(sfx, whoosh(0.32, 500, 6000), t0 - 0.12, 0.30)
d_end = T_END - (R.t_loop0 + 0.3)
add(sfx, projector(d_end) * np.linspace(0, 1, int(d_end * SR)), R.t_loop0 + 0.3, 0.10)
add(sfx, thud() * 0.5, T_END - 2.0, 0.35)             # VERIFIED stamp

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
