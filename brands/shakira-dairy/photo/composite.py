"""Put the Shakira Dairy artwork onto real photographs (perspective warp + the photo's own shading)."""
import os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
SRC, TEX, OUT = (os.path.join(HERE, d) for d in ("src", "tex", "renders"))
LOGO = os.path.join(HERE, "..", "out", "logo")
NAVY, CREAM, GOLD, BEAN, MILK = (22, 41, 79), (242, 230, 204), (201, 154, 58), (34, 22, 15), (251, 247, 238)
FR = os.path.join(TEX, "Fraunces-Bold.ttf")
IB = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
ISB = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"


def coeffs(dst, src):
    """PIL perspective coefficients mapping output (dst quad) -> input (src quad)."""
    A, b = [], []
    for (x, y), (u, v) in zip(dst, src):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); b.append(v)
    return np.linalg.solve(np.array(A, float), np.array(b, float)).tolist()


def warp(art, quad, size, ss=2):
    """Warp RGBA art onto quad (TL,TR,BR,BL) in an image of `size`, supersampled."""
    W, H = size
    q = [(x * ss, y * ss) for x, y in quad]
    w, h = art.size
    c = coeffs(q, [(0, 0), (w, 0), (w, h), (0, h)])
    big = art.convert("RGBA").transform((W * ss, H * ss), Image.PERSPECTIVE, c, Image.BICUBIC)
    m = Image.new("L", (W * ss, H * ss), 0)
    ImageDraw.Draw(m).polygon(q, fill=255)
    big.putalpha(Image.fromarray(np.minimum(np.array(big)[..., 3], np.array(m))))
    return big.resize((W, H), Image.LANCZOS)


def shade_map(photo, quad, lo=0.55, hi=1.35, blur=6, gamma=0.8):
    """Relative lighting of the original surface inside the quad."""
    g = np.array(photo.convert("L").filter(ImageFilter.GaussianBlur(blur)), float)
    m = Image.new("L", photo.size, 0); ImageDraw.Draw(m).polygon(quad, fill=255)
    mk = np.array(m) > 0
    ref = np.median(g[mk])
    return np.clip((g / ref) ** gamma, lo, hi)


def apply(photo, art_layer, shade, haze=0.0, haze_col=None):
    p = np.array(photo.convert("RGB"), float)
    a = np.array(art_layer, float)
    al = a[..., 3:4] / 255
    rgb = a[..., :3] * shade[..., None]
    if haze:
        hc = np.array(haze_col if haze_col is not None else p.reshape(-1, 3).mean(0))
        rgb = rgb * (1 - haze) + hc * haze
    out = p * (1 - al) + rgb * al
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def font(path, size):
    return ImageFont.truetype(path, size)


def logo_img(name, h, color=None):
    im = Image.open(os.path.join(LOGO, name)).convert("RGBA")
    im = im.resize((int(im.width * h / im.height), h), Image.LANCZOS)
    if color:
        a = np.array(im); a[..., :3] = color; im = Image.fromarray(a)
    return im


def big_drop(size, color, alpha):
    """The brand drop silhouette, large and faint, for backgrounds."""
    mk = Image.open(os.path.join(LOGO, "mark-white.png")).convert("RGBA").resize(size, Image.LANCZOS)
    a = np.array(mk); out = np.zeros_like(a); out[..., :3] = color; out[..., 3] = (a[..., 3] * alpha).astype(np.uint8)
    return Image.fromarray(out)


# ---------- artwork ----------
def billboard_art(W=2400, H=1200):
    im = Image.new("RGBA", (W, H), NAVY + (255,))
    im.alpha_composite(big_drop((int(H * 1.25 * 880 / 1040), int(H * 1.25)), (255, 255, 255), 0.07), (int(W * 0.55), int(-H * 0.05)))
    lk = logo_img("lockup-horizontal-white.png", int(H * 0.17))
    im.alpha_composite(lk, (int(W * 0.055), int(H * 0.08)))
    d = ImageDraw.Draw(im)
    f = font(FR, int(H * 0.165))
    d.text((W * 0.05, H * 0.33), "Cold. Creamy.", font=f, fill=MILK)
    d.text((W * 0.05, H * 0.52), "Vanilla.", font=f, fill=GOLD)
    fp = font(IB, int(H * 0.058))
    t = "₦1,000  ·  Delivery anywhere in Uyo"
    tw = d.textlength(t, font=fp)
    x0, y0 = W * 0.055, H * 0.79
    d.rounded_rectangle([x0, y0, x0 + tw + H * 0.1, y0 + H * 0.115], radius=H * 0.06, fill=GOLD)
    d.text((x0 + H * 0.05, y0 + H * 0.022), t, font=fp, fill=BEAN)
    b = Image.open(os.path.join(TEX, "bottle-cutout-cold.png")).convert("RGBA")
    b = b.crop(b.getbbox())
    bh = int(H * 0.9)
    b = b.resize((int(b.width * bh / b.height), bh), Image.LANCZOS)
    im.alpha_composite(b, (int(W * 0.80 - b.width / 2), int(H * 0.05)))
    return im


def truck_art(W=2870, H=1400):
    """Side of the box body: cream top, navy wave, photographic bottle."""
    im = Image.new("RGBA", (W, H), MILK + (255,))
    d = ImageDraw.Draw(im)
    # navy lower band with a soft wave
    pts = [(0, H)] + [(x, H * 0.62 - np.sin(x / W * np.pi * 1.2 + 0.4) * H * 0.07) for x in range(0, W + 1, 20)] + [(W, H)]
    gold = [(x, y - H * 0.035) for x, y in pts[1:-1]]
    d.line(gold, fill=GOLD, width=int(H * 0.025))
    d.polygon(pts, fill=NAVY)
    lk = logo_img("lockup-horizontal.png", int(H * 0.22), color=NAVY)
    im.alpha_composite(lk, (int(W * 0.05), int(H * 0.08)))
    f = font(FR, int(H * 0.105))
    d.text((W * 0.05, H * 0.36), "Fresh Vanilla Drinking Yoghurt", font=f, fill=NAVY)
    f2 = font(ISB, int(H * 0.075))
    d.text((W * 0.05, H * 0.74), "Delivered cold, anywhere in Uyo", font=f2, fill=MILK)
    f3 = font(ISB, int(H * 0.045))
    d.text((W * 0.05, H * 0.86), "A product of Ophir Zoe Farms & Allied Company", font=f3, fill=(200, 205, 220))
    if not os.path.exists(os.path.join(TEX, "bottle-cutout.png")):
        return im
    b = Image.open(os.path.join(TEX, "bottle-cutout.png")).convert("RGBA")
    b = b.crop(b.getbbox())
    bh = int(H * 0.86)
    b = b.resize((int(b.width * bh / b.height), bh), Image.LANCZOS)
    im.alpha_composite(b, (int(W * 0.86 - b.width / 2), int(H * 0.07)))
    return im


def box_side_art(W=1300, H=1000):
    im = Image.new("RGBA", (W, H), NAVY + (255,))
    lk = logo_img("lockup-horizontal-white.png", int(H * 0.30))
    im.alpha_composite(lk, ((W - lk.width) // 2, int(H * 0.25)))
    d = ImageDraw.Draw(im)
    f = font(ISB, int(H * 0.075))
    t = "Delivered cold · Uyo"
    tw = d.textlength(t, font=f)
    d.text(((W - tw) / 2, H * 0.68), t, font=f, fill=GOLD)
    return im


def box_end_art(W=400, H=1000):
    im = Image.new("RGBA", (W, H), NAVY + (255,))
    mk = logo_img("mark-white.png", int(W * 0.7 * 1040 / 880))
    im.alpha_composite(mk, ((W - mk.width) // 2, int(H * 0.3)))
    return im


def truck_front(W=2000, H=200):
    im = Image.new("RGBA", (W, H), NAVY + (255,))
    lk = logo_img("lockup-horizontal-white.png", int(H * 0.7))
    im.alpha_composite(lk, ((W - lk.width) // 2, int(H * 0.15)))
    return im


def door_mark(S=600):
    im = Image.new("RGBA", (S, S), (244, 244, 241, 255))
    mk = logo_img("mark-primary.png", int(S * 0.8))
    im.alpha_composite(mk, ((S - mk.width) // 2, int(S * 0.1)))
    return im


def textures():
    truck_art().convert("RGB").save(os.path.join(TEX, "truck-art.png"))
    truck_front().convert("RGB").save(os.path.join(TEX, "truck-front.png"))
    door_mark().convert("RGB").save(os.path.join(TEX, "door-mark.png"))


# ---------- composites ----------
def billboard():
    ph = Image.open(os.path.join(SRC, "billboard.jpg")).convert("RGB")
    # remove the media owner's nameplate: clone dark panel texture over it
    a = np.array(ph, float)
    x0, x1, y0, y1 = 788, 1142, 918, 1018
    L = a[y0:y1, x0 - 6:x0].mean(1); Rr = a[y0:y1, x1:x1 + 6].mean(1)
    t = np.linspace(0, 1, x1 - x0)[None, :, None]
    fill = L[:, None, :] * (1 - t) + Rr[:, None, :] * t
    fill += np.random.default_rng(1).normal(0, 2.5, fill.shape)
    a[y0:y1, x0:x1] = fill
    ph = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    quad = [(390, 249), (1474, 272), (1495, 804), (390, 812)]
    art = billboard_art()
    layer = warp(art, quad, ph.size)
    sh = shade_map(ph, quad, lo=0.8, hi=1.15, blur=25, gamma=0.6)
    out = apply(ph, np.array(layer), sh, haze=0.06, haze_col=(200, 210, 225))
    out.save(os.path.join(OUT, "08-billboard.jpg"), quality=95)


def scooter():
    ph = Image.open(os.path.join(SRC, "scooter.jpg")).convert("RGB")
    side = [(56, 109), (321, 136), (300, 338), (34, 309)]
    end = [(325, 137), (402, 163), (397, 347), (303, 338)]
    out = ph
    for quad, art, lo, hi in ((side, box_side_art(), 0.7, 1.25), (end, box_end_art(), 0.5, 1.1)):
        layer = warp(art, quad, ph.size, ss=4)
        sh = shade_map(ph, quad, lo=lo, hi=hi, blur=4, gamma=0.7)
        out = apply(out, np.array(layer), sh)
    out.save(os.path.join(OUT, "09-scooter.jpg"), quality=95)




def truck_front_art(W=1050, H=1330):
    im = Image.new("RGBA", (W, H), NAVY + (255,))
    lk = logo_img("lockup-stacked-white.png", int(H * 0.36))
    im.alpha_composite(lk, ((W - lk.width) // 2, int(H * 0.04)))
    return im


def truck():
    ph = Image.open(os.path.join(SRC, "truck.jpg")).convert("RGB")
    d = ImageDraw.Draw(ph)
    # blank the foreign number plate
    d.rounded_rectangle([203, 1038, 279, 1086], radius=4, fill=(236, 236, 232), outline=(120, 120, 120), width=2)
    side = [(1000, 142), (1820, 190), (1834, 815), (1016, 866)]
    front = [(385, 213), (908, 196), (915, 866), (387, 880)]
    front_vis = [(385, 213), (908, 196), (915, 866), (815, 866), (812, 512), (385, 516)]
    out = ph
    # a copy without the box maker's decals, used only to read the panel lighting
    clean = ph.copy(); cd = ImageDraw.Draw(clean)
    for r in ((768, 208, 868, 242), (1016, 826, 1094, 856)):
        cd.rectangle(r, fill=tuple(int(v) for v in np.median(np.array(ph.crop((r[0], r[3] + 4, r[2], r[3] + 30))).reshape(-1, 3), 0)))
    layer = warp(truck_art(), side, ph.size, ss=2)
    sh = shade_map(clean, side, lo=0.86, hi=1.08, blur=1.2, gamma=0.9)
    out = apply(out, np.array(layer), sh)
    layer = np.array(warp(truck_front_art(), front, ph.size, ss=2))
    m = Image.new("L", ph.size, 0); ImageDraw.Draw(m).polygon(front_vis, fill=255)
    m = np.array(m.filter(ImageFilter.GaussianBlur(0.8))) / 255
    layer[..., 3] = (layer[..., 3] * m).astype(np.uint8)
    sh = shade_map(clean, front_vis, lo=0.8, hi=1.1, blur=1.2, gamma=0.9)
    out = apply(out, layer, sh)
    out.save(os.path.join(OUT, "07-truck.jpg"), quality=95)


if __name__ == "__main__":
    which = sys.argv[1:] or ["textures", "truck", "billboard", "scooter"]
    for w in which:
        globals()[w]()
        print("done", w)
