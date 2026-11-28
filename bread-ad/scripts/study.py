"""FFmpeg study of brand images: resolution, sharpness (blurdetect), exposure/contrast/saturation (signalstats),
detail (entropy), dominant palette (palettegen), content bounding box vs. 9:16 safe area (cropdetect on an edge map).
Usage: python3 scripts/study.py <dir-of-pngs> <out-dir>"""
import json, os, re, subprocess, sys
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)

def ff(args):
    return subprocess.run(['ffmpeg', '-hide_banner', '-v', 'info', *args], capture_output=True, text=True).stderr

def probe(f):
    w, h = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip().split(',')
    return int(w), int(h)

rows = []
for name in sorted(os.listdir(src)):
    if not name.endswith('.png'):
        continue
    f = os.path.join(src, name)
    w, h = probe(f)
    blur = float(re.findall(r'blur mean: ([\d.]+)', ff(['-i', f, '-vf', 'blurdetect=block_width=64:block_height=64', '-f', 'null', '-']))[-1])
    st = ff(['-i', f, '-vf', 'signalstats,metadata=print', '-f', 'null', '-'])
    g = lambda k: float(re.findall(rf'lavfi\.signalstats\.{k}=([\d.]+)', st)[0])
    ent = float(re.findall(r'lavfi\.entropy\.normalized_entropy\.normal\.G=([\d.]+)', ff(['-i', f, '-vf', 'format=gbrp,entropy,metadata=print', '-f', 'null', '-']))[0])
    # edge density: share of pixels on a hard edge (crisp type/vector = high, soft = low)
    ed = ff(['-i', f, '-vf', 'format=gray,edgedetect=low=0.1:high=0.3,signalstats,metadata=print', '-f', 'null', '-'])
    edge = float(re.findall(r'lavfi\.signalstats\.YAVG=([\d.]+)', ed)[0]) / 255 * 100
    # content box: edges cropped to their bounding box (where the design actually lives)
    cd = ff(['-i', f, '-vf', 'format=gray,edgedetect=low=0.15:high=0.35,cropdetect=limit=30:round=2:reset=0', '-f', 'null', '-'])
    m = re.findall(r'crop=(\d+):(\d+):(\d+):(\d+)', cd)
    cw, chh, cx, cy = map(int, m[-1]) if m else (w, h, 0, 0)
    # palette: 6 dominant colours
    pal = os.path.join(out, name.replace('.png', '_palette.png'))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-vf', 'scale=540:-1,palettegen=max_colors=6:reserve_transparent=0:stats_mode=full', pal])
    cols = subprocess.run(['ffmpeg', '-v', 'error', '-i', pal, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    hexes = sorted({'#%02X%02X%02X' % tuple(cols[i:i + 3]) for i in range(0, len(cols), 3)})
    hexes = [c for c in hexes if c not in ('#000000',)][:6]
    s = w / 1080  # safe area in this image's pixels (Reels/TikTok UI): x 90-990, y 250-1580 at 1080 wide
    safe = dict(top=250 * s, bottom=1580 * s, left=90 * s, right=990 * s)
    rows.append(dict(image=name, width=w, height=h, is_4k=(w, h) == (2160, 3840), blur=round(blur, 2), edge_pct=round(edge, 2),
                     luma=round(g('YAVG'), 1), contrast=round(g('YHIGH') - g('YLOW'), 1), saturation=round(g('SATAVG'), 1),
                     entropy=round(ent, 3), palette=hexes, content_box=[cx, cy, cw, chh], safe_box=[round(v) for v in safe.values()]))
json.dump(rows, open(os.path.join(out, 'study.json'), 'w'), indent=1)
print(f"{'image':26} {'size':10} {'blur':>5} {'edge%':>6} {'luma':>5} {'contr':>5} {'sat':>5} {'entr':>5}  palette")
for r in rows:
    print(f"{r['image']:26} {r['width']}x{r['height']} {r['blur']:5} {r['edge_pct']:6} {r['luma']:5} {r['contrast']:5} {r['saturation']:5} {r['entropy']:5}  {' '.join(r['palette'])}")
