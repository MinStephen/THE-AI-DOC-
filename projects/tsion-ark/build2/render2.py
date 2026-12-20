import json, sys, math, subprocess, os, bisect
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

S, FMT = sys.argv[1], sys.argv[2]
B = f"{S}/b2"
FPS = 24
tl = json.load(open(f"{B}/timeline.json"))
TOTAL = tl["total"]; NF = int(round(TOTAL * FPS))
W, H = (1920, 1080) if FMT == "16x9" else (1080, 1920)
V = FMT == "9x16"
BAR = 0 if V else 138
BLUE = (55, 207, 254); ROYAL = (16, 96, 255); CHROME = (241, 242, 243)

# ---------------- fonts
F_SER = f"{S}/fonts/CormorantGaramond.ttf"; F_INT = "/usr/share/fonts/opentype/inter/"
_fc = {}
def ser(sz, w=500):
    k = ("s", sz, w)
    if k not in _fc:
        f = ImageFont.truetype(F_SER, sz)
        try: f.set_variation_by_axes([w])
        except Exception: pass
        _fc[k] = f
    return _fc[k]
def inter(sz, st="Regular"):
    k = ("i", sz, st)
    if k not in _fc: _fc[k] = ImageFont.truetype(F_INT + f"Inter-{st}.otf", sz)
    return _fc[k]

def ease(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def eout(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 3

# ---------------- text layers (cached RGBA)
_tc = {}
def text_layer(text, font, fill=CHROME, track=0, shadow=True, align="left", spacing=1.12):
    key = (text, id(font), fill, track, shadow, align)
    if key in _tc: return _tc[key]
    lines = text.split("\n")
    asc, desc = font.getmetrics(); lh = int((asc + desc) * spacing)
    def lw(s): return sum(font.getlength(c) + track for c in s) - (track if s else 0)
    w = int(max(lw(l) for l in lines)) + 40; h = lh * len(lines) + 40
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for n, l in enumerate(lines):
        x = 20 + ((w - 40 - lw(l)) / 2 if align == "center" else 0); y = 20 + n * lh
        for c in l:
            d.text((x, y), c, font=font, fill=fill + (255,)); x += font.getlength(c) + track
    if shadow:
        a = im.split()[3].filter(ImageFilter.GaussianBlur(10))
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sh.putalpha(a.point(lambda v: int(v * .75)))
        im = Image.alpha_composite(sh, im)
    _tc[key] = im
    return im

def paste(base, layer, x, y, op=1.0):
    """alpha-composite RGBA layer onto RGB base at (x,y) with opacity"""
    if op <= 0.003: return
    x, y = int(round(x)), int(round(y))
    if op < 0.999:
        a = np.asarray(layer.split()[3], np.float32) * op
        layer = layer.copy(); layer.putalpha(Image.fromarray(a.astype(np.uint8)))
    base.paste(layer, (x, y), layer)

# ---------------- grade + static layers
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
r2 = ((xx - W / 2) / (W * .70)) ** 2 + ((yy - H / 2) / (H * .70)) ** 2
VIG = (1 - .38 * np.clip(r2, 0, 1) ** 1.5)[..., None].astype(np.float32)
def grade(img, warm=0.0):
    a = np.asarray(img, np.float32) / 255.0
    a = np.clip((a - .5) * 1.07 + .5 + .005, 0, 1)
    l = a @ np.array([.299, .587, .114], np.float32)
    a = l[..., None] + (a - l[..., None]) * 1.08
    sh = (1 - l)[..., None] ** 2; hi = (l[..., None]) ** 2
    a = a + sh * np.array([-.004, .004, .018], np.float32) + hi * np.array([.016 + warm, .006, -.012], np.float32)
    a = np.clip(a * VIG if a.shape[0] == H else a, 0, 1)
    return Image.fromarray((a * 255 + .5).astype(np.uint8))

def scrim(img, top=0, bottom=0, strength=.6):
    a = np.asarray(img, np.float32)
    m = np.ones(H, np.float32)
    if top: m[:top] *= 1 - strength * (1 - np.linspace(0, 1, top)) ** 1.5
    if bottom: m[H - bottom:] *= 1 - strength * np.linspace(0, 1, bottom) ** 1.5
    return Image.fromarray((a * m[:, None, None]).astype(np.uint8))

# 9:16 band (for landscape video) with feathered edges
BAND_H = 1350; BAND_Y = (H - BAND_H) // 2 - 70
if V:
    bm = np.zeros(H, np.float32)
    for y in range(BAND_Y, BAND_Y + BAND_H):
        d = min(y - BAND_Y, BAND_Y + BAND_H - 1 - y); bm[y] = min(1, d / 120) ** 1.4
    BANDMASK = Image.fromarray((np.repeat(bm[:, None], W, 1) * 255).astype(np.uint8))

# ---------------- sources
class Reader:
    def __init__(self, src, ss):
        info = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height",
                               "-show_entries", "format=duration", "-of", "json", src], capture_output=True, text=True).stdout
        j = json.loads(info); w, h = j["streams"][0]["width"], j["streams"][0]["height"]
        self.dur = float(j["format"]["duration"])
        self.w, self.h = w, h
        self.p = subprocess.Popen(["ffmpeg", "-v", "quiet", "-ss", f"{ss:.3f}", "-i", src, "-vf", f"fps={FPS}",
                                   "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        self.k = -1; self.last = None
    def get(self, k):
        while self.k < k:
            b = self.p.stdout.read(self.w * self.h * 3)
            if len(b) < self.w * self.h * 3: self.k = 10 ** 9; break
            self.last = b; self.k += 1
        return Image.frombuffer("RGB", (self.w, self.h), self.last, "raw", "RGB", 0, 1)
    def close(self):
        try: self.p.kill()
        except Exception: pass

_img = {}
def load_img(p, maxw=4200):
    if p not in _img:
        im = Image.open(p).convert("RGB")
        if im.width > maxw: im = im.resize((maxw, int(im.height * maxw / im.width)), Image.LANCZOS)
        _img[p] = im
    return _img[p]

def cover(src, tw, th, z, cx, cy):
    sw, sh = src.size
    c = max(tw / sw, th / sh) * z
    vw, vh = tw / c, th / c
    x0 = min(max(cx * sw - vw / 2, 0), sw - vw); y0 = min(max(cy * sh - vh / 2, 0), sh - vh)
    out = src.resize((tw, th), Image.BICUBIC, box=(x0, y0, x0 + vw, y0 + vh))
    if c > 1.25: out = out.filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))
    elif c > 1.0: out = out.filter(ImageFilter.UnsharpMask(radius=1.0, percent=45, threshold=2))
    return out

# object cut-outs on a museum-dark backdrop
_obj = {}
def obj_cut(p):
    if p in _obj: return _obj[p]
    im = load_img(p, 2600); a = np.asarray(im, np.float32)
    k = 60; cs = np.concatenate([a[:k, :k].reshape(-1, 3), a[:k, -k:].reshape(-1, 3), a[-k:, :k].reshape(-1, 3), a[-k:, -k:].reshape(-1, 3)])
    bg = np.median(cs, 0)
    d = np.sqrt(((a - bg) ** 2).sum(2))
    lum = a.mean(2); bl = bg.mean()
    m = np.clip((d - 14) / 30, 0, 1)
    mi = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(2.2))
    # keep the biggest blob only via bbox crop
    bb = mi.point(lambda v: 255 if v > 128 else 0).getbbox()
    rgba = im.copy(); rgba.putalpha(mi)
    if bb:
        pad = 30; bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad))
        rgba = rgba.crop(bb)
    _obj[p] = rgba
    return rgba

_bd = {}
def backdrop(kind):
    if kind in _bd: return _bd[kind]
    c = np.array({"warm": (46, 32, 22), "gold": (54, 40, 14), "cool": (14, 26, 46)}[kind], np.float32)
    rr = np.sqrt(((xx - W / 2) / (W * .55)) ** 2 + ((yy - H * .46) / (H * .55)) ** 2)
    g = np.clip(1 - rr, 0, 1) ** 1.6
    a = 4 + g[..., None] * c
    _bd[kind] = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return _bd[kind]

# phone recordings
_rec = {}
def rec(name, skip, upto):
    k = (name, skip, upto)
    if k in _rec: return _rec[k]
    d = f"{S}/dl/app/hq/{name}"; files = []; durs = []
    for ln in open(f"{d}/list.txt"):
        ln = ln.strip()
        if ln.startswith("file"): files.append(f"{d}/" + ln.split("'")[1])
        elif ln.startswith("duration"): durs.append(float(ln.split()[1]))
    files = files[skip:upto]; durs = durs[skip:upto]
    cum = np.cumsum([0] + durs[:-1]).tolist()
    _rec[k] = (files, cum)
    return _rec[k]

if V: PH_H = 1380; PH_CY = 260 + PH_H // 2
else: PH_H = 860; PH_CY = 110 + PH_H // 2
PH_W = int(PH_H * 1082 / 2202)
PH_CX = W // 2 if V else int(W * .66)
BEZ = 16
def rounded_mask(w, h, r):
    m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255); return m
SCR_MASK = rounded_mask(PH_W, PH_H, int(PH_W * .075))
def make_bezel():
    bw, bh = PH_W + 2 * BEZ, PH_H + 2 * BEZ; pad = 80
    lay = Image.new("RGBA", (bw + 2 * pad, bh + 2 * pad), (0, 0, 0, 0))
    sh = Image.new("L", lay.size, 0); ImageDraw.Draw(sh).rounded_rectangle((pad + 10, pad + 30, pad + bw - 10, pad + bh + 10), int(PH_W * .1), fill=210)
    sh = sh.filter(ImageFilter.GaussianBlur(34))
    lay = Image.composite(Image.new("RGBA", lay.size, (0, 0, 0, 255)), lay, sh)
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle((pad, pad, pad + bw, pad + bh), int(PH_W * .1), fill=(16, 18, 22, 255), outline=(78, 84, 96, 255), width=3)
    d.rounded_rectangle((pad + 5, pad + 5, pad + bw - 5, pad + bh - 5), int(PH_W * .095), outline=(34, 37, 44, 255), width=2)
    return lay, pad
BEZEL, BPAD = make_bezel()
GLOW = None
def phone_glow():
    rr = np.sqrt(((xx - PH_CX) / (PH_W * 1.3)) ** 2 + ((yy - PH_CY) / (PH_H * .75)) ** 2)
    g = np.clip(1 - rr, 0, 1) ** 2
    return (g[..., None] * np.array([20, 80, 150], np.float32)).astype(np.float32)
GLOW = phone_glow()
_scr = {}
def screen(path):
    if path not in _scr:
        if len(_scr) > 60: _scr.clear()
        im = Image.open(path).convert("RGB").resize((PH_W, PH_H), Image.LANCZOS)
        _scr[path] = im
    return _scr[path]

# ---------------- shot renderer
readers = {}
def shot_frame(i, s, t):
    """returns (bg RGB, fg RGBA or None)"""
    a0 = s["t0"] - s["xf"]; p = (t - a0) / max(.01, s["t1"] - a0)
    typ = s["type"]
    if typ == "video":
        src = s["src"]
        if s.get("alt") and not V: src = s["alt"]
        if i not in readers:
            readers[i] = (Reader(src, s["ss"] + max(0, t - a0)), int(round(max(0, t - a0) * FPS)))
        r, k0 = readers[i]
        fr = r.get(int(round((t - a0) * FPS)) - k0)
        z = s["z0"] + (s["z1"] - s["z0"]) * ease(p)
        portrait_src = fr.height > fr.width
        if V and not portrait_src:
            im = cover(fr, W, BAND_H, z, s["cx"], s["cy"])
            bg = Image.new("RGB", (W, H), (0, 0, 0)); band = grade(im)
            canvas = Image.new("RGB", (W, H), (0, 0, 0)); canvas.paste(band, (0, BAND_Y))
            return Image.composite(canvas, bg, BANDMASK), None
        return grade(cover(fr, W, H, z, s["cx"], s["cy"])), None
    if typ == "still":
        im = load_img(s["src"]); e = ease(p)
        z = s["z0"] + (s["z1"] - s["z0"]) * e
        cx = s["c0"][0] + (s["c1"][0] - s["c0"][0]) * e; cy = s["c0"][1] + (s["c1"][1] - s["c0"][1]) * e
        out = grade(cover(im, W, H, z, cx, cy), warm=.01)
        if V: out = scrim(out, top=520, bottom=560, strength=.55)
        else: out = scrim(out, bottom=470, strength=.50)
        return out, None
    if typ == "object":
        cut = obj_cut(s["src"]); e = ease(p)
        h = (s["h0"] + (s["h1"] - s["h0"]) * e) * (H if not V else W * 1.15)
        w = h * cut.width / cut.height
        maxw = W * (.62 if not V else .86)
        if w > maxw: h *= maxw / w; w = maxw
        im = cut.resize((int(w), int(h)), Image.LANCZOS)
        bg = backdrop(s["glow"]).copy()
        cy = H * (.47 if not V else .46)
        # soft floor shadow
        shl = Image.new("L", (W, H), 0)
        ImageDraw.Draw(shl).ellipse((W / 2 - w * .45, cy + h * .44, W / 2 + w * .45, cy + h * .56), fill=150)
        shl = shl.filter(ImageFilter.GaussianBlur(28))
        bg = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), bg, shl)
        bg.paste(im, (int(W / 2 - w / 2), int(cy - h / 2)), im)
        return grade(bg, warm=.01), None
    if typ == "phone":
        files, cum = rec(s["rec"], s["skip"], s["upto"])
        tau = s["ss"] + max(0, t - a0) * s["rate"]
        j = max(0, min(len(files) - 1, bisect.bisect_right(cum, tau) - 1))
        # backdrop
        if i not in readers and s["back"]:
            readers[i] = (Reader(s["back"], 1.0 + max(0, t - a0)), int(round(max(0, t - a0) * FPS)))
        if s["back"]:
            r, k0 = readers[i]; fr = r.get(int(round((t - a0) * FPS)) - k0)
            small = cover(fr, W // 4, H // 4, 1.0 + .06 * ease(p), .5, .5).filter(ImageFilter.GaussianBlur(5))
            bgA = np.asarray(small.resize((W, H), Image.BILINEAR), np.float32) * .30
        else:
            bgA = np.zeros((H, W, 3), np.float32)
        bgA = np.clip(bgA * VIG + GLOW, 0, 255)
        bg = Image.fromarray(bgA.astype(np.uint8))
        fy = math.sin(t * 1.1) * 4
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        bx = PH_CX - PH_W // 2 - BEZ - BPAD; by = PH_CY - PH_H // 2 - BEZ - BPAD + fy
        lay.paste(BEZEL, (int(bx), int(by)), BEZEL)
        sc = screen(files[j]).convert("RGBA"); sc.putalpha(SCR_MASK)
        lay.paste(sc, (PH_CX - PH_W // 2, int(PH_CY - PH_H // 2 + fy)), sc)
        return bg, lay
    if typ == "card":
        return card(s, t, p), None
    raise ValueError(typ)

LOGO = Image.open(f"{S}/build/ark-logo.png").convert("RGBA")
def logo_layer(w, glow=True):
    lg = LOGO.resize((int(w), int(w * LOGO.height / LOGO.width)), Image.LANCZOS)
    if not glow: return lg
    pad = int(w * .15)
    L = Image.new("RGBA", (lg.width + 2 * pad, lg.height + 2 * pad), (0, 0, 0, 0))
    a = Image.new("L", L.size, 0); a.paste(lg.split()[3], (pad, pad))
    g = a.filter(ImageFilter.GaussianBlur(w * .025))
    gl = Image.new("RGBA", L.size, BLUE + (0,)); gl.putalpha(g.point(lambda v: int(v * .85)))
    L = Image.alpha_composite(L, gl); L.paste(lg, (pad, pad), lg)
    return L
_logo_cache = {}
def card(s, t, p):
    k = s["kind"]; img = Image.new("RGB", (W, H), (0, 0, 0))
    lt = t - s["t0"]
    if k == "words":
        txt = s["text"] if not V else "SOMEONE ELSE\nHOLDS YOUR\nMONEY."
        f = ser(118 if not V else 124, 600)
        L = text_layer(txt, f, track=6, align="center")
        op = eout(lt / .5)
        paste(img, L, W / 2 - L.width / 2, H / 2 - L.height / 2 - 10, op)
        return img
    if k == "title":
        rr = np.sqrt(((xx - W / 2) / (W * .6)) ** 2 + ((yy - H / 2) / (H * .5)) ** 2)
        g = np.clip(1 - rr, 0, 1) ** 2
        img = Image.fromarray((g[..., None] * np.array([40, 30, 22], np.float32)).astype(np.uint8))
        f = ser(132 if not V else 104, 500)
        txt = s["text"] if not V else "FROM CLAY\nTO CODE"
        L = text_layer(txt, f, track=14, align="center")
        op = eout(lt / 1.0) * (1 - ease((lt - (s["t1"] - s["t0"]) + .5) / .5))
        sc = 1.0 + .03 * lt
        L2 = L.resize((int(L.width * sc), int(L.height * sc)), Image.BICUBIC)
        paste(img, L2, W / 2 - L2.width / 2, H / 2 - L2.height / 2 - 40, op)
        d = ImageDraw.Draw(img); lw = int(220 * eout((lt - .4) / .8))
        if lw > 2: d.rectangle((W / 2 - lw / 2, H / 2 + L.height / 2 - 6, W / 2 + lw / 2, H / 2 + L.height / 2 - 4), fill=tuple(int(c * op) for c in BLUE))
        S2 = text_layer(s["sub"], inter(30 if not V else 34, "Light"), track=2, align="center")
        paste(img, S2, W / 2 - S2.width / 2, H / 2 + L.height / 2 + 14, op * eout((lt - .6) / .8))
        return img
    if k == "logo":
        # light sweep + logo reveal + flare
        a = np.zeros((H, W, 3), np.float32)
        fl = math.exp(-lt * 3.0)
        band = np.exp(-((yy - H * .5) / (H * .012)) ** 2) * np.exp(-((xx - W / 2) / (W * .55)) ** 2)
        a += (band * (0.25 + 1.2 * fl))[..., None] * np.array(BLUE, np.float32)
        rr = np.sqrt(((xx - W / 2) / (W * .5)) ** 2 + ((yy - H / 2) / (H * .35)) ** 2)
        a += (np.clip(1 - rr, 0, 1) ** 2 * (.35 + .65 * fl))[..., None] * np.array([12, 40, 80], np.float32)
        img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        lw0 = W * (.42 if not V else .70)
        sc = .94 + .06 * eout(lt / 2.5) + .01 * lt
        key = int(lw0 * sc / 4) * 4
        if key not in _logo_cache:
            if len(_logo_cache) > 8: _logo_cache.clear()
            _logo_cache[key] = logo_layer(key)
        L = _logo_cache[key]
        paste(img, L, W / 2 - L.width / 2, H / 2 - L.height / 2 - 30, eout(lt / .35))
        P2 = text_layer("POWERED BY TSION", inter(30 if not V else 36, "Medium"), fill=BLUE, track=12, align="center")
        paste(img, P2, W / 2 - P2.width / 2, H / 2 + L.height / 2 - 30, eout((lt - .9) / .6))
        return img
    if k == "end":
        rr = np.sqrt(((xx - W / 2) / (W * .55)) ** 2 + ((yy - H * .42) / (H * .45)) ** 2)
        g = np.clip(1 - rr, 0, 1) ** 2
        img = Image.fromarray((g[..., None] * np.array([8, 28, 60], np.float32)).astype(np.uint8))
        st27 = tl["st"][27]; d27 = tl["dur"][27]
        key = "endlogo"
        if key not in _logo_cache: _logo_cache[key] = logo_layer(W * (.24 if not V else .44))
        L = _logo_cache[key]; ly = H * (.30 if not V else .32) - L.height / 2
        paste(img, L, W / 2 - L.width / 2, ly, eout(lt / .6))
        phr = ["YOUR MONEY.", "YOUR WORLD.", "YOUR CALL."]; fr = [0, .36, .70]
        f = ser(84 if not V else 92, 600)
        if not V:
            x = None; Ls = [text_layer(q, f, track=6) for q in phr]
            tw = sum(l.width for l in Ls) - 40 * len(Ls) + 50 * 2; x = W / 2 - tw / 2
            for q, l, fq in zip(phr, Ls, fr):
                paste(img, l, x - 20, H * .55 - l.height / 2, eout((t - (st27 + d27 * fq)) / .45)); x += l.width - 40 + 50
        else:
            for n, (q, fq) in enumerate(zip(phr, fr)):
                l = text_layer(q, f, track=6, align="center")
                paste(img, l, W / 2 - l.width / 2, H * .50 + n * 120 - l.height / 2, eout((t - (st27 + d27 * fq)) / .45))
        u = text_layer("tsionark.com", inter(34 if not V else 40, "Medium"), fill=BLUE, track=3, align="center")
        paste(img, u, W / 2 - u.width / 2, H * (.70 if not V else .78), eout((t - (st27 + d27 + .5)) / .6))
        c = text_layer("A film by Stephen Wisdom", inter(26 if not V else 30, "Light"), track=2, align="center")
        paste(img, c, W / 2 - c.width / 2, H * (.78 if not V else .84), eout((t - (st27 + d27 + 1.3)) / .6))
        fo = 1 - ease((t - (TOTAL - 1.2)) / 1.2)
        if fo < 1: img = Image.eval(img, lambda v: int(v * fo))
        return img

# ---------------- overlays
def draw_overlays(img, t, phone_active):
    for o in tl["ov"]:
        if not (o["t0"] - .1 <= t <= o["t1"] + .6): continue
        op = eout((t - o["t0"]) / .5) * (1 - ease((t - o["t1"]) / .5))
        if op <= 0: continue
        k = o["kind"]
        if k == "year":
            Y = text_layer(o["text"], ser(92 if not V else 96, 500), track=2)
            sub = o["sub"]
            if V and len(sub) > 30:
                parts = sub.split("  ·  "); sub = parts[0] + "\n" + "  ·  ".join(parts[1:])
            Sb = text_layer(sub, inter(22 if not V else 28, "Medium"), fill=(225, 230, 236), track=3, spacing=1.5)
            if not V: x = 110; yb = H - BAR - 70; y = yb - Sb.height - Y.height + 30
            else: x = 70; y = 150
            dy = 12 * (1 - eout((t - o["t0"]) / .8))
            paste(img, Y, x - 20, y + dy, op)
            d = ImageDraw.Draw(img); ly = y + Y.height - 16
            d.rectangle((x, ly, x + int(70 * eout((t - o["t0"] - .2) / .6)), ly + 3), fill=tuple(int(c * op) for c in BLUE))
            paste(img, Sb, x - 20, ly + 2, op)
        elif k == "big":
            # darken centre for legibility
            Bg = text_layer(o["text"], ser(230 if not V else 210, 500), track=4, align="center")
            Sb = text_layer(o["sub"], inter(32 if not V else 36, "Medium"), fill=(255, 255, 255), track=3, align="center")
            sc = 1.0 + .04 * eout((t - o["t0"]) / 3)
            B2 = Bg.resize((int(Bg.width * sc), int(Bg.height * sc)), Image.BICUBIC)
            a = np.asarray(img, np.float32)
            rr = np.sqrt(((xx - W / 2) / (W * .45)) ** 2 + ((yy - H / 2) / (H * .30)) ** 2)
            m = 1 - .72 * op * np.clip(1 - rr, 0, 1) ** 1.0
            img.paste(Image.fromarray((a * m[..., None]).astype(np.uint8)))
            paste(img, B2, W / 2 - B2.width / 2, H / 2 - B2.height / 2 - 40, op)
            paste(img, Sb, W / 2 - Sb.width / 2, H / 2 + B2.height / 2 - 50, op)
        elif k == "side":
            if not V:
                T = text_layer(o["text"], ser(104, 600), track=2, spacing=1.0)
                Sb = text_layer(o["sub"], inter(22, "Medium"), fill=BLUE, track=4)
                x = 150; y = H / 2 - (T.height + Sb.height) / 2 - 30
                dx = 20 * (1 - eout((t - o["t0"]) / .7))
                paste(img, T, x - 20 + dx, y, op)
                paste(img, Sb, x - 20 + dx, y + T.height - 6, op)
            else:
                T = text_layer(o["text"].replace("\n", " "), ser(78, 600), track=2, align="center")
                Sb = text_layer(o["sub"], inter(26, "Medium"), fill=BLUE, track=4, align="center")
                paste(img, T, W / 2 - T.width / 2, 70, op)
                paste(img, Sb, W / 2 - Sb.width / 2, 70 + T.height - 22, op)
        elif k == "quote":
            q = o["text"] if not V else "“Your money stays in your\nown account, not ours.”"
            T = text_layer(q, ser(64 if not V else 64, 500), align="center")
            Sb = text_layer(o["sub"], inter(22 if not V else 26, "Medium"), fill=BLUE, track=4, align="center")
            y = (H - BAR - 150 - T.height) if not V else 120
            if not V and phone_active: return
            paste(img, T, W / 2 - T.width / 2, y, op); paste(img, Sb, W / 2 - Sb.width / 2, y + T.height - 14, op)
        elif k == "note":
            txt = o["text"] if not V else "Not investment advice. Crypto and market products\ncarry risk, including loss of principal."
            T = text_layer(txt, inter(26 if not V else 26, "Regular"), fill=(200, 205, 212), align="center", spacing=1.4)
            y = (BAR / 2 - T.height / 2) if not V else 140
            paste(img, T, W / 2 - T.width / 2, y, op * .9)

def draw_caption(img, t, phone_active):
    for c in tl["caps"]:
        if c["t0"] <= t < c["t1"] + .05:
            op = min(1, (t - c["t0"]) / .12)
            if not V:
                T = text_layer(c["text"], inter(32, "Medium"), fill=(236, 238, 241), track=1, align="center")
                paste(img, T, W / 2 - T.width / 2, H - BAR / 2 - T.height / 2 + 2, op)
            else:
                T = text_layer(c["text"], inter(48, "SemiBold"), fill=(248, 248, 250), track=1, align="center")
                y = 1730 if phone_active else 1690
                paste(img, T, W / 2 - T.width / 2, y - T.height / 2, op)
            return

# ---------------- main loop
def render(a, b, out):
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    shots = tl["shots"]
    for n in range(a, b):
        t = n / FPS
        act = [(i, s) for i, s in enumerate(shots) if s["t0"] - s["xf"] <= t < s["t1"]]
        for i in list(readers):
            if not any(i == j for j, _ in act): readers[i][0].close(); del readers[i]
        frame = None; fgs = []; phone_active = False
        for i, s in act:
            bg, fg = shot_frame(i, s, t)
            al = 1.0 if s["xf"] <= 0 else ease((t - (s["t0"] - s["xf"])) / s["xf"])
            if frame is None or al >= .999: frame = bg; fgs = [(fg, al)] if fg else []
            else:
                frame = Image.blend(frame, bg, al)
                fgs = [(f, a_ * (1 - al)) for f, a_ in fgs] + ([(fg, al)] if fg else [])
            if s["type"] == "phone" and al > .5: phone_active = True
        if frame is None: frame = Image.new("RGB", (W, H))
        if BAR:
            d = ImageDraw.Draw(frame); d.rectangle((0, 0, W, BAR - 1), fill=(0, 0, 0)); d.rectangle((0, H - BAR, W, H), fill=(0, 0, 0))
        for fg, al in fgs:
            if al > .01: paste(frame, fg, 0, 0, al)
        draw_overlays(frame, t, phone_active)
        draw_caption(frame, t, phone_active)
        enc.stdin.write(frame.tobytes())
    enc.stdin.close(); enc.wait()
    for i in list(readers): readers[i][0].close()

if __name__ == "__main__":
    if sys.argv[3] == "still":
        for tt in sys.argv[4].split(","):
            n = int(float(tt) * FPS); t = n / FPS
            render_one = None
            enc_out = f"{B}/test_{FMT}_{tt}.jpg"
            shots = tl["shots"]
            act = [(i, s) for i, s in enumerate(shots) if s["t0"] - s["xf"] <= t < s["t1"]]
            frame = None; fgs = []; pa = False
            for i, s in act:
                bg, fg = shot_frame(i, s, t)
                al = 1.0 if s["xf"] <= 0 else ease((t - (s["t0"] - s["xf"])) / s["xf"])
                if frame is None or al >= .999: frame = bg; fgs = [(fg, al)] if fg else []
                else: frame = Image.blend(frame, bg, al); fgs = [(f, a_ * (1 - al)) for f, a_ in fgs] + ([(fg, al)] if fg else [])
                if s["type"] == "phone" and al > .5: pa = True
            for i in list(readers): readers[i][0].close(); del readers[i]
            if BAR:
                d = ImageDraw.Draw(frame); d.rectangle((0, 0, W, BAR - 1), fill=(0, 0, 0)); d.rectangle((0, H - BAR, W, H), fill=(0, 0, 0))
            for fg, al in fgs: paste(frame, fg, 0, 0, al)
            draw_overlays(frame, t, pa); draw_caption(frame, t, pa)
            frame.save(enc_out, quality=88)
    else:
        wid, nw = int(sys.argv[3]), int(sys.argv[4])
        per = math.ceil(NF / nw); a = wid * per; b = min(NF, a + per)
        render(a, b, f"{B}/part_{FMT}_{wid}.mp4")
        print("done", FMT, wid, a, b)
