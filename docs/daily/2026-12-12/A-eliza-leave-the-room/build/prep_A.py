import json, sys, numpy as np
from PIL import Image, ImageFilter, ImageDraw
IMG = sys.argv[1].rstrip("/") + "/"  # folder with the downloaded Commons images
OUT = sys.argv[2].rstrip("/") + "/"  # build/public/p/
W, H = 1080, 1920
rng = np.random.default_rng(7)

def desk(seed=0):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    base = np.array([16, 21, 28], np.float32)
    top = np.array([26, 33, 44], np.float32)
    g = (y / H)[..., None]
    img = base * g + top * (1 - g)
    pool = np.exp(-(((x - W * 0.5) / (W * 0.55)) ** 2 + ((y - H * 0.47) / (H * 0.33)) ** 2))[..., None]
    img = img + pool * np.array([60, 48, 30], np.float32)
    n = rng.normal(0, 3.0, (H, W, 1)).astype(np.float32)
    img = np.clip(img + n, 0, 255).astype(np.uint8)
    return Image.fromarray(img, "RGB")

def place(bg, im, cx, cy, w, rot=0.0, shadow=28):
    im = im.convert("RGB")
    h = int(im.height * w / im.width)
    im = im.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
    mask = Image.new("L", im.size, 255)
    if rot:
        im = im.rotate(rot, Image.BICUBIC, expand=True)
        mask = mask.rotate(rot, Image.BICUBIC, expand=True)
    sh = Image.new("L", bg.size, 0)
    sh.paste(mask, (int(cx - im.width / 2 + 14), int(cy - im.height / 2 + 26)))
    sh = sh.filter(ImageFilter.GaussianBlur(shadow))
    dark = Image.new("RGB", bg.size, (0, 0, 0))
    bg = Image.composite(dark, bg, sh.point(lambda v: int(v * 0.75)))
    bg.paste(im, (int(cx - im.width / 2), int(cy - im.height / 2)), mask)
    return bg, (int(cx - im.width / 2), int(cy - im.height / 2), im.width, im.height)

def cover(im, cx_frac=0.5, cy_frac=0.5):
    r = W / H
    if im.width / im.height > r:
        nw = int(im.height * r); x0 = int((im.width - nw) * cx_frac)
        im = im.crop((x0, 0, x0 + nw, im.height))
    else:
        nh = int(im.width / r); y0 = int((im.height - nh) * cy_frac)
        im = im.crop((0, y0, im.width, y0 + nh))
    return im.resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.5, 50, 2))

geo = {}
p2 = Image.open(IMG + "eliza_printout_p2.jpg").convert("RGB")
# 1. printout sheet on the desk (left page = the DOCTOR script listing)
sheet = p2.crop((135, 85, 900, 905))
bg, g = place(desk(), sheet, W / 2, H * 0.47, 1010)
bg.save(OUT + "a_printout_desk.jpg", quality=93); geo["printout_desk"] = g
s = 1010 / sheet.width
# where the NONE rule line sits on the desk plate (line 000090, x 255..590, y ~247 in page coords)
geo["none_line_desk"] = [g[0] + (255 - 135) * s, g[1] + (247 - 85) * s, (590 - 255) * s]
# 2. close-up crop of the same page around the substitution + NONE rules
cx0, cy0, cx1, cy1 = 248, 140, 608, 780
close = cover(p2.crop((cx0, cy0, cx1, cy1)))
close.save(OUT + "a_printout_close.jpg", quality=93)
k = W / (cx1 - cx0)
geo["close_scale"] = k
for name, (x0, x1, yy) in {"none": (255, 592, 247), "pleasegoon": (255, 418, 260), "memory": (255, 680, 197)}.items():
    geo["close_" + name] = [round((x0 - cx0) * k), round((yy - cy0) * k), round((x1 - x0) * k)]
# 3. the archive folder, CC0 badge painted out (plain manila under it), on the desk
f = Image.open(IMG + "ORIGINAL_ELIZA_IN_MAD_SLIP_1280.jpg").convert("RGB")
a = np.asarray(f).astype(np.float32)
x0, y0, x1, y1 = 900, 205, 1115, 405
left = a[y0:y1, 860:890].mean(axis=1, keepdims=True)
fill = np.repeat(left, x1 - x0, axis=1) + rng.normal(0, 1.5, (y1 - y0, x1 - x0, 1))
a[y0:y1, x0:x1] = fill
f = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
f.paste(f.crop((x0 - 6, y0 - 6, x1 + 6, y1 + 6)).filter(ImageFilter.GaussianBlur(2)), (x0 - 6, y0 - 6))
folder = f.crop((222, 150, 1128, 905))
bg, g = place(desk(), folder, W / 2, H * 0.46, 1000, rot=-3)
bg.save(OUT + "a_folder_desk.jpg", quality=93); geo["folder_desk"] = g
# 4. portrait, 1982 (public domain)
por = Image.open(IMG + "Weizenbaum_1982_960.jpg").convert("RGB")
cover(por, 0.52, 0.0).save(OUT + "a_portrait.jpg", quality=93)
# 5. IBM 7094 console (CC BY-SA 3.0, ArnoldReinhold)
ibm = Image.open(IMG + "ibm7094_console_1280.jpg").convert("RGB")
cover(ibm.crop((300, 120, 1280, 960)), 0.35).save(OUT + "a_ibm7094.jpg", quality=93)
# 6. Teletype Model 33 ad grid (public domain) on the desk, low in frame (the year stamp sits above)
ad = Image.open(IMG + "teletype_ad_1974_960.jpg").convert("RGB").crop((40, 40, 960, 455))
bg, g = place(desk(), ad, W / 2, H * 0.60, 1040, rot=1.5)
bg.save(OUT + "a_teletype_desk.jpg", quality=93); geo["teletype_desk"] = g
json.dump(geo, open(OUT + "../geo.json", "w"), indent=1)
print(json.dumps(geo, indent=1))

