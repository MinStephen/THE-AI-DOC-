#!/usr/bin/env python3
"""S.S.B.T.F.F Premium Class, register carousel: 7 slides, standard Flyer Carousel rules.
Story: Tick, an alarm clock in a graduation cap, walks a student from Day 1 to exam day."""
import base64, pathlib, re

HERE = pathlib.Path(__file__).parent
SCR = pathlib.Path("/tmp/claude-0/s/459461559536/scratchpad")
BRIC = SCR / "fonts/fontsource-bricolage-grotesque-5.3.2/package/files"
BOWL = SCR / "fonts/bowlby/package/files/bowlby-one-latin-400-normal.woff2"
LOGO_SRC = SCR / "ssbtff/ssbtff-premium-ad/assets/logo.jpg"
TEMPLATE = pathlib.Path("/home/user/THE-AI-DOC-/.claude/skills/carousel-and-unvibe/assets/carousel-template.html")

NAVY, NAVY2, GOLD, CREAM, WHITE = "#0B1230", "#16224F", "#F2B84B", "#FFF8E7", "#FFFFFF"
YELLOW, RED, GREEN, ORANGE, SKY = "#F7C548", "#D62839", "#12805C", "#F7931E", "#5BC0EB"
N, P1, P2 = 7, "0808 321 2348", "0915 582 8059"

def b64(p): return base64.b64encode(p.read_bytes()).decode()
LOGO = "data:image/jpeg;base64," + b64(LOGO_SRC)
def fontface():
    out = [f"@font-face{{font-family:'Bowlby';src:url(data:font/woff2;base64,{b64(BOWL)}) format('woff2');font-weight:400;font-display:block}}"]
    for w in (500, 700, 800):
        out.append(f"@font-face{{font-family:'Bric';src:url(data:font/woff2;base64,{b64(BRIC / f'bricolage-grotesque-latin-{w}-normal.woff2')}) format('woff2');font-weight:{w};font-display:block}}")
        out.append(f"@font-face{{font-family:'Bric';src:url(data:font/woff2;base64,{b64(BRIC / f'bricolage-grotesque-latin-ext-{w}-normal.woff2')}) format('woff2');font-weight:{w};font-display:block;unicode-range:U+0100-02FF,U+20A0-20C0}}")
    return "\n".join(out)

# ---------------- Tick, the alarm clock (viewBox 0 -70 400 560) ----------------
def tick(face="happy", cap=False, ring=False, sweat=False, arm_l="down", arm_r="down", line=NAVY, accent=GOLD):
    s = []
    L, A, INK = line, accent, NAVY
    # legs + shoes
    s.append(f'<path d="M168 330 L156 420 M232 330 L244 420" stroke="{L}" stroke-width="16" stroke-linecap="round"/>')
    s.append(f'<ellipse cx="142" cy="426" rx="32" ry="15" fill="{L}"/><ellipse cx="258" cy="426" rx="32" ry="15" fill="{L}"/>')
    # arms
    arms = {"down_l": ("M62 230 Q30 280 40 330", (40, 330)), "down_r": ("M338 230 Q370 280 360 330", (360, 330)),
            "up_l": ("M62 210 Q20 170 34 110", (34, 110)), "up_r": ("M338 210 Q380 170 366 110", (366, 110)),
            "point_r": ("M338 220 Q390 210 420 190", (420, 190)), "hold_r": ("M338 230 Q380 250 372 286", (372, 286)),
            "hold_l": ("M62 230 Q20 250 28 286", (28, 286)), "wave_r": ("M338 200 Q390 150 380 80", (380, 80))}
    for side, key in (("l", arm_l), ("r", arm_r)):
        d, (hx, hy) = arms[f"{key}_{side}"]
        s.append(f'<path d="{d}" stroke="{L}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="{hx}" cy="{hy}" r="18" fill="{L}"/>')
    # bells + hammer
    s.append(f'<path d="M120 70 L100 40 M280 70 L300 40" stroke="{L}" stroke-width="14" stroke-linecap="round"/>')
    for cx in (92, 308):
        s.append(f'<path d="M{cx-46} 52 A46 46 0 0 1 {cx+46} 52 Z" fill="{A}" stroke="{L}" stroke-width="10" stroke-linejoin="round"/>')
    if ring:
        for cx, sg in ((92, -1), (308, 1)):
            x0 = cx + sg * 58
            s.append(f'<path d="M{x0} -4 l{sg*22} -14 M{x0+sg*6} 22 l{sg*28} 0 M{x0} 48 l{sg*22} 14" stroke="{L}" stroke-width="8" stroke-linecap="round"/>')
    # body
    s.append(f'<circle cx="200" cy="200" r="152" fill="{L}"/><circle cx="200" cy="200" r="124" fill="{CREAM}"/>')
    for k in range(12):
        big = k % 3 == 0
        s.append(f'<rect x="{197 if not big else 195}" y="{86}" width="{6 if not big else 10}" height="{14 if not big else 20}" rx="3" fill="{L}" transform="rotate({k*30} 200 200)" opacity="{1 if big else .45}"/>')
    # face
    if face == "happy":
        s.append(f'<circle cx="166" cy="188" r="14" fill="{INK}"/><circle cx="234" cy="188" r="14" fill="{INK}"/>')
        s.append(f'<path d="M164 232 Q200 268 236 232" stroke="{INK}" stroke-width="10" fill="none" stroke-linecap="round"/>')
        s.append(f'<path d="M148 160 Q166 146 184 156 M216 156 Q234 146 252 160" stroke="{INK}" stroke-width="9" fill="none" stroke-linecap="round"/>')
    elif face == "panic":
        s.append(f'<circle cx="166" cy="190" r="20" fill="{WHITE}" stroke="{INK}" stroke-width="6"/><circle cx="166" cy="192" r="8" fill="{INK}"/>')
        s.append(f'<circle cx="234" cy="190" r="20" fill="{WHITE}" stroke="{INK}" stroke-width="6"/><circle cx="234" cy="192" r="8" fill="{INK}"/>')
        s.append(f'<path d="M168 250 Q184 236 200 250 Q216 264 232 250" stroke="{INK}" stroke-width="9" fill="none" stroke-linecap="round"/>')
        s.append(f'<path d="M144 152 L184 162 M216 162 L256 152" stroke="{INK}" stroke-width="9" stroke-linecap="round" transform="rotate(0)"/>')
    elif face == "calm":
        s.append(f'<path d="M150 192 Q166 178 182 192 M218 192 Q234 178 250 192" stroke="{INK}" stroke-width="9" fill="none" stroke-linecap="round"/>')
        s.append(f'<path d="M170 236 Q200 256 230 236" stroke="{INK}" stroke-width="10" fill="none" stroke-linecap="round"/>')
    elif face == "shout":
        s.append(f'<circle cx="166" cy="182" r="14" fill="{INK}"/><circle cx="234" cy="182" r="14" fill="{INK}"/>')
        s.append(f'<path d="M168 222 Q200 290 232 222 Z" fill="{INK}"/><path d="M182 250 Q200 262 218 250 L216 262 Q200 276 184 262 Z" fill="{RED}"/>')
        s.append(f'<path d="M146 152 L182 138 M218 138 L254 152" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>')
    if face in ("happy", "calm", "shout"):
        s.append(f'<circle cx="140" cy="224" r="13" fill="{RED}" opacity=".35"/><circle cx="260" cy="224" r="13" fill="{RED}" opacity=".35"/>')
    if sweat:
        s.append(f'<path d="M286 120 C272 146 300 154 300 134 C300 124 292 118 286 120 Z" fill="{SKY}" stroke="{L}" stroke-width="5"/>')
        s.append(f'<path d="M112 128 C100 150 124 156 124 140 C124 132 118 126 112 128 Z" fill="{SKY}" stroke="{L}" stroke-width="5"/>')
    if cap:  # graduation cap sitting on the rim
        s.append(f'<path d="M200 -34 L320 8 L200 50 L80 8 Z" fill="{L}"/>')
        s.append(f'<path d="M130 26 L130 62 Q200 92 270 62 L270 26 L200 50 Z" fill="{L}"/>')
        s.append(f'<path d="M200 8 L300 22 L300 78" stroke="{A}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="300" cy="84" r="10" fill="{A}"/>')
    return "".join(s)

def svg(inner, vb="0 -70 440 560"): return f'<svg viewBox="{vb}" xmlns="http://www.w3.org/2000/svg">{inner}</svg>'

def scroll(checked=1):  # the JAMB syllabus
    rows = "".join(
        (f'<rect x="40" y="{96+i*54}" width="32" height="32" rx="6" fill="{GREEN if i < checked else WHITE}" stroke="{NAVY}" stroke-width="5"/>'
         + (f'<path d="M47 {112+i*54} L54 {119+i*54} L66 {104+i*54}" stroke="{WHITE}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' if i < checked else "")
         + f'<rect x="90" y="{104+i*54}" width="{170 if i else 150}" height="16" rx="8" fill="{NAVY}" opacity="{1 if i < checked else .25}"/>')
        for i in range(6))
    return svg(f'<rect x="10" y="10" width="300" height="440" rx="14" fill="{CREAM}" stroke="{NAVY}" stroke-width="8"/>'
               f'<rect x="0" y="0" width="320" height="40" rx="20" fill="{GOLD}" stroke="{NAVY}" stroke-width="8"/>'
               f'<rect x="0" y="430" width="320" height="40" rx="20" fill="{GOLD}" stroke="{NAVY}" stroke-width="8"/>{rows}', "-8 -8 336 486")

def books():  # four subjects stacked
    cols = [(GOLD, "a"), (SKY, "b"), (RED, "c"), (CREAM, "d")]
    s = []
    for i, (c, _) in enumerate(cols):
        y = 300 + i * 76; x = 30 + (i % 2) * 18
        s.append(f'<rect x="{x}" y="{y}" width="320" height="70" rx="10" fill="{c}" stroke="{NAVY}" stroke-width="8"/>'
                 f'<rect x="{x+24}" y="{y+16}" width="14" height="38" rx="4" fill="{NAVY}" opacity=".5"/><rect x="{x+282}" y="{y+8}" width="30" height="54" rx="4" fill="{CREAM}" stroke="{NAVY}" stroke-width="5"/>')
    return "".join(s)

def week_grid(x, y, n_done, size=48, gap=10, col=NAVY, done=GREEN):
    s = []
    for i in range(8):
        cx, cy = x + (i % 4) * (size + gap), y + (i // 4) * (size + gap)
        ok = i < n_done
        s.append(f'<rect x="{cx}" y="{cy}" width="{size}" height="{size}" rx="10" fill="{done if ok else WHITE}" stroke="{col}" stroke-width="5"/>')
        if ok: s.append(f'<path d="M{cx+13} {cy+25} L{cx+21} {cy+33} L{cx+36} {cy+16}" stroke="{WHITE}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
    return "".join(s)

def laptop():
    return (f'<rect x="20" y="10" width="360" height="230" rx="16" fill="{NAVY}"/><rect x="38" y="28" width="324" height="194" rx="8" fill="{WHITE}"/>'
            f'<circle cx="200" cy="100" r="40" fill="{GREEN}"/><path d="M182 100 L196 114 L220 88" stroke="{WHITE}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<rect x="120" y="164" width="160" height="22" rx="11" fill="{NAVY}" opacity=".85"/>'
            f'<path d="M0 240 H400 L380 270 H20 Z" fill="{NAVY}"/>')

# ---------------- chrome ----------------
def top(i, fg): return f'<div class="top" style="color:{fg}"><span>S.S.B.T.F.F Premium Class</span><span>{i}/{N}</span></div>'
def foot(i, fg, centre=f"Call or WhatsApp {P1}"):
    sw = "" if i == N else "<span>Swipe →</span>"
    return f'<div class="foot" style="color:{fg}"><img class="flogo" src="{LOGO}" alt="S.S.B.T.F.F logo"><span class="fc">{centre}</span>{sw}</div>'
def slide(i, name, bg, fg, body, cap, centre=None):
    f = foot(i, fg) if centre is None else foot(i, fg, centre)
    return (f'<figure style="margin:0"><div class="cell"><div class="slide" data-name="{name}" style="background:{bg};color:{fg}">'
            f'{top(i, fg)}{body}{f}</div></div><figcaption class="cap">{i}. {cap}</figcaption></figure>')

S = []
# 1 HOOK — the purple cow: a giant ringing alarm clock in a graduation cap
S.append(slide(1, "hook", YELLOW, NAVY,
    '<h2 class="hd" style="top:130px;font-size:104px">Your JAMB clock is already ticking.</h2>'
    f'<div class="art" style="left:380px;top:470px;width:700px;height:790px">{svg(tick("shout", cap=True, ring=True, arm_l="up", arm_r="up"))}</div>'
    '<p class="bd" style="left:60px;top:830px;width:370px">Meet Tick. He wants you to pass.</p>'
    '<p class="bd" style="left:60px;top:1010px;width:380px;font-weight:800">Swipe to see how.</p>',
    "Hook: Tick, ringing"))
# 2 SPEECH BUBBLE — day one
S.append(slide(2, "topic-one", RED, WHITE,
    '<h2 class="hd" style="top:130px">Day one starts at Topic 1.</h2>'
    '<div class="bubble" style="left:60px;top:400px">“Not at panic. At Topic 1.”</div>'
    f'<div class="art" style="left:20px;top:560px;width:520px;height:660px">{svg(tick("happy", arm_r="point"))}</div>'
    f'<div class="art" style="left:600px;top:560px;width:300px;height:430px">{scroll(1)}</div>'
    '<p class="bd" style="left:560px;top:1030px;width:460px;font-size:36px">We start from the beginning of the JAMB syllabus. Nothing skipped.</p>',
    "Speech bubble: start at Topic 1"))
# 3 TICK LIST — four subjects
S.append(slide(3, "four-subjects", GREEN, WHITE,
    '<h2 class="hd" style="top:130px">Four subjects. One class.</h2>'
    '<ul class="list" style="left:60px;top:400px"><li><i>✓</i>Biology</li><li><i>✓</i>Physics</li><li><i>✓</i>Chemistry</li><li><i>✓</i>English</li></ul>'
    f'<div class="art" style="left:580px;top:380px;width:440px;height:671px">{svg(books() + f"<g transform=\"translate(68 42) scale(.6)\">{tick("happy", arm_l="up", arm_r="up")}</g>", "0 0 400 610")}</div>'
    '<p class="bd" style="left:60px;top:930px;width:600px">All taught by the JAMB syllabus, explained the simplest way.</p>',
    "Tick list: the four subjects"))
# 4 BEFORE / AFTER
S.append(slide(4, "every-week", NAVY2, WHITE,
    '<h2 class="hd" style="top:130px">Cramming or a plan?</h2>'
    f'<div class="panel" style="left:60px;top:390px;background:{WHITE};color:{NAVY}">'
    f'<div class="pa">{svg(tick("panic", sweat=True, arm_l="up", arm_r="up"))}</div><b>Last-minute cramming</b><span>Everything in the final week.</span></div>'
    f'<div class="panel" style="left:556px;top:390px;background:{GOLD};color:{NAVY}">'
    f'<div class="pa pw">{svg(week_grid(16, 16, 8, 74, 16), "0 0 360 196")}</div><b>Premium Class</b><span>A mock test every week.</span></div>',
    "Before and after: cramming vs weekly mock tests"))
# 5 WORKED SUM — the price
S.append(slide(5, "the-maths", ORANGE, NAVY,
    '<h2 class="hd" style="top:130px">Do the maths.</h2>'
    '<div class="sum" style="left:60px;top:330px">'
    '<div><span>Monthly: ₦6,000 × 2 months</span><span>₦12,000</span></div>'
    '<div><span>Two-month plan</span><span>₦10,000</span></div><hr>'
    '<div class="eq"><span>You keep</span><span>₦2,000</span></div></div>'
    f'<div class="art" style="left:620px;top:830px;width:400px;height:420px">{svg(tick("happy", arm_l="down", arm_r="wave"), "0 -40 440 400")}</div>'
    '<p class="bd" style="left:60px;top:900px;width:520px;font-weight:800">Two months for ₦10,000. Tick approves.</p>',
    "Worked sum: the 2-month saving"))
# 6 JOKE — exam day
S.append(slide(6, "exam-day", SKY, NAVY,
    '<h2 class="hd" style="top:130px">Exam day.</h2>'
    '<p class="bd" style="left:60px;top:270px;width:960px">The clock still ticks. You just stopped sweating.</p>'
    f'<div class="art" style="left:60px;top:470px;width:470px;height:330px">{svg(laptop(), "0 0 400 280")}</div>'
    f'<div class="art" style="left:540px;top:430px;width:480px;height:620px">{svg(tick("calm", arm_l="down", arm_r="up"))}</div>'
    '<p class="bd" style="left:60px;top:870px;width:470px;font-weight:800">Paper submitted. Tick is off duty.</p>',
    "Joke: exam day, calm"))
# 7 CLOSE — register
S.append(slide(7, "register", NAVY, WHITE,
    f'<h2 class="hd" style="top:130px;color:{GOLD}">Register for Premium Class.</h2>'
    '<p class="bd" style="left:60px;top:360px;width:600px;font-size:36px">JAMB preparation in Biology, Physics, Chemistry and English.</p>'
    f'<img class="biglogo" src="{LOGO}" alt="S.S.B.T.F.F" style="left:800px;top:330px;width:200px;height:200px">'
    '<div class="price" style="left:60px;top:540px"><b>₦6,000</b><span>per month</span></div>'
    '<div class="price" style="left:556px;top:540px"><b>₦10,000</b><span>for 2 months</span></div>'
    f'<p class="bd" style="left:60px;top:830px;color:{GOLD};font-weight:800;font-size:38px">Call or WhatsApp to register</p>'
    f'<p class="num" style="left:60px;top:900px">{P1}</p><p class="num" style="left:60px;top:1000px">{P2}</p>'
    f'<div class="art" style="left:700px;top:800px;width:330px;height:420px">{svg(tick("happy", cap=True, arm_r="wave", line=GOLD, accent=CREAM))}</div>',
    "Close: register, prices, both numbers", centre="Knowledge today, excellence tomorrow."))

STYLES = f"""
{fontface()}
.slide {{ font-family:'Bric', system-ui, sans-serif; }}
.top {{ position:absolute; left:60px; right:60px; top:60px; display:flex; justify-content:space-between; font:700 26px/1 'Bric'; }}
.foot {{ position:absolute; left:60px; right:60px; bottom:60px; height:56px; display:flex; justify-content:space-between; align-items:center; font:700 26px/1 'Bric'; }}
.flogo {{ width:56px; height:56px; border-radius:50%; display:block; }}
.fc {{ position:absolute; left:50%; transform:translateX(-50%); white-space:nowrap; }}
.hd {{ position:absolute; left:60px; right:60px; margin:0; font:400 96px/1.02 'Bowlby'; letter-spacing:-.01em; }}
.bd {{ position:absolute; margin:0; font:500 42px/1.22 'Bric'; }}
.art {{ position:absolute; }} .art svg, .pa svg {{ width:100%; height:100%; display:block; }}
.bubble {{ position:absolute; padding:26px 34px; background:{WHITE}; color:{NAVY}; font:800 46px/1.1 'Bric'; border-radius:18px; }}
.bubble::after {{ content:''; position:absolute; left:150px; bottom:-34px; border-left:22px solid transparent; border-right:22px solid transparent; border-top:36px solid {WHITE}; }}
.list {{ position:absolute; margin:0; padding:0; list-style:none; font:800 52px/1 'Bric'; }}
.list li {{ display:flex; align-items:center; gap:24px; margin-bottom:32px; }}
.list i {{ font-style:normal; width:68px; height:68px; display:flex; align-items:center; justify-content:center; background:{WHITE}; color:{GREEN}; border-radius:14px; font-size:42px; }}
.panel {{ position:absolute; width:464px; height:780px; box-sizing:border-box; padding:40px; border-radius:24px; }}
.panel b {{ display:block; position:absolute; left:40px; right:40px; top:560px; font:400 40px/1.05 'Bowlby'; }}
.panel span {{ display:block; position:absolute; left:40px; right:40px; top:660px; font:500 34px/1.2 'Bric'; }}
.pa {{ position:absolute; left:42px; top:40px; width:380px; height:480px; }}
.pa.pw {{ top:150px; height:220px; }}
.sum {{ position:absolute; width:960px; box-sizing:border-box; padding:48px 56px; background:{WHITE}; color:{NAVY}; border-radius:24px; font:500 42px/1.6 'Bric'; }}
.sum div {{ display:flex; justify-content:space-between; }}
.sum hr {{ border:0; border-top:6px solid {NAVY}; margin:20px 0; }}
.sum .eq {{ font:400 52px/1.2 'Bowlby'; }}
.sum .eq span:last-child {{ font:800 60px/1.1 'Bric'; color:{GREEN}; }}
.price {{ position:absolute; width:464px; height:220px; box-sizing:border-box; padding:40px; border-radius:24px; background:{CREAM}; color:{NAVY}; }}
.price b {{ display:block; font:800 88px/1 'Bric'; letter-spacing:-.03em; }}
.price span {{ display:block; margin-top:14px; font:500 34px/1 'Bric'; }}
.num {{ position:absolute; margin:0; font:800 76px/1 'Bric'; letter-spacing:-.02em; font-variant-numeric:tabular-nums; }}
.biglogo {{ position:absolute; width:260px; height:260px; border-radius:50%; display:block; }}
"""

tpl = TEMPLATE.read_text()
tpl = tpl.replace("Carousel: TITLE", "Carousel: S.S.B.T.F.F Premium Class, register now")
tpl = tpl.replace("<h1>TITLE</h1>", "<h1>S.S.B.T.F.F Premium Class: Your JAMB clock is already ticking</h1>")
tpl = tpl.replace("One paragraph for the client: what the carousel says and shows.",
    "Seven slides. Tick, an alarm clock in a graduation cap, walks a JAMB student from Day 1 (Topic 1 of the syllabus) through four subjects "
    "and weekly mock tests to a calm exam day, then asks them to register. Prices and both phone numbers are the client's own.")
tpl = re.sub(r"/\* YOUR SLIDE STYLES HERE.*?</style>", lambda m: STYLES + "\n</style>", tpl, flags=re.S)
tpl = re.sub(r'<div class="board">.*?</div>\n<div id="out">', lambda m: '<div class="board">\n' + "\n".join(S) + '\n</div>\n<div id="out">', tpl, flags=re.S)
(HERE / "carousel.html").write_text(tpl)
print("wrote", HERE / "carousel.html", f"{len(tpl)//1024} KB")
