"""Cinematic / modern sound design for 'The Gate' - all synthesised, no samples."""
import json, numpy as np, soundfile as sf
SR = 44100
rng = np.random.default_rng(11)
tl = json.load(open('/tmp/claude-0/s/000725708401/scratchpad/rv2/src/timeline.json'))
T = tl['total']; N = int((T + 4) * SR)
sc = {s['name']: s for s in tl['scenes']}
def FR(x): return round(x * 30)
def S0(n): return FR(sc[n]['start']) / 30
def A(n, i, p=0):
    s = [x for x in tl['sents'] if x['scene'] == n][i]
    return FR(s['start'] + s['dur'] * p) / 30

def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def onepole(x, a):
    """vectorised-ish one-pole lowpass via cumulative filtering in blocks"""
    y = np.empty_like(x); acc = 0.0
    a = np.broadcast_to(a, x.shape)
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc); y[i] = acc
    return y
def lp_fft(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x))
def hp_fft(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (cutoff / np.maximum(f, 1)) ** 4); return np.fft.irfft(X, len(x))
def bp_fft(x, lo, hi): return hp_fft(lp_fft(x, hi), lo)
def saw(freq, t, phase=0):
    ph = np.cumsum(np.broadcast_to(freq, t.shape)) / SR + phase
    return 2 * (ph % 1) - 1
def env_adsr(d, a=0.01, r=0.3):
    t = tt(d); e = np.minimum(1, t / max(a, 1e-4)); tail = np.clip((d - t) / r, 0, 1); return e * tail

# ---------- instruments ----------
def sub_boom(d=2.5, f0=70, f1=32, amp=1.0):
    t = tt(d); f = f1 + (f0 - f1) * np.exp(-t * 6)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    return np.tanh(y * 2.2) * amp
def impact(amp=1.0):
    d = 3.0; t = tt(d)
    body = sub_boom(d, 90, 30)
    crack = hp_fft(noise(d), 800) * np.exp(-t * 18) * 0.5
    thud = lp_fft(noise(d), 300) * np.exp(-t * 9) * 1.4
    return (body + crack + thud) * amp
def braam(d=3.2, root=73.42, amp=0.6):
    t = tt(d); y = np.zeros_like(t)
    for k, det in enumerate([-0.12, -0.05, 0, 0.06, 0.13]):
        for mult in (1, 1.5, 2):
            y += saw(root * mult * (1 + det / 100 * 3), t, rng.random())
    y /= 15
    # brassy filter envelope
    cut = 180 + 1600 * np.exp(-t * 2.2) + 200 * np.exp(-t * 0.5)
    yl = onepole(y, np.clip(2 * np.pi * cut / SR, 0, 1))
    yl = onepole(yl, np.clip(2 * np.pi * cut / SR, 0, 1))
    e = np.minimum(1, t / 0.04) * np.exp(-t * 0.9)
    return np.tanh(yl * e * 3) * amp
def riser(d=2.0, amp=0.5, rev=True):
    t = tt(d); n = noise(d)
    out = np.zeros_like(t)
    seg = 2048
    for i in range(0, len(t), seg):
        c = 300 + 9000 * (t[i] / d) ** 2
        out[i:i + seg] = bp_fft(n[i:i + seg], c * 0.6, c * 1.4)
    tone = np.sin(2 * np.pi * np.cumsum(120 + 900 * (t / d) ** 2) / SR) * 0.25
    e = (t / d) ** 2.5
    return (out * 0.8 + tone) * e * amp
def reverse_swell(d=1.2, amp=0.5):
    x = impact(1.0)[:int(d * SR)]
    x = hp_fft(x, 200)
    return x[::-1] * np.linspace(0, 1, len(x)) ** 2 * amp
def whoosh(d=0.7, amp=0.5, up=True):
    t = tt(d); n = noise(d); out = np.zeros_like(t); seg = 1024
    for i in range(0, len(t), seg):
        p = t[i] / d; c = 400 + 4000 * (p if up else 1 - p)
        out[i:i + seg] = bp_fft(n[i:i + seg], c * 0.5, c * 1.8)
    return out * np.sin(np.pi * t / d) ** 2 * amp
def clang(f=210, amp=0.5):
    d = 2.6; t = tt(d); y = np.zeros_like(t)
    for m, dec, a in [(1, 2.0, 1), (2.76, 3.0, .6), (5.40, 4.5, .4), (8.93, 6, .25), (13.3, 8, .15)]:
        y += np.sin(2 * np.pi * f * m * t + rng.random() * 6) * np.exp(-t * dec) * a
    hit = lp_fft(noise(d), 2500) * np.exp(-t * 40) * 0.8
    return (y * 0.35 + hit) * amp
def taiko(amp=0.8):
    d = 1.5; t = tt(d); f = 55 + 70 * np.exp(-t * 18)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) + lp_fft(noise(d), 600) * np.exp(-t * 25) * 0.7) * amp
def kick808(note=36.71, d=0.9, amp=0.9, glide=None):
    t = tt(d); f = note + 110 * np.exp(-t * 30)
    if glide: f = f + (glide - note) * np.clip((t - 0.15) / 0.25, 0, 1)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    return np.tanh(y * 1.8) * amp
def clap(amp=0.5):
    d = 0.5; t = tt(d); n = bp_fft(noise(d), 900, 6000)
    e = np.zeros_like(t)
    for o in (0, 0.011, 0.022): e += np.exp(-np.clip(t - o, 0, None) * 60) * (t >= o)
    e += np.exp(-t * 14) * 0.5
    return n * e * amp
def hat(amp=0.18, open_=False):
    d = 0.25 if open_ else 0.06; t = tt(d)
    return hp_fft(noise(d), 7000) * np.exp(-t * (20 if open_ else 90)) * amp
def pluck(f, d=0.8, amp=0.2, bright=7):
    t = tt(d); y = np.zeros_like(t)
    for h in range(1, 9): y += np.sin(2 * np.pi * f * h * t) / h ** 1.2 * np.exp(-t * (bright + h * 2.5))
    return y * np.minimum(1, t / 0.002) * amp
def bell(f, d=2.5, amp=0.15):
    t = tt(d); y = np.zeros_like(t)
    for m, dec, a in [(1, 1.2, 1), (2.0, 2, .5), (3.01, 3, .3), (4.2, 4, .2), (5.4, 5, .12)]:
        y += np.sin(2 * np.pi * f * m * t) * np.exp(-t * dec) * a
    return y * amp
def pad(freqs, d, amp=0.1, att=1.0, rel=1.0, bright=1200, stereo_det=0.004):
    t = tt(d); L = np.zeros_like(t); R = np.zeros_like(t)
    for fq in freqs:
        for det in (-1, 1):
            L += saw(fq * (1 + det * stereo_det), t, rng.random())
            R += saw(fq * (1 - det * stereo_det * 1.3), t, rng.random())
    L = lp_fft(L, bright); R = lp_fft(R, bright)
    e = np.minimum(1, t / att) * np.clip((d - t) / rel, 0, 1)
    k = amp / (2 * len(freqs))
    return np.stack([L * e * k, R * e * k], 1)
def choir(freqs, d, amp=0.12):
    t = tt(d); L = np.zeros_like(t); R = np.zeros_like(t)
    for fq in freqs:
        vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t + rng.random() * 6)
        for h, a in [(1, 1), (2, .5), (3, .35), (4, .12), (5, .18)]:
            L += np.sin(2 * np.pi * np.cumsum(fq * h * vib) / SR) * a
            R += np.sin(2 * np.pi * np.cumsum(fq * h * vib * 1.002) / SR) * a
    e = np.minimum(1, t / 1.2) * np.clip((d - t) / 1.5, 0, 1)
    return np.stack([L, R], 1) * e[:, None] * amp / len(freqs)
def ui_click(amp=0.25):
    d = 0.05; t = tt(d); return (np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 160) + hp_fft(noise(d), 3000) * np.exp(-t * 300) * 0.3) * amp
def blip(f=1600, amp=0.12):
    d = 0.09; t = tt(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 45) * amp
def ping(amp=0.18):
    d = 1.6; t = tt(d); return (np.sin(2 * np.pi * 1318.5 * t) + 0.3 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 3) * amp
def err(amp=0.2):
    d = 0.45; t = tt(d); y = np.sign(np.sin(2 * np.pi * 180 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 120 * t)) * 0.5
    return lp_fft(y, 1800) * (t < 0.18) * amp + lp_fft(y, 1800) * ((t > 0.24) & (t < 0.42)) * amp
def paper(amp=0.15):
    d = 0.18; t = tt(d); return bp_fft(noise(d), 1500, 7000) * np.exp(-t * 25) * amp
def chain_rattle(d=0.8, amp=0.35):
    out = np.zeros(int(d * SR))
    for k in range(26):
        c = clang(500 + rng.random() * 1400, 0.25)[:int(0.25 * SR)]
        i = int(rng.random() * (len(out) - len(c)))
        out[i:i + len(c)] += c * (0.4 + rng.random() * 0.6)
    return out * amp
def heartbeat(amp=0.7):
    a = taiko(0.6); b = taiko(0.45); out = np.zeros(int(0.9 * SR)); out[:len(a)] += a[:len(out)]
    j = int(0.26 * SR); out[j:j + len(b)] += b[:len(out) - j]; return lp_fft(out, 400) * amp

# ---------- buses ----------
dry = np.zeros((N, 2)); wet = np.zeros((N, 2)); hall = np.zeros((N, 2))
music = np.zeros((N, 2))
def put(bus, t, x, g=1.0, pan=0.0, send=0.0, hsend=0.0):
    if x.ndim == 1: x = np.stack([x * (1 - pan) ** 0.5 * 1.0, x * (1 + pan) ** 0.5 * 1.0], 1) / np.sqrt(2) * np.sqrt(2)
    i = int(t * SR); n = min(len(x), N - i)
    if n <= 0 or i < 0: return
    bus[i:i + n] += x[:n] * g
    if send: wet[i:i + n] += x[:n] * g * send
    if hsend: hall[i:i + n] += x[:n] * g * hsend
def sfx(t, x, g=1.0, pan=0.0, send=0.25, hsend=0.0): put(dry, t, x, g, pan, send, hsend)
def mus(t, x, g=1.0, pan=0.0, send=0.2, hsend=0.0): put(music, t, x, g, pan, send, hsend)

# ================= HOOK =================
mus(0.0, pad([36.71, 73.42, 110.0], S0('gate') + 0.5, 0.55, att=0.6, bright=380), send=0.3)
sfx(0.0, whoosh(0.5, 0.25))
a0 = A('hook', 0)
sfx(a0 - 1.0, reverse_swell(1.0, 0.7), hsend=0.2)
sfx(a0, impact(1.0), hsend=0.5)
sfx(a0, braam(3.0, 73.42, 0.55), send=0.3, hsend=0.4)
for p in (0.22, 0.45): sfx(A('hook', 0, p) - 0.25, whoosh(0.35, 0.18, up=True), pan=(-0.4 if p < .3 else 0.4))
bn = A('hook', 1, 0.42)
sfx(bn - 1.2, riser(1.2, 0.18))
sfx(bn, bell(587.33, 3, 0.09), hsend=0.4); sfx(bn, bell(880, 3, 0.05), pan=0.3, hsend=0.4)
sfx(bn, sub_boom(2, 60, 36, 0.6))
sfx(bn, whoosh(0.9, 0.14, up=False), pan=-0.5)
for k in np.arange(A('hook', 1), S0('gate'), 0.5): sfx(k, blip(2600, 0.07), send=0.4)

# ================= GATE =================
g0, g1 = S0('gate'), S0('trail')
mus(g0, pad([36.71, 55.0, 73.42, 87.31], (A('gate', 5, 1) + 0.1) - g0 + 0.3, 0.6, att=1.5, bright=520), send=0.35)
for k in np.arange(g0 + 0.2, A('gate', 5, 0.8), 0.8): mus(k, heartbeat(0.65), send=0.1)
for i in range(1, 5):
    t = A('gate', i)
    sfx(t, clang(150 + i * 18, 0.7), pan=[-0.3, 0.3, -0.2, 0.2][i - 1], hsend=0.55)
    sfx(t, taiko(0.95), hsend=0.3)
    sfx(t, sub_boom(1.6, 80, 34, 0.55))
    sfx(t - 0.18, whoosh(0.22, 0.2))
s5 = A('gate', 5)
sfx(s5, chain_rattle(0.9, 0.3), hsend=0.2)
sfx(s5 + 18 / 30, clang(900, 0.25)); sfx(s5 + 19 / 30, impact(0.4))
for k in range(14): sfx(s5 - 0.3 + rng.random() * 3.2, paper(0.1), pan=rng.uniform(-0.8, 0.8))
no = A('gate', 5, 1) + 3 / 30
sfx(no - 1.0, riser(1.0, 0.22))
sfx(no, impact(1.3), hsend=0.7); sfx(no, braam(3.5, 55.0, 0.75), hsend=0.5)

# ================= TRAIL =================
t0, tEnd = (FR(A('trail', 0)) - 12) / 30, (FR(A('reveal', 0)) - 14) / 30
beat = 0.5  # 120 bpm
bassline = [36.71, 36.71, 43.65, 36.71, 49.0, 36.71, 43.65, 41.2]
k = 0
for t in np.arange(t0 + 0.05, tEnd - 0.4, beat / 2):
    f = bassline[(k // 2) % 8]
    tq = tt(beat / 2 * 0.9); y = saw(f * 2, tq) * 0.5 + saw(f * 2 * 1.005, tq) * 0.5
    y = lp_fft(y, 500 + 300 * (k % 4 == 0)) * env_adsr(beat / 2 * 0.9, 0.005, 0.08) * 0.32
    mus(t, y, send=0.1)
    mus(t, hat(0.07 if k % 2 else 0.12), pan=0.35, send=0.1)
    if k % 4 == 0: mus(t, kick808(36.71, 0.4, 0.45))
    k += 1
mus(t0, pad([73.42, 110, 146.83], tEnd - t0, 0.25, att=1.0, bright=900), send=0.4)
for j in range(34): sfx(t0 + 0.05 + j * 0.04, ui_click(0.08), pan=-0.6, send=0.1)
sfx(A('trail', 0), whoosh(1.0, 0.25))
sfx(A('trail', 1) + 6 / 30, err(0.22), send=0.3)
sfx(A('trail', 2), whoosh(0.5, 0.25, up=True))
for p in np.arange(A('trail', 2) - 0.4, tEnd - 0.5, 40 / 30): sfx(p, ping(0.08), hsend=0.4)
sfx(tEnd - 0.75, riser(0.75, 0.4))
sfx(tEnd - 0.6, reverse_swell(0.6, 0.45))

# ================= REVEAL =================
sfx(tEnd, impact(1.25), hsend=0.7)
sfx(tEnd, bell(1174.66, 3.5, 0.16), hsend=0.7)
ra = A('reveal', 0)
mus(tEnd, choir([146.83, 220.0, 293.66, 369.99, 440.0], 4.2, 0.3), send=0.5, hsend=0.3)
mus(tEnd, pad([73.42, 146.83, 220, 277.18, 369.99], 4.0, 0.45, att=0.05, rel=1.5, bright=2600), send=0.4)
sfx(ra, bell(587.33, 3, 0.2), hsend=0.6); sfx(ra + 0.08, bell(880, 3, 0.14), pan=0.4, hsend=0.6)
for j in range(12): sfx(ra + 0.6 + j * 0.09, bell(1760 * (1.0595 ** [0, 4, 7, 12, 7, 4][j % 6]), 0.8, 0.04), pan=np.sin(j), hsend=0.5)

# ================= PROOF + PLAYBOOK groove =================
p0 = (FR(A('proof', 0)) - 4) / 30
pl0, fin0 = S0('play'), S0('finale')
bt = 0.6  # 100 bpm
bar = bt * 4
chords = [[73.42, 146.83, 185.0, 220.0, 277.18, 329.63], [61.74, 123.47, 146.83, 185.0, 220.0, 277.18], [49.0, 98.0, 123.47, 146.83, 185.0, 246.94], [55.0, 110.0, 138.59, 164.81, 220.0, 277.18]]
arp = [[587.33, 739.99, 880, 1108.73], [493.88, 587.33, 739.99, 880], [392, 493.88, 587.33, 739.99], [440, 554.37, 659.25, 880]]
# proof: filtered pads + building
bi = 0
for b in np.arange(p0, pl0, bar):
    ch = chords[bi % 4]
    mus(b, pad(ch, bar + 0.4, 0.32, att=0.3, rel=0.4, bright=700 + 400 * bi), send=0.45)
    for s in range(8): mus(b + s * bt / 2, pluck(arp[bi % 4][s % 4], 0.6, 0.06, 6), pan=(-0.4 if s % 2 else 0.4), send=0.5)
    bi += 1
sfx(pl0 - 2.0, riser(2.0, 0.55)); sfx(pl0 - 0.8, reverse_swell(0.8, 0.5))
sfx(A('proof', 0, 0.4), whoosh(0.5, 0.2), pan=-0.4); sfx(A('proof', 0, 0.6), whoosh(0.5, 0.2), pan=0.4)
sfx(A('proof', 1, 0.05) + 2 / 30, whoosh(0.25, 0.2)); sfx(A('proof', 1, 0.32) + 2 / 30, whoosh(0.25, 0.2))
sfx(A('proof', 1, 0.62), bell(1318.5, 1.5, 0.08)); sfx(A('proof', 1, 0.62), ui_click(0.3))
# drop
sfx(pl0, impact(0.9), hsend=0.4)
bi = 0
for b in np.arange(pl0, fin0 - 0.01, bar):
    ch = chords[bi % 4]
    mus(b, pad(ch, bar + 0.3, 0.3, att=0.08, rel=0.3, bright=1800), send=0.35)
    root = ch[0] / 2
    for s in range(16):
        t = b + s * bt / 4
        if t >= fin0: break
        if s in (0, 6, 10): mus(t, kick808(root, 0.8, 0.8, glide=(root * 1.122 if s == 10 and bi % 2 else None)))
        if s in (4, 12): mus(t, clap(0.42), send=0.35)
        if s % 2 == 0: mus(t, hat(0.11), pan=0.3)
        elif bi % 4 == 3 and s > 11: mus(t, hat(0.08), pan=0.3)
        if s == 14: mus(t, hat(0.08, open_=True), pan=-0.3)
        if s % 2 == 0: mus(t, pluck(arp[bi % 4][(s // 2) % 4] * (2 if s % 8 == 6 else 1), 0.5, 0.075, 8), pan=(-0.45 if s % 4 else 0.45), send=0.45)
    bi += 1
for i in range(1, 6):
    t = A('play', i)
    sfx(t - 0.3, whoosh(0.45, 0.35)); sfx(t, sub_boom(1.0, 90, 40, 0.4)); sfx(t, ui_click(0.3))
sfx(A('play', 0, 0.6), bell(1174.66, 1.5, 0.1), hsend=0.4)
# chip pops / glows (read from the video timings)
def at(i, x):
    a = A('play', i); b = A('play', i + 1) if i < 5 else fin0
    return a + (b - a) * x
for i, xs in [(1, [0.4]), (2, [0.4, 0.55, 0.72, 0.4]), (3, [0.4, 0.75, 0.4, 0.72]), (4, [0.4, 0.62, 0.82]), (5, [0.4, 0.45])]:
    for x in xs: sfx(at(i, x), ui_click(0.22), pan=rng.uniform(-0.5, 0.5)); sfx(at(i, x), bell(1567.98, 0.6, 0.035), hsend=0.3)
for j in range(10): sfx(at(5, 0.3) + j * 40 / 30, ping(0.08), hsend=0.5)

# ================= FINALE =================
openAt = (FR(A('finale', 0, 1)) + 8) / 30
end = T
mus(fin0, pad([36.71, 73.42, 110.0], openAt - fin0 + 0.5, 0.55, att=0.4, bright=420), send=0.35)
for k in np.arange(fin0 + 0.1, openAt - 0.3, 0.8): mus(k, heartbeat(0.5))
sfx(fin0, impact(0.5)); sfx(openAt - 1.5, riser(1.5, 0.35)); sfx(openAt - 0.6, reverse_swell(0.6, 0.5))
sfx(openAt, impact(1.3), hsend=0.8); sfx(openAt, braam(3.5, 73.42, 0.55), hsend=0.5)
sfx(openAt + 0.1, clang(95, 0.4), hsend=0.6)  # door groan
sfx(openAt, whoosh(1.6, 0.35, up=False))
mus(openAt, choir([146.83, 220.0, 293.66, 369.99, 440.0, 587.33], end - openAt + 0.5, 0.38), send=0.5, hsend=0.3)
mus(openAt, pad([73.42, 146.83, 220, 277.18, 369.99, 440], end - openAt, 0.3, att=0.05, rel=2.0, bright=2400), send=0.45)
lg = A('finale', 2) - 4 / 30
sfx(lg - 0.15, bell(587.33, 3.5, 0.08), hsend=0.5); sfx(lg - 0.15, sub_boom(2.0, 70, 36, 0.35))
sfx(A('finale', 3), ui_click(0.2))
for j in range(8): sfx(A('finale', 3) + 0.3 + j * 0.3, bell(1760 * (1.0595 ** [0, 7, 12, 7][j % 4]), 0.9, 0.015), pan=np.sin(j * 2), hsend=0.5)

# ---------- reverb ----------
def ir(rt, seed):
    r = np.random.default_rng(seed); n = int(rt * SR); t = np.arange(n) / SR
    e = np.exp(-t * 6.9 / rt)
    L = r.standard_normal(n) * e; R = r.standard_normal(n) * e
    L = lp_fft(L, 6000); R = lp_fft(R, 6000)
    pre = int(0.02 * SR); L = np.concatenate([np.zeros(pre), L]); R = np.concatenate([np.zeros(pre), R])
    return np.stack([L, R], 1) / np.sqrt(np.sum(L ** 2))
def conv(x, h):
    n = len(x) + len(h); nf = 1 << (n - 1).bit_length()
    out = np.zeros((len(x), 2))
    for c in range(2):
        y = np.fft.irfft(np.fft.rfft(x[:, c], nf) * np.fft.rfft(h[:, c], nf), nf)[:len(x)]
        out[:, c] = y
    return out
print('reverb...')
wetm = conv(wet, ir(2.2, 1)) * 0.9
hallm = conv(hall, ir(4.0, 2)) * 1.0

# ---------- voice + ducking ----------
v, vsr = sf.read('/tmp/claude-0/s/000725708401/scratchpad/tts/out3/narration.wav')
if v.ndim > 1: v = v.mean(1)
v = np.interp(np.arange(0, len(v), vsr / SR), np.arange(len(v)), v)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
e = np.abs(voice); w = int(0.12 * SR); e = np.convolve(e, np.ones(w) / w, 'same')
act = np.clip(e / 0.025, 0, 1)
w2 = int(0.25 * SR); act = np.convolve(act, np.ones(w2) / w2, 'same')
duck_m = 1 - 0.72 * act; duck_s = 1 - 0.5 * act

mix = (music + wetm * 0.6) * duck_m[:, None] * 0.55 + (dry + hallm * 0.5) * duck_s[:, None] * 0.6 + np.stack([voice, voice], 1) * 1.0
mix = mix[:int(T * SR)]
fl = int(1.2 * SR); mix[-fl:] *= np.linspace(1, 0, fl)[:, None] ** 1.5
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix /= np.max(np.abs(mix)) / 0.95
sf.write('/tmp/claude-0/s/000725708401/scratchpad/audio/final_mix2.wav', mix, SR)
print('ok', round(len(mix) / SR, 2))
