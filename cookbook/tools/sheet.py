"""Contact sheet for one or more dish keys: python3 -I sheet.py <ovdir> <out.jpg> key [key...]"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
ov, out, keys = sys.argv[1], sys.argv[2], sys.argv[3:]
F = ImageFont.load_default()
cell, cols = 200, 10
rows = []
for k in keys:
    data = json.load(open(os.path.join(ov, k + '.json')))
    tiles = []
    for i, x in enumerate(data):
        fn = next((f for f in (os.path.join(ov, k, f'{p}_{i:02d}.jpg') for p in ('ov', 'cm')) if os.path.exists(f)), '')
        if not fn:
            continue
        t = Image.new('RGB', (cell, cell + 26), 'white')
        if os.path.exists(fn):
            try:
                im = Image.open(fn).convert('RGB'); im.thumbnail((cell, cell)); t.paste(im, ((cell - im.width) // 2, (cell - im.height) // 2))
            except Exception:
                pass
        d = ImageDraw.Draw(t)
        d.text((3, cell + 2), f'{k[:14]} #{i} {x["license"]}{x["license_version"] or ""}', fill='black', font=F)
        d.text((3, cell + 13), f'{(x["source"] or "")[:10]} {x["width"]}x{x["height"]}', fill='#555', font=F)
        tiles.append(t)
    for j in range(0, len(tiles), cols):
        row = Image.new('RGB', (cell * cols, cell + 26), 'white')
        for m, t in enumerate(tiles[j:j + cols]): row.paste(t, (m * cell, 0))
        rows.append(row)
sheet = Image.new('RGB', (cell * cols, sum(r.height for r in rows)), 'white'); y = 0
for r in rows: sheet.paste(r, (0, y)); y += r.height
sheet.save(out, quality=82); print(out, sheet.size)
