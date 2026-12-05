"""THE AIDOC reel: "It Didn't Arrive With Robots."
Renders a 1080x1920 30fps kinetic-typography reel with synthesized beat-synced audio.
Usage: python3 video/build_reel.py  -> video/out/aidoc_reel.mp4
"""
import os, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "out"); os.makedirs(OUT, exist_ok=True)
W, H, FPS, DUR = 1080, 1920, 30, 21.0
BEAT = 0.5  # 120 BPM

BG = (22, 29, 39); LINE = (46, 60, 80); CYAN = (79, 232, 226)
VIOLET = (167, 139, 250); TEXT = (244, 247, 250); MUTED = (154, 171, 189)
F_HEAVY = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
F_BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
F_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

# (start, end, [(text, color, appear_offset_s)], flags)
SCENES = [
    (0.0, 2.0, [("IT DIDN'T ARRIVE", TEXT, 0.0), ("WITH ROBOTS.", MUTED, 1.0)], {}),
    (2.0, 4.0, [("IT ARRIVED", TEXT, 0.0), ("QUIETLY.", CYAN, 1.0)], {}),
    (4.0, 5.0, [("IN YOUR", TEXT, 0.0), ("INBOX.", CYAN, 0.0)], {}),
    (5.0, 6.0, [("YOUR", TEXT, 0.0), ("CODE.", CYAN, 0.0)], {}),
    (6.0, 7.0, [("YOUR", TEXT, 0.0), ("ART.", CYAN, 0.0)], {}),
    (7.0, 8.5, [("YOUR", TEXT, 0.0), ("JOB.", VIOLET, 0.0)], {"flash": True, "shake": True}),
    (8.5, 11.0, [("WHILE WE ARGUED", MUTED, 0.0), ("IF IT WAS REAL...", MUTED, 1.0)], {"quiet": True}),
    (11.0, 13.0, [("IT WAS ALREADY", TEXT, 0.0), ("HERE.", CYAN, 1.0)], {"flash": True}),
    (13.0, 16.0, [("SOMEONE HAS TO", TEXT, 0.0), ("DOCUMENT", VIOLET, 1.0), ("THIS.", VIOLET, 2.0)], {"riser": True}),
    (16.0, 18.5, [], {"reveal": True, "flash": True, "shake": True}),
    (18.5, 21.0, [("DOCUMENTING THE", TEXT, 0.0), ("AI REVOLUTION", CYAN, 0.5)], {"cta": True}),
]

def font(path, size): return ImageFont.truetype(path, size)

def fit_font(lines, maxw=940, start=150):
    size = start
    while size > 40:
        f = font(F_HEAVY, size)
        if all(f.getlength(t) <= maxw for t, _, _ in lines): return f
        size -= 4
    return font(F_HEAVY, size)

# ---------- static layers ----------
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
r = np.sqrt(((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
VIGNETTE = np.clip(1.15 - r ** 1.8 * 0.85, 0.25, 1.0)[..., None]
SCAN = (1 - 0.06 * (np.arange(H) % 4 == 0)).astype(np.float32)[:, None, None]
rng = np.random.default_rng(7)

avatar = Image.open(os.path.join(ROOT, "..", "avatar.jpg")).convert("RGB").resize((620, 620), Image.LANCZOS)
amask = Image.new("L", (620, 620), 0); ImageDraw.Draw(amask).ellipse((0, 0, 619, 619), fill=255)

def background(t):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    off = int((t * 40) % 90)
    for x in range(-90, W + 90, 90): d.line([(x + off * 0, 0), (x, H)], fill=(30, 40, 54), width=1)
    for y in range(-90, H + 90, 90): d.line([(0, y + off), (W, y + off)], fill=(30, 40, 54), width=1)
    glow = Image.new("RGB", (W, H), (0, 0, 0)); g = ImageDraw.Draw(glow)
    cx, cy = W / 2 + 160 * np.sin(t * 0.6), H * 0.45 + 120 * np.cos(t * 0.4)
    g.ellipse((cx - 420, cy - 420, cx + 420, cy + 420), fill=(18, 60, 70))
    g.ellipse((W - cx - 360, H - cy - 300, W - cx + 360, H - cy + 420), fill=(42, 30, 70))
    glow = glow.filter(ImageFilter.GaussianBlur(160))
    return Image.fromarray(np.clip(np.asarray(img, np.int16) + np.asarray(glow, np.int16), 0, 255).astype(np.uint8))

def hud(d, t, scene_idx):
    m = font(F_MONO, 30)
    d.text((70, 110), f"FILE {scene_idx + 1:03d} // THE AIDOC", font=m, fill=CYAN)
    if int(t * 2) % 2 == 0: d.ellipse((W - 205, 116, W - 183, 138), fill=(255, 70, 90))
    d.text((W - 170, 110), "REC", font=m, fill=TEXT)
    s = t; d.text((70, H - 150), f"00:{int(s):02d}:{int((s % 1) * 30):02d}", font=m, fill=MUTED)
    d.text((W - 340, H - 150), "2026 // ARCHIVE", font=m, fill=MUTED)
    for (x, y, dx, dy) in [(50, 80, 1, 1), (W - 50, 80, -1, 1), (50, H - 80, 1, -1), (W - 50, H - 80, -1, -1)]:
        d.line([(x, y), (x + 60 * dx, y)], fill=LINE, width=4); d.line([(x, y), (x, y + 60 * dy)], fill=LINE, width=4)

def ease_out(x): x = min(max(x, 0), 1); return 1 - (1 - x) ** 3

def text_layer(lines, local, f):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    lh = f.size * 1.08; total = lh * len(lines); y0 = H / 2 - total / 2
    for i, (txt, col, off) in enumerate(lines):
        p = local - off
        if p < 0: continue
        a = ease_out(p / 0.12)
        y = y0 + i * lh + (1 - a) * 40
        x = W / 2 - f.getlength(txt) / 2
        if col in (CYAN, VIOLET):  # neon glow under accent words
            gl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            ImageDraw.Draw(gl).text((x, y), txt, font=f, fill=col + (int(170 * a),))
            layer = Image.alpha_composite(layer, gl.filter(ImageFilter.GaussianBlur(22))); d = ImageDraw.Draw(layer)
        d.text((x, y), txt, font=f, fill=col + (int(255 * a),))
    return layer

def reveal_layer(local):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    s = 0.6 + 0.4 * ease_out(local / 0.35)
    size = int(620 * s)
    av = avatar.resize((size, size), Image.LANCZOS); mk = amask.resize((size, size), Image.LANCZOS)
    cx, cy = W // 2, int(H * 0.42)
    ring = Image.new("RGBA", (W, H), (0, 0, 0, 0)); rd = ImageDraw.Draw(ring)
    R = size // 2 + 26
    rd.ellipse((cx - R, cy - R, cx + R, cy + R), outline=CYAN + (255,), width=10)
    rd.arc((cx - R - 24, cy - R - 24, cx + R + 24, cy + R + 24), start=(local * 220) % 360, end=(local * 220) % 360 + 120, fill=VIOLET + (255,), width=8)
    layer = Image.alpha_composite(layer, ring.filter(ImageFilter.GaussianBlur(28)))
    layer = Image.alpha_composite(layer, ring)
    layer.paste(av, (cx - size // 2, cy - size // 2), mk)
    d = ImageDraw.Draw(layer)
    if local > 0.5:
        a = ease_out((local - 0.5) / 0.15)
        f = font(F_HEAVY, 150); t = "THE AIDOC"
        x = W / 2 - f.getlength(t) / 2; y = cy + R + 90 + (1 - a) * 30
        gl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(gl).text((x, y), t, font=f, fill=CYAN + (int(200 * a),))
        layer = Image.alpha_composite(layer, gl.filter(ImageFilter.GaussianBlur(26))); d = ImageDraw.Draw(layer)
        d.text((x, y), t, font=f, fill=TEXT + (int(255 * a),))
    return layer

def cta(d, local):
    if local < 1.0: return
    f = font(F_BOLD, 44); t = "FOLLOW FOR THE NEXT FILE  >"
    w = f.getlength(t) + 80; x = W / 2 - w / 2; y = H * 0.70
    d.rounded_rectangle((x, y, x + w, y + 100), radius=50, fill=CYAN)
    d.text((x + 40, y + 24), t, font=f, fill=(13, 20, 28))

def glitch(arr, amt):
    out = arr.copy(); sh = int(26 * amt)
    out[..., 0] = np.roll(arr[..., 0], sh, axis=1); out[..., 2] = np.roll(arr[..., 2], -sh, axis=1)
    for _ in range(int(10 * amt)):
        y = rng.integers(0, H - 80); h = rng.integers(10, 80)
        out[y:y + h] = np.roll(out[y:y + h], rng.integers(-120, 120), axis=1)
    return out

def frame(t):
    si = next(i for i, s in enumerate(SCENES) if s[0] <= t < s[1]) if t < SCENES[-1][1] else len(SCENES) - 1
    st, en, lines, fl = SCENES[si]; local = t - st
    img = background(t).convert("RGBA")
    if fl.get("reveal"): img = Image.alpha_composite(img, reveal_layer(local))
    elif lines: img = Image.alpha_composite(img, text_layer(lines, local, fit_font(lines)))
    d = ImageDraw.Draw(img)
    if fl.get("cta"): cta(d, local)
    hud(d, t, si)
    # punch-in camera: 1.14 -> 1.0 fast, then slow push
    z = 1.0 + 0.14 * (1 - ease_out(local / 0.18)) + 0.025 * local
    if fl.get("quiet"): z = 1.0 + 0.012 * local
    img = img.convert("RGB")
    cw, ch = int(W / z), int(H / z)
    sx, sy = 0, 0
    if fl.get("shake") and local < 0.4:
        k = (0.4 - local) / 0.4; sx, sy = rng.normal(0, 22 * k, 2)
    l, tp = int((W - cw) / 2 + sx), int((H - ch) / 2 + sy)
    l, tp = max(0, min(W - cw, l)), max(0, min(H - ch, tp))
    img = img.crop((l, tp, l + cw, tp + ch)).resize((W, H), Image.BILINEAR)
    arr = np.asarray(img).astype(np.float32)
    if local < 0.1 and si > 0: arr = glitch(arr, 1 - local / 0.1)
    if fl.get("quiet"): arr = arr * 0.85 + arr.mean(axis=2, keepdims=True) * 0.15  # desaturate the lull
    arr = arr * VIGNETTE * SCAN + rng.normal(0, 7, (H, W, 1))
    if fl.get("flash") and local < 0.1: arr = arr + 255 * (1 - local / 0.1) * 0.85
    if t > DUR - 0.25: arr *= (DUR - t) / 0.25
    return np.clip(arr, 0, 255).astype(np.uint8)

# ---------- audio ----------
SR = 44100
def synth_audio(path):
    n = int(SR * DUR); a = np.zeros(n); tt = np.arange(n) / SR
    def add(sig, at, g=1.0):
        i = int(at * SR); j = min(n, i + len(sig)); a[i:j] += g * sig[: j - i]
    def kick():
        t = np.arange(int(0.4 * SR)) / SR; f = 45 + 110 * np.exp(-t * 30)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)
    def hat():
        t = np.arange(int(0.06 * SR)) / SR; z = np.diff(rng.normal(0, 1, len(t) + 1)); return z * np.exp(-t * 70) * 0.25
    def snare():
        t = np.arange(int(0.25 * SR)) / SR
        return (rng.normal(0, 1, len(t)) * 0.6 + np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 18) * 0.5
    def boom():
        t = np.arange(int(2.0 * SR)) / SR; f = 35 + 80 * np.exp(-t * 6)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2) + rng.normal(0, 1, len(t)) * np.exp(-t * 14) * 0.5)
    def blip():
        t = np.arange(int(0.08 * SR)) / SR; return np.sign(np.sin(2 * np.pi * 900 * t)) * np.exp(-t * 40) * 0.12
    quiet = lambda x: 8.5 <= x < 11.0
    b = 0.0
    while b < 18.5:
        if not quiet(b):
            add(kick(), b, 0.9)
            add(hat(), b + 0.25, 0.8); add(hat(), b + 0.125, 0.35) if b >= 4 else None
            if b >= 4 and int(round(b / BEAT)) % 2 == 1: add(snare(), b, 0.7)
        elif abs(b % 1.0) < 1e-6: add(kick(), b, 0.45)  # heartbeat in the lull
        b += BEAT
    for st, *_ in SCENES[1:]: add(blip(), st, 1.0)
    add(boom(), 7.0, 1.0); add(boom(), 16.0, 1.3); add(boom(), 11.0, 0.6)
    # sub drone with sidechain-ish pump
    drone = 0.18 * np.sin(2 * np.pi * 55 * tt) + 0.07 * np.sin(2 * np.pi * 82.4 * tt) + 0.05 * np.sin(2 * np.pi * 110 * tt + np.sin(tt))
    pump = 1 - 0.6 * np.exp(-((tt % BEAT) * 14))
    a += drone * pump
    # riser 13 -> 16
    i0, i1 = int(13 * SR), int(16 * SR); rt = np.arange(i1 - i0) / SR; prog = rt / 3.0
    rise = np.sin(2 * np.pi * np.cumsum(220 + 1400 * prog ** 2) / SR) * 0.15 + rng.normal(0, 1, len(rt)) * 0.12
    a[i0:i1] += rise * prog ** 2
    a[int(15.92 * SR):int(16.0 * SR)] *= 0.05  # half-beat of silence before the drop
    a = np.tanh(a * 1.4); a /= np.max(np.abs(a)) * 1.05
    fade = np.ones(n); fade[-int(0.4 * SR):] = np.linspace(1, 0, int(0.4 * SR)); a *= fade
    st = np.stack([a, a], 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())

if __name__ == "__main__":
    wav = os.path.join(OUT, "music.wav"); synth_audio(wav)
    final = os.path.join(OUT, "aidoc_reel.mp4")
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                          "-af", "loudnorm=I=-14:TP=-1.0", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", final],
                         stdin=subprocess.PIPE)
    for k in range(int(DUR * FPS)):
        p.stdin.write(frame(k / FPS).tobytes())
        if k % 60 == 0: print(f"frame {k}/{int(DUR * FPS)}", flush=True)
    p.stdin.close(); p.wait(); print("wrote", final)
