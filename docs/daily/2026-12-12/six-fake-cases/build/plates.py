# Cinematic plates for Six Fake Cases, composed from the real court pages (public domain):
# a page on a dark desk under a lamp, framed on the passage being narrated. Writes
# public/img/<name>.jpg (1440x2560) and plates.json with each focus point in 1080x1920 frame px.
import json, math, random
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance, ImageOps, ImageDraw

HI = "/tmp/claude-0/s/332512333354/scratchpad/mata/hi/"
W, H = 1440, 2560
S = 1080 / W
random.seed(4)
np.random.seed(4)


def desk():
    # dark slate desk: low-frequency mottling + fine grain + faint horizontal wood streaks
    lo = np.random.rand(40, 24)
    lo = np.array(Image.fromarray((lo * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)) / 255.0
    streak = np.repeat(np.random.rand(H, 1), W, axis=1)
    streak = np.array(Image.fromarray((streak * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))) / 255.0
    g = np.random.rand(H, W) * 0.05
    v = 0.055 + 0.03 * lo + 0.02 * streak + g * 0.4
    rgb = np.stack([v * 0.82, v * 0.95, v * 1.12], -1)
    return rgb


def lamp(cx, cy, r, strength=1.0):
    y, x = np.mgrid[0:H, 0:W]
    d = np.sqrt(((x - cx) / r) ** 2 + ((y - cy) / (r * 1.15)) ** 2)
    return np.clip(1.0 - 0.8 * d ** 1.8, 0.1, 0.97) * strength


def page_img(path, tone=0.92):
    im = Image.open(path).convert("L")
    im = ImageOps.autocontrast(im, cutoff=0.5)
    a = np.asarray(im).astype(np.float64) / 255.0
    a = a ** 1.6
    paper = np.stack([a * 0.97 * tone, a * 0.955 * tone, a * 0.91 * tone], -1)  # warm-white paper, ink stays dark
    return paper


def place(canvas, alpha_shadow, paper, scale, rot, cx, cy, focus):
    """Paste paper (H,W,3 float) scaled/rotated so page point `focus` lands at canvas (cx, cy)."""
    ph, pw = paper.shape[:2]
    im = Image.fromarray((np.clip(paper, 0, 1) * 255).astype(np.uint8))
    im = im.resize((int(pw * scale), int(ph * scale)), Image.LANCZOS)
    mask = Image.new("L", im.size, 255)
    im_r = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    m_r = mask.rotate(rot, resample=Image.BICUBIC, expand=True)
    # where the focus point went
    fx, fy = focus[0] * scale - im.size[0] / 2, focus[1] * scale - im.size[1] / 2
    t = math.radians(-rot)
    rx, ry = fx * math.cos(t) - fy * math.sin(t), fx * math.sin(t) + fy * math.cos(t)
    ox = int(round(cx - (im_r.size[0] / 2 + rx)))
    oy = int(round(cy - (im_r.size[1] / 2 + ry)))
    # shadow
    sh = Image.new("L", (W, H), 0)
    sh.paste(m_r, (ox + 26, oy + 34), m_r)
    sh = sh.filter(ImageFilter.GaussianBlur(28))
    s = np.asarray(sh).astype(np.float64)[..., None] / 255.0
    canvas *= 1 - 0.75 * s
    pg = Image.new("RGB", (W, H))
    pg.paste(im_r, (ox, oy), m_r)
    mk = Image.new("L", (W, H), 0)
    mk.paste(m_r, (ox, oy), m_r)
    p = np.asarray(pg).astype(np.float64) / 255.0
    m = np.asarray(mk).astype(np.float64)[..., None] / 255.0
    canvas[:] = canvas * (1 - m) + p * m
    return canvas


def save(name, canvas, light, focus_px=None):
    out = np.clip(canvas * light[..., None], 0, 1)
    # slight cool grade in the shadows
    out = out ** 1.05
    Image.fromarray((out * 255).astype(np.uint8)).save(f"public/img/{name}.jpg", quality=92)
    return {"focus": [round(focus_px[0] * S), round(focus_px[1] * S)]} if focus_px else {}


meta = {}


def passage(name, page, focus, scale, rot=-2.0, cx=720, cy=1180, lr=1050, tone=0.92):
    c = desk()
    c = place(c, None, page_img(HI + page, tone), scale, rot, cx, cy, focus)
    meta[name] = save(name, c, lamp(cx + 60, cy - 120, lr), (cx, cy))
    meta[name]["scale"] = scale


# 1. Six sheets fanned on the desk (the fake "Varghese" opinion as filed, ECF 29-1)
c = desk()
for i, (rot, dx, dy) in enumerate([(-14, -330, 260), (9, 300, 330), (-5, -180, -260), (12, 260, -180), (-2, 40, 80), (4, -40, -20)]):
    c = place(c, None, page_img(HI + f"v29-{6 - i}.png", 0.88 + 0.02 * i), 0.62, rot, 720 + dx, 1240 + dy, (637, 825))
meta["six_sheets"] = save("six_sheets", c, lamp(760, 1100, 1250))
# a darker copy for the echo (the lamp going down is animated in the edit; this is the end state)
meta["six_sheets_dark"] = save("six_sheets_dark", c, lamp(760, 1100, 900, 0.55))

# 2. The brief's caption page: MATA v. AVIANCA (ECF 21 p1)
passage("brief_caption", "d21.0_p1-01.png", (420, 260), 1.25, rot=-3, cy=1150)
# 3. The serving cart, in the brief's own words (ECF 21 p2 para 6)
passage("brief_cart", "d21.0_p2-02.png", (475, 520), 1.55, rot=-2.5)
# 4. The brief's argument page (ECF 21 p4)
passage("brief_args", "d21.0_p4-04.png", (640, 760), 1.05, rot=2.5, cy=1220)
# 5-8. The four names, each on its own line of the brief
passage("name_varghese", "d21.0_p6-06.png", (1090, 825), 2.1, rot=-1.5)
passage("name_shaboon", "d21.0_p4-04.png", (680, 1103), 2.1, rot=1.5)
passage("name_martinez", "d21.0_p5-05.png", (486, 880), 2.1, rot=-2)
passage("name_durden", "d21.0_p5-05.png", (641, 1233), 2.1, rot=2)
# 9. Avianca's reply: "unable to locate most of the case law" (ECF 24 p2)
passage("reply_unable", "d24.0_p2-2.png", (240, 739), 1.6, rot=-2)
# 10. Order to show cause: "an unprecedented circumstance" (ECF 31 p1)
passage("osc_unprecedented", "d31.0_p1-1.png", (760, 655), 1.6, rot=1.8)
# 11. Sanctions opinion: "Its legal analysis is gibberish." (ECF 54 p11)
passage("op_gibberish", "d54.0_p11-11.png", (200, 394), 1.7, rot=-1.5)
# 12. Sanctions opinion, first page (ECF 54 p1)
passage("op_title", "d54.0_p1-01.png", (640, 440), 1.2, rot=-2.5, cy=1100)
# 13. The $5,000 penalty (ECF 54 p33)
passage("op_penalty", "d54.0_p33-33.png", (521, 1256), 1.7, rot=1.5)
# 14. The letters to the judges (ECF 54 p34)
passage("op_letters", "d54.0_p34-34.png", (731, 624), 1.45, rot=-2)
# 15. The fake opinion's first page, close (ECF 29-1 p1)
passage("fake_opinion", "v29-1.png", (637, 500), 1.3, rot=-3, cy=1150)

# punch-ins for the lines that land
passage("reply_unable_tight", "d24.0_p2-2.png", (240, 739), 2.5, rot=-2)
passage("op_gibberish_tight", "d54.0_p11-11.png", (200, 394), 2.9, rot=-1.5)
json.dump(meta, open("plates.json", "w"), indent=1)
print(json.dumps(meta))
