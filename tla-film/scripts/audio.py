"""Take Lead Africa film: voiceover, music and sound effects, all timed from src/timeline.json (the same table the picture reads),
so sound and picture can't drift.

Voice: Kokoro-82M (Apache-2.0), voice af_heart, audio/vo/L01-L20.wav.
Music (CC0, Freesound): Act I "minimal investigative tension no melody" by shqiptarbas (868504);
Act III "Kemet | Afro Instrumental" by kontraamusic (788623), edited on its bar grid. Effects: CC0 Freesound (research/sound_sources.json) + synths.
Writes public/audio/mix.wav (CLIENT=1: public/audio/mix_client.wav, the cut without the credit), 48 kHz stereo, -14 LUFS, -1.5 dBTP.
"""
import json, os, subprocess, wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); R = lambda *p: os.path.join(ROOT, *p)
TL = json.load(open(R('src/timeline.json'))); WORDS = json.load(open(R('src/vo_words.json')))
CLIENT = bool(os.environ.get('CLIENT'))
SR = 48000; DUR = TL['clientDur'] if CLIENT else TL['dur']; N = int(SR * DUR)
OUT = 'public/audio/mix_client.wav' if CLIENT else 'public/audio/mix.wav'
VO, SC, CUE, HITS = TL['vo'], TL['scenes'], TL['cue'], TL['logoHits']
wt = lambda k, i: VO[k] + WORDS[k][i][1]
rng = np.random.default_rng(11)

# ------------------------------------------------------------------ io helpers
def load(path, start=0.0, dur=None, ch=2):
    args = ['ffmpeg', '-v', 'error', '-ss', str(start)] + (['-t', str(dur)] if dur else []) + ['-i', path, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    a = np.frombuffer(subprocess.run(args, capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    return a.reshape(-1, ch) if ch == 2 else a
FS = {'key': 380137, 'stamp': 470710, 'flash': 353044, 'tack': 446634, 'slide': 464302, 'envelope': 444431, 'whoosh': 60013, 'woosh': 683101,
      'big': 430977, 'low': 430978, 'hit': 648534, 'revcrash': 110218, 'riser': 840719, 'circle': 321137, 'marker': 351145, 'switch': 566176,
      'flicker': 881763, 'twang': 340292}
_cache = {}
def snd(name, start=0.0, dur=None):
    k = (name, start, dur)
    if k not in _cache: _cache[k] = load(R('research/sfx', f'fs_{FS[name]}.mp3'), start, dur)
    return _cache[k]
def pan(sig, p):
    a = (p + 1) * np.pi / 4; return np.stack([sig[:, 0] * np.cos(a) * 1.41, sig[:, 1] * np.sin(a) * 1.41], 1)
def pitch(sig, ratio):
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

# ------------------------------------------------------------------ music
music = np.zeros((N, 2)); XF = 0.04
m1 = TL['music']['actI']; a1, b1 = m1['film']
seg = load(R(m1['file']), m1['from'], b1 - a1); place(music, seg, a1)
music *= env([(0, 0), (0.6, 1), (b1 - m1['fadeOut'], 1), (b1, 0), (DUR, 0)])[:, None] * 0.9
m3 = TL['music']['actIII']; bus3 = np.zeros((N, 2))
for j, (f0, ta, tb) in enumerate(m3['edits']):
    s = load(R(m3['file']), ta - XF / 2, tb - ta + XF)
    k = int(XF * SR); w = np.sin(np.linspace(0, np.pi / 2, k)) ** 2
    if j: s[:k] *= w[:, None]
    if j < len(m3['edits']) - 1: s[-k:] *= w[::-1][:, None]
    place(bus3, s, f0 - XF / 2)
fi0, fid = m3['fadeIn']
end_fade = [(DUR - 0.6, 1), (DUR, 0)] if CLIENT else [(DUR - 0.9, 1), (DUR, 0)]
# soft under the twist, full on the drop
bus3 *= env([(0, 0), (fi0, 0), (fi0 + fid, 0.8), (CUE['drop'] - 0.05, 0.9), (CUE['drop'], 1)] + end_fade)[:, None]
music += bus3

# ------------------------------------------------------------------ voiceover
vo = np.zeros((N, 2))
for k, t0 in VO.items():
    v = load(R('audio/vo', k + '.wav'), ch=1)
    rms = np.sqrt(np.mean(v[np.abs(v) > 0.02] ** 2)); v = v * (0.16 / rms)
    v = np.tanh(v * 1.6) / 1.6
    place(vo, st(v), t0)
# music ducks under speech (40 ms attack, 280 ms release) from the measured words
act = np.zeros(N)
for k, ws in WORDS.items():
    for _, a, b in ws: act[max(0, int((VO[k] + a - 0.06) * SR)):int((VO[k] + max(b, a + 0.15) + 0.14) * SR)] = 1
duck = np.zeros(N); g = 0.0; att, rel = 1 - np.exp(-1 / (0.04 * SR)), 1 - np.exp(-1 / (0.28 * SR)); step = 48
for i in range(0, N, step):
    tgt = act[i]; g += (tgt - g) * (1 - (1 - (att if tgt > g else rel)) ** step); duck[i:i + step] = g
depth = np.where(np.arange(N) / SR < CUE['drop'], 0.55, 0.6)
music *= (1 - depth * duck)[:, None]

# ------------------------------------------------------------------ effects
fx = np.zeros((N, 2))
def rec(name, at, gain=1.0, start=0.0, dur=None, p=0.0, ratio=1.0, peak=False, f_out=0.03):
    d = snd(name, start, dur)
    if ratio != 1.0: d = pitch(d, ratio)
    d = fade(d, 0.002, f_out)
    if peak: at -= np.argmax(np.abs(d).sum(1)) / SR
    place(fx, pan(d, p) if p else d, at, gain)
def bell(at, gain=0.2, f=880, decay=1.0):
    t = np.arange(int(3.0 * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * dcy * decay) for m, a, dcy in [(1, 1, 1.2), (2.0, 0.5, 2.0), (2.76, 0.35, 3.0), (5.4, 0.15, 6), (0.5, 0.3, 0.9)])
    place(fx, st(s * np.minimum(1, t / 0.002)), at, gain)
def ping(at, gain=0.1, f=1760, p=0.0, decay=5):
    t = np.arange(int(1.0 * SR)) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9)) * np.exp(-t * decay) * np.minimum(1, t / 0.002)
    place(fx, pan(st(s), p), at, gain)
def noise_band(n, lo, hi):
    x = rng.standard_normal(n); X = np.fft.rfft(x); fq = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(X * ((fq > lo) & (fq < hi)), n)
def swish(at, d=0.45, gain=0.2, p=0.0, lo=400, hi=7000):
    n = int(d * SR); t = np.arange(n) / SR; x = noise_band(n, lo, hi); x /= np.abs(x).max()
    place(fx, pan(st(x * np.sin(np.pi * t / d) ** 2), p), at - d / 2, gain)
def thud(at, gain=0.5, f0=150, f1=42, d=0.7):
    t = np.arange(int(d * SR)) / SR; fr = f1 + (f0 - f1) * np.exp(-t * 22)
    place(fx, st(np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5.5))), at, gain)
def tick(at, gain=0.08, f=2400, p=0.0):
    t = np.arange(int(0.03 * SR)) / SR; place(fx, pan(st(np.sin(2 * np.pi * f * t) * np.exp(-t * 180)), p), at, gain)
def shimmer(at, d, gain=0.08, base=1320):
    n = int(d * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * base * r * t + i) * (0.6 + 0.4 * np.sin(2 * np.pi * (3 + i) * t)) for i, r in enumerate([1, 1.25, 1.5, 2, 2.5]))
    place(fx, st(s / 5 * np.minimum(1, t / (d * 0.7)) * np.minimum(1, (d - t) / 0.3)), at, gain)
def pop(at, gain=0.12, f=900):
    t = np.arange(int(0.12 * SR)) / SR; fr = f * (1 + 1.5 * np.exp(-t * 60))
    place(fx, st(np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 35)), at, gain)
PENTA = [523.25, 587.33, 659.25, 783.99, 880.0]; penta = lambda i: PENTA[i % 5] * 2 ** (i // 5)
def onsets(name, thr=0.35, gap=0.12):
    a = np.abs(snd(name)).sum(1); e = np.convolve(a, np.ones(240) / 240, 'same'); m = e.max(); out = []; last = -9
    for i in range(0, len(e), 48):
        if e[i] > thr * m and i / SR - last > gap and (i < 48 or e[i - 48] <= thr * m): out.append(i / SR); last = i / SR
    return out
STROKES = onsets('marker')

# ================================================================== the cue sheet (times mirror src/board.tsx, src/act3.tsx, src/logo.tsx)
# ---- cold open: lamp, typewriter, stamp, camera flash
rec('switch', CUE['lampOn'] - 0.02, 0.6)
rec('flicker', CUE['lampOn'], 0.10, dur=0.7, f_out=0.2)
for at, s in CUE['type']:
    for i, ch in enumerate(s):
        if ch == ' ': continue
        rec('key', at + i / CUE['typeCps'] + rng.uniform(-0.006, 0.006), 0.32 * rng.uniform(0.7, 1.0), ratio=rng.uniform(0.92, 1.1), p=rng.uniform(-0.25, 0.25))
end_type = CUE['type'][-1][0] + len(CUE['type'][-1][1]) / CUE['typeCps']
bell(end_type + 0.05, 0.05, 2637, 3.0)
rec('stamp', CUE['stamp'], 0.9, peak=True); thud(CUE['stamp'], 0.35, 120, 40, 0.5)
rec('flash', CUE['flash'] - 0.82, 0.55)
# ---- board: pins slap on, strings pulled taut, marker highlights, camera whips
pins = [CUE[k] for k in ['pinP1', 'pinC0', 'pinE1', 'pinE2', 'pinE3', 'pinE4', 'pinE5', 'pinP2', 'pinClip', 'why']]
for i, p in enumerate(pins):
    rec('slide', p - 0.22, 0.12, start=0.3, dur=0.35, p=np.sin(i * 1.7) * 0.4)
    rec('tack', p + 0.1, 0.55, peak=True, p=np.sin(i * 1.7) * 0.3); thud(p + 0.02, 0.18, 180, 70, 0.25)
strs = [CUE[k] for k in ['strP1C0', 'strMap', 'strE1', 'strE2', 'strE3', 'strE4', 'strE5', 'strP2', 'strClip']] + [CUE['strClip'] + 0.12, CUE['why'] + 0.35]
for i, s in enumerate(strs): rec('twang', s + 0.5, 0.10, ratio=[1.0, 1.12, 0.94, 1.06][i % 4], p=np.cos(i) * 0.4)
hls = [wt('L02', 3) - 0.05, wt('L02', 4), wt('L03', 3), CUE['hlE1'], CUE['pinE2'] + 0.2, CUE['hlE2'], CUE['hlE2'] + 0.6, CUE['pinE3'] + 0.2, CUE['hlE3'] - 0.25,
       CUE['pinE4'] + 0.1, wt('L05', 11), CUE['pinE5'] + 0.1, CUE['pinP2'] + 0.05, CUE['hlGap'], CUE['hlTussle']]
for i, h in enumerate(hls): rec('marker', h - 0.02, 0.22, start=STROKES[i % len(STROKES)] - 0.02, dur=0.42, p=np.sin(i * 2.3) * 0.3)
for w in [10.75, 14.55, CUE['whipE3'], CUE['whipE4'], CUE['whipE5']]: rec('whoosh', w + 0.2, 0.35, peak=True)
rec('woosh', CUE['wideRoles'] + 0.35, 0.3, peak=True); rec('woosh', CUE['toClip'] + 0.3, 0.3, peak=True)
rec('circle', CUE['whyCircle'], 0.5)
# ---- the file: pull back, envelope, stamp, every thread, flap, card
rec('woosh', CUE['pullBack'] + 0.55, 0.35, peak=True); rec('low', CUE['pullBack'] + 0.3, 0.18)
rec('envelope', CUE['pinEnv'] - 0.45, 0.6); thud(CUE['pinEnv'] + 0.05, 0.3, 140, 45, 0.5)
rec('stamp', CUE['stamp2019'], 0.75, peak=True)
for i in range(16): rec('twang', CUE['reroute'] + 0.05 + i * 0.055 + 0.45, 0.05, ratio=1.0 + i * 0.045, p=np.sin(i * 0.9) * 0.7)
rec('woosh', CUE['pushEnv'] + 0.4, 0.25, peak=True)
rec('envelope', CUE['flap'] - 0.3, 0.5, ratio=1.1); rec('slide', CUE['cardOut'] - 0.1, 0.35, start=0.1, dur=1.0, f_out=0.2)
shimmer(CUE['flap'] + 0.2, 1.4, 0.04, 1760)
# ---- twist: lamp off, threads glow, Africa forms, the drop
rec('switch', CUE['lampOff'] - 0.02, 0.7); thud(CUE['lampOff'], 0.45, 90, 30, 1.2)
rec('woosh', CUE['pullOut'] + 0.6, 0.25, peak=True)
shimmer(CUE['glow'], 2.6, 0.07, 1320)
rec('riser', CUE['morph'] + 1.62 - 2.95, 0.35)
for i in range(16): ping(CUE['morph'] + 0.3 + i * 0.075, 0.035, penta(i + 3), p=np.sin(i * 0.7) * 0.7, decay=6)
rec('hit', CUE['morphEnd'], 0.35, peak=True); bell(CUE['morphEnd'] + 0.01, 0.06, 659.25, 0.8)
rec('revcrash', CUE['drop'] - 3.04, 0.55)
rec('big', CUE['drop'], 0.75, peak=True); thud(CUE['drop'], 0.4, 120, 34, 1.0)
# ---- Act III
rec('whoosh', wt('L12', 0) - 0.05, 0.2, peak=True)
rec('woosh', SC['brk'][0] + 0.15, 0.35, peak=True)
B = CUE['brk']
for at in [B[3], B[4], B[5]]: thud(at, 0.25, 160, 50, 0.4); swish(at + 0.05, 0.3, 0.08)
for at in [B[4] - 0.2, B[5] - 0.2, B[5] + 0.45]: swish(at + 0.15, 0.25, 0.12, lo=1500, hi=9000)
rec('low', 56.08, 0.4, peak=True); swish(56.2, 0.4, 0.2)
P = CUE['pil']
for i in range(3): tick(P[i], 0.12, 1800 + i * 300); pop(P[i] + 0.02, 0.08, 700 + 150 * i)
rec('woosh', P[3] - 0.05, 0.25, peak=True)
for i in range(3): swish(P[4 + i] + 0.1, 0.4, 0.22, p=-0.4 + 0.4 * i); thud(P[4 + i], 0.18, 140, 60, 0.3)
I = CUE['imp']
thud(I[1], 0.45, 150, 40, 0.8); bell(I[1] + 0.01, 0.07, 1046.5)
rec('woosh', 66.95, 0.2, peak=True); shimmer(66.95, 1.1, 0.04, 990)
for i in range(4): pop(I[3] + 0.6 + i * 0.12, 0.14, 800 + 120 * i)
for i in range(22): ping(I[6] + 0.1 + (i % 11) * 0.05, 0.03, penta(i % 10 + 2), p=np.sin(i * 1.3) * 0.7, decay=7)
M = CUE['com']
rec('whoosh', wt('L16', 7) - 0.05, 0.25, peak=True); rec('whoosh', M[3] - 0.1, 0.3, peak=True)
for i in range(5): tick(CUE['team'] + 0.05 + i * 0.16, 0.09, 2000 + i * 200)
for i in range(3): pop(M[5 + i], 0.16, 600 + 200 * i)
V = CUE['inv']; you = wt('L18', 6)
thud(you, 0.4, 150, 40, 0.8); bell(you + 0.01, 0.06, 880)
# ---- logo: the figures land on the beat, the light sweeps, the name rises
l0 = SC['logo'][0]
rec('woosh', l0 + 0.05, 0.35, peak=True); shimmer(l0, 0.9, 0.04, 1320)
for i, h in enumerate(HITS[:3]): bell(h, 0.13, [523.25, 659.25, 783.99][i], 1.4); thud(h, 0.2, 130, 50, 0.4)
shimmer(HITS[3], 1.0, 0.05, 1760)
for i, w in enumerate([wt('L20', 0), wt('L20', 1), wt('L20', 2)]): ping(w + 0.05, 0.05, [1046.5, 1318.5, 1568.0][i], decay=4)
ca = wt('L20', 2) + 0.4  # website and social icons pop in (logo.tsx Contacts)
for i, d in enumerate([0, 0.3, 0.38, 0.46, 0.54]): tick(ca + d, 0.05, 2600 + i * 150)
# ---- credit (house style: soft whoosh, the ring draws, a bell)
cr = SC['credit'][0]
if not CLIENT: rec('woosh', cr + 0.1, 0.3, peak=True); bell(cr + 0.55, 0.11, 1046.5)

# ================================================================== mix
mix = music * 0.6 + vo * 1.0 + fx * 0.8
if CLIENT: mix *= env([(0, 1), (DUR - 0.6, 1), (DUR, 0)])[:, None]
if os.environ.get('STEMS'):
    os.makedirs(R('out'), exist_ok=True)
    for nm, x in (('music', music * 0.6), ('vo', vo), ('fx', fx * 0.8)): np.save(R(f'out/stem_{nm}.npy'), x[::4].astype(np.float32))
pk = np.abs(mix).max(); mix = np.tanh(mix / pk * 1.15) * 0.9
os.makedirs(R('out'), exist_ok=True)
with wave.open(R('out/mix_raw.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', R('out/mix_raw.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
os.makedirs(R('public/audio'), exist_ok=True)
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,alimiter=limit=0.83:level=false,aresample=48000")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', R('out/mix_raw.wav'), '-af', af, '-t', str(DUR), '-ar', '48000', '-c:a', 'pcm_s16le', R(OUT)], check=True)
print('measured', m['input_i'], 'LUFS ->', R(OUT), 'strokes', [round(s, 2) for s in STROKES])
