#!/usr/bin/env python3
"""Builds the Giftarious Empire Instagram carousels as one wide HTML panorama each.
Every carousel is a single strip (N x 1080 wide, 1350 tall) so the gift ribbon runs
unbroken from slide to slide. render.js cuts the strip into 1080x1350 PNGs."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
PH = '../photos/'
W, H = 1080, 1350
WA = '0705 115 7935'

LOGO_B = '<img class="mk" src="../../assets/logo-butter.png" alt="Giftarious Empire logo">'
LOGO_R = '<img class="mk" src="../../assets/logo-raspberry.png" alt="Giftarious Empire logo">'

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500;1,9..144,600&family=Figtree:wght@400;500;600;700&display=block');
:root{--r:#A3122B;--b:#F3E2A6;--d:#4A0614;--c:#FFFAEB}
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:#000}
.strip{position:relative;height:1350px;overflow:hidden;font-family:Figtree,sans-serif;-webkit-font-smoothing:antialiased}
.s{position:absolute;top:0;width:1080px;height:1350px;overflow:hidden}
.f{font-family:Fraunces,serif;font-weight:600;letter-spacing:-.02em;font-variation-settings:'opsz' 144}
.f i{font-style:italic;font-weight:500}
.mk{display:block}
.hd{position:absolute;left:84px;right:84px;top:52px;display:flex;align-items:center;justify-content:space-between;
  font-size:20px;font-weight:600;letter-spacing:.26em;text-transform:uppercase;z-index:5}
.hd .l{display:flex;align-items:center;gap:18px}.hd .mk{width:70px;height:auto}
.hd .n{font-variant-numeric:tabular-nums;letter-spacing:.12em}
.ft{position:absolute;left:84px;right:84px;top:1158px;display:flex;justify-content:space-between;align-items:flex-end;
  font-size:21px;font-weight:500;z-index:5}
.ft .sw{font-weight:700;letter-spacing:.2em;text-transform:uppercase;font-size:19px;white-space:nowrap}
.ft .note{opacity:.72;max-width:700px;line-height:1.35}
.rib{position:absolute;left:0;top:1236px;height:44px;z-index:6}
.rib:before,.rib:after{content:"";position:absolute;left:0;right:0;height:2px;opacity:.55}
.rib:before{top:7px}.rib:after{bottom:7px}
.knot{position:absolute;top:1173px;width:170px;height:170px;border-radius:50%;z-index:7;display:grid;place-items:center;
  box-shadow:0 10px 30px rgba(74,6,20,.35)}
.knot .mk{width:132px;height:auto}
.pill{display:inline-flex;align-items:center;gap:16px;border-radius:999px;padding:26px 44px;font-weight:700;font-size:34px}
.pill svg{width:38px;height:38px}
.kick{font-size:22px;font-weight:700;letter-spacing:.26em;text-transform:uppercase}
"""

WA_ICON = ('<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 '
           '18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1'
           'l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3'
           ' 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3'
           'c-.1-.1-.3-.2-.5-.3z"/></svg>')


def page(slides, bg, ink, rib, rib_line, knots=(), extra_css='', logo=None):
    logo = logo or LOGO_B
    n = len(slides)
    out = []
    for i, body in enumerate(slides):
        sw = '<span class="sw">Swipe &rarr;</span>' if i < n - 1 else '<span class="sw">Save it &#9733;</span>'
        out.append(f'<section class="s" style="left:{i*W}px">'
                   f'<div class="hd"><span class="l">{logo}Giftarious Empire</span><span class="n">{i+1:02d} / {n:02d}</span></div>'
                   f'{body}</section>')
    kn = ''.join(f'<div class="knot" style="left:{x-85}px;background:{kb}">{LOGO_R if kb.upper()=="#F3E2A6" else LOGO_B}</div>' for x, kb, kc in knots)
    css = CSS + f"""
.strip{{width:{n*W}px;background:{bg};color:{ink}}}
.rib{{width:{n*W}px;background:{rib}}}.rib:before,.rib:after{{background:{rib_line}}}
""" + extra_css
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>'
            f'<div class="strip" data-n="{n}">{"".join(out)}<div class="rib"></div>{kn}</div></body></html>')


def foot(note='', swipe=True, last=False):
    s = '<span class="sw">Swipe &rarr;</span>' if not last else '<span class="sw">Save it &#9733;</span>'
    return f'<div class="ft"><span class="note">{note}</span>{s}</div>'


# ---------------------------------------------------------------- 1. cake size guide (saves)
K = 50  # px per inch: every circle is drawn to the same scale, so the sizes compare honestly
SIZES = [(6, 12, 'Small family birthday.<br>Office desk surprise.'),
         (8, 20, 'The classic birthday.<br>Most people need this one.'),
         (10, 28, 'Church groups, class reunions,<br>the whole family.'),
         (12, 40, 'The big party.<br>Nobody leaves without a slice.')]
NOTE = 'About how many party slices a standard two-layer round cake gives.'


def rings(cx, cy, active=None, labels=True):
    h = ''
    for d in (12, 10, 8, 6):
        r = d * K // 2
        if d == active:
            continue
        h += (f'<div style="position:absolute;left:{cx-r}px;top:{cy-r}px;width:{2*r}px;height:{2*r}px;border-radius:50%;'
              f'border:3px dashed rgba(243,226,166,.32)"></div>')
        if labels:
            h += (f'<div style="position:absolute;left:{cx-40}px;top:{cy-r+10}px;width:80px;text-align:center;font-size:20px;'
                  f'font-weight:700;color:rgba(243,226,166,.55)">{d}&Prime;</div>')
    return h


def cake_slide(d, slices, line):
    cx, cy, r = 540, 828, d * K // 2
    inner = (f'<div style="position:absolute;left:{cx-r}px;top:{cy-r}px;width:{2*r}px;height:{2*r}px;border-radius:50%;'
             f'background:var(--b);color:var(--r);display:grid;place-items:center;text-align:center;'
             f'box-shadow:0 0 0 14px rgba(243,226,166,.16),0 30px 60px rgba(74,6,20,.45)">'
             f'<div><div style="font-size:22px;font-weight:700;letter-spacing:.2em;text-transform:uppercase">about</div>'
             f'<div class="f" style="font-size:{120 if d > 6 else 104}px;line-height:.95">{slices}</div>'
             f'<div style="font-size:22px;font-weight:700;letter-spacing:.2em;text-transform:uppercase">slices</div></div></div>')
    return (f'<div style="position:absolute;left:84px;top:150px" class="f"><span style="font-size:190px;line-height:1">{d}</span>'
            f'<span style="font-size:72px"><i>&nbsp;inch</i></span></div>'
            f'<div style="position:absolute;right:84px;top:216px;text-align:right;font-size:32px;line-height:1.35;font-weight:500;opacity:.92">{line}</div>'
            + rings(cx, cy, d) + inner + foot(NOTE))


c1 = []
c1.append(
    '<div style="position:absolute;left:84px;top:168px;width:900px">'
    '<div class="kick" style="opacity:.8">The cake size guide</div>'
    '<div class="f" style="font-size:128px;line-height:.98;margin-top:26px">Stop <i>guessing</i><br>your cake size.</div>'
    '<div style="font-size:34px;margin-top:30px;opacity:.9;font-weight:500">Match it to your guest list in ten seconds.</div></div>'
    + rings(540, 896, None)
    + f'<div style="position:absolute;left:{540-150}px;top:{896-150}px;width:300px;height:300px;border-radius:50%;background:var(--b);'
      'color:var(--r);display:grid;place-items:center"><div class="f" style="font-size:64px"><i>which?</i></div></div>'
    + foot('Four sizes, drawn to scale.'))
for d, s, line in SIZES:
    c1.append(cake_slide(d, s, line))
# two tiers, side view, same scale
t = ('<div style="position:absolute;left:84px;top:150px;width:912px">'
     '<div class="f" style="font-size:132px;line-height:1">6&Prime; <i>on</i> 8&Prime;</div>'
     '<div style="font-size:32px;margin-top:22px;line-height:1.35;font-weight:500;opacity:.92">Two tiers. About 32 slices.<br>For when it has to look royal.</div></div>')
for (w, top, lab) in ((8, 910, '8&Prime; &middot; about 20'), (6, 690, '6&Prime; &middot; about 12')):
    pw = w * K
    t += (f'<div style="position:absolute;left:{540-pw//2}px;top:{top}px;width:{pw}px;height:{4*K+20}px;border-radius:18px;'
          f'background:var(--b);color:var(--r);display:grid;place-items:center;box-shadow:0 24px 50px rgba(74,6,20,.4)">'
          f'<span style="font-size:24px;font-weight:700;letter-spacing:.16em;text-transform:uppercase">{lab}</span></div>')
t += foot(NOTE)
c1.append(t)
# cutting tip: wedges vs fingers
wedge = ''.join(f'<div style="position:absolute;left:50%;top:0;width:3px;height:50%;background:var(--r);transform-origin:bottom;'
                f'transform:translateX(-50%) rotate({a}deg)"></div>' for a in range(0, 360, 36))
fing = ''.join(f'<div style="position:absolute;left:0;right:0;top:{y}%;height:3px;background:var(--r)"></div>' for y in (20, 40, 60, 80)) + \
       ''.join(f'<div style="position:absolute;top:0;bottom:0;left:{x}%;width:3px;background:var(--r)"></div>' for x in (25, 50, 75))
def disc(x, inner, lab, n):
    return (f'<div style="position:absolute;left:{x}px;top:640px;width:360px;height:360px;border-radius:50%;background:var(--b);overflow:hidden">{inner}</div>'
            f'<div style="position:absolute;left:{x}px;top:1028px;width:360px;text-align:center">'
            f'<div class="f" style="font-size:44px">{lab}</div><div style="font-size:24px;opacity:.85;margin-top:4px">{n}</div></div>')
c1.append('<div style="position:absolute;left:84px;top:150px;width:912px">'
          '<div class="kick" style="opacity:.8">Before you order</div>'
          '<div class="f" style="font-size:112px;line-height:1;margin-top:22px">How will<br>you <i>cut</i> it?</div>'
          '<div style="font-size:32px;margin-top:24px;line-height:1.35;font-weight:500;opacity:.92">Slim finger slices go further than wedges.<br>Tell us, and we&rsquo;ll size it right.</div></div>'
          + disc(120, wedge, 'Wedges', 'fewer, bigger slices') + disc(600, fing, 'Fingers', 'more, smaller slices') + foot(''))
c1.append('<div style="position:absolute;left:84px;top:190px;width:912px">'
          '<div class="f" style="font-size:136px;line-height:.98"><i>Save</i> this<br>for your<br>next party.</div>'
          '<div style="font-size:34px;margin-top:40px;line-height:1.4;font-weight:500">Or just send us your guest count.<br>We&rsquo;ll pick the size for you.</div>'
          f'<div class="pill" style="margin-top:56px;background:var(--b);color:var(--r)">{WA_ICON}WhatsApp {WA}</div>'
          '<div style="font-size:24px;margin-top:28px;opacity:.75">giftarious-empire.vercel.app &middot; Calabar</div></div>'
          + foot('', last=True))

# ---------------------------------------------------------------- 2. POV surprise story (shares)
PHOTO_CSS = """
.ph{position:absolute;inset:0;background-size:cover;background-position:center}
.ph:after{content:"";position:absolute;inset:0;background:
  linear-gradient(to top,var(--d) 0,var(--d) 17%,rgba(74,6,20,.82) 30%,rgba(74,6,20,0) 58%),
  linear-gradient(to bottom,rgba(74,6,20,.55) 0,rgba(74,6,20,0) 16%)}
.cap{position:absolute;left:84px;right:84px;bottom:236px;z-index:4;color:var(--c)}
.chip{display:inline-block;background:var(--b);color:var(--r);border-radius:999px;padding:10px 22px;font-weight:700;
  font-size:22px;letter-spacing:.14em;text-transform:uppercase;margin-bottom:26px}
.hd,.ft{color:var(--c)}
"""


def photo(img, chip, head, sub='', pos='center'):
    return (f'<div class="ph" style="background-image:url({PH}{img});background-position:{pos}"></div>'
            f'<div class="cap">{f"<span class=chip>{chip}</span>" if chip else ""}'
            f'<div class="f" style="font-size:108px;line-height:1">{head}</div>'
            f'{f"<div style=font-size:34px;margin-top:22px;font-weight:500;opacity:.92>{sub}</div>" if sub else ""}</div>' + foot(''))


c2 = [
    photo('6045405.jpg', 'POV', 'She said,<br><i>&ldquo;Don&rsquo;t get me<br>anything.&rdquo;</i>', 'So we didn&rsquo;t listen.', 'center 100%'),
    '<div style="position:absolute;inset:0;background:var(--r)"></div>'
    '<div style="position:absolute;left:84px;right:84px;top:340px;color:var(--b)">'
    '<span class="chip" style="background:var(--b);color:var(--r)">7:02 am &middot; Saturday</span>'
    '<div class="f" style="font-size:150px;line-height:.98;margin-top:10px">Knock,<br><i>knock.</i></div>'
    '<div style="font-size:36px;margin-top:34px;font-weight:500;opacity:.92">She&rsquo;s still in her nightgown.</div></div>' + foot(''),
    photo('28538039.jpg', 'First', 'The cake.', 'Her name on it. Her favourite colour.', 'center 40%'),
    photo('33433988.jpg', 'Then', 'The small chops.', 'Still warm. Enough for the whole house.', 'center 45%'),
    photo('31840047.jpg', 'Then', 'The flowers.', 'Because cake alone is a snack. This is a moment.', 'center 40%'),
    '<div style="position:absolute;inset:0;background:var(--r)"></div>'
    '<div style="position:absolute;left:170px;top:300px;width:740px;height:640px;background:var(--c);color:var(--d);border-radius:10px;'
    'transform:rotate(-3deg);box-shadow:0 40px 80px rgba(74,6,20,.5);padding:80px 74px">'
    '<div class="kick" style="color:var(--r)">And the card said</div>'
    '<div class="f" style="font-size:84px;line-height:1.08;margin-top:40px"><i>&ldquo;You said nothing.<br>You deserve<br>everything.&rdquo;</i></div>'
    '<div style="position:absolute;right:60px;bottom:46px;width:120px">'+LOGO_R.replace('class="mk"','style="width:120px;display:block"')+'</div></div>'
    '<div style="position:absolute;left:84px;right:84px;top:1010px;text-align:center;color:var(--b);font-size:34px;font-weight:500">That&rsquo;s when she cried.</div>'
    + foot(''),
    '<div style="position:absolute;inset:0;background:var(--r)"></div>'
    '<div style="position:absolute;left:84px;right:84px;top:200px;color:var(--b)">'
    '<div class="f" style="font-size:118px;line-height:1">Who always<br>says <i>&ldquo;don&rsquo;t<br>bother&rdquo;?</i></div>'
    '<div style="font-size:38px;margin-top:40px;line-height:1.4;font-weight:600;color:var(--c)">Tag them.<br>Then let us plan theirs.</div>'
    f'<div class="pill" style="margin-top:56px;background:var(--b);color:var(--r)">{WA_ICON}WhatsApp {WA}</div>'
    '<div style="font-size:24px;margin-top:28px;opacity:.8">Cakes &middot; small chops &middot; flowers &middot; surprise packages &middot; Calabar</div></div>'
    + foot('', last=True),
]

# ---------------------------------------------------------------- 3. Christmas "pick one" (comments)
C3_CSS = """
.hd,.ft{color:var(--r)}
.arch{position:absolute;left:150px;top:230px;width:780px;height:760px;border-radius:390px 390px 26px 26px;overflow:hidden;
  background-size:cover;background-position:center;box-shadow:0 30px 70px rgba(74,6,20,.22);outline:3px solid var(--r);outline-offset:14px}
.num{position:absolute;left:84px;top:140px;font-size:250px;line-height:1;color:transparent;-webkit-text-stroke:3px var(--r);z-index:3}
.box{position:absolute;left:84px;right:84px;top:1020px;color:var(--r)}
.box .f{font-size:72px;line-height:1}
.box .it{font-size:28px;font-weight:600;margin-top:16px;color:var(--d);letter-spacing:.02em}
"""


def box(n, img, name, items, pos='center'):
    return (f'<div class="arch" style="background-image:url({PH}{img});background-position:{pos}"></div>'
            f'<div class="num f">{n}</div>'
            f'<div class="box"><div class="f">{name}</div><div class="it">{items}</div></div>' + foot(''))


def ico(n, img, pos='center'):
    return (f'<div style="width:270px;text-align:center;color:var(--r)"><div style="width:250px;height:300px;margin:0 auto;border-radius:125px 125px 14px 14px;'
            f'background:url({PH}{img}) {pos}/cover;outline:3px solid var(--r);outline-offset:8px"></div>'
            f'<div class="f" style="font-size:64px;margin-top:22px">{n}</div></div>')


c3 = [
    '<div style="position:absolute;left:84px;right:84px;top:190px;color:var(--r)">'
    '<div class="kick" style="color:var(--d)">This Christmas</div>'
    '<div class="f" style="font-size:124px;line-height:.98;margin-top:24px">You can only<br>send <i>one</i> box.</div>'
    '<div style="font-size:36px;margin-top:30px;font-weight:600;color:var(--d)">Which one are you picking?</div></div>'
    f'<div style="position:absolute;left:84px;right:84px;top:600px;display:flex;justify-content:space-between">{ico(1,'15100260.jpg','center 70%')}{ico(2,'6535195.jpg')}{ico(3,'12430960.jpg','center 40%')}</div>'
    + foot(''),
    box(1, '15100260.jpg', 'The Sweet Tooth', 'Cake parfait &middot; Doughnuts &middot; Chin-chin', 'center 70%'),
    box(2, '6535195.jpg', 'The Party Starter', 'Meat pies &middot; Puff-puff &middot; Samosas &middot; Spring rolls'),
    box(3, '12430960.jpg', 'The Full Royal', 'Custom cake &middot; Small chops &middot; Morning bouquet &middot; Card', 'center 40%'),
    '<div style="position:absolute;left:84px;right:84px;top:200px;color:var(--r)">'
    '<div class="f" style="font-size:150px;line-height:.95">Comment<br><i>1, 2 or 3.</i></div>'
    '<div style="font-size:36px;margin-top:40px;line-height:1.4;font-weight:600;color:var(--d)">Then send your pick to us<br>before the Christmas rush.</div>'
    f'<div class="pill" style="margin-top:56px;background:var(--r);color:var(--b)">{WA_ICON}WhatsApp {WA}</div>'
    '<div style="font-size:24px;margin-top:28px;color:var(--d);opacity:.75">giftarious-empire.vercel.app &middot; Delivery in Calabar</div></div>'
    + foot('', last=True),
]

BUILDS = {
    '1-cake-size-guide': page(c1, '#A3122B', '#F3E2A6', '#F3E2A6', '#A3122B', knots=[(540, '#F3E2A6', '#A3122B'), (W * 7 + 540, '#F3E2A6', '#A3122B')]),
    '2-pov-surprise': page(c2, '#4A0614', '#FFFAEB', '#F3E2A6', '#A3122B', knots=[(540, '#F3E2A6', '#A3122B'), (W * 6 + 540, '#F3E2A6', '#A3122B')], extra_css=PHOTO_CSS),
    '3-christmas-pick-one': page(c3, '#FFFAEB', '#A3122B', '#A3122B', '#F3E2A6', knots=[(540, '#A3122B', '#F3E2A6'), (W * 4 + 540, '#A3122B', '#F3E2A6')], extra_css=C3_CSS, logo=LOGO_R),
}
for name, html in BUILDS.items():
    with open(os.path.join(HERE, name + '.html'), 'w') as f:
        f.write(html)
    print('wrote', name)
