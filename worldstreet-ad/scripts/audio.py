"""WorldStreet brand film: music, voiceover and sound effects, all timed from src/timeline.json + audio/vo/segments.json,
the same tables the picture uses (src/theme.ts, src/shots.ts, src/scenes.tsx), so sound and picture can't drift.

Music: "Uplifting Dramatic Soundtrack - War Around Us" by MusicByMisterbates (Freesound 608811, CC0), edited on its bar grid.
Voice: Kokoro-82M (Apache-2.0), voice af_heart. Effects: CC0 Freesound recordings (research/sfx/CREDITS.md) + synths below.
Writes public/audio/mix.wav (48 kHz stereo, -14 LUFS, -1.5 dBTP).
"""
import json, os, subprocess, wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); R = lambda *p: os.path.join(ROOT, *p)
REPO = os.path.dirname(ROOT)
TL = json.load(open(R('src/timeline.json'))); SEG = json.load(open(R('src/vo_segments.json')))
# CLIENT=1 builds the client cut: it ends on the end card (no creator credit) and fades out
CLIENT = bool(os.environ.get('CLIENT'))
SR = 48000; DUR = TL['scenes']['credit'][0] if CLIENT else TL['dur']; N = int(SR * DUR)
OUT = 'public/audio/mix_client.wav' if CLIENT else 'public/audio/mix.wav'
VO = TL['vo']; SC = TL['scenes']
S = lambda k, i: VO[k] + SEG[k][i][0]
E = lambda k, i: VO[k] + SEG[k][i][1]
rng = np.random.default_rng(7)
T = np.arange(N) / SR

# ------------------------------------------------------------------ io helpers
def load(path, start=0.0, dur=None, ch=2):
    args = ['ffmpeg', '-v', 'error', '-ss', str(start)] + (['-t', str(dur)] if dur else []) + ['-i', path, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    a = np.frombuffer(subprocess.run(args, capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    return a.reshape(-1, ch) if ch == 2 else a
SFX = {  # reused CC0 recordings live in the earlier projects; new ones in research/sfx
    **{k: os.path.join(REPO, 'bread-ad/research/sfx', k + '.wav') for k in ['whoosh_a', 'whoosh_b', 'whoosh_c', 'whoosh_deep', 'click2', 'register', 'pop2', 'pop4', 'pop5', 'chime']},
    **{k: os.path.join(REPO, 'chowdeck-ad/research/sfx', k + '.wav') for k in ['type_key', 'stamp', 'paper_slide']},
    'flap': os.path.join(REPO, 'ibomair-ad/research/sfx/fs_261244.wav'),
    **{k: R('research/sfx', f'fs_{v}.mp3') for k, v in {'crack': 418194, 'coin': 368203, 'ting': 350876, 'coindrop': 19778, 'cheer': 333405, 'sparkle': 511485,
                                                       'gleam': 351408, 'receive': 760369, 'sent': 760370, 'plop': 447910, 'bubbles': 698818}.items()},
}
_cache = {}
def snd(name, start=0.0, dur=None):
    k = (name, start, dur)
    if k not in _cache: _cache[k] = load(SFX[name], start, dur)
    return _cache[k]
def norm(x, peak=0.9): m = np.abs(x).max(); return x * (peak / m) if m > 0 else x
def pan(sig, p):  # p -1 (left) .. 1 (right), equal power
    a = (p + 1) * np.pi / 4; return np.stack([sig[:, 0] * np.cos(a) * 1.41, sig[:, 1] * np.sin(a) * 1.41], 1)
def pitch(sig, ratio):  # simple resample (changes length too): ratio > 1 = higher
    n = int(len(sig) / ratio); x = np.linspace(0, len(sig) - 1, n)
    return np.stack([np.interp(x, np.arange(len(sig)), sig[:, c]) for c in range(2)], 1)
def place(bus, sig, at, gain=1.0):
    i = int(round(at * SR))
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), N - i)
    if n > 0: bus[i:i + n] += sig[:n] * gain
st = lambda s: np.stack([s, s], 1)
def env(points, n=N):
    x = np.arange(n) / SR; ts, vs = zip(*points); return np.interp(x, ts, vs)
def fade(sig, fin=0.004, fout=0.02):
    sig = sig.copy(); a, b = int(fin * SR), int(fout * SR)
    if a: sig[:a] *= np.linspace(0, 1, a)[:, None]
    if b: sig[-b:] *= np.linspace(1, 0, b)[:, None]
    return sig

# ------------------------------------------------------------------ music: the bar-grid edit, 40 ms equal-power crossfades at the splices
music = np.zeros((N, 2)); XF = 0.04
for j, (f0, a, b) in enumerate(TL['music']['edits']):
    seg = load(R(TL['music']['file']), a - XF / 2, b - a + XF)
    k = int(XF * SR); w = np.sin(np.linspace(0, np.pi / 2, k)) ** 2
    if j: seg[:k] *= w[:, None]
    if j < len(TL['music']['edits']) - 1: seg[-k:] *= w[::-1][:, None]
    place(music, seg, f0 - XF / 2)
music *= env([(0, 0), (0.25, 1), (DUR - (1.0 if CLIENT else 0.5), 1), (DUR, 0)])[:, None]

# ------------------------------------------------------------------ voiceover: placed by the table, gently levelled
vo = np.zeros((N, 2))
for k, t0 in VO.items():
    v = load(R('audio/vo', k + '.wav'), ch=1)
    rms = np.sqrt(np.mean(v[np.abs(v) > 0.02] ** 2)); v = v * (0.16 / rms)
    v = np.tanh(v * 1.6) / 1.6  # soft knee: tames the odd peak
    place(vo, st(v), t0)
# music ducks ~6 dB under speech (40 ms attack, 260 ms release), from the measured word segments
act = np.zeros(N)
for k, segs in SEG.items():
    for a, b in segs: act[int((VO[k] + a - 0.06) * SR):int((VO[k] + b + 0.12) * SR)] = 1
duck = np.zeros(N); g = 0.0; att, rel = 1 - np.exp(-1 / (0.04 * SR)), 1 - np.exp(-1 / (0.26 * SR))
step = 48  # envelope at 1 kHz is plenty
for i in range(0, N, step):
    tgt = act[i]; g += (tgt - g) * (1 - (1 - (att if tgt > g else rel)) ** step); duck[i:i + step] = g
music *= (1 - 0.64 * duck)[:, None]

# ------------------------------------------------------------------ synths
fx = np.zeros((N, 2))
def rec(name, at, gain=1.0, start=0.0, dur=None, p=0.0, ratio=1.0, peak=False, f_out=0.03):
    d = snd(name, start, dur)
    if ratio != 1.0: d = pitch(d, ratio)
    d = fade(d, 0.002, f_out)
    if peak: at -= np.argmax(np.abs(d).sum(1)) / SR
    place(fx, pan(d, p) if p else d, at, gain)
def ping(at, gain=0.12, f=1760, p=0.0, decay=4.5):
    t = np.arange(int(1.2 * SR)) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 20)) * np.exp(-t * decay)
    s *= np.minimum(1, t / 0.002); place(fx, pan(st(s), p), at, gain)
def sweep(at, d, f0, f1, gain=0.2, decay=1.5):
    t = np.arange(int(d * SR)) / SR; fr = f0 * (f1 / f0) ** (t / d)
    s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * decay) * np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.03); place(fx, st(s), at, gain)
def noise_band(n, lo, hi):
    x = rng.standard_normal(n); X = np.fft.rfft(x); fq = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(X * ((fq > lo) & (fq < hi)), n)
def riser(at, d, gain=0.3, lo=500, hi=9000):
    n = int(d * SR); t = np.arange(n) / SR; x = noise_band(n, lo, hi); x /= np.abs(x).max()
    place(fx, st(x * (t / d) ** 2.6), at, gain)
def swish(at, d=0.5, gain=0.25, p=0.0):  # filtered air pass-by, loudest in the middle
    n = int(d * SR); t = np.arange(n) / SR; x = noise_band(n, 300, 6000); x /= np.abs(x).max()
    e = np.sin(np.pi * t / d) ** 2; place(fx, pan(st(x * e), p), at - d / 2, gain)
def tick(at, gain=0.08, f=2600, p=0.0):
    t = np.arange(int(0.03 * SR)) / SR; place(fx, pan(st(np.sin(2 * np.pi * f * t) * np.exp(-t * 180)), p), at, gain)
def thud(at, gain=0.6, f0=150, f1=42, d=0.7):
    t = np.arange(int(d * SR)) / SR; fr = f1 + (f0 - f1) * np.exp(-t * 22)
    place(fx, st(np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5.5))), at, gain)
def chirp(at, notes, gain=0.07, d=0.07):  # Vivid's little robot voice: square-ish blips
    for j, f in enumerate(notes):
        t = np.arange(int(d * SR)) / SR; s = np.tanh(3 * np.sin(2 * np.pi * f * t)) * np.exp(-t * 18) * np.minimum(1, t / 0.003)
        place(fx, st(s), at + j * d * 0.9, gain)
def bell(at, gain=0.25, f=880):
    t = np.arange(int(3.5 * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * dcy) for m, a, dcy in [(1, 1, 1.2), (2.0, 0.5, 2.0), (2.76, 0.35, 3.0), (5.4, 0.15, 6), (0.5, 0.3, 0.9)])
    place(fx, st(s * np.minimum(1, t / 0.002)), at, gain)
PENTA = [523.25, 587.33, 659.25, 783.99, 880.0]
penta = lambda i: PENTA[i % 5] * 2 ** (i // 5)
BUB = [0.019, 1.26, 2.474, 3.696, 4.915, 6.157, 7.385, 8.633, 9.872, 11.101]
def bub(at, i, gain=0.35, p=0.0): rec('bubbles', at, gain, start=BUB[i % len(BUB)] - 0.005, dur=0.35, p=p)

# ================================================================== the cue sheet (times mirror src/shots.ts and src/scenes.tsx)
# ---- 1. cold open: one life, fifteen apps
rec('plop', 0.15, 0.5); thud(0.15, 0.18, 220, 90, 0.3)
fifteen = VO['L01'] + 0.86
for i in range(15):
    bub(fifteen + i * 0.07, i, 0.22, p=np.sin(i * 2.1) * 0.7)
    rng_t = fifteen + i * 0.07 + 0.25; ping(rng_t, 0.025, 2093 + (i % 3) * 300, p=np.sin(i * 2.1) * 0.7, decay=14)  # badges
chat, pay, trade, crack = VO['L02'] + 0.03, VO['L02'] + 0.62, VO['L02'] + 1.4, SC['chaos'][1] - 1.35
rec('receive', chat, 0.55); rec('whoosh_c', chat, 0.25, peak=True)
rec('coin', pay, 0.5); rec('whoosh_c', pay, 0.25, peak=True)
for j in range(5): tick(trade + j * 0.05, 0.06, 1800 + j * 250)
rec('whoosh_c', trade, 0.25, peak=True)
# notifications pile up as the stress builds
nt = chat + 0.2
while nt < crack - 0.1:
    k = (nt - chat) / (crack - chat)
    ping(nt, 0.03 + 0.03 * k, [1568, 1760, 2093, 2349, 2637][int(nt * 97) % 5], p=np.sin(nt * 13) * 0.8, decay=10)
    nt += 0.42 - 0.3 * k
rec('crack', crack, 0.9); thud(crack, 0.45, 120, 40, 0.5)
riser(crack + 0.25, 1.15, 0.28); sweep(crack + 0.3, 1.0, 300, 2400, 0.05, 0.2)  # everything sucked into the light

# ---- 2. the W is born (band enters on film 7.0)
W0 = SC['title'][0]
thud(W0, 0.85, 160, 38, 0.9); rec('whoosh_deep', W0 - 0.05, 0.45, peak=True); rec('gleam', W0, 0.5, start=1.42, dur=2.4)
sweep(W0, 0.75, 400, 1600, 0.05, 0.5)  # 15 apps fall into the W
reveal = VO['L03'] + 2.1
rec('whoosh_deep', reveal + 0.2, 0.22)
ping(VO['L03'] + 2.85, 0.07, 1318); ping(VO['L03'] + 3.1, 0.05, 1975)
# ---- orbit: fifteen platforms on a pentatonic run; Vivid arrives
tiles_at = VO['L04'] + 2.39
for i in range(15): ping(tiles_at + i * 0.08, 0.06, penta(i), p=np.cos(i / 15 * 2 * np.pi + 0.3) * 0.7, decay=6)
viv = VO['L05'] + 0.1
rec('sparkle', viv - 0.02, 0.9); rec('plop', viv, 0.35); rec('whoosh_a', viv + 0.1, 0.18, peak=True)
chirp(viv + 0.95, [880, 1175, 1568], 0.05)  # waves hello
dive = SC['orbit'][1] - 0.7
rec('whoosh_deep', dive + 0.35, 0.4, peak=True); riser(dive - 0.2, 0.9, 0.18)

# ---- 3. the street
STREET_V = 7
gates = [VO['L06'] + 0.5, VO['L08'] + 0.7, VO['L10'] + 0.6, VO['L13'] + 0.55]
exits = [VO['L06'] + 2.2, VO['L07'] + 2.6, VO['L08'] + 3.0, VO['L09'] + 1.4, VO['L09'] + 3.9, VO['L09'] + 6.3, VO['L10'] + 2.9, VO['L11'] + 1.6, VO['L11'] + 4.0,
         VO['L12'] + 2.0, VO['L12'] + 4.5, VO['L13'] + 2.4, VO['L13'] + 3.6, VO['L13'] + 4.3, VO['L14'] + 2.3]
rec('whoosh_b', SC['connect'][0], 0.35, peak=True)
for j, ga in enumerate(gates):  # each district gate passes overhead
    swish(ga - 1.0, 0.7, 0.22); thud(ga - 0.95, 0.22, 110, 45, 0.5)
    if j: rec('whoosh_deep', ga - 1.05, 0.28, peak=True)
for i, ta in enumerate(exits):  # exit signs spring up on alternating sides, then pass by
    side = 1 if i % 2 else -1
    rec(['pop2', 'pop4', 'pop5'][i % 3], ta - 1.2, 0.22, p=side * 0.6); swish(ta - 1.0, 0.45, 0.1, p=side * 0.8)
# road hum under the whole street, swells at the gates
road = noise_band(N, 60, 400); road /= np.abs(road).max()
fx += st(road * 0.03 * env([(0, 0), (SC['connect'][0], 0), (SC['connect'][0] + 0.6, 1), (SC['markets'][1] - 0.4, 1), (SC['markets'][1], 0)]))
# platform cards (times = CARD in scenes.tsx)
CARD = [(S('L06', 1), VO['L07'] - 0.25), (VO['L07'], SC['connect'][1] - 0.35),
        (S('L08', 1), VO['L09'] - 0.2), (VO['L09'], S('L09', 1) - 0.2), (S('L09', 1), S('L09', 2) - 0.25), (S('L09', 2), SC['ent'][1] - 0.35),
        (S('L10', 1), VO['L11'] - 0.2), (VO['L11'], S('L11', 1) - 0.2), (S('L11', 1), VO['L12'] - 0.2), (VO['L12'], S('L12', 2) - 0.2), (S('L12', 2), SC['life'][1] - 0.35),
        (S('L13', 1), S('L13', 1) + 1.75), (S('L13', 1) + 1.75, VO['L14'] - 0.2), None, (VO['L14'], SC['markets'][1] - 0.35)]
for i, c in enumerate(CARD):
    if not c: continue
    at, out = c
    rec('whoosh_a', at + 0.05, 0.2, peak=True); ping(at + 0.06, 0.05, [1318, 1568, 1760][i % 3])
    if out < SC['markets'][1] - 0.5 and not any(o and abs(o[0] - out) < 0.3 for o in CARD): rec('whoosh_c', out + 0.1, 0.12, peak=True)
a = CARD[0][0]  # WorldSpace: avatars pop in, voice room
for j in range(7): rec('plop', a + 0.25 + j * 0.06, 0.14, ratio=1 + j * 0.06)
a = CARD[1][0]  # WorldMeet: six call tiles, chips
for j in range(6): bub(a + 0.2 + j * 0.07, j, 0.14)
for tt in (S('L07', 0) + 0.3, S('L07', 1), S('L07', 2)): rec('click2', tt, 0.35); ping(tt + 0.01, 0.04, 2093)
a = CARD[2][0]  # Xstream: live crowd, gift backing
rec('cheer', a + 0.15, 0.22, start=0.0, dur=1.7, f_out=0.6); rec('click2', a + 0.2, 0.3); rec('coin', a + 0.9, 0.4); ping(a + 0.92, 0.05, 2637)
a = CARD[3][0]  # Vision: posters
for j in range(3): rec('plop', a + 0.15 + j * 0.08, 0.15, ratio=0.9 + j * 0.08)
a = CARD[4][0]  # AI Studio: the prompt types, three shots land
for j in range(14): rec('type_key', a + 0.32 + j * 0.075, 0.07, ratio=1 + 0.1 * np.sin(j * 1.7))
rec('click2', a + 1.3, 0.35); ping(a + 1.32, 0.05, 1760)
for j in range(3): rec('plop', a + 1.45 + j * 0.12, 0.2, ratio=1 + j * 0.1)
a = CARD[5][0]  # Arcade: streak 12 -> 13, little level-up
tick(a + 0.8, 0.12, 1400); [ping(a + 1.1 + j * 0.07, 0.07, f, decay=7) for j, f in enumerate([1046.5, 1318.5, 1568, 2093])]
a = CARD[6][0]  # WorldStore: order steps tick
for j in (1, 2, 3): rec('click2', a + 0.6 + 0.35 * j, 0.3); ping(a + 0.61 + 0.35 * j, 0.04, penta(j + 3))
a = CARD[7][0]  # Worldwork: pin drops
rec('plop', a + 0.35, 0.35, ratio=0.8); ping(a + 0.55, 0.04, 1568)
a = CARD[8][0]  # Academy: path fills
for j, f in enumerate([1318.5, 1568, 1760]): ping(a + 0.5 + j * 0.3, 0.05, f, decay=6)
a = CARD[9][0]  # WorldHealth: call connects
for j, f in enumerate([660, 880]): ping(a + 0.15 + j * 0.13, 0.08, f, decay=5)
a = CARD[10][0]  # E-Embassy: passport slides, VISA stamp
rec('paper_slide', a + 0.05, 0.3); rec('stamp', a + 0.75, 0.7, peak=True); thud(a + 0.75, 0.15, 180, 70, 0.25)
for j in range(4): rec('plop', VO['L13'] + 0.25 + j * 0.1, 0.16, ratio=1 + j * 0.07)  # Markets Row grid
mStart = gates[3]
riser(mStart - 0.8, 1.1, 0.12); sweep(mStart - 0.6, 1.4, 200, 900, 0.05, 0.6)  # candlesticks rise
rec('flap', CARD[11][0] + 0.12, 0.35, start=9.5, dur=0.9, f_out=0.2); rec('flap', CARD[12][0] + 0.12, 0.35, start=12.0, dur=0.9, f_out=0.2)
a = CARD[14][0]  # Prediction: 0 -> 58% counter
for j in range(12): tick(a + 0.42 + j * 0.08, 0.045, 2200 + j * 60)
ping(a + 1.4, 0.06, 1760)

# ---- 4. the universal wallet (music breaks on the line)
w0 = SC['wallet'][0]
thud(w0, 0.75, 150, 38, 0.9); rec('gleam', w0 - 0.02, 0.4, start=1.42, dur=2.2); rec('whoosh_deep', w0 - 0.05, 0.3, peak=True)
inc = [VO['L15'] + 0.35, VO['L15'] + 1.05, VO['L15'] + 1.75]
for j, ia in enumerate(inc):
    swish(ia - 0.28, 0.5, 0.12, p=[-0.7, 0.7, -0.4][j]); rec('coin', ia, 0.55, p=[-0.2, 0.2, 0][j])
rec('register', inc[2] + 0.1, 0.35)
chips = VO['L16'] + 0.07
for j in range(5): rec('ting', chips + j * 0.43, 0.45, ratio=1 + j * 0.06, p=(j - 2) * 0.3); rec('plop', chips + j * 0.43, 0.15)
c0 = S('L16', 0); acts = [S('L16', 1), S('L16', 1) + 0.38, S('L16', 2)]
for j in range(3): rec('plop', c0 + 2.0 + j * 0.05, 0.12, ratio=1.2)
for tt in acts: rec('click2', tt, 0.5); ping(tt + 0.01, 0.05, 1568)
kash = VO['L16'] + 4.5
rec('whoosh_deep', kash + 0.35, 0.35, peak=True); rec('coindrop', kash + 0.62, 0.6); thud(kash + 0.62, 0.3, 140, 50, 0.5)
rec('gleam', kash + 0.55, 0.45, start=1.42, dur=2.6)
rec('whoosh_b', SC['wallet'][1] - 0.1, 0.25, peak=True)

# ---- 5. ask Vivid
q1 = VO['L17'] + 3.25; a1, q2, a2 = q1 + 0.8, q1 + 2.0, q1 + 2.8
rec('sparkle', SC['ask'][0] + 0.05, 0.6); rec('plop', SC['ask'][0] + 0.06, 0.3)
chirp(VO['L17'] + 0.15, [784, 659, 523], 0.05, 0.09); chirp(VO['L17'] + 0.7, [698, 587], 0.045, 0.09)  # "lost?" glances
chirp(VO['L17'] + 0.85, [880, 1175, 1568], 0.05)  # brightens and waves
knows = VO['L17'] + 1.83
for i in range(15): ping(knows + i * 0.05, 0.05, penta(i + 2), p=np.cos(i / 15 * 2 * np.pi + np.pi / 2) * 0.8, decay=7)
sweep(q1 - 0.35, 0.5, 2400, 500, 0.06, 1.0)  # the ring is absorbed
for qa, aa in ((q1, a1), (q2, a2)):
    rec('sent', qa, 0.6); sweep(aa - 0.5, 0.35, 500, 1200, 0.05, 2.0); rec('receive', aa, 0.6)
rec('whoosh_c', SC['ask'][1] - 0.3, 0.2, peak=True)

# ---- 6. finale and end card
f0 = SC['finale'][0]
rec('whoosh_b', f0, 0.4, peak=True); thud(f0, 0.4, 130, 45, 0.6)
for i in range(15): bub(f0 + 0.2 + i * 0.04, i, 0.1, p=np.cos(i / 15 * 2 * np.pi) * 0.8)
wpop = VO['L19'] - 0.2
rec('gleam', wpop - 0.05, 0.4, start=1.42, dur=2.6); thud(wpop, 0.35, 150, 45, 0.6); chirp(VO['L19'] + 0.25, [1046, 1318, 1568, 2093], 0.04)
end0 = SC['end'][0]
thud(end0, 0.45, 150, 36, 1.0); bell(end0 + 0.02, 0.14, 1318.5); rec('whoosh_deep', end0 - 0.05, 0.3, peak=True)
rec('chime', S('L20', 1) + 0.55, 0.3)  # the URL button lands
# ---- credit (house style: soft whoosh, ring draws, bell)
cr = SC['credit'][0]
if not CLIENT: rec('whoosh_deep', cr - 0.05, 0.3, peak=True); riser(cr, 0.5, 0.06, 2000, 9000); bell(cr + 0.55, 0.12, 1046.5)

# ================================================================== mix
mix = music * 0.62 + vo * 1.0 + fx * 0.85
if CLIENT: mix *= env([(0, 1), (DUR - 1.0, 1), (DUR, 0)])[:, None]
if os.environ.get('STEMS'):
    for nm, x in (('music', music * 0.62), ('vo', vo), ('fx', fx * 0.85)): np.save(R(f'out/stem_{nm}.npy'), x[::4].astype(np.float32))
pk = np.abs(mix).max(); mix = np.tanh(mix / pk * 1.15) * 0.9
os.makedirs(R('out'), exist_ok=True)
with wave.open(R('out/mix_raw.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
# loudness: two-pass loudnorm to -14 LUFS / -1.5 dBTP
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', R('out/mix_raw.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
os.makedirs(R('public/audio'), exist_ok=True)
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,alimiter=limit=0.83:level=false,aresample=48000")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', R('out/mix_raw.wav'), '-af', af, '-t', str(DUR), '-ar', '48000', '-c:a', 'pcm_s16le', R(OUT)], check=True)
print('measured', m['input_i'], 'LUFS ->', R(OUT))
