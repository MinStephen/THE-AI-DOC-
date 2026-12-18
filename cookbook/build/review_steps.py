"""Render every step panel of every recipe into one HTML review sheet."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'data'))
import western, nigerian
from illus import panel

CSS = """
@font-face{font-family:Inter;src:url(../../fonts/Inter.ttf)}
body{margin:0;background:#fff;font-family:Inter,sans-serif}
.r{display:flex;gap:6px;padding:6px 8px;border-bottom:1px solid #ddd;align-items:flex-start}
.t{width:110px;font-size:11px;font-weight:700}
.p{width:200px}.p svg{width:200px;height:auto;display:block}
.p div{font-size:8px;color:#555;height:22px;overflow:hidden}
.ill .o{stroke:#2B2118;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}
.ill *{vector-effect:non-scaling-stroke}
"""

def rows(recs, which):
    out = []
    for r in recs:
        cells = []
        for i, (txt, v) in enumerate(r['steps']):
            try:
                svg = panel(v, seed=i + 1)
            except Exception as e:
                svg = f'<pre style="color:red;font-size:8px">{type(e).__name__}: {e}</pre>'
            cells.append(f'<div class="p">{svg}<div>{i+1}. {v["s"]}/{v.get("act")} {txt[:60]}</div></div>')
        out.append(f'<div class="r"><div class="t">{which}: {r["title"]}</div>{"".join(cells)}</div>')
    return out

def main(part, out):
    if part == 'w':
        body = rows(western.RECIPES, 'W')
    else:
        body = rows(nigerian.RECIPES, 'N') + rows(nigerian.DRINKS, 'D')
    open(out, 'w').write(f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{"".join(body)}</body></html>')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
