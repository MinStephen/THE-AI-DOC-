"""Store images for the Nestuge listing, made from the finished PDF so they always match the book.
usage: python3 make_store_images.py   (needs pdftoppm; writes next to this file)

01-front-cover.jpg     2480 x 3508  the front cover at 300 dpi (A4)
02-back-cover.jpg      2480 x 3508  the back cover at 300 dpi
03-store-square.jpg    2000 x 2000  product thumbnail: the cover on the book's forest green, with one line of detail
04-front-and-back.jpg  3200 x 1800  both covers side by side (16:9), for banners and the video
"""
import os
import subprocess
import tempfile

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
PDF = os.path.join(ROOT, 'NON-GMO_MASTER_COOKBOOK.pdf')
FONTS = os.path.join(ROOT, 'fonts', 'static')
FOREST, GOLD, CREAM = (30, 58, 46), (214, 176, 92), (246, 240, 226)


def page(n, dpi=300):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['pdftoppm', '-r', str(dpi), '-f', str(n), '-l', str(n), '-png', PDF, os.path.join(d, 'p')], check=True)
        f = os.path.join(d, os.listdir(d)[0])
        return Image.open(f).convert('RGB').copy()


def font(name, size):
    return ImageFont.truetype(os.path.join(FONTS, name), size)


def with_shadow(bg, im, x, y, blur=38, offset=(0, 26), alpha=150):
    """paste im on bg at (x, y) over a soft drop shadow"""
    pad = blur * 3
    sh = Image.new('L', (im.width + 2 * pad, im.height + 2 * pad), 0)
    ImageDraw.Draw(sh).rectangle([pad, pad, pad + im.width, pad + im.height], fill=alpha)
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    bg.paste((8, 20, 15), (x - pad + offset[0], y - pad + offset[1]), sh)
    bg.paste(im, (x, y))


def centred(draw, cx, y, text, f, fill, spacing=0):
    if spacing:   # letter-spaced caps
        w = sum(draw.textlength(ch, font=f) for ch in text) + spacing * (len(text) - 1)
        x = cx - w / 2
        for ch in text:
            draw.text((x, y), ch, font=f, fill=fill)
            x += draw.textlength(ch, font=f) + spacing
    else:
        draw.text((cx - draw.textlength(text, font=f) / 2, y), text, font=f, fill=fill)


front, back = page(1), page(120)
front.save(os.path.join(HERE, '01-front-cover.jpg'), quality=95, subsampling=0, dpi=(300, 300))
back.save(os.path.join(HERE, '02-back-cover.jpg'), quality=95, subsampling=0, dpi=(300, 300))

# square thumbnail
S = 2000
sq = Image.new('RGB', (S, S), FOREST)
h = 1500
cov = front.resize((round(front.width * h / front.height), h), Image.LANCZOS)
with_shadow(sq, cov, (S - cov.width) // 2, 150)
d = ImageDraw.Draw(sq)
d.line([(S // 2 - 330, 1745), (S // 2 + 330, 1745)], fill=GOLD, width=3)
centred(d, S // 2, 1780, '120-PAGE COOKBOOK  ·  42 RECIPES  ·  INSTANT PDF', font('Inter-700.ttf', 40), GOLD, spacing=4)
centred(d, S // 2, 1850, 'Western & Nigerian whole-food recipes, step by step', font('PlayfairDisplay-400.ttf', 44), CREAM)
sq.save(os.path.join(HERE, '03-store-square.jpg'), quality=95, subsampling=0)

# front and back, 16:9
W, H = 3200, 1800
wide = Image.new('RGB', (W, H), FOREST)
h = 1500
f2 = front.resize((round(front.width * h / front.height), h), Image.LANCZOS)
b2 = back.resize(f2.size, Image.LANCZOS)
gap = 140
x0 = (W - 2 * f2.width - gap) // 2
with_shadow(wide, f2, x0, (H - h) // 2)
with_shadow(wide, b2, x0 + f2.width + gap, (H - h) // 2)
wide.save(os.path.join(HERE, '04-front-and-back.jpg'), quality=95, subsampling=0)
print('done')
