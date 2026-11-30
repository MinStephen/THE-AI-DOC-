"""Chowdeck ad audio. Ad timeline (seconds) shared with src/timeline.ts:
  narrator (Vox part): ad = src + NARR_OFF ; brand voice: ad = src + BRAND_OFF ; end line re-placed at END_AT.
Writes out/mix_raw.wav (normalised later to public/audio/mix.wav).
"""
import os, subprocess, wave
import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), '..')
SR, DUR = 48000, 55.0
N = int(SR * DUR)
NARR_OFF, BRAND_OFF, END_SRC, END_AT = 0.5, 35.76, 9.2, 49.3
rng = np.random.default_rng(5)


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


def fade(sig, a=0.02, b=0.04):
    s = sig.copy(); na, nb = int(a * SR), int(b * SR)
    s[:na] *= np.linspace(0, 1, na)[:, None]; s[-nb:] *= np.linspace(1, 0, nb)[:, None]
    return s


R = lambda *p: os.path.join(ROOT, *p)
voice = np.zeros((N, 2))
narr = load(R('research/narrator.mp3'))
place(voice, fade(narr), NARR_OFF, 1.0)
brand = load(R('research/brandvo.mp3'))
place(voice, fade(brand[:int(END_SRC * SR)]), BRAND_OFF, 0.95)
place(voice, fade(brand[int(END_SRC * SR):]), END_AT, 0.95)

# ---- music: Vox bed ("Unpretentious Reveal", SondreDrakensson, CC0) then the beat ("Reminder", kontraamusic, CC0)
bed = load(R('research/music/vox_bed.mp3'), 0, 36)
bed = np.pad(bed, ((0, max(0, N - len(bed))), (0, 0)))[:N]
g = np.zeros(N); a, b = 0, int(35.4 * SR)
g[a:b] = 1.0
g[:int(0.8 * SR)] = np.linspace(0, 1, int(0.8 * SR))
fo = int(34.6 * SR); g[fo:b] = np.linspace(1, 0, b - fo)
beat = np.zeros((N, 2))
bt = load(R('research/music/brand_beat.mp3'), 11.7, DUR - 34.0)
place(beat, bt, 34.0)
gb = np.ones(N); gb[:int(34.0 * SR)] = 0
s0, s1 = int(34.0 * SR), int(35.76 * SR)
gb[s0:s1] = np.linspace(0.0, 0.55, s1 - s0)          # the beat creeps in under the last line, then drops
fo2 = int(53.4 * SR); gb[fo2:] = np.linspace(1, 0, N - fo2) ** 1.4

# duck both under speech
vm = np.abs(voice).mean(1)
k = int(0.12 * SR)
env = np.convolve(vm, np.ones(k) / k, 'same')
duck = 1 - 0.7 * np.clip(env / 0.02, 0, 1)
duck = np.convolve(duck, np.ones(int(0.2 * SR)) / int(0.2 * SR), 'same')
music = bed * (g * duck)[:, None] * 0.26 + beat * (gb * (0.55 + 0.45 * duck))[:, None] * 0.9

# ---- effects (CC0 Freesound, see research/sfx/CREDITS.md) + synthesised paper rip and thuds
SFX = R('research/sfx')
fx = np.zeros((N, 2))
cache = {}
def rec(name, at, gain=1.0, peak=False):
    if name not in cache: cache[name] = load(os.path.join(SFX, name + '.wav'))
    d = cache[name]
    if peak: at -= np.argmax(np.abs(d).sum(1)) / SR
    place(fx, d, at, gain)
def typing(at, n, gain=0.35, gap=0.075):
    for i in range(n):
        rec('type_key1', at + i * gap + rng.uniform(-0.012, 0.012), gain * rng.uniform(0.7, 1.0))
def thud(at, gain=0.5, f0=140, f1=45):
    t = np.arange(int(0.45 * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 30)
    s = np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9))
    place(fx, np.stack([s, s], 1), at, gain)
def rip(at, dur=0.55, gain=0.6):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    X = np.fft.rfft(x); fq = np.fft.rfftfreq(n, 1 / SR)
    x = np.fft.irfft(X * (fq > 900) * (1 / (1 + (fq / 7000) ** 2)), n)
    crack = (rng.random(n) < 0.004) * rng.uniform(0.5, 1.5, n)
    crack = np.convolve(crack, np.exp(-np.arange(200) / 30), 'same')
    envl = np.minimum(1, t / 0.03) * (0.6 + 0.4 * np.sin(np.pi * t / dur)) * np.exp(-np.maximum(0, t - dur * 0.8) / 0.05)
    s = (x * 0.6 + crack * 0.9) * envl
    s /= np.abs(s).max()
    place(fx, np.stack([s, np.roll(s, 90)], 1), at, gain)
def bell(at, midi, gain=0.2, d=1.4):
    t = np.arange(int(d * SR)) / SR; f = 440 * 2 ** ((midi - 69) / 12)
    s = np.sin(2 * np.pi * f * t + 1.8 * np.sin(2 * np.pi * f * 3.5 * t) * np.exp(-t * 5)) * np.exp(-t * 3.2)
    place(fx, np.stack([s, s], 1), at, gain)

# Vox part (times = narrated word + 0.5)
for at in (0.7, 1.3, 1.9, 2.5): typing(at, 6)
rec('scribble1', 3.95, 0.35); rec('type_ding', 4.6, 0.3)
rec('paper_slide', 5.0, 0.55); rec('scribble1', 7.3, 0.35); rec('paper_slide', 8.1, 0.45); rec('stamp', 9.3, 0.6)
rec('scribble1', 11.0, 0.4); typing(12.4, 9)
rec('paper_slide', 13.6, 0.5); typing(13.7, 10); rec('stamp', 16.34, 0.55); rec('type_ding', 17.55, 0.3); typing(18.8, 14)
rec('scribble1', 20.3, 0.35)
thud(21.62, 0.45); thud(21.85, 0.4); thud(22.3, 0.3); thud(22.45, 0.3); thud(22.6, 0.3)
rec('stamp', 23.46, 0.55); rec('stamp', 24.82, 0.55); rec('scribble1', 26.94, 0.4)
thud(28.06, 0.5); thud(29.98, 0.5); thud(31.22, 0.5)
rec('type_ding', 35.0, 0.3)
rip(35.25, 0.6, 0.75)
# brand part
thud(35.8, 0.9, 170, 40); bell(35.85, 83, 0.25)
for i in range(6): rec('stickit', 36.05 + i * 0.09, 0.45)
for at in (37.52, 38.40, 39.44, 40.32, 41.44, 42.48):
    rec('whoosh_c', at, 0.4, True); rec('pop2', at + 0.02, 0.7)
rec('whoosh_a', 43.36, 0.55, True); rec('chime', 44.5, 0.45)
rec('whoosh_b', 45.0, 0.5, True)
for at in (45.3, 46.2, 47.1): rec('click2', at, 0.6)
for at in (47.7, 48.05, 48.4): rec('pop5', at, 0.6)
rec('whoosh_deep', 48.95, 0.45); thud(49.3, 0.7); bell(49.35, 76, 0.22, 2.0); bell(49.4, 83, 0.18, 2.0); rec('chime', 50.0, 0.4)
rec('whoosh_deep', 52.85, 0.35); bell(53.4, 76, 0.14, 1.4)

mix = music + voice + fx * 0.8
pk = np.abs(mix).max(); mix = np.tanh(mix / pk * 1.3) * 0.95
os.makedirs(R('out'), exist_ok=True)
with wave.open(R('out/mix_raw.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
