#!/usr/bin/env python3
"""S.S.B.T.F.F Premium Class carousel: 5 slides, green + cream only.
Footage = frames from the Pause the Clock ad, redrawn as green/cream duotones. Fonts embedded."""
import base64, io, pathlib, re, sys
from PIL import Image, ImageOps

HERE = pathlib.Path(__file__).parent
SRC = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/claude-0/s/459461559536/scratchpad/ssbtff")
FONTS = pathlib.Path("/tmp/claude-0/s/459461559536/scratchpad/fonts/fontsource-bricolage-grotesque-5.3.2/package/files")
TEMPLATE = pathlib.Path("/home/user/THE-AI-DOC-/.claude/skills/carousel-and-unvibe/assets/carousel-template.html")

FOREST, PINE, SAGE, CREAM = "#0E3B2C", "#2D6A4F", "#A8C9A4", "#F4EDDB"
N = 5
TOP_L, PHONE1, PHONE2 = "S.S.B.T.F.F Premium Class", "0808 321 2348", "0915 582 8059"

def hexrgb(h): h = h.lstrip("#"); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def duotone(path, box, size, stops=(FOREST, PINE, SAGE, CREAM), gamma=1.0):
    """Crop, map luminance onto the green->cream ramp, return a JPEG data URL."""
    im = Image.open(path).convert("RGB").crop(box)
    im = im.resize(size, Image.LANCZOS)
    g = ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=1)
    if gamma != 1.0: g = g.point(lambda v: round(255 * (v / 255) ** gamma))
    cols = [hexrgb(c) for c in stops]
    lut = []
    for ch in range(3):
        for v in range(256):
            x = v / 255 * (len(cols) - 1); i = min(int(x), len(cols) - 2); f = x - i
            lut.append(round(cols[i][ch] * (1 - f) + cols[i + 1][ch] * f))
    out = Image.merge("RGB", [g.point(lut[ch * 256:(ch + 1) * 256]) for ch in range(3)])
    buf = io.BytesIO(); out.save(buf, "JPEG", quality=88)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()

def b64(p): return base64.b64encode(p.read_bytes()).decode()
def fontface():
    out = []
    for w in (500, 700, 800):
        out.append(f"@font-face{{font-family:'Bric';src:url(data:font/woff2;base64,{b64(FONTS / f'bricolage-grotesque-latin-{w}-normal.woff2')}) format('woff2');font-weight:{w};font-display:block}}")
        out.append(f"@font-face{{font-family:'Bric';src:url(data:font/woff2;base64,{b64(FONTS / f'bricolage-grotesque-latin-ext-{w}-normal.woff2')}) format('woff2');font-weight:{w};font-display:block;unicode-range:U+0100-02FF,U+20A0-20C0,U+2C60-2C7F,U+A720-A7FF}}")
    return "\n".join(out)

HI = SRC / "hi"
IMG_SYL = duotone(HI / "t14.6.png", (0, 880, 1080, 1510), (960, 560))      # Topic 1 ticked on the JAMB syllabus
IMG_MOLE = duotone(HI / "t24.2.png", (0, 945, 1080, 1620), (960, 600))     # the Mole Concept monster and the tutor
IMG_READY = duotone(HI / "t41.2.png", (250, 715, 990, 1475), (380, 389), gamma=0.7)  # Tolu: SUBMITTED
LOGO = duotone(SRC / "ssbtff-premium-ad/assets/logo.jpg", (40, 40, 600, 600), (240, 240))

# ---------- the purple cow: a pause button made of two exam pencils ----------
def pencil(x):
    return (f'<g transform="translate({x} 0)">'
            f'<rect x="0" y="34" width="120" height="52" rx="6" fill="{SAGE}"/>'           # eraser
            f'<rect x="0" y="80" width="120" height="44" fill="{PINE}"/>'                    # ferrule
            f'<rect x="0" y="92" width="120" height="6" fill="{FOREST}" opacity=".35"/><rect x="0" y="108" width="120" height="6" fill="{FOREST}" opacity=".35"/>'
            f'<rect x="0" y="124" width="120" height="440" fill="{CREAM}"/>'                 # body
            f'<rect x="40" y="124" width="40" height="440" fill="{SAGE}" opacity=".55"/>'    # facet
            f'<path d="M0 564 L120 564 L60 690 Z" fill="{CREAM}"/>'                          # sharpened wood
            f'<path d="M0 564 Q15 584 30 564 Q45 584 60 564 Q75 584 90 564 Q105 584 120 564" fill="{SAGE}" opacity=".6"/>'
            f'<path d="M41 650 L79 650 L60 690 Z" fill="{PINE}"/>'                           # graphite
            '</g>')
PAUSE = f'<svg viewBox="0 0 400 720" xmlns="http://www.w3.org/2000/svg">{pencil(40)}{pencil(240)}</svg>'

CHECK = f'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="{PINE}"/><path d="M11 21 L17.5 27 L29 14" stroke="{CREAM}" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'

def top(i, fg): return f'<div class="top" style="color:{fg}"><span>{TOP_L}</span><span>{i}/{N}</span></div>'
def foot(i, fg, centre=f"Call or WhatsApp {PHONE1}"):
    sw = "" if i == N else "<span>Swipe →</span>"
    return f'<div class="foot" style="color:{fg}"><img class="flogo" src="{LOGO}" alt=""><span class="fc">{centre}</span>{sw}</div>'
def slide(i, name, bg, fg, body, cap, centre=None):
    f = foot(i, fg) if centre is None else foot(i, fg, centre)
    return (f'<figure style="margin:0"><div class="cell"><div class="slide" data-name="{name}" style="background:{bg};color:{fg}">'
            f'{top(i, fg)}{body}{f}</div></div><figcaption class="cap">{i}. {cap}</figcaption></figure>')

S = []
# 1. HOOK
S.append(slide(1, "pause-jamb", FOREST, CREAM,
    '<h2 class="hd" style="top:132px">What if you could pause JAMB?</h2>'
    f'<div class="timer" style="left:60px;top:430px;color:{SAGE}">04:52</div>'
    f'<div class="art" style="left:600px;top:420px;width:420px;height:756px">{PAUSE}</div>'
    '<p class="bd" style="left:60px;top:700px;width:470px">Four minutes left<br>on the clock.</p>'
    f'<p class="bd" style="left:60px;top:900px;width:470px;color:{SAGE};font-weight:800">Now imagine going back to day one.</p>',
    "Hook: a pause button made of exam pencils"))
# 2. Day one, topic one — footage
S.append(slide(2, "topic-one", CREAM, FOREST,
    '<h2 class="hd" style="top:132px">Day one.<br>Topic one.</h2>'
    '<p class="bd" style="left:60px;top:390px;width:960px">We start from the beginning of the JAMB syllabus. Nothing skipped.</p>'
    f'<img class="shot" src="{IMG_SYL}" alt="Tolu ticks Topic 1 on the JAMB syllabus" style="left:60px;top:530px;width:960px;height:560px">'
    '<div class="chips" style="left:60px;top:1128px"><span>Biology</span><span>Physics</span><span>Chemistry</span><span>English</span></div>',
    "Footage: the syllabus, Topic 1 ticked"))
# 3. The monster — footage
S.append(slide(3, "mole-concept", FOREST, CREAM,
    '<h2 class="hd" style="top:132px;font-size:96px">That topic wey dey scatter your head?</h2>'
    f'<img class="shot" src="{IMG_MOLE}" alt="The Mole Concept monster in the chemistry class" style="left:60px;top:400px;width:960px;height:600px">'
    f'<p class="bd" style="left:60px;top:1040px;width:960px;color:{SAGE};font-weight:800;font-size:50px">We go break am down<br>the simplest way.</p>',
    "Footage: the Mole Concept monster"))
# 4. Mock tests — drawn in code
weeks = "".join(f'<div class="wk"><b>Week {n}</b><span class="ck">{CHECK}</span></div>' for n in range(1, 9))
S.append(slide(4, "mock-test", CREAM, FOREST,
    '<h2 class="hd" style="top:132px">Every week:<br>a mock test.</h2>'
    f'<div class="weeks" style="left:60px;top:410px">{weeks}</div>'
    '<div class="meter" style="left:60px;top:830px"><div class="ml"><span>Confidence</span><span>Full</span></div><div class="bar"><i></i></div></div>'
    '<p class="bd" style="left:60px;top:1010px;width:960px;font-weight:800;font-size:56px">So JAMB no go shock you.</p>',
    "Drawn: 8 weeks of mock tests"))
# 5. Close — offer
S.append(slide(5, "join-now", FOREST, CREAM,
    '<h2 class="hd" style="top:132px;font-size:110px">Premium Class.</h2>'
    f'<p class="bd" style="left:60px;top:262px;width:960px;color:{SAGE};font-size:38px">JAMB preparation in Biology, Physics, Chemistry and English.</p>'
    '<div class="price" style="left:60px;top:410px"><b>₦6,000</b><span>per month</span></div>'
    '<div class="price" style="left:556px;top:410px"><b>₦10,000</b><span>for 2 months</span><em>Save ₦2,000</em></div>'
    f'<p class="bd" style="left:60px;top:700px;width:520px;color:{SAGE};font-size:36px;font-weight:700">Call or WhatsApp</p>'
    f'<p class="num" style="left:60px;top:760px">{PHONE1}</p><p class="num" style="left:60px;top:860px">{PHONE2}</p>'
    f'<img class="shot" src="{IMG_READY}" alt="Tolu submits her paper, ready" style="left:640px;top:690px;width:380px;height:389px">'
    '<p class="bd" style="left:60px;top:1010px;width:540px;font-size:38px">So when the clock is ticking, you’re ready.</p>',
    "Close: prices and both numbers", centre="Knowledge today, excellence tomorrow."))

STYLES = f"""
{fontface()}
.slide {{ font-family:'Bric', system-ui, sans-serif; }}
.top {{ position:absolute; left:60px; right:60px; top:60px; display:flex; justify-content:space-between; font:700 26px/1 'Bric'; opacity:.9; }}
.foot {{ position:absolute; left:60px; right:60px; bottom:60px; height:56px; display:flex; justify-content:space-between; align-items:center; font:700 26px/1 'Bric'; }}
.flogo {{ width:56px; height:56px; border-radius:50%; display:block; }}
.fc {{ position:absolute; left:50%; transform:translateX(-50%); white-space:nowrap; }}
.hd {{ position:absolute; left:60px; right:60px; margin:0; font:800 104px/1.0 'Bric'; letter-spacing:-.035em; }}
.bd {{ position:absolute; margin:0; font:500 42px/1.25 'Bric'; letter-spacing:-.01em; }}
.art {{ position:absolute; }} .art svg {{ width:100%; height:100%; display:block; }}
.timer {{ position:absolute; font:800 200px/1 'Bric'; letter-spacing:-.04em; font-variant-numeric:tabular-nums; }}
.shot {{ position:absolute; display:block; border-radius:28px; object-fit:cover; }}
.chips {{ position:absolute; display:flex; gap:14px; }}
.chips span {{ padding:16px 26px; border-radius:999px; background:{FOREST}; color:{CREAM}; font:700 30px/1 'Bric'; }}
.weeks {{ position:absolute; width:960px; display:grid; grid-template-columns:repeat(4,1fr); gap:28px; }}
.wk {{ height:162px; border-radius:24px; background:{FOREST}; color:{CREAM}; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:18px; }}
.wk b {{ font:800 32px/1 'Bric'; }}
.wk .ck {{ width:48px; height:48px; display:block; }} .wk .ck svg {{ width:100%; height:100%; display:block; }}
.meter {{ position:absolute; width:960px; }}
.ml {{ display:flex; justify-content:space-between; font:800 32px/1 'Bric'; margin-bottom:16px; }}
.bar {{ height:44px; border-radius:999px; background:{SAGE}; overflow:hidden; }}
.bar i {{ display:block; height:100%; width:100%; background:{PINE}; border-radius:999px; }}
.price {{ position:absolute; width:464px; height:230px; box-sizing:border-box; padding:44px 40px; border-radius:28px; background:{CREAM}; color:{FOREST}; }}
.price b {{ display:block; font:800 92px/1 'Bric'; letter-spacing:-.03em; }}
.price span {{ display:block; margin-top:16px; font:500 34px/1 'Bric'; }}
.price em {{ position:absolute; right:28px; top:-22px; padding:12px 20px; border-radius:999px; background:{PINE}; color:{CREAM}; font:800 26px/1 'Bric'; font-style:normal; }}
.num {{ position:absolute; margin:0; font:800 72px/1 'Bric'; letter-spacing:-.02em; font-variant-numeric:tabular-nums; }}
"""

tpl = TEMPLATE.read_text()
tpl = tpl.replace("Carousel: TITLE", "Carousel: S.S.B.T.F.F Premium Class, Pause the clock")
tpl = tpl.replace("<h1>TITLE</h1>", "<h1>S.S.B.T.F.F Premium Class: Pause the clock</h1>")
tpl = tpl.replace("One paragraph for the client: what the carousel says and shows.",
    "Five slides from the Pause the Clock ad. Green and cream only. Slides 2, 3 and 5 use frames from the video, redrawn as green/cream "
    "duotones; slides 1 and 4 are drawn in code. Prices and numbers are the ones in the video.")
tpl = re.sub(r"/\* YOUR SLIDE STYLES HERE.*?</style>", lambda m: STYLES + "\n</style>", tpl, flags=re.S)
tpl = re.sub(r'<div class="board">.*?</div>\n<div id="out">', lambda m: '<div class="board">\n' + "\n".join(S) + '\n</div>\n<div id="out">', tpl, flags=re.S)
(HERE / "carousel.html").write_text(tpl)
print("wrote", HERE / "carousel.html", f"{len(tpl)//1024} KB")
