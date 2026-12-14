"""InterLink film: music, voice-over and sound effects, all timed from src/timeline.json, the same table the picture uses
(src/theme.ts, src/app.ts, src/shots.ts, src/scenes.tsx), so sound and picture can't drift.

Music: "Free Uplifting Music" by Seth_Makes_Sounds (Freesound 670819, CC0), edited on its bar grid.
Voice: Kokoro-82M (Apache-2.0), voice af_heart. Effects: CC0 Freesound recordings (research/sfx/CREDITS.md) + synths below.
Writes public/audio/mix.wav (48 kHz stereo, -14 LUFS, -1.5 dBTP).
"""
import json, os, subprocess, wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); R = lambda *p: os.path.join(ROOT, *p)
TL = json.load(open(R('src/timeline.json')))
SR = 48000; DUR = TL['dur']; N = int(SR * DUR)
VO = TL['vo']; SC = TL['scenes']; HIT = TL['music']['hits']
S = lambda k, i=0: VO[k]['at'] + VO[k]['seg'][i][0]
E = lambda k, i=0: VO[k]['at'] + VO[k]['seg'][i][1]
rng = np.random.default_rng(7)

# ------------------------------------------------------------------ io helpers
def load(path, start=0.0, dur=None, ch=2):
    args = ['ffmpeg', '-v', 'error', '-ss', str(start)] + (['-t', str(dur)] if dur else []) + ['-i', path, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    a = np.frombuffer(subprocess.run(args, capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    return a.reshape(-1, ch) if ch == 2 else a
SFX = {k: R('research/sfx', k + '.wav') for k in ['whoosh_a', 'whoosh_b', 'whoosh_c', 'whoosh_deep', 'click2', 'register', 'pop2', 'pop4', 'pop5', 'chime']}
SFX.update({k: R('research/sfx', f'fs_{v}.mp3') for k, v in {'coin': 368203, 'ting': 350876, 'coindrop': 19778, 'sparkle': 511485, 'gleam': 351408,
                                                            'receive': 760369, 'sent': 760370, 'plop': 447910, 'bubbles': 698818}.items()})
_cache = {}
def snd(name, start=0.0, dur=None):
    k = (name, start, dur)
    if k not in _cache: _cache[k] = load(SFX[name], start, dur)
    return _cache[k]
def pan(sig, p):  # p -1 (left) .. 1 (right), equal power
    a = (p + 1) * np.pi / 4; return np.stack([sig[:, 0] * np.cos(a) * 1.41, sig[:, 1] * np.sin(a) * 1.41], 1)
def pitch(sig, ratio):  # resample (changes length too): ratio > 1 = higher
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
music *= env([(0, 0), (0.2, 1), (DUR - 0.8, 1), (DUR, 0)])[:, None]

# ------------------------------------------------------------------ voice-over: one file per sentence, placed by the table, gently levelled
vo = np.zeros((N, 2)); act = np.zeros(N)
for k, v in VO.items():
    for i, (a, b) in enumerate(v['seg']):
        x = load(R('audio/vo', f'{k}_{i}.wav'), ch=1)
        rms = np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2)); x = x * (0.16 / rms)
        x = np.tanh(x * 1.6) / 1.6  # soft knee: tames the odd peak
        place(vo, st(x), v['at'] + a)
        act[int((v['at'] + a - 0.06) * SR):int((v['at'] + b + 0.12) * SR)] = 1
# music ducks ~6 dB under speech (40 ms attack, 260 ms release)
duck = np.zeros(N); g = 0.0; att, rel = 1 - np.exp(-1 / (0.04 * SR)), 1 - np.exp(-1 / (0.26 * SR)); step = 48
for i in range(0, N, step):
    tgt = act[i]; g += (tgt - g) * (1 - (1 - (att if tgt > g else rel)) ** step); duck[i:i + step] = g
music *= (1 - 0.66 * duck)[:, None]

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
def key(at, gain=0.12, p=0.0):  # a soft phone-keyboard tap
    n = int(0.035 * SR); t = np.arange(n) / SR; x = noise_band(n, 1800, 7000); x /= np.abs(x).max()
    place(fx, pan(st(x * np.exp(-t * 160) + 0.4 * np.sin(2 * np.pi * 1200 * t) * np.exp(-t * 120)), p), at, gain)
def thud(at, gain=0.6, f0=150, f1=42, d=0.7):
    t = np.arange(int(d * SR)) / SR; fr = f1 + (f0 - f1) * np.exp(-t * 22)
    place(fx, st(np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5.5))), at, gain)
def chirp(at, notes, gain=0.07, d=0.07):  # robot blips: square-ish
    for j, f in enumerate(notes):
        t = np.arange(int(d * SR)) / SR; s = np.tanh(3 * np.sin(2 * np.pi * f * t)) * np.exp(-t * 18) * np.minimum(1, t / 0.003)
        place(fx, st(s), at + j * d * 0.9, gain)
def bell(at, gain=0.25, f=880):
    t = np.arange(int(3.5 * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * dcy) for m, a, dcy in [(1, 1, 1.2), (2.0, 0.5, 2.0), (2.76, 0.35, 3.0), (5.4, 0.15, 6), (0.5, 0.3, 0.9)])
    place(fx, st(s * np.minimum(1, t / 0.002)), at, gain)
def hum(a, b, f=110, gain=0.05):  # a soft scanner hum with a slow wobble
    n = int((b - a) * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.01 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t)) * np.minimum(1, t / 0.15) * np.minimum(1, (n / SR - t) / 0.15)
    place(fx, st(s), a, gain)
PENTA = [523.25, 587.33, 659.25, 783.99, 880.0]
penta = lambda i: PENTA[i % 5] * 2 ** (i // 5)
BUB = [0.019, 1.26, 2.474, 3.696, 4.915, 6.157, 7.385, 8.633, 9.872, 11.101]
def bub(at, i, gain=0.35, p=0.0): rec('bubbles', at, gain, start=BUB[i % len(BUB)] - 0.005, dur=0.35, p=p)
def tap(at, gain=0.45): rec('click2', at, gain); ping(at + 0.01, 0.035, 2093, decay=9)

# ================================================================== the cue sheet (times mirror src/app.ts, src/shots.ts and src/scenes.tsx)
# ---- 1. cold open: AI can fake a face, a voice, a whole crowd
a0, a1, a2, q = S('L01', 0), S('L01', 1), S('L01', 2), S('L02', 0)
thud(0.12, 0.3, 120, 40, 0.6); rec('whoosh_deep', 0.1, 0.2)
chirp(a0 + 0.1, [330, 247, 392, 294], 0.05, 0.06)  # the fake face boots up
for i in range(3): sweep(a1 + i * 0.367, 0.5, 500, 1400, 0.05, 3.0)  # a voice: rings leave the head
for i in range(22):  # the crowd appears ring by ring
    rec(['pop2', 'pop4', 'pop5'][i % 3], a2 + 0.05 + i * 0.055, 0.09, p=np.sin(i * 2.3) * 0.8, ratio=0.8 + (i % 5) * 0.06)
for i in range(6): chirp(a2 + 0.3 + i * 0.17, [220 + 40 * (i % 3), 196], 0.02, 0.05)
sweep(q + 0.82, 0.6, 700, 70, 0.12, 2.0)  # the bots power down
rec('sparkle', q + 0.6, 0.45); riser(q + 0.6, 1.0, 0.1, 800, 6000)  # the one human node rises
ping(q + 1.4, 0.05, 1318.5, decay=4)
riser(HIT['drop1'] - 1.3, 1.3, 0.22); rec('whoosh_deep', HIT['drop1'] - 0.05, 0.3, peak=True)

# ---- 2. drop 1: meet InterLink
d1 = HIT['drop1']
thud(d1, 0.8, 160, 38, 0.9); rec('gleam', d1, 0.45, start=1.42, dur=2.4); swish(d1 + 0.35, 0.8, 0.12)
for i in range(10): ping(d1 + 0.25 + i * 0.21, 0.035, penta(i + 2), p=np.cos(i * 1.9) * 0.7, decay=6)  # the network links up
rec('whoosh_a', SC['title'][1] - 0.25, 0.3, peak=True)

# ---- 3. the app: screen pushes
for at in [SC['earn'][0], SC['group'][0], SC['send'][0] + 1.05, S('L08', 2) + 0.55, SC['spend'][0], SC['dapps'][0], SC['tox'][0]]:
    swish(at + 0.18, 0.4, 0.07, p=0.3)
# verify
v0 = SC['verify'][0]
rec('whoosh_b', v0 + 0.1, 0.3, peak=True); thud(v0 + 0.72, 0.25, 140, 50, 0.4)
sc0, done = S('L04', 0) + 0.15, E('L04', 0) - 0.35
hum(sc0, done, 220, 0.035)
for j in range(int((done - sc0) / 0.18)): tick(sc0 + j * 0.18, 0.025, 3200, p=np.sin(j) * 0.4)
ping(done, 0.09, 1318.5); ping(done + 0.09, 0.08, 1975.5); rec('sparkle', done - 0.05, 0.35); rec('plop', done + 0.02, 0.25)  # verified + shield pops out
for j, t in enumerate([S('L04', 1) + 0.6, S('L04', 1) + 0.8]): rec('pop4', t, 0.15, ratio=1 + 0.1 * j)
# earn: one tap to mine
tp = S('L05', 1) + 0.05
tap(tp - 0.04, 0.55); thud(tp + 0.1, 0.3, 200, 60, 0.4)
for j in range(9): rec('coin', tp + 0.14 + j * 0.06 + (j % 3) * 0.02, 0.22, p=np.sin(j * 2.1) * 0.8, ratio=0.9 + (j % 4) * 0.08)
rec('register', tp + 0.25, 0.18)
for j in range(10): tick(tp + 0.25 + j * 0.11, 0.03, 2400 + j * 60)  # balance counts 205 -> 225
for j in range(3): rec(['pop2', 'pop4', 'pop5'][j], S('L05', 2) + j * 0.45, 0.16)
# group mining
g0 = SC['group'][0]
for j in range(6): bub(g0 + 0.2 + j * 0.08, j, 0.18, p=np.cos(j) * 0.7)
for j in range(3): ping(S('L06', 0) + 1.3 + j * 0.35, 0.06, penta(j + 5), decay=5)
st6 = S('L06', 1)
thud(st6, 0.3, 180, 60, 0.4); rec('gleam', st6, 0.35, start=1.42, dur=1.6); rec('plop', st6 + 0.02, 0.3, ratio=0.85)
# send by name
tap(SC['send'][0] + 0.75)
ty0 = S('L08', 1) - 0.1
for j in range(12): key(ty0 + j * 0.0625, 0.13, p=(j % 3 - 1) * 0.15)
ping(ty0 + 0.95, 0.07, 1568); ping(ty0 + 1.04, 0.06, 2093)  # INS resolves the name
key(ty0 + 1.3, 0.12)
nx = S('L08', 2) + 0.35; tap(nx)
sv = S('L08', 2)
swish(sv + 0.6, 0.3, 0.06); rec('pop5', sv + 0.95, 0.2); ping(sv + 0.97, 0.05, 1760)  # address struck out, name chip
tap(sv + 1.2); rec('sent', sv + 1.45, 0.5); ping(sv + 1.6, 0.06, 1318.5); ping(sv + 1.7, 0.06, 1760)
# spend: the card lifts out of the phone
c0 = S('L09', 0) + 0.25
rec('whoosh_a', c0 + 0.35, 0.3, peak=True); rec('gleam', c0 + 0.6, 0.3, start=1.42, dur=1.8); swish(c0 + 0.5, 0.7, 0.12, p=0.5)
for j, t in enumerate([S('L09', 0) + 1.6, S('L09', 0) + 1.8, S('L09', 1), S('L09', 2)]): rec(['pop2', 'pop4', 'pop5', 'pop4'][j], t, 0.15, ratio=1 + 0.05 * j)
for t in [S('L09', 0) + 0.45, S('L09', 1) + 0.35, S('L09', 2) + 0.35]: tap(t, 0.3)
rec('whoosh_c', SC['dapps'][0] - 0.05, 0.2, peak=True, p=0.6)
# dapps: tiles burst out
t0 = SC['dapps'][0] + 0.3
for j in range(8): bub(t0 + j * 0.07, j + 2, 0.2, p=np.cos(j / 8 * 2 * np.pi) * 0.8); ping(t0 + j * 0.07 + 0.05, 0.03, penta(j + 3), decay=8)
for j, d in enumerate([0, 0.5, 1.15]): tick(S('L10', 0) + d, 0.05, 1800 + j * 300)
# tap over to X: push in, the spin, drop 2
tap(S('L11', 1) + 0.25, 0.5)
riser(HIT['drop2'] - 1.6, 1.6, 0.25); sweep(HIT['drop2'] - 1.2, 1.1, 300, 2600, 0.04, 0.3)
rec('whoosh_deep', HIT['drop2'] - 0.12, 0.45, peak=True)

# ---- 4. @inter_link on X
d2 = HIT['drop2']
thud(d2, 0.8, 160, 36, 0.9); rec('gleam', d2, 0.35, start=1.42, dur=2.0)
for j in range(2): rec('pop4', d2 + 0.35 + j * 0.15, 0.15, ratio=1 + j * 0.1)
xs = S('L15', 0) - 0.55
cards = [S('L14', 0) + 0.35, S('L13', 0) - 0.05, S('L12', 0) - 0.05, S('L15', 0) - 0.05, S('L16', 0) - 0.05]
for j, at in enumerate(cards):
    rec('whoosh_a', at + 0.05, 0.22, peak=True); rec('receive', at + 0.02, 0.22); ping(at + 0.08, 0.04, [1318.5, 1568, 1760, 1568, 2093][j])
for at in [S('L14', 0) - 0.4, S('L13', 0) - 0.6, S('L12', 0) - 0.6]: swish(at, 0.6, 0.05, p=-0.3)  # the feed scrolls
rec('whoosh_c', xs, 0.2, peak=True)
for j in range(5): key(xs + 0.12 + j * 0.07, 0.12)  # types $ITLG
swish(S('L16', 0) - 0.15, 0.6, 0.05, p=-0.3)

# ---- 5. $ITLG
i0 = SC['itlg'][0]
thud(i0, 0.7, 150, 40, 0.8); rec('whoosh_deep', i0 - 0.05, 0.3, peak=True); rec('coindrop', i0 + 0.3, 0.35); rec('gleam', i0 + 0.1, 0.4, start=1.42, dur=2.4)
for j in range(5): rec('ting', S('L17', 1) + 0.15 + j * 0.22, 0.3, ratio=1 + j * 0.06, p=(j - 2) * 0.3)
ping(S('L17', 2) + 0.4, 0.06, 1568); ping(S('L17', 2) + 0.5, 0.05, 2349)
rec('whoosh_b', SC['itlg'][1] - 0.15, 0.3, peak=True)

# ---- 6. end card
e0 = SC['end'][0]
thud(e0, 0.4, 150, 36, 1.0); bell(e0 + 0.02, 0.1, 1318.5)
rec('gleam', S('L18', 0), 0.35, start=1.42, dur=2.6)
rec('chime', S('L18', 1) + 0.6, 0.3); bell(S('L18', 1) + 0.6, 0.08, 659.25)  # the button lands on the song's last hit

# ================================================================== mix
mix = music * 0.8 + vo * 1.0 + fx * 0.85
if os.environ.get('STEMS'):
    for nm, x in (('music', music * 0.8), ('vo', vo), ('fx', fx * 0.85)): np.save(R(f'out/stem_{nm}.npy'), x[::4].astype(np.float32))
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
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', R('out/mix_raw.wav'), '-af', af, '-t', str(DUR), '-ar', '48000', '-c:a', 'pcm_s16le', R('public/audio/mix.wav')], check=True)
print('measured', m['input_i'], 'LUFS ->', R('public/audio/mix.wav'))
