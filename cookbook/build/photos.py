"""Crop + grade dish photos consistently for the page they sit on."""
import os
from PIL import Image, ImageEnhance, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'assets', 'photos')
OUT = os.path.join(HERE, 'out', 'img')

# focal point (x, y as 0-1 of the source) where the default centre crop would cut the dish badly
FOCUS = {'n_gbegiri': (0.5, 0.64), 'w_oats': (0.5, 0.55), 'w_shakshuka': (0.5, 0.55), 'w_pancakes': (0.5, 0.42), 'w_fish': (0.5, 0.5), 'w_peppers': (0.5, 0.45)}


def have(key):
    return os.path.exists(os.path.join(SRC, key + '.jpg'))


def prepare(key, aspect, tag='hero', width=1600, focus=None, grade=True):
    """returns path (relative to out/) of a cropped, graded JPEG with width/height = aspect"""
    os.makedirs(OUT, exist_ok=True)
    out = os.path.join(OUT, f'{key}_{tag}.jpg')
    if os.path.exists(out) and os.path.getmtime(out) > os.path.getmtime(os.path.join(SRC, key + '.jpg')) and os.path.getmtime(out) > os.path.getmtime(__file__):
        return 'img/' + os.path.basename(out)
    im = Image.open(os.path.join(SRC, key + '.jpg')).convert('RGB')
    fx, fy = focus or FOCUS.get(key, (0.5, 0.5))
    W, H = im.size
    if W / H > aspect:   # too wide: crop sides
        nw = int(H * aspect); x0 = int(min(max(fx * W - nw / 2, 0), W - nw)); im = im.crop((x0, 0, x0 + nw, H))
    else:                # too tall: crop top/bottom
        nh = int(W / aspect); y0 = int(min(max(fy * H - nh / 2, 0), H - nh)); im = im.crop((0, y0, W, y0 + nh))
    if im.width < width:
        im = im.resize((width, int(width / aspect)), Image.LANCZOS)
    if grade:
        im = ImageEnhance.Contrast(im).enhance(1.06)
        im = ImageEnhance.Color(im).enhance(1.08)
        r, g, b = im.split()
        r = r.point(lambda v: min(255, int(v * 1.025 + 2)))
        b = b.point(lambda v: int(v * 0.97))
        im = Image.merge('RGB', (r, g, b))
        im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
    im.save(out, quality=86, optimize=True, progressive=True)
    return 'img/' + os.path.basename(out)


def square(key, zoom=1.0, focus=None, size=900, tag='sq', grade=True):
    """square crop of `zoom` x the short side around the focus point, resized to size px (for plates, thumbnails)"""
    os.makedirs(OUT, exist_ok=True)
    out = os.path.join(OUT, f'{key}_{tag}.jpg')
    src = os.path.join(SRC, key + '.jpg')
    if os.path.exists(out) and os.path.getmtime(out) > max(os.path.getmtime(src), os.path.getmtime(__file__)):
        return 'img/' + os.path.basename(out)
    im = Image.open(src).convert('RGB')
    fx, fy = focus or FOCUS.get(key, (0.5, 0.5))
    W, H = im.size
    s = int(min(W, H) * zoom)
    x0 = int(min(max(fx * W - s / 2, 0), W - s)); y0 = int(min(max(fy * H - s / 2, 0), H - s))
    im = im.crop((x0, y0, x0 + s, y0 + s)).resize((size, size), Image.LANCZOS)
    if grade:
        im = ImageEnhance.Contrast(im).enhance(1.06)
        im = ImageEnhance.Color(im).enhance(1.1)
        im = im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=50, threshold=2))
    im.save(out, quality=86, optimize=True, progressive=True)
    return 'img/' + os.path.basename(out)
