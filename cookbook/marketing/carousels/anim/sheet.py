"""Tile contact frames: python3 anim/sheet.py <frames_dir> <out_dir> [cols]  ->  <out_dir>/<name>_sheet.jpg per slide."""
import sys, os, re, glob
from PIL import Image, ImageDraw

src, dst = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
os.makedirs(dst, exist_ok=True)
names = sorted({re.match(r'([AB]\d\d)_', os.path.basename(f)).group(1) for f in glob.glob(os.path.join(src, '*_[0-9][0-9].jpg'))})
for n in names:
    fr = sorted(glob.glob(os.path.join(src, f'{n}_[0-9][0-9].jpg')))
    w, h = 360, 450
    rows = (len(fr) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * w + (cols + 1) * 8, rows * (h + 26) + 8), (24, 24, 24))
    d = ImageDraw.Draw(sheet)
    step = 6 / len(fr)
    for i, f in enumerate(fr):
        im = Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS)
        x, y = 8 + (i % cols) * (w + 8), 8 + (i // cols) * (h + 26)
        sheet.paste(im, (x, y + 18))
        d.text((x + 2, y + 2), f'{n}  t={i * step:.2f}', fill=(240, 220, 160))
    sheet.save(os.path.join(dst, f'{n}_sheet.jpg'), quality=85)
    print(n, len(fr))
