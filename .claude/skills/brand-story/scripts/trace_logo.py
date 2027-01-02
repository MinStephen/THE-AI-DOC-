#!/usr/bin/env python3
"""Turn a picture of a logo into clean shapes the film can draw, recolour, morph and fill.
  python3 trace_logo.py logo.png <outdir> [--colors 1]     one colour: the whole mark as one shape
  python3 trace_logo.py logo.png <outdir> --colors 3       one shape per main colour (biggest first)
Writes <outdir>/logo.js  (window.LOGO_PATHS = [{color, d}] -> S.shape(d, {w: 560})) and check.png (left: original, right: traced).
Look at check.png every time: if it isn't the same logo, don't use it. Draw the original picture with S.photo instead.
An SVG logo needs no tracing: copy its <path d="..."> straight into S.shape."""
import json, subprocess as sp, sys
from pathlib import Path
import numpy as np
from PIL import Image
try: import potrace
except ImportError:
    sp.run([sys.executable, "-m", "pip", "install", "-q", "--root-user-action=ignore", "potracer"], check=True); import potrace
src, out = sys.argv[1], Path(sys.argv[2]); n = int(sys.argv[sys.argv.index("--colors") + 1]) if "--colors" in sys.argv else 1; out.mkdir(parents=True, exist_ok=True)
im = Image.open(src).convert("RGBA"); k = 1400 / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
A = np.asarray(im).astype(float); rgb, a = A[..., :3], A[..., 3]
if a.min() < 40 and (a < 40).mean() > .03: ink = a > 128                          # transparent background: the alpha is the shape
else:                                                                            # flat background: whatever differs from the border colour
    edge = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]); bg = np.median(edge, 0); ink = np.abs(rgb - bg).max(-1) > 60
if not .002 < ink.mean() < .97: sys.exit("Could not separate the logo from its background. Crop it or find a transparent version.")
px = rgb[ink]; C = [np.median(px, 0)]
if n > 1:
    for _ in range(n - 1): C.append(px[np.min([np.abs(px - c).sum(1) for c in C], 0).argmax()])
    for _ in range(12): lab = np.argmin([np.abs(px - c).sum(1) for c in C], 0); C = [np.median(px[lab == i], 0) if (lab == i).any() else C[i] for i in range(len(C))]
full = np.full(ink.shape, -1); full[ink] = np.argmin([np.abs(px - c).sum(1) for c in C], 0); P = lambda p: f"{p.x:.1f} {p.y:.1f}"; res = []
for i, c in enumerate(C):
    m = full == i
    if m.mean() < .0008: continue
    d = ""
    for cur in potrace.Bitmap(~m).trace(turdsize=40, alphamax=1.0, opttolerance=.3):
        d += f"M{P(cur.start_point)}" + "".join(f"L{P(s.c)}L{P(s.end_point)}" if s.is_corner else f"C{P(s.c1)} {P(s.c2)} {P(s.end_point)}" for s in cur.segments) + "Z"
    res.append((m.sum(), {"color": "#%02x%02x%02x" % tuple(int(v) for v in c), "d": d}))
res = [r[1] for r in sorted(res, key=lambda r: -r[0])]; (out / "logo.js").write_text("window.LOGO_PATHS = " + json.dumps(res, indent=1) + ";\n")
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {im.width} {im.height}">' + "".join(f'<path fill="{r["color"]}" fill-rule="evenodd" d="{r["d"]}"/>' for r in res) + "</svg>"; (out / "logo.svg").write_text(svg)
import base64; im.save(out / "_o.png"); b = base64.b64encode((out / "_o.png").read_bytes()).decode(); (out / "_o.png").unlink()
html = f'<body style="margin:0;display:flex;gap:20px;background:#9aa"><img style="width:600px" src="data:image/png;base64,{b}"><div style="width:600px">{svg}</div>'; (out / "_c.html").write_text(html)
js = f"const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch(),p=await b.newPage({{viewport:{{width:1220,height:{round(600*im.height/im.width)}}}}});await p.goto('file://{(out/'_c.html').resolve()}');await p.screenshot({{path:'{(out/'check.png').resolve()}'}});await b.close()}})()"
root = sp.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip(); import os; sp.run(["node", "-e", js], check=True, env={**os.environ, "NODE_PATH": root}); (out / "_c.html").unlink()
print(len(res), "shape(s):", [(r["color"], len(r["d"])) for r in res], "->", out / "logo.js"); print("Now look at", out / "check.png")
