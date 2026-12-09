"""Print artwork for the shipper carton (kraft + navy flexo print)."""
import numpy as np, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
HERE = os.path.dirname(os.path.abspath(__file__))
LOGO = os.path.join(HERE, "..", "out", "logo")
TEX = os.path.join(HERE, "tex")
NAVY = (22, 41, 79)
F_B = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
F_SB = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
F_M = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
rng = np.random.default_rng(3)

def kraft(w, h):
    base = np.array([196, 160, 118], float)
    n = rng.normal(0, 1, (h // 4 + 1, w // 4 + 1))
    n = np.array(Image.fromarray(((n - n.min()) / (n.max() - n.min()) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), float) / 255
    fib = rng.normal(0, 1, (h, w))
    img = base[None, None, :] * (0.92 + 0.12 * n[..., None]) + fib[..., None] * 5
    # faint corrugation flutes (horizontal)
    y = np.arange(h)[:, None, None]
    img *= 1 - 0.015 * (np.sin(y / h * 2 * np.pi * 60) * 0.5 + 0.5)
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))

def ink(layer_rgba, strength=0.92):
    """convert an RGBA artwork into a multiply layer (white where no ink)."""
    a = np.array(layer_rgba, float) / 255
    rgb, al = a[..., :3], a[..., 3:4] * strength
    m = 1 - al + al * rgb
    # ink speckle: printing on kraft is never perfect
    sp = rng.random(m.shape[:2])[..., None]
    m = np.where(sp < 0.04, 1 - (1 - m) * 0.6, m)
    return m

def logo(name, height, color=NAVY):
    im = Image.open(os.path.join(LOGO, name)).convert("RGBA")
    a = np.array(im)
    # recolour every opaque pixel to the ink colour (keep alpha from luminance/alpha)
    lum = a[..., :3].mean(-1)
    alpha = a[..., 3].astype(float)
    alpha = alpha * (lum < 200) if (a[..., 3] == 255).all() else alpha
    out = np.zeros_like(a); out[..., :3] = color; out[..., 3] = alpha.astype(np.uint8)
    im = Image.fromarray(out)
    w = int(im.width * height / im.height)
    return im.resize((w, height), Image.LANCZOS)

def carton_face(w, h, kind):
    k = kraft(w, h)
    art = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(art)
    if kind == "front":
        d.rectangle([0, 0, w, int(h * 0.13)], fill=NAVY + (255,))
        d.rectangle([0, int(h * 0.87), w, h], fill=NAVY + (255,))
        lk = logo("lockup-horizontal.png", int(h * 0.30))
        art.alpha_composite(lk, ((w - lk.width) // 2, int(h * 0.20)))
        f = ImageFont.truetype(F_B, int(h * 0.07))
        t = "FRESH VANILLA DRINKING YOGHURT"
        tw = d.textlength(t, font=f)
        d.text(((w - tw) / 2, h * 0.57), t, font=f, fill=NAVY + (255,))
        f2 = ImageFont.truetype(F_SB, int(h * 0.06))
        t2 = "12 × 35 cl  ·  KEEP REFRIGERATED"
        tw = d.textlength(t2, font=f2)
        d.text(((w - tw) / 2, h * 0.70), t2, font=f2, fill=NAVY + (255,))
    else:
        mk = logo("mark-primary.png", int(h * 0.42))
        art.alpha_composite(mk, ((w - mk.width) // 2, int(h * 0.12)))
        f = ImageFont.truetype(F_SB, int(h * 0.055))
        for i, t in enumerate(["A product of Ophir Zoe Farms", "& Allied Company · Uyo", "THIS WAY UP  ↑↑"]):
            tw = d.textlength(t, font=f)
            d.text(((w - tw) / 2, h * (0.62 + 0.09 * i)), t, font=f, fill=NAVY + (255,))
    m = ink(art)
    out = np.array(k, float) * m
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

if __name__ == "__main__":
    carton_face(1800, 1000, "front").save(os.path.join(TEX, "carton-front.png"))
    carton_face(1370, 1000, "side").save(os.path.join(TEX, "carton-side.png"))
    kraft(1800, 1370).save(os.path.join(TEX, "kraft.png"))
    print("ok")


def header(w=2400, h=750):
    im = Image.new("RGB", (w, h), NAVY)
    lk = Image.open(os.path.join(LOGO, "lockup-horizontal-white.png")).convert("RGBA")
    lk = lk.resize((int(lk.width * h * 0.42 / lk.height), int(h * 0.42)), Image.LANCZOS)
    im.paste(lk, (int(w * 0.05), (h - lk.height) // 2), lk)
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(F_SB, int(h * 0.085))
    t1, t2 = "Served cold.", "Delivered anywhere in Uyo."
    for i, t in enumerate((t1, t2)):
        tw = d.textlength(t, font=f)
        d.text((w * 0.95 - tw, h * (0.34 + 0.16 * i)), t, font=f, fill=(242, 230, 204) if i == 0 else (201, 154, 58))
    d.rectangle([0, h - 14, w, h], fill=(201, 154, 58))
    return im


def side_panel(w=600, h=2400):
    im = Image.new("RGB", (w, h), NAVY)
    mk = Image.open(os.path.join(LOGO, "mark-white.png")).convert("RGBA")
    mk = mk.resize((int(w * 0.55), int(w * 0.55 * mk.height / mk.width)), Image.LANCZOS)
    im.paste(mk, ((w - mk.width) // 2, int(h * 0.1)), mk)
    return im


if __name__ == "__main__":
    header().save(os.path.join(TEX, "fridge-header.png"))
    side_panel().save(os.path.join(TEX, "fridge-side.png"))


def cards():
    w, h = 1700, 1100
    front = Image.new("RGB", (w, h), NAVY)
    lk = Image.open(os.path.join(LOGO, "lockup-stacked-white.png")).convert("RGBA")
    lk = lk.resize((int(lk.width * h * 0.62 / lk.height), int(h * 0.62)), Image.LANCZOS)
    front.paste(lk, ((w - lk.width) // 2, (h - lk.height) // 2), lk)
    back = Image.new("RGB", (w, h), (242, 230, 204))
    d = ImageDraw.Draw(back)
    mk = logo("mark-primary.png", int(h * 0.30))
    back.paste(mk, (int(w * 0.08), int(h * 0.12)), mk)
    fd = ImageFont.truetype(os.path.join(HERE, "tex", "Fraunces-Bold.ttf"), int(h * 0.11)) if os.path.exists(os.path.join(HERE, "tex", "Fraunces-Bold.ttf")) else ImageFont.truetype(F_B, int(h * 0.10))
    d.text((w * 0.08, h * 0.52), "Fresh from the farm.", font=fd, fill=NAVY)
    f = ImageFont.truetype(F_M, int(h * 0.055))
    d.text((w * 0.08, h * 0.70), "Ophir Zoe Farms & Allied Company", font=f, fill=(34, 22, 15))
    d.text((w * 0.08, h * 0.78), "Delivery anywhere in Uyo", font=f, fill=(34, 22, 15))
    d.rectangle([0, h - 30, w, h], fill=(201, 154, 58))
    front.save(os.path.join(TEX, "card-front.png")); back.save(os.path.join(TEX, "card-back.png"))


if __name__ == "__main__":
    cards()
