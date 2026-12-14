"""MoonPay ad audio. Times are seconds on the ad timeline (same as src/theme.ts SCENES).
Voice lines are separate Kokoro clips (research/vo/*.wav), each placed at its own time.
Writes out/mix_raw.wav; normalise to public/audio/mix.wav with ffmpeg loudnorm afterwards.
"""
import os, subprocess, wave
import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), '..')
NO_CREDIT = os.environ.get('NO_CREDIT') == '1'   # version that ends on the end card (54.8 s)
SR, DUR = 48000, (54.8 if NO_CREDIT else 57.0)
N = int(SR * DUR)
rng = np.random.default_rng(7)
R = lambda *p: os.path.join(ROOT, *p)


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


def fade(sig, a=0.01, b=0.04):
    s = sig.copy(); na, nb = int(a * SR), int(b * SR)
    s[:na] *= np.linspace(0, 1, na)[:, None]; s[-nb:] *= np.linspace(1, 0, nb)[:, None]
    return s


# ---- voices (narrator: Kokoro am_michael; brand: Kokoro af_bella)
VO = {
    'n01': 0.5, 'n02': 2.79, 'n03': 5.11, 'n04': 6.61, 'n05': 9.26, 'n06a': 10.88, 'n06b': 11.99, 'n06c': 13.14,
    'n07': 14.4, 'n08': 17.83, 'n09a': 21.72, 'n09b': 22.89, 'n09c': 24.0, 'n10': 24.93, 'n11': 28.34,
    'n12': 30.19, 'n13': 32.77, 'n14': 34.95, 'n15': 36.83,
    'b01': 39.0, 'b02': 39.85, 'b03': 41.08, 'b04': 41.72, 'b05': 42.38, 'b06': 43.08, 'b07': 43.83, 'b08': 44.63,
    'b09': 45.7, 'b10': 48.3, 'b11': 51.6,
}
voice = np.zeros((N, 2))
for k, at in VO.items():
    s = load(R('research/vo', k + '.wav'))
    s /= max(1e-6, np.abs(s).max())
    place(voice, fade(s), at, {'b09': 1.25}.get(k, 0.9 if k[0] == 'n' else 0.95))

# ---- music: Vox bed ("Unpretentious Reveal", SondreDrakensson, CC0) then the beat ("Future Bounce Loop 125 BPM", Cloud-10, CC0)
TEAR = 38.35
bed = load(R('research/music/vox_bed.mp3'), 0, 40)
bed = np.pad(bed, ((0, max(0, N - len(bed))), (0, 0)))[:N]
g = np.zeros(N); b = int((TEAR + 0.2) * SR)
g[:b] = 1.0
g[:int(0.8 * SR)] = np.linspace(0, 1, int(0.8 * SR))
fo = int(37.6 * SR); g[fo:b] = np.linspace(1, 0, b - fo)
beat = np.zeros((N, 2))
BEAT_AT = 37.75
bt = load(R('research/music/future_bounce.mp3'), 0, DUR - BEAT_AT)
place(beat, bt, BEAT_AT)
gb = np.ones(N); gb[:int(BEAT_AT * SR)] = 0
s0, s1 = int(BEAT_AT * SR), int(38.9 * SR)
gb[s0:s1] = np.linspace(0.0, 0.35, s1 - s0)      # the beat creeps in under the question, then drops at the tear
fo2 = int((53.9 if NO_CREDIT else 56.0) * SR); gb[fo2:] = np.linspace(1, 0, N - fo2) ** 1.4

# duck both under speech
vm = np.abs(voice).mean(1)
k = int(0.12 * SR)
env = np.convolve(vm, np.ones(k) / k, 'same')
duck = 1 - 0.7 * np.clip(env / 0.02, 0, 1)
duck = np.convolve(duck, np.ones(int(0.2 * SR)) / int(0.2 * SR), 'same')
music = bed * (g * duck)[:, None] * 0.5 + beat * (gb * (0.3 + 0.7 * duck))[:, None] * 0.34

# ---- effects (CC0 Freesound, see docs/notes.md) + synthesised paper rip, thuds and bells
SFX = R('research/sfx')
fx = np.zeros((N, 2))
cache = {}
def rec(name, at, gain=1.0, peak=False, start=0.0, dur=None):
    key = (name, start, dur)
    if key not in cache:
        f = next(x for x in os.listdir(SFX) if x.split('.')[0] == name)
        d = load(os.path.join(SFX, f), start, dur)
        cache[key] = d / max(1e-6, np.abs(d).max())
    d = cache[key]
    if peak: at -= np.argmax(np.abs(d).sum(1)) / SR
    place(fx, fade(d, 0.002, 0.03), at, gain)
# single key strikes cut from the typewriter recording
KEY_HITS = []
_tk = load(os.path.join(SFX, 'type_key.mp3'))
_e = np.convolve(np.abs(_tk).mean(1), np.ones(240) / 240, 'same')
_i = 0
while _i < len(_e) and len(KEY_HITS) < 8:
    if _e[_i] > _e.max() * 0.35:
        KEY_HITS.append(_tk[max(0, _i - 200): _i + int(0.09 * SR)] / max(1e-6, np.abs(_tk[_i:_i + 4000]).max()))
        _i += int(0.12 * SR)
    _i += 1
def typing(at, n, gain=0.3, gap=0.075):
    for i in range(n):
        if KEY_HITS:
            place(fx, fade(KEY_HITS[i % len(KEY_HITS)], 0.002, 0.02), at + i * gap + rng.uniform(-0.012, 0.012), gain * rng.uniform(0.7, 1.0))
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
def whoosh_up(at, dur=0.9, gain=0.35):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    X = np.fft.rfft(x); fq = np.fft.rfftfreq(n, 1 / SR)
    x = np.fft.irfft(X * np.exp(-((fq - 2500) / 2200) ** 2), n)
    s = x * (t / dur) ** 2.2; s /= np.abs(s).max()
    place(fx, np.stack([s, s], 1), at, gain)

# documentary part
typing(0.15, 8, 0.22)
for at in (0.6, 1.1, 1.6, 2.1): rec('paper_slide', at - 0.1, 0.18, start=0.3, dur=0.35); typing(at, 5)
typing(2.85, 12, 0.18, 0.06)
rec('scribble', 5.35, 0.3, start=1.0, dur=0.45); rec('type_ding', 6.0, 0.3)
thud(6.6, 0.35); rec('scribble', 8.3, 0.32, start=2.0, dur=0.5); typing(8.6, 6, 0.2)
rec('paper_slide', 9.2, 0.45, start=0.3, dur=0.6); rec('scribble', 9.9, 0.3, start=4.0, dur=0.4)
rec('paper_slide', 10.8, 0.45, start=0.3, dur=0.6); typing(10.88, 12); typing(11.99, 10); typing(13.14, 5)
rec('fs_368203', 13.1, 0.25)
rec('scribble', 13.55, 0.3, start=6.0, dur=0.35); rec('stamp', 13.85, 0.6, peak=True)
rec('paper_slide', 14.15, 0.4, start=0.3, dur=0.6); typing(14.45, 8, 0.22); rec('scribble', 15.0, 0.35, start=1.0, dur=0.45)
typing(15.9, 14, 0.25, 0.06)
rec('paper_slide', 17.7, 0.5, start=0.3, dur=0.6); typing(17.85, 9); typing(19.25, 9)
rec('stamp', 20.4, 0.55, peak=True); rec('scribble', 20.85, 0.32, start=2.0, dur=0.4); rec('type_ding', 21.15, 0.3)
thud(21.72, 0.45); thud(22.89, 0.4); typing(21.75, 9, 0.25); typing(22.92, 7, 0.25)
rec('stamp', 24.0, 0.7, peak=True)
rec('stamp', 27.7, 0.5, peak=True); rec('scribble', 25.35, 0.32, start=3.0, dur=0.4); rec('stamp', 29.3, 0.5, peak=True)
for at in (24.95, 25.1, 28.34): thud(at, 0.25, 180, 70)
thud(31.0, 0.5); thud(33.2, 0.5); thud(34.0, 0.45)
for i in range(16): rec('pop2', 33.25 + i * 0.05, 0.12)
rec('paper_slide', 34.8, 0.4, start=0.3, dur=0.6); typing(34.95, 12, 0.22, 0.06)
rec('scribble', 37.4, 0.35, start=1.0, dur=0.4)
rec('fs_511485', 37.9, 0.4); whoosh_up(37.6, 0.75, 0.3)
rip(TEAR, 0.6, 0.75)
# brand part
thud(38.9, 0.9, 170, 40); bell(38.95, 83, 0.22)
for i in range(6): rec('stickit', 39.0 + i * 0.09, 0.4, peak=True)
rec('whoosh_c', 39.85, 0.45, True); thud(39.85, 0.5, 150, 50)
for at in (41.08, 41.72, 42.38, 43.08, 43.83, 44.63):
    rec('whoosh_c', at, 0.4, True); rec('pop2', at + 0.02, 0.6)
rec('fs_368203', 43.15, 0.35); rec('fs_368203', 43.9, 0.3); rec('fs_368203', 44.7, 0.3)
rec('whoosh_a', 45.62, 0.55, True)
for at in (45.7, 46.45, 47.12): rec('click2', at, 0.55)
rec('chime', 47.95, 0.45)
rec('whoosh_b', 48.2, 0.5, True)
for at in (48.45, 48.95, 49.45): rec('click2', at, 0.55)
rec('fs_351408', 49.6, 0.25)
for at in (49.95, 50.2, 50.45): rec('pop5', at, 0.55)
rec('whoosh_deep', 50.95, 0.45); thud(51.2, 0.7); bell(51.25, 76, 0.22, 2.0); bell(51.3, 83, 0.18, 2.0)
for i in range(4): rec('stickit', 51.6 + i * 0.1, 0.3, peak=True)
rec('chime', 52.0, 0.35)
if not NO_CREDIT:
    rec('whoosh_deep', 54.65, 0.35); bell(55.0, 76, 0.14, 1.4)

mix = music + voice + fx * 0.7
pk = np.abs(mix).max(); mix = np.tanh(mix / pk * 1.3) * 0.95
os.makedirs(R('out'), exist_ok=True)
with wave.open(R('out/mix_raw_nocredit.wav' if NO_CREDIT else 'out/mix_raw.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', len(KEY_HITS), 'key hits')
