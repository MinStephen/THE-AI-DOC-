import json, sys, subprocess
import numpy as np, soundfile as sf
S = sys.argv[1]; B = f"{S}/b2"; SR = 48000
tl = json.load(open(f"{B}/timeline.json"))
N = int((tl["total"] + .5) * SR)

def dec(path, ss=0.0, d=None, ch=2):
    cmd = ["ffmpeg", "-v", "quiet", "-ss", f"{ss:.3f}", "-i", path]
    if d: cmd += ["-t", f"{d:.3f}"]
    cmd += ["-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"]
    a = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32)
    return a.reshape(-1, ch).copy()

def place(buf, a, t, g=1.0):
    i = int(t * SR)
    if i < 0: a = a[-i:]; i = 0
    n = min(len(a), len(buf) - i)
    if n > 0: buf[i:i + n] += a[:n] * g

def mavg(x, w):
    c = np.cumsum(np.concatenate([[0.0], x.astype(np.float64)]))
    i = np.arange(len(x)); a = np.clip(i - w // 2, 0, len(x)); b = np.clip(i + w // 2 + 1, 0, len(x))
    return ((c[b] - c[a]) / (b - a)).astype(np.float32)
def rms(x): return float(np.sqrt(np.mean(x ** 2)) + 1e-9)

# ---- voice
vo = np.zeros((N, 2), np.float32)
for i, t in enumerate(tl["st"]):
    a = dec(f"{B}/vo/{i:02d}.wav", ch=1)[:, 0]
    a = a * (0.085 / rms(a[np.abs(a) > .01]) if np.any(np.abs(a) > .01) else 1)
    place(vo, np.stack([a, a], 1), t)
# small, warm room on the voice
rng = np.random.default_rng(3)
L = int(.45 * SR); ir = rng.normal(0, 1, (L, 2)).astype(np.float32) * np.exp(-np.linspace(0, 7, L))[:, None]
ir /= np.sqrt((ir ** 2).sum(0))
def fftconv(x, h):
    n = len(x) + len(h); nf = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nf, axis=0) * np.fft.rfft(h, nf, axis=0), nf, axis=0)[:len(x)].astype(np.float32)
vo = vo + .10 * fftconv(vo, ir)

# ---- voice envelope for ducking
env = np.abs(vo[:, 0]); k = int(.02 * SR)
env = mavg(env, k)
dn = np.zeros_like(env); rel = np.exp(-1 / (.45 * SR)); att = np.exp(-1 / (.03 * SR)); v = 0.0
step = 48
for j in range(0, len(env), step):
    x = env[j]; c = att if x > v else rel
    v = c ** step * v + (1 - c ** step) * x; dn[j:j + step] = v
duck = 1 - .52 * np.clip(dn / .05, 0, 1)

# ---- music
m = tl["music"]; mu = np.zeros((N, 2), np.float32)
a = dec(m["src"], m["ss"])
fi = int(4 * SR); a[:fi] *= np.linspace(0, 1, fi)[:, None]
place(mu, a, m["t"])
g = np.ones(N, np.float32)
st = tl["st"]; T15 = st[15]
def ramp(t0, t1, v0, v1):
    i0, i1 = int(t0 * SR), int(t1 * SR); g[i0:i1] *= np.linspace(v0, v1, i1 - i0)
# dip before the logo so the riser breathes, then full swell on ARK
ramp(T15 - 2.4, T15 - .2, 1.0, .30); g[int((T15 - .2) * SR):int(T15 * SR)] *= .30
ramp(T15, T15 + .05, .30 / .30, 1.0)
end = tl["total"]; fo = int(5 * SR); g[N - fo:] *= np.linspace(1, 0, fo) ** 1.5
mu = mu * g[:, None] * (.20 / max(rms(a), 1e-4)) * .55
# level-aware ducking: music sits ~8 dB under the voice, breathes up in the gaps
w = int(.4 * SR); p2 = mavg(mu[:, 0] ** 2 + mu[:, 1] ** 2, w) / 2
menv = np.sqrt(p2) + 1e-5
d = np.clip(dn / .05, 0, 1)
tv, tn = 10 ** (-33.5 / 20), 10 ** (-21 / 20)
gg = np.minimum(1.5, (tn * (1 - d) + tv * d) / menv)
k2 = int(.25 * SR); gg = mavg(gg, k2)
mu = mu * gg[:, None]

# ---- sfx
fx = np.zeros((N, 2), np.float32)
for e in tl["sfx"]:
    s = dec(f"{S}/dl/audio/sfx/{e['id']}.mp3", e.get("ss", 0) or 0, e.get("d"))
    if len(s) == 0: print("missing", e); continue
    f = int((e.get("fade") or .3) * SR); f = min(f, len(s) // 2)
    if f > 0: s[-f:] *= np.linspace(1, 0, f)[:, None]
    fi = min(int(.01 * SR), len(s)); s[:fi] *= np.linspace(0, 1, fi)[:, None]
    s = s / max(np.abs(s).max(), 1e-4) * .5
    place(fx, s, e["t"], e["g"])
# keep effects under the voice too
fx = fx * (1 - .35 * np.clip(dn / .05, 0, 1))[:, None]

mix = vo + mu + fx
mix /= max(1.0, np.abs(mix).max() / .95)
sf.write(f"{B}/mix_raw.wav", mix, SR, subtype="FLOAT")
print("levels  vo", 20 * np.log10(rms(vo)), "music", 20 * np.log10(rms(mu)), "fx", 20 * np.log10(rms(fx)))
for i, t in enumerate(tl["st"]):
    a, b = int(t * SR), int((t + tl["dur"][i]) * SR)
    print(i, "vo %.1f  mus %.1f  fx %.1f" % (20*np.log10(rms(vo[a:b])), 20*np.log10(rms(mu[a:b])), 20*np.log10(rms(fx[a:b]))))
