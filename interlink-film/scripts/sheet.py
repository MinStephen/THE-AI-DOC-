# Tile stills into one contact sheet. Usage: python3 scripts/sheet.py out.jpg a.png b.png ...
import sys
from PIL import Image, ImageDraw
out, files = sys.argv[1], sys.argv[2:]
W = 360; H = 640; cols = min(len(files), 5); rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (cols * W, rows * (H + 24)), 'black'); d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB').resize((W, H)); x, y = (i % cols) * W, (i // cols) * (H + 24)
    sheet.paste(im, (x, y + 24)); d.text((x + 6, y + 6), f.split('/')[-1], fill='white')
sheet.save(out, quality=88)
