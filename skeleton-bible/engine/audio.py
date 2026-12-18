import json, numpy as np, wave
from scipy.signal import butter, sosfilt
SR = 48000
P = json.load(open('plan.json')); V = json.load(open('vo.json'))
END = P['end']; N = int(SR * END) + SR
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR
music = np.zeros((N, 2)); sfx = np.zeros((N, 2))

def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def add(buf, t0, x, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    x = x[: N - i]
    if x.ndim == 1:
        l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
        buf[i:i + len(x), 0] += x * gain * l * 1.41; buf[i:i + len(x), 1] += x * gain * r * 1.41
    else:
        buf[i:i + len(x)] += x * gain
def env(n, a, r, sus=None):
    e = np.ones(n); A = int(a * SR); R = int(r * SR)
    if A: e[:A] = np.linspace(0, 1, A)
    if R: e[-R:] *= np.linspace(1, 0, R)
    return e
def saw(f, dur, det=0.0):
    t = np.arange(int(dur * SR)) / SR
    ph = (f * (1 + det)) * t
    return 2 * (ph - np.floor(ph + 0.5))
def noise(dur): return rng.standard_normal(int(dur * SR))
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- music ----------
def pad(notes, t0, dur, gain, bright=1400, a=1.2, r=1.5):
    x = np.zeros(int(dur * SR))
    for m in notes:
        for d in (-0.004, 0, 0.005):
            x += saw(midi(m), dur, d)
    x = lp(x, bright, 2) * env(len(x), a, r) / (len(notes) * 3)
    add(music, t0, x, gain, 0.0)
def choir(notes, t0, dur, gain, a=0.8, r=1.2):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in notes:
        for d in (-0.006, 0.0, 0.007):
            vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t + m)
            ph = np.cumsum(midi(m) * (1 + d) * vib) / SR
            x += 2 * (ph - np.floor(ph + 0.5))
    y = bp(x, 650, 950) * 1.0 + bp(x, 1000, 1300) * 0.6 + bp(x, 2600, 3200) * 0.25
    y = y * env(n, a, r) / (len(notes) * 3)
    add(music, t0, y, gain, 0.0)
def drum(t0, f0=95, f1=50, dec=0.35, gain=0.6, click=0.3):
    n = int((dec * 4) * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 18); ph = np.cumsum(f) / SR
    x = np.sin(2 * np.pi * ph) * np.exp(-t / dec) + click * lp(noise(n / SR), 2500) * np.exp(-t * 60)
    add(music, t0, x, gain)
def flute(m, t0, dur, gain=0.18):
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1 + 0.008 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t / 0.4, 0, 1)
    ph = np.cumsum(midi(m) * vib) / SR
    x = np.sin(2 * np.pi * ph) + 0.25 * np.sin(4 * np.pi * ph) + 0.1 * np.sin(6 * np.pi * ph)
    x += 0.05 * bp(noise(dur), 800, 4000)
    add(music, t0, x * env(n, 0.12, 0.3), gain, -0.2)

SIL0, SIL1 = 36.25, 36.85
# drone D2+A2, swelling
for t0, t1 in [(0.2, SIL0)]:
    d = t1 - t0
    x = (saw(midi(38), d) + saw(midi(38), d, 0.003) + 0.7 * saw(midi(45), d) + 0.5 * saw(midi(26), d)) / 3
    x = lp(x, 380, 2) * env(len(x), 2.0, 0.08) * (0.6 + 0.4 * np.clip(np.arange(len(x)) / SR / 30, 0, 1))
    add(music, t0, x, 0.35)
# minor strings through the story
pad([50, 53, 57], 3.0, 9.6, 0.22)            # Dm
pad([46, 50, 53], 12.5, 7.4, 0.24)           # Bb
pad([48, 52, 55, 60], 19.8, 5.6, 0.26)       # C
pad([50, 53, 57, 62], 25.3, 11.0, 0.3, bright=1800, r=0.06)  # Dm storm, hard stop for silence
# duduk melody (D harmonic minor)
for m, t0, du in [(62, 3.4, 1.0), (63, 4.4, 0.5), (62, 4.9, 1.4), (60, 7.6, 0.8), (62, 8.4, 0.6), (65, 9.0, 1.6), (63, 10.8, 0.6), (62, 11.4, 1.2),
                  (69, 14.0, 0.8), (67, 14.8, 0.5), (65, 15.3, 0.6), (64, 15.9, 1.2), (62, 17.2, 1.8)]:
    flute(m, t0, du)
# drums
beat = 0.6
for k in range(int((19.85 - 12.6) / beat)): drum(12.6 + k * beat, gain=0.35)
for k in range(int((SIL0 - 19.85) / (beat / 2))):
    tt = 19.85 + k * beat / 2
    drum(tt, gain=0.28 if k % 2 else 0.45)
    if k % 4 == 0: drum(tt, 70, 38, 0.6, 0.8, 0.15)
# choir hits & swells
choir([50, 57, 62, 65], 0.0, 1.6, 0.9, a=0.01, r=1.2)      # audio logo choir hit
choir([50, 57, 62, 65], 27.4, 3.0, 0.7, a=0.05, r=1.5)      # door
choir([50, 53, 57, 62], 31.0, 5.2, 0.55, a=1.0, r=0.06)     # storm
# after silence: soft minor then warm major for the rainbow
pad([50, 53, 57], SIL1, 6.5, 0.18, bright=900, a=0.6)
pad([50, 54, 57], 43.3, 2.2, 0.22, bright=1600, a=0.8)          # D major
pad([55, 59, 62], 45.2, 2.3, 0.26, bright=1800, a=0.3)          # G
pad([57, 61, 64], 47.4, 2.0, 0.26, bright=1800, a=0.3)          # A
pad([50, 54, 57, 62], 49.3, END - 49.3, 0.26, bright=1600, a=0.3, r=2.5)  # D
choir([62, 66, 69, 74], 45.2, 4.4, 0.6, a=0.4, r=1.0)
choir([50, 57, 62, 66], 49.3, END - 49.3, 0.45, a=0.6, r=2.5)
for m, t0, du in [(69, 43.6, 0.9), (71, 44.5, 0.6), (73, 45.1, 1.2), (74, 46.4, 2.2), (73, 49.6, 0.8), (69, 50.5, 2.5)]:
    flute(m, t0, du, 0.14)

# ---------- sfx ----------
def thunder(t0, gain=0.9, pan=0.0):
    d = 4.0; n = int(d * SR); t = np.arange(n) / SR
    crack = hp(noise(d), 800) * np.exp(-t * 14) * 0.9
    rum = lp(noise(d), 160, 4) * (np.exp(-t / 1.4)) * (1 + 0.6 * np.sin(2 * np.pi * 1.7 * t + rng.random() * 6)) * 9
    add(sfx, t0, (crack + rum) * env(n, 0.005, 0.8), gain, pan)
def whoosh(t0, d=0.6, gain=0.6):
    n = int(d * SR); x = noise(d); t = np.arange(n) / SR
    out = np.zeros(n); seg = n // 12
    for k in range(12):
        f = 300 + 3500 * np.sin(np.pi * (k + 0.5) / 12)
        a, b = k * seg, (k + 1) * seg
        out[a:b] = bp(x, f * 0.7, f * 1.3)[a:b]
    add(sfx, t0, out * np.sin(np.pi * t / d) ** 2 * 2.5, gain)
def boom(t0, f0=70, f1=32, d=2.0, gain=0.9):
    n = int(d * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 6); ph = np.cumsum(f) / SR
    x = np.sin(2 * np.pi * ph) * np.exp(-t / 0.7) + 0.5 * lp(noise(d), 300) * np.exp(-t * 5) * 3
    add(sfx, t0, x, gain)
def thunk(t0, gain=0.35, pan=0.0):
    d = 0.25; n = int(d * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 170 * t) * np.exp(-t * 30) + 0.6 * bp(noise(d), 1500, 5000) * np.exp(-t * 90)
    add(sfx, t0, x, gain, pan)
def bed(t0, t1, lo, hi, gain, fade=0.6, mod=0.0):
    d = t1 - t0; n = int(d * SR); t = np.arange(n) / SR
    x = bp(noise(d), lo, hi) * env(n, fade, fade) * (1 + mod * np.sin(2 * np.pi * 0.23 * t))
    add(sfx, t0, x, gain)
# audio logo: bone rattle + deep boom
for k in range(14):
    tt = 0.02 + k * 0.045 + rng.random() * 0.02
    d = 0.03; n = int(d * SR); tk = np.arange(n) / SR
    add(sfx, tt, bp(noise(d), 1800, 6500) * np.exp(-tk * 160) * 2.2, 0.8, rng.uniform(-0.6, 0.6))
boom(0.05, 60, 30, 2.2, 1.0)
for tt in (0.9, 2.8, 4.2): thunder(tt, 0.8, rng.uniform(-0.4, 0.4))
bed(0.2, 12.6, 150, 900, 0.10, 1.0, 0.5)              # wind on the hill
bed(5.16, 7.38, 300, 2500, 0.10, 0.2, 0.8)            # crowd noise
for k in range(10): add(sfx, 5.3 + k * 0.2, bp(noise(0.25), 400, 1600) * np.hanning(int(0.25 * SR)) * 1.5, 0.25, rng.uniform(-0.7, 0.7))
whoosh(12.4, 0.5); whoosh(19.7, 0.45, 0.8); whoosh(45.05, 0.7, 0.8)
for n_ in range(12): thunk(16.38 + n_ * 0.3, 0.32, rng.uniform(-0.5, 0.5))
bed(12.6, 23.6, 200, 1200, 0.07, 0.8, 0.4)            # desert wind
for k in range(26): add(sfx, 19.9 + k * 0.14 + rng.random() * 0.05, lp(noise(0.12), 200) * np.hanning(int(0.12 * SR)) * 6, 0.25)  # hooves
# elephant trumpet & sheep baa
d = 0.9; n = int(d * SR); tk = np.arange(n) / SR; f = 420 + 260 * np.sin(np.pi * tk / d); ph = np.cumsum(f) / SR
add(sfx, 20.6, bp(2 * (ph - np.floor(ph + 0.5)), 500, 2500) * env(n, 0.05, 0.3) * 0.8, 0.35, 0.3)
for tt in (23.9, 24.6):
    d = 0.6; n = int(d * SR); tk = np.arange(n) / SR; f = 330 * (1 + 0.03 * np.sin(2 * np.pi * 7 * tk)); ph = np.cumsum(f) / SR
    add(sfx, tt, bp(2 * (ph - np.floor(ph + 0.5)), 600, 2200) * env(n, 0.04, 0.25) * 0.6, 0.3, -0.3)
door_t = 27.47 + 0.22 * (29.518 - 25.351)
boom(door_t, 90, 35, 2.4, 1.0); thunk(door_t, 0.6)
bed(29.52, 31.1, 60, 700, 0.35, 0.3, 0.0)             # deep bursting water
for tt in (31.35, 32.55, 33.65): thunder(tt, 0.9, rng.uniform(-0.5, 0.5))
bed(29.8, SIL0, 1500, 9000, 0.12, 0.6)                # rain
bed(31.0, SIL0, 400, 3000, 0.14, 0.3)                 # heavy rain body
# silence window is kept clear (beds end at SIL0)
for tt in (37.0, 38.6):                               # wood creak
    d = 1.1; n = int(d * SR); tk = np.arange(n) / SR; f = 140 + 40 * np.sin(2 * np.pi * 0.9 * tk); ph = np.cumsum(f) / SR
    add(sfx, tt, bp(2 * (ph - np.floor(ph + 0.5)), 300, 1800) * env(n, 0.2, 0.4) * 0.5, 0.22, 0.4)
bed(36.85, 43.3, 100, 600, 0.05, 0.5)                 # ark interior room tone
for k in range(11): thunk(40.1 + k * 0.3, 0.12)        # ticking time-lapse
for tt, du in ((43.4, 0.6), (44.6, 0.5)):              # dove wings
    n = int(du * SR); tk = np.arange(n) / SR
    add(sfx, tt, bp(noise(du), 300, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * 16 * tk)) * np.hanning(n) * 1.5, 0.35)
bed(45.2, END, 2000, 7000, 0.03, 1.0)                 # birds/air
boom(49.35, 80, 28, 1.6, 0.8)                          # sub drop
thunder(53.75, 0.7)

# ---------- duck music under the voice ----------
duck = np.ones(N)
for l in V['lines']:
    a, b = int((l['start'] - 0.08) * SR), int((l['end'] + 0.15) * SR)
    duck[a:b] = 0.4
k = int(0.12 * SR); duck = np.convolve(duck, np.ones(k) / k, mode='same')
music *= duck[:, None]
s0, s1 = int(SIL0 * SR), int(SIL1 * SR); fade = int(0.04 * SR)
for buf in (music, sfx):
    buf[s0:s1] = 0; buf[s0 - fade:s0] *= np.linspace(1, 0, fade)[:, None]
bedmix = music * 0.9 + sfx
bedmix = np.tanh(bedmix * 0.9) / 0.9
bedmix /= max(1e-9, np.abs(bedmix).max()) / 0.9
bedmix = bedmix[: int(END * SR)]
with wave.open('bed.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((bedmix * 32767).astype(np.int16).tobytes())
print('bed.wav', round(len(bedmix) / SR, 2), 's')
