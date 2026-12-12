#!/usr/bin/env python3
"""Builds carousel.html for Premium Gadget: 8 slides, fonts embedded, export code from the skill template."""
import base64, pathlib, re

HERE = pathlib.Path(__file__).parent
FONTS = pathlib.Path("/tmp/claude-0/s/459461559536/scratchpad/fonts")
TEMPLATE = pathlib.Path("/home/user/THE-AI-DOC-/.claude/skills/carousel-and-unvibe/assets/carousel-template.html")

BLUE, NIGHT, VOLT, SCREEN, WHITE = "#2335F0", "#0D1024", "#D4FF3A", "#F3F5F8", "#FFFFFF"  # Volt is the one accent
HANDLE, SITE, N = "@premiumgadget", "premiumgadget.com", 8

def b64(p): return base64.b64encode(p.read_bytes()).decode()

def fontface():
    any_ = FONTS / "fontsource-variable-anybody-5.3.1/package/files/anybody-latin-standard-normal.woff2"
    out = [f"@font-face{{font-family:'Anybody';src:url(data:font/woff2;base64,{b64(any_)}) format('woff2');font-weight:100 900;font-display:block}}"]
    for w in (500, 700, 800):
        f = FONTS / f"fontsource-bricolage-grotesque-5.3.2/package/files/bricolage-grotesque-latin-{w}-normal.woff2"
        out.append(f"@font-face{{font-family:'Bricolage';src:url(data:font/woff2;base64,{b64(f)}) format('woff2');font-weight:{w};font-display:block}}")
    return "\n".join(out)

MARK_D = "M26 6 H61.5 L84 28.5 V54 A10 10 0 0 1 74 64 H32 V94 H16 V16 A10 10 0 0 1 26 6 Z M32 22 V48 H68 V31 L59 22 Z M70 6 H76 A8 8 0 0 1 84 14 V20 Z"
def mark(color): return f'<svg viewBox="0 0 100 100"><path fill="{color}" fill-rule="evenodd" d="{MARK_D}"/></svg>'

# ---------- characters (viewBox 0 -50 400 600) ----------
def phone(screen, body=NIGHT, face="happy", hat=False, shades=False, stache=False, magnifier=False,
          peel=False, outline=None, arms="down", stache_in_hand=False, wave=False, hands_only=False):
    s = []
    ol = f' stroke="{outline}" stroke-width="8"' if outline else ""
    limb = outline or NIGHT
    # legs + shoes
    s.append(f'<path d="M168 438 L162 498 M232 438 L238 498" stroke="{limb}" stroke-width="16" stroke-linecap="round"/>')
    s.append(f'<ellipse cx="150" cy="504" rx="30" ry="14" fill="{limb}"/><ellipse cx="250" cy="504" rx="30" ry="14" fill="{limb}"/>')
    # arms
    la = "M112 250 Q70 290 64 340"
    ra = "M288 250 Q330 290 336 340"
    lh, rh = (64, 340), (336, 340)
    if magnifier: ra, rh = "M288 250 Q330 250 318 196", (318, 196)
    if wave: ra, rh = "M288 240 Q340 220 350 150", (350, 150)
    if arms == "sign": la, lh, ra, rh = "M112 250 Q40 290 26 356", (26, 356), "M288 250 Q356 270 366 318", (366, 318)
    if stache_in_hand: la, lh = "M112 250 Q60 240 52 190", (52, 190)
    if hands_only: return "".join(f'<circle cx="{x}" cy="{y}" r="17" fill="{limb}"/>' for x, y in (lh, rh))
    s.append(f'<path d="{la} M{ra[1:]}" stroke="{limb}" stroke-width="16" fill="none" stroke-linecap="round"/>')
    for x, y in (lh, rh): s.append(f'<circle cx="{x}" cy="{y}" r="17" fill="{limb}"/>')
    # body + screen
    s.append(f'<rect x="110" y="40" width="180" height="400" rx="32" fill="{body}"{ol}/>')
    s.append(f'<rect x="124" y="58" width="152" height="364" rx="20" fill="{screen}"/>')
    s.append(f'<rect x="178" y="68" width="44" height="12" rx="6" fill="{body}"/>')
    # face
    if face == "happy":
        s.append(f'<circle cx="172" cy="200" r="11" fill="{NIGHT}"/><circle cx="228" cy="200" r="11" fill="{NIGHT}"/>')
        s.append(f'<path d="M174 242 Q200 266 226 242" stroke="{NIGHT}" stroke-width="8" fill="none" stroke-linecap="round"/>')
    elif face == "smug":
        s.append(f'<path d="M210 250 Q226 258 238 244" stroke="{NIGHT}" stroke-width="8" fill="none" stroke-linecap="round"/>')
    elif face == "shock":
        s.append(f'<ellipse cx="200" cy="262" rx="14" ry="18" fill="{NIGHT}"/>')
    elif face == "focus":
        s.append(f'<circle cx="172" cy="200" r="11" fill="{NIGHT}"/><path d="M216 200 H240" stroke="{NIGHT}" stroke-width="8" stroke-linecap="round"/>')
        s.append(f'<path d="M180 248 H222" stroke="{NIGHT}" stroke-width="8" stroke-linecap="round"/>')
    if face in ("happy", "focus"):
        s.append(f'<circle cx="152" cy="236" r="12" fill="{NIGHT}" opacity=".12"/><circle cx="248" cy="236" r="12" fill="{NIGHT}" opacity=".12"/>')
    if shades:
        s.append(f'<circle cx="170" cy="200" r="24" fill="{NIGHT}"/><circle cx="230" cy="200" r="24" fill="{NIGHT}"/><rect x="186" y="194" width="28" height="8" rx="4" fill="{NIGHT}"/>')
        s.append(f'<path d="M160 190 L170 184" stroke="{WHITE}" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    if stache:
        s.append(f'<path d="M200 226 C186 214 158 214 146 236 C164 232 182 240 200 234 C218 240 236 232 254 236 C242 214 214 214 200 226 Z" fill="{NIGHT}"/>')
    if hat:
        s.append(f'<path d="M136 46 C138 -14 262 -14 264 46 Z" fill="{NIGHT}"/><rect x="136" y="22" width="128" height="14" fill="{VOLT}"/>')
        s.append(f'<ellipse cx="200" cy="46" rx="132" ry="16" fill="{NIGHT}"/>')
    if peel:  # factory film lifting off the top-right corner of the screen
        s.append(f'<path d="M232 58 H276 V102 Z" fill="{body}"/><path d="M232 58 L276 102 L238 108 Z" fill="{WHITE}" stroke="{NIGHT}" stroke-width="4" stroke-linejoin="round"/>')
    if magnifier:
        s.append(f'<path d="M318 196 L340 150" stroke="{limb}" stroke-width="14" stroke-linecap="round"/>')
        s.append(f'<circle cx="356" cy="112" r="40" fill="{WHITE}" fill-opacity=".35" stroke="{limb}" stroke-width="12"/>')
    if stache_in_hand:
        s.append(f'<g transform="translate(52 176) scale(1.35) translate(-200 -226)"><path d="M200 226 C186 214 158 214 146 236 C164 232 182 240 200 234 C218 240 236 232 254 236 C242 214 214 214 200 226 Z" fill="{NIGHT}"/></g>')
    return "".join(s)

def svg(inner, vb="0 -50 400 600"): return f'<svg viewBox="{vb}" xmlns="http://www.w3.org/2000/svg">{inner}</svg>'

def battery():
    s = [f'<path d="M150 470 L146 520 M250 470 L254 520" stroke="{NIGHT}" stroke-width="16" stroke-linecap="round"/>',
         f'<ellipse cx="134" cy="526" rx="30" ry="14" fill="{NIGHT}"/><ellipse cx="266" cy="526" rx="30" ry="14" fill="{NIGHT}"/>',
         f'<path d="M92 300 Q40 330 46 390 M308 300 Q350 280 352 230" stroke="{NIGHT}" stroke-width="16" fill="none" stroke-linecap="round"/>',
         f'<circle cx="46" cy="390" r="17" fill="{NIGHT}"/><circle cx="352" cy="230" r="17" fill="{NIGHT}"/>',
         # mug in raised hand
         f'<rect x="322" y="160" width="60" height="64" rx="8" fill="{WHITE}" stroke="{NIGHT}" stroke-width="8"/><path d="M382 176 Q404 192 382 208" stroke="{NIGHT}" stroke-width="8" fill="none"/>',
         f'<path d="M340 146 Q334 130 344 118 M362 146 Q356 130 366 118" stroke="{NIGHT}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>',
         f'<rect x="160" y="64" width="80" height="40" rx="10" fill="{NIGHT}"/>',
         f'<rect x="84" y="96" width="232" height="380" rx="34" fill="{WHITE}" stroke="{NIGHT}" stroke-width="16"/>',
         f'<rect x="108" y="330" width="184" height="122" rx="16" fill="{VOLT}"/>',
         # sleepy face
         f'<path d="M140 214 Q158 226 176 214 M224 214 Q242 226 260 214" stroke="{NIGHT}" stroke-width="8" fill="none" stroke-linecap="round"/>',
         f'<path d="M142 236 Q158 246 174 236 M226 236 Q242 246 258 236" stroke="{NIGHT}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".45"/>',
         f'<path d="M176 280 Q188 270 200 280 Q212 290 224 280" stroke="{NIGHT}" stroke-width="8" fill="none" stroke-linecap="round"/>',
         f'<path d="M286 150 C276 170 296 176 296 162 C296 154 290 150 286 150 Z" fill="{WHITE}" stroke="{NIGHT}" stroke-width="4"/>']
    return svg("".join(s), "0 40 420 520")

def box_tampered():
    return (f'<rect x="20" y="120" width="260" height="330" rx="10" fill="{WHITE}" stroke="{NIGHT}" stroke-width="10"/>'
            f'<rect x="20" y="120" width="260" height="70" rx="10" fill="{NIGHT}"/>'
            f'<g transform="translate(118 260) scale(.64)"><path fill="{NIGHT}" fill-rule="evenodd" d="{MARK_D}"/></g>'
            # torn seal strip, taped back
            f'<path d="M140 110 V150 L128 160 L146 172 L132 184 L148 196 V230" stroke="{VOLT}" stroke-width="22" fill="none" stroke-linejoin="round"/>'
            f'<rect x="96" y="162" width="96" height="30" fill="{WHITE}" stroke="{NIGHT}" stroke-width="4" opacity=".92" transform="rotate(-12 144 177)"/>'
            f'<rect x="104" y="196" width="80" height="26" fill="{WHITE}" stroke="{NIGHT}" stroke-width="4" opacity=".92" transform="rotate(9 144 209)"/>')

# ---------- slide chrome ----------
def top(i, color): return f'<div class="top" style="color:{color}"><span>{HANDLE}</span><span>{i}/{N}</span></div>'
def foot(color, last=False):
    sw = "" if last else "<span>Swipe →</span>"
    return f'<div class="foot" style="color:{color}"><span class="fmark">{mark(color)}</span><span class="fsite">{SITE}</span>{sw}</div>'

def slide(i, name, bg, fg, body, cap):
    return (f'<figure style="margin:0"><div class="cell"><div class="slide" data-name="{name}" style="background:{bg};color:{fg}">'
            f'{top(i, fg)}{body}{foot(fg, i == N)}</div></div><figcaption class="cap">{i}. {cap}</figcaption></figure>')

S = []
# 1. HOOK — the purple cow
S.append(slide(1, "hook", VOLT, NIGHT,
    '<h2 class="hd" style="top:130px;font-size:118px">This “brand new” phone has a past.</h2>'
    f'<div class="art" style="left:470px;top:520px;width:560px;height:700px">{svg(phone(WHITE, face="smug", hat=True, shades=True, stache=True, arms="sign"))}</div>'
    '<div class="sign" style="left:560px;top:900px">BRAND NEW<small>(honest)</small></div>'
    f'<div class="art" style="left:470px;top:520px;width:560px;height:700px">{svg(phone(WHITE, arms="sign", hands_only=True))}</div>'
    '<p class="bd" style="left:60px;top:1010px;width:400px">Five ways to catch it before you pay.</p>',
    "Hook: the Suspect in disguise"))
# 2. Clue 1 — speech bubble, the seal
S.append(slide(2, "the-seal", BLUE, WHITE,
    '<h2 class="hd" style="top:130px;font-size:104px">Clue 1:<br>the seal.</h2>'
    '<div class="bubble" style="left:60px;top:410px">“Trust me, I’m sealed.”</div>'
    f'<div class="art" style="left:20px;top:560px;width:440px;height:660px">{svg(phone(WHITE, face="smug", hat=True, shades=True, stache=True))}</div>'
    f'<div class="art" style="left:600px;top:810px;width:330px;height:410px">{svg(box_tampered(), "0 100 300 370")}</div>'
    '<p class="bd" style="left:540px;top:590px;width:480px;font-size:38px">Seals and tear strips should be untouched. Torn or taped? Someone got there first.</p>',
    "Speech bubble: the seal"))
# 3. Clue 2 — giant stat
S.append(slide(3, "dial-this", NIGHT, WHITE,
    '<h2 class="hd" style="top:130px;font-size:96px">Clue 2: dial this.</h2>'
    f'<div class="giant" style="top:300px;color:{VOLT}">*#06#</div>'
    '<p class="bd" style="left:60px;top:760px;width:520px">The IMEI on screen should match the one on the box.</p>'
    f'<p class="bd" style="left:60px;top:1000px;width:520px;font-weight:800;color:{VOLT}">No match, no deal.</p>'
    f'<div class="art" style="left:600px;top:640px;width:440px;height:600px">{svg(phone(VOLT, face="focus", magnifier=True, outline=SCREEN))}</div>',
    "Giant figure: *#06#"))
# 4. Clue 3 — tired battery character
S.append(slide(4, "battery", BLUE, WHITE,
    '<h2 class="hd" style="top:130px;font-size:104px">Clue 3: the battery.</h2>'
    f'<div class="art" style="left:540px;top:440px;width:500px;height:620px">{battery()}</div>'
    '<p class="bd" style="left:60px;top:470px;width:460px">On an iPhone, a new one reads 100% in Settings → Battery.</p>'
    '<p class="bd" style="left:60px;top:800px;width:440px;font-weight:800">Lower? It has lived a life. Ask which one.</p>',
    "Character joke: the tired battery"))
# 5. Clue 4 — side by side
S.append(slide(5, "warranty", SCREEN, NIGHT,
    '<h2 class="hd" style="top:130px;font-size:104px">Clue 4: the warranty.</h2>'
    '<p class="bd" style="left:60px;top:400px;width:900px">Put the serial number into the maker’s warranty checker.</p>'
    f'<div class="panel" style="left:60px;top:600px;background:{NIGHT};color:{WHITE}"><div class="pa">{svg(phone(WHITE, face="smug", shades=True, stache=True))}</div><b>Used, in disguise</b><span>Coverage started months ago.</span></div>'
    f'<div class="panel" style="left:550px;top:600px;background:{BLUE};color:{WHITE}"><div class="pa">{svg(phone(VOLT, face="happy"))}</div><b>Actually new</b><span>Coverage starts when you buy it.</span></div>',
    "Side by side: used vs new"))
# 6. Clue 5 — worked sum
S.append(slide(6, "the-maths", BLUE, WHITE,
    '<h2 class="hd" style="top:130px;font-size:104px">Clue 5: the maths.</h2>'
    '<div class="sum" style="left:60px;top:380px">'
    '<div>Suspiciously cheap “new” phone</div><div>+ a seal that’s been opened</div><div>+ a tired battery</div><div>+ no warranty</div>'
    '<hr><div class="eq">= an expensive used phone</div></div>'
    f'<div class="art" style="left:800px;top:560px;width:360px;height:600px">{svg(phone(WHITE, face="shock", hat=True, shades=True, stache=True))}</div>'
    '<p class="bd" style="left:60px;top:1010px;width:640px;font-weight:800">Far below everyone else’s price? Ask why.</p>',
    "Worked sum: the price"))
# 7. Checklist + joke
S.append(slide(7, "case-closed", VOLT, NIGHT,
    '<h2 class="hd" style="top:130px;font-size:118px">Case closed.</h2>'
    '<ul class="list" style="left:60px;top:330px">'
    '<li><i>✓</i>Seal untouched</li><li><i>✓</i>*#06# matches the box</li><li><i>✓</i>Battery health checked</li>'
    '<li><i>✓</i>Warranty starts today</li><li><i class="x">✗</i>“Trust me”</li></ul>'
    f'<div class="art" style="left:600px;top:560px;width:440px;height:620px">{svg(phone(VOLT, face="happy", outline=NIGHT, stache_in_hand=True))}</div>'
    '<p class="bd" style="left:60px;top:1010px;width:520px">The disguise always slips. Usually the moustache.</p>',
    "Tick list + joke"))
# 8. Close
S.append(slide(8, "close", BLUE, WHITE,
    '<h2 class="hd" style="top:130px;font-size:118px">Buy it sealed.</h2>'
    '<p class="bd" style="left:60px;top:300px;width:560px">Phones, laptops and accessories you can check before you pay.</p>'
    f'<div class="art" style="left:620px;top:340px;width:420px;height:600px">{svg(phone(VOLT, face="happy", wave=True))}</div>'
    f'<div class="cta" style="left:60px;top:620px;background:{VOLT};color:{NIGHT}">Run the check with us</div>'
    f'<div class="lock" style="left:60px;top:960px"><span class="lm">{mark(WHITE)}</span><span class="wm">PREMIUM<br>GADGET</span></div>',
    "Close: offer, CTA, logo"))

STYLES = f"""
{fontface()}
.slide {{ font-family:'Bricolage', system-ui, sans-serif; }}
.top {{ position:absolute; left:60px; right:60px; top:60px; display:flex; justify-content:space-between; font:700 26px/1 'Bricolage'; }}
.foot {{ position:absolute; left:60px; right:60px; bottom:60px; height:44px; display:flex; justify-content:space-between; align-items:center; font:700 26px/1 'Bricolage'; }}
.fmark {{ width:44px; height:44px; display:block; }} .fmark svg, .lm svg, .art svg, .pa svg {{ width:100%; height:100%; display:block; }}
.fsite {{ position:absolute; left:50%; transform:translateX(-50%); }}
.hd {{ position:absolute; left:60px; right:60px; margin:0; font-family:'Anybody'; font-weight:900; line-height:.95; letter-spacing:-.02em; }}
.bd {{ position:absolute; margin:0; font-size:42px; line-height:1.22; font-weight:500; }}
.art {{ position:absolute; }}
.sign {{ position:absolute; width:360px; padding:22px 0 18px; background:{WHITE}; color:{NIGHT}; border:6px solid {NIGHT}; text-align:center; font:900 52px/1 'Anybody'; transform:rotate(-7deg); }}
.sign small {{ display:block; font:700 24px/1 'Bricolage'; margin-top:8px; }}
.bubble {{ position:absolute; padding:26px 34px; background:{WHITE}; color:{NIGHT}; font:800 46px/1.1 'Bricolage'; }}
.bubble::after {{ content:''; position:absolute; left:120px; bottom:-34px; border-left:22px solid transparent; border-right:22px solid transparent; border-top:36px solid {WHITE}; }}
.giant {{ position:absolute; left:60px; font:900 270px/1 'Anybody'; letter-spacing:-.03em; }}
.panel {{ position:absolute; width:470px; height:560px; box-sizing:border-box; padding:40px; }}
.panel b {{ display:block; margin-top:320px; font:900 44px/1 'Anybody'; }}
.panel span {{ display:block; margin-top:16px; font:500 36px/1.2 'Bricolage'; }}
.pa {{ position:absolute; left:135px; top:24px; width:200px; height:300px; }}
.sum {{ position:absolute; width:760px; box-sizing:border-box; padding:48px 56px; background:{WHITE}; color:{NIGHT}; font:500 42px/1.45 'Bricolage'; }}
.sum hr {{ border:0; border-top:6px solid {NIGHT}; margin:22px 0; }}
.sum .eq {{ font:900 52px/1.1 'Anybody'; }}
.list {{ position:absolute; margin:0; padding:0; list-style:none; font:700 44px/1.1 'Bricolage'; }}
.list li {{ display:flex; align-items:center; gap:22px; margin-bottom:26px; }}
.list i {{ font-style:normal; width:60px; height:60px; display:flex; align-items:center; justify-content:center; background:{NIGHT}; color:{VOLT}; font-size:38px; }}
.list i.x {{ background:{WHITE}; color:{NIGHT}; }}
.cta {{ position:absolute; padding:30px 40px; font:800 44px/1 'Bricolage'; }}
.lock {{ position:absolute; display:flex; align-items:center; gap:30px; }}
.lm {{ width:170px; height:170px; display:block; }}
.wm {{ font:900 70px/.95 'Anybody'; letter-spacing:.06em; }}
"""

tpl = TEMPLATE.read_text()
tpl = tpl.replace("Carousel: TITLE", "Carousel: Premium Gadget, Catch the fake “new” phone")
tpl = tpl.replace("<h1>TITLE</h1>", "<h1>Premium Gadget: Catch the fake “new” phone</h1>")
tpl = tpl.replace("One paragraph for the client: what the carousel says and shows.",
    "Eight slides. A used phone in disguise (the Suspect) tries to pass as brand new; Mint, Premium Gadget’s inspector phone, "
    "catches it with five checks: the seal, *#06#, the battery, the warranty and the price. Ends on “Buy it sealed.” "
    "Handle and website are placeholders until confirmed.")
tpl = re.sub(r"/\* YOUR SLIDE STYLES HERE.*?</style>", lambda m: STYLES + "\n</style>", tpl, flags=re.S)
tpl = re.sub(r'<div class="board">.*?</div>\n<div id="out">', lambda m: '<div class="board">\n' + "\n".join(S) + '\n</div>\n<div id="out">', tpl, flags=re.S)
(HERE / "carousel.html").write_text(tpl)
print("wrote", HERE / "carousel.html", f"{len(tpl)//1024} KB")
