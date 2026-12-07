"""Tile rendered stills into one sheet for review. Usage: python3 scripts/tile.py <tag> [out.png] [cols]"""
import glob, sys
from PIL import Image, ImageDraw
tag = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else f'out/sheet_{tag}.png'; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
fs = sorted(glob.glob(f'out/stills/{tag}_*.png')); W, H = 360, 640
rows = (len(fs) + cols - 1) // cols; img = Image.new('RGB', (W * cols, (H + 24) * rows), (20, 20, 20)); d = ImageDraw.Draw(img)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((W, H)); x, y = (i % cols) * W, (i // cols) * (H + 24)
    img.paste(im, (x, y + 24)); d.text((x + 6, y + 6), f'{int(f[-8:-4]) / 30:.2f}s', fill=(255, 210, 80))
img.save(out); print(out)
