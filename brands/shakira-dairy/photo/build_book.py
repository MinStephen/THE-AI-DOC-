"""Assemble the Shakira Dairy brand book (HTML -> PDF via Playwright)."""
import json, os, base64, subprocess, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
BR = os.path.join(HERE, "..")
R = os.path.join(HERE, "renders")
B = json.load(open(os.path.join(BR, "brand.json")))
C = B["colors"]
names = {"primary": "Ophir Navy", "secondary": "Vanilla Cream", "accent": "Orchid Gold", "dark": "Vanilla Bean", "light": "Fresh Milk"}
roles = {"primary": "Trust, the farm, the cap", "secondary": "The yoghurt itself", "accent": "The vanilla orchid", "dark": "Vanilla pod, body text", "light": "Fresh milk, paper"}

def uri(path, maxw=2400, q=90):
    """Embed an image as a JPEG data URI (PNG kept for transparency)."""
    im = Image.open(path)
    if im.width > maxw:
        im = im.resize((maxw, int(im.height * maxw / im.width)), Image.LANCZOS)
    import io
    buf = io.BytesIO()
    if im.mode == "RGBA" and path.endswith(".png") and "logo" in path:
        im.save(buf, "PNG"); mime = "png"
    else:
        im.convert("RGB").save(buf, "JPEG", quality=q); mime = "jpeg"
    return f"data:image/{mime};base64," + base64.b64encode(buf.getvalue()).decode()

LOGO = os.path.join(BR, "out", "logo")
shots = json.load(open(os.path.join(HERE, "shots.json")))
credits = json.load(open(os.path.join(HERE, "src", "credits.json")))

css = f"""
@page {{ size: 297mm 210mm; margin: 0 }}
* {{ box-sizing: border-box; margin: 0; padding: 0 }}
body {{ font-family: Inter, sans-serif; color: {C['dark']}; -webkit-print-color-adjust: exact; print-color-adjust: exact }}
.page {{ width: 297mm; height: 210mm; position: relative; overflow: hidden; page-break-after: always; background: {C['light']} }}
.navy {{ background: {C['primary']}; color: {C['light']} }}
.cream {{ background: {C['secondary']} }}
h1, h2, .display {{ font-family: Fraunces, serif; font-weight: 700; letter-spacing: -0.01em }}
.kicker {{ font-size: 9pt; letter-spacing: 0.28em; text-transform: uppercase; font-weight: 600; opacity: .75 }}
.foot {{ position: absolute; left: 14mm; right: 14mm; bottom: 9mm; display: flex; justify-content: space-between; font-size: 7.5pt; letter-spacing: .2em; text-transform: uppercase; opacity: .55 }}
.split {{ display: flex; height: 100% }}
.split .img {{ height: 100%; flex: none }}
.split .img img {{ height: 100%; display: block }}
.split .txt {{ flex: 1; padding: 22mm 16mm; display: flex; flex-direction: column; justify-content: center }}
.txt h2 {{ font-size: 30pt; line-height: 1.05; margin: 5mm 0 6mm; color: {C['primary']} }}
.navy .txt h2 {{ color: {C['light']} }}
.txt p {{ font-size: 11pt; line-height: 1.55; max-width: 95mm }}
.wide img.full {{ width: 100%; height: 172mm; object-fit: cover; display: block }}
.wide .cap {{ height: 38mm; padding: 8mm 14mm; display: flex; align-items: center; gap: 12mm }}
.wide .cap h2 {{ font-size: 22pt; color: {C['primary']}; white-space: nowrap }}
.wide .cap p {{ font-size: 10.5pt; line-height: 1.5; max-width: 150mm }}
.sw {{ display: flex; gap: 5mm; margin-top: 8mm }}
.sw div {{ border: 1px solid rgba(34,22,15,.12); flex: 1; height: 70mm; border-radius: 3mm; padding: 5mm; display: flex; flex-direction: column; justify-content: flex-end; font-size: 9pt; line-height: 1.4 }}
.sw b {{ font-size: 11pt; display: block }}
"""

def foot(left, right, dark=False):
    return f'<div class="foot"><span>{left}</span><span>{right}</span></div>'

pages = []
hero = uri(os.path.join(R, "02-cold.png"))
pages.append(f'''<section class="page navy"><div class="split">
<div class="txt" style="padding:20mm 18mm">
  <img src="{uri(os.path.join(LOGO, 'lockup-horizontal-white.png'))}" style="width:95mm">
  <div style="margin-top:22mm" class="kicker">Brand book · 2026</div>
  <h1 style="font-size:40pt;line-height:1.02;margin-top:5mm">Fresh Vanilla<br>Drinking Yoghurt</h1>
  <p style="margin-top:8mm;font-size:11pt;line-height:1.6;opacity:.85;max-width:100mm">{B['tagline']}. A product of Ophir Zoe Farms &amp; Allied Company, delivered cold anywhere in Uyo.</p>
</div>
<div class="img"><img src="{hero}"></div></div>{foot('Shakira Dairy', 'Rebrand')}</section>''')

pages.append(f'''<section class="page cream"><div class="split">
<div class="txt" style="flex:none;width:130mm;align-items:center"><img src="{uri(os.path.join(LOGO, 'mark-primary.png'))}" style="width:92mm"></div>
<div class="txt"><div class="kicker">The idea</div>
<h2>A drop of fresh yoghurt with Shakira's S swirled into it.</h2>
<p>{B['story']}</p></div></div>{foot('Shakira Dairy', '01 · The idea')}</section>''')

pages.append(f'''<section class="page"><div style="display:grid;grid-template-columns:1fr 1fr;height:100%">
<div style="display:flex;align-items:center;justify-content:center;background:{C['light']}"><img src="{uri(os.path.join(LOGO, 'lockup-horizontal.png'))}" style="width:110mm"></div>
<div style="display:flex;align-items:center;justify-content:center;background:{C['primary']}"><img src="{uri(os.path.join(LOGO, 'lockup-stacked-white.png'))}" style="width:58mm"></div>
<div style="display:flex;align-items:center;justify-content:center;background:{C['accent']}"><img src="{uri(os.path.join(LOGO, 'mark-white.png'))}" style="width:34mm"></div>
<div style="display:flex;align-items:center;justify-content:center;background:{C['secondary']};gap:12mm">
<img src="{uri(os.path.join(LOGO, 'mark-primary.png'))}" style="width:24mm"><img src="{uri(os.path.join(LOGO, 'mark-primary.png'))}" style="width:12mm"><img src="{uri(os.path.join(LOGO, 'mark-primary.png'))}" style="width:6mm"></div>
</div>{foot('Logo system', '02 · Lockups')}</section>''')

sw = "".join(f'<div style="background:{C[k]};color:{"#FBF7EE" if k in ("primary", "dark", "accent") else C["dark"]}"><b>{names[k]}</b>{C[k]}<br>{roles[k]}</div>' for k in ("primary", "secondary", "accent", "dark", "light"))
pages.append(f'''<section class="page" style="padding:20mm 16mm"><div class="kicker">Colour &amp; type</div>
<div class="sw">{sw}</div>
<div style="display:flex;gap:16mm;margin-top:12mm;align-items:flex-end">
<div><div class="display" style="font-size:54pt;color:{C['primary']};line-height:1">Aa</div><div style="font-size:9pt;margin-top:2mm">Fraunces Bold: wordmark and headlines</div></div>
<div><div style="font-size:54pt;font-weight:400;line-height:1">Aa</div><div style="font-size:9pt;margin-top:2mm">Inter: everything else</div></div>
<p class="display" style="font-size:22pt;color:{C['primary']};flex:1;text-align:right">Cold. Creamy. Vanilla.</p></div>
{foot('Shakira Dairy', '03 · Colour & type')}</section>''')

for i, sh in enumerate(shots):
    p = os.path.join(R, sh["file"])
    if not os.path.exists(p):
        print("missing", p); continue
    im = Image.open(p)
    n = f"{i + 4:02d}"
    if im.width < im.height:
        cls = "navy" if sh.get("dark") else ""
        pages.append(f'''<section class="page {cls}"><div class="split"><div class="img"><img src="{uri(p)}"></div>
<div class="txt"><div class="kicker">{sh['kicker']}</div><h2>{sh['title']}</h2><p>{sh['text']}</p></div></div>{foot('Shakira Dairy', n + ' · ' + sh['kicker'])}</section>''')
    else:
        pages.append(f'''<section class="page wide"><img class="full" style="object-position:{sh.get('pos', 'center')}" src="{uri(p)}">
<div class="cap"><div><div class="kicker">{sh['kicker']}</div><h2>{sh['title']}</h2></div><p>{sh['text']}</p></div></section>''')

cr = "".join(f"<li>{c['title'].replace('File:', '')}: {c.get('author_plain', '')} {c['license']} ({c['source']}). {c.get('note', '')}</li>" for c in credits if c.get('used'))
pages.append(f'''<section class="page cream" style="padding:22mm 18mm"><div class="kicker">Notes</div>
<h2 class="display" style="font-size:26pt;color:{C['primary']};margin:5mm 0 8mm">Next steps</h2>
<ul style="font-size:10.5pt;line-height:1.7;max-width:200mm;padding-left:5mm">
<li>Confirm the 50 cl and 1 L sizes and prices (they're shown on the lineup without prices for now).</li>
<li>Confirm the Instagram/WhatsApp handle and phone number for the cards, flyer and truck.</li>
<li>Add the NAFDAC registration number and the barcode to the back label once issued.</li>
<li>Print check: navy on kraft prints darker. Proof the carton before a full run.</li>
</ul>
<div class="kicker" style="margin-top:14mm">How these images were made</div>
<p style="font-size:9.5pt;line-height:1.6;max-width:230mm;margin-top:3mm">The bottle, lineup, carton, chiller and flat-lay are photoreal 3D studio renders (Blender Cycles) of the real label artwork. The billboard and delivery scooter are real photographs with the new artwork applied in perspective.</p>
<ul style="font-size:8.5pt;line-height:1.6;max-width:240mm;padding-left:5mm;margin-top:3mm;opacity:.8">{cr}</ul>
{foot('Shakira Dairy', 'Notes & credits')}</section>''')

html = f'''<!doctype html><html><head><meta charset="utf-8"><title>Shakira Dairy — Brand Book</title>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>{css}</style></head><body>{"".join(pages)}</body></html>'''
out_html = os.path.join(BR, "Shakira-Dairy-Brand-Book.html")
open(out_html, "w").write(html)
print("html", out_html, len(pages), "pages")
