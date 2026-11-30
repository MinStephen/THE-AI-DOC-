"""NEO ad audio: places the kids' dialogue, builds per-frame mouth data, and mixes music + effects.
Everything is driven by the LINES / CUES tables below (seconds on the ad timeline), which match src/timeline.ts.
Writes public/audio/mix.wav and src/lips.json.
"""
import json, os, subprocess, wave
import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), '..')
SR, FPS, DUR = 48000, 30, 45.0
N = int(SR * DUR)


def load(path, start=0.0, dur=None):
    args = ['ffmpeg', '-v', 'error', '-ss', str(start)] + (['-t', str(dur)] if dur else []) + ['-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(args, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)


def place(bus, sig, at, gain=1.0):
    i = int(round(at * SR))
    if i < 0:
        sig = sig[-i:]; i = 0
    n = min(len(sig), N - i)
    if n > 0:
        bus[i:i + n] += sig[:n] * gain


# ---- dialogue: (who, source start, source end, ad time) -- source = ElevenLabs take "b" (word-timed by Scribe)
GIRL = os.path.join(ROOT, 'public/audio/girl_b.mp3')
BOY = os.path.join(ROOT, 'public/audio/boy_b.mp3')
LINES = [
    ('boy', 0.60, 5.00, 0.25),    # [sigh] Online shopping? Fake products, late deliveries...
    ('girl', 0.10, 2.25, 4.94),   # That's because you haven't met NEO!
    ('girl', 2.40, 6.95, 8.02),   # Laptops, phones, TVs, ACs... even cars and bikes!
    ('boy', 5.00, 7.78, 15.32),   # Gaming setup? I'll get the wrong parts.
    ('girl', 7.05, 8.95, 18.33),  # NEO checks it works together.
    ('girl', 9.10, 11.45, 24.53), # Pay with Flutterwave, card or transfer.
    ('boy', 7.95, 12.28, 29.75),  # Free delivery across Nigeria. One hundred percent authentic.
    ('girl', 11.88, 13.62, 37.75),  # Browse, Pay, Relax!
    ('boy', 12.36, 14.40, 37.75),   # Browse, Pay, Relax!
]
voice = {'girl': np.zeros((N, 2)), 'boy': np.zeros((N, 2))}
for who, s0, s1, at in LINES:
    seg = load(GIRL if who == 'girl' else BOY, s0, s1 - s0)
    fade = int(0.02 * SR)
    seg[:fade] *= np.linspace(0, 1, fade)[:, None]; seg[-fade:] *= np.linspace(1, 0, fade)[:, None]
    place(voice[who], seg, at, 0.95 if who == 'girl' else 1.0)

# ---- mouth data: per frame, open when the speaker's envelope is above their speech threshold
lips = {}
for who in ('girl', 'boy'):
    mono = voice[who].mean(1)
    hop = SR // FPS
    frames = len(mono) // hop
    rms = np.sqrt(np.mean(mono[:frames * hop].reshape(frames, hop) ** 2, 1))
    db = 20 * np.log10(rms + 1e-7)
    speaking = db > -42
    thr = np.percentile(db[speaking], 45) if speaking.any() else -30
    is_open = (db > thr).astype(int)
    # never hold the mouth open more than 4 frames: alternate so it reads as syllables
    run = 0
    for i in range(frames):
        run = run + 1 if is_open[i] else 0
        if run > 4:
            is_open[i] = 0; run = 0
    amp = np.clip((db + 45) / 30, 0, 1)
    lips[who] = {'open': is_open.tolist(), 'amp': [round(float(a), 3) for a in amp]}
json.dump(lips, open(os.path.join(ROOT, 'src/lips.json'), 'w'))

# ---- music: "Kemet | Afro Instrumental" (kontraamusic, Freesound 788623, CC0). Its first build (track 9.3 s) lands on 7.5 s.
music = load(os.path.join(ROOT, 'research/music/kemet.mp3'), 1.8, DUR)
music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
g = np.ones(N)
g[:int(0.4 * SR)] = np.linspace(0.3, 1, int(0.4 * SR))
fo = int(43.6 * SR); g[fo:] = np.linspace(1, 0.0, N - fo) ** 1.3
# duck under speech (-9 dB), smoothed
vmono = np.abs(voice['girl']).mean(1) + np.abs(voice['boy']).mean(1)
k = int(0.12 * SR)
env = np.convolve(vmono, np.ones(k) / k, 'same')
duck = 1 - 0.65 * np.clip(env / 0.02, 0, 1)
duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music *= (g * duck)[:, None] * 0.85

# ---- effects (CC0 Freesound recordings, see research/sfx/CREDITS.md) + synth impacts
SFX = os.path.join(ROOT, 'research/sfx')
fx = np.zeros((N, 2))
def rec(name, at, gain=1.0, peak=False):
    d = load(os.path.join(SFX, name + '.wav'))
    if peak:
        at -= np.argmax(np.abs(d).sum(1)) / SR
    place(fx, d, at, gain)
def thud(at, gain=0.6, f0=150, f1=42):
    t = np.arange(int(0.5 * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 30)
    s = np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8))
    place(fx, np.stack([s, s], 1), at, gain)
def bell(at, midi, gain=0.2, d=1.2):
    t = np.arange(int(d * SR)) / SR; f = 440 * 2 ** ((midi - 69) / 12)
    s = np.sin(2 * np.pi * f * t + 1.8 * np.sin(2 * np.pi * f * 3.5 * t) * np.exp(-t * 5)) * np.exp(-t * 3.5)
    place(fx, np.stack([s, s], 1), at, gain)

CUES = [
    # hook stamps
    ('thud', 2.05), ('thud', 3.17), ('rec', 'click2', 0.55, 0.5),
    ('rec', 'whoosh_b', 4.75, 0.6, True), ('thud', 6.36, 0.8), ('bell', 6.38, 83),
    ('rec', 'whoosh_deep', 7.05, 0.5), ('thud', 7.5, 0.9),
    # browse: a pop per product
    ('rec', 'pop2', 8.10, 0.8), ('rec', 'pop2', 8.90, 0.8), ('rec', 'pop5', 9.54, 0.8), ('rec', 'pop2', 10.26, 0.8),
    ('rec', 'whoosh_a', 11.38, 0.6, True), ('rec', 'whoosh_c', 11.86, 0.5, True), ('rec', 'click2', 12.6, 0.5),
    # build
    ('rec', 'whoosh_b', 15.0, 0.6, True), ('thud', 16.56, 0.4), ('thud', 17.0, 0.4),
    ('rec', 'whoosh_a', 18.45, 0.6, True), ('thud', 19.0, 0.7), ('rec', 'chime', 19.55, 0.55),
    ('rec', 'click2', 20.6, 0.6), ('rec', 'click2', 21.0, 0.6), ('rec', 'click2', 21.4, 0.6),
    # pay
    ('rec', 'whoosh_c', 24.23, 0.6, True), ('thud', 24.6, 0.6), ('rec', 'pop5', 24.87, 0.7), ('rec', 'pop5', 25.59, 0.7),
    ('rec', 'pop5', 26.15, 0.7), ('rec', 'chime', 26.9, 0.5),
    # relax
    ('rec', 'whoosh_deep', 29.3, 0.4), ('rec', 'register', 31.9, 0.5), ('thud', 32.25, 0.7), ('thud', 34.25, 0.7),
    # hero
    ('thud', 37.75, 0.8), ('thud', 38.1, 0.8), ('thud', 38.65, 0.9),
    ('rec', 'whoosh_a', 39.85, 0.6, True), ('thud', 40.2, 0.8), ('bell', 40.25, 76, 0.25, 2.0), ('bell', 40.3, 83, 0.2, 2.0),
    ('rec', 'chime', 41.0, 0.45),
    # credit
    ('rec', 'whoosh_deep', 43.0, 0.35), ('bell', 43.5, 76, 0.15, 1.6),
]
for c in CUES:
    if c[0] == 'thud':
        thud(c[1], *(c[2:] or ()))
    elif c[0] == 'bell':
        bell(c[1], c[2], *c[3:])
    else:
        rec(c[1], c[2], *c[3:])

mix = music + voice['girl'] * 1.0 + voice['boy'] * 1.0 + fx * 0.8
pk = np.abs(mix).max(); mix = np.tanh(mix / pk * 1.3) * 0.95
raw = os.path.join(ROOT, 'out/mix_raw.wav'); os.makedirs(os.path.dirname(raw), exist_ok=True)
with wave.open(raw, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('lines placed', len(LINES), 'cues', len(CUES))
