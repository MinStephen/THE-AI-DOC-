"""Two Instagram carousels (1080 x 1350, 4:5) for The Non-GMO Master Cookbook, in the book's own palette.

  A  'The Real Cost'    : sourced facts on ultra-processed food and salt, then the turn to the kitchen and the book
  B  'Inside the Book'  : real pages, step pictures, nutrition, budget swaps, shopping guides, meal plans

usage:  python3 make_carousels.py            writes html/*.html
        NODE_PATH=/opt/node-tools/node_modules node shoot.cjs   renders out/*.jpg (2x supersampled)
Every number on a slide carries its source on the same slide.
"""
import html
import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'html')
os.makedirs(OUT, exist_ok=True)
FONTS = '../../../fonts/static'
PHOTOS = '../../../assets/photos'
A = '../assets'
e = html.escape

CSS = f"""
@font-face {{ font-family: PF; src: url({FONTS}/PlayfairDisplay-600.ttf); font-weight: 600; }}
@font-face {{ font-family: PF; src: url({FONTS}/PlayfairDisplay-700.ttf); font-weight: 700; }}
@font-face {{ font-family: PF; src: url({FONTS}/PlayfairDisplay-800.ttf); font-weight: 800; }}
@font-face {{ font-family: PF; src: url({FONTS}/PlayfairDisplay-900.ttf); font-weight: 900; }}
@font-face {{ font-family: IN; src: url({FONTS}/Inter-500.ttf); font-weight: 500; }}
@font-face {{ font-family: IN; src: url({FONTS}/Inter-600.ttf); font-weight: 600; }}
@font-face {{ font-family: IN; src: url({FONTS}/Inter-700.ttf); font-weight: 700; }}
@font-face {{ font-family: IN; src: url({FONTS}/Inter-800.ttf); font-weight: 800; }}
:root {{ --forest:#1E3A2E; --deep:#132820; --cream:#F6F0E2; --gold:#D6B05C; --goldd:#8A6A1E; --ink:#1C1B19; --sage:#B9C8A8; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{ width: 1080px; height: 1350px; overflow: hidden; background: var(--forest); }}
.s {{ position: relative; width: 1080px; height: 1350px; overflow: hidden; color: var(--cream); font-family: IN;
  background:
    radial-gradient(120% 80% at 50% 0%, rgba(255,255,255,.05), rgba(0,0,0,0) 60%),
    radial-gradient(140% 90% at 50% 120%, rgba(0,0,0,.35), rgba(0,0,0,0) 60%),
    repeating-linear-gradient(45deg, rgba(0,0,0,.035) 0 2px, rgba(0,0,0,0) 2px 9px),
    var(--forest); }}
.top {{ position: absolute; left: 72px; right: 72px; top: 58px; display: flex; justify-content: space-between; align-items: center;
  font: 700 22px IN; letter-spacing: 4px; color: var(--gold); text-transform: uppercase; }}
.top .n {{ color: rgba(246,240,226,.6); letter-spacing: 2px; }}
.band {{ position: absolute; left: 0; right: 0; bottom: 0; height: 22px;
  background:
    repeating-linear-gradient(90deg, rgba(185,200,168,.55) 0 22px, rgba(0,0,0,0) 22px 44px),
    repeating-linear-gradient(0deg, rgba(185,200,168,.55) 0 11px, rgba(0,0,0,0) 11px 22px), var(--cream); }}
.band::before {{ content: ''; position: absolute; left: 0; right: 0; top: -4px; height: 4px; background: var(--gold); }}
.swipe {{ position: absolute; right: 72px; bottom: 64px; font: 700 26px IN; letter-spacing: 3px; color: var(--gold); text-transform: uppercase; }}
.src {{ position: absolute; left: 72px; right: 72px; bottom: 66px; font: 600 21px IN; letter-spacing: 2.5px; color: rgba(246,240,226,.62); text-transform: uppercase; }}
.src b {{ color: var(--gold); font-weight: 700; }}
h1, h2 {{ font-family: PF; font-weight: 800; line-height: 1.02; letter-spacing: -0.5px; }}
.big {{ font-family: PF; font-weight: 900; color: var(--gold); line-height: .86; letter-spacing: -6px; }}
.lead {{ font: 600 44px/1.3 IN; color: var(--cream); }}
.lead em {{ font-style: normal; color: var(--gold); }}
.rule {{ width: 120px; height: 5px; background: var(--gold); }}
.card {{ background: var(--cream); box-shadow: 0 30px 70px rgba(0,0,0,.45), 0 4px 12px rgba(0,0,0,.25); }}
.card img {{ display: block; width: 100%; }}
.photo {{ position: absolute; background-size: cover; background-position: center; }}
.book {{ position: absolute; box-shadow: 0 40px 80px rgba(0,0,0,.55), 0 8px 18px rgba(0,0,0,.35); }}
.book::after {{ content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0,0,0,.28) 0, rgba(255,255,255,.18) 1.2%, rgba(0,0,0,0) 4%, rgba(0,0,0,0) 100%); }}
.book img {{ display: block; width: 100%; height: 100%; }}
.chip {{ display: inline-block; padding: 14px 28px; border: 3px solid var(--gold); border-radius: 60px; font: 700 30px IN; color: var(--cream); margin: 0 14px 16px 0; }}
.pill {{ display: inline-block; padding: 26px 56px; border-radius: 80px; background: var(--gold); color: var(--forest); font: 800 36px IN; letter-spacing: 5px; }}
/* receipt */
.rc {{ position: absolute; background: var(--cream); color: var(--ink); font-family: IN; padding: 64px 56px 40px;
  clip-path: polygon(0 18px, 4% 0, 8% 18px, 12% 0, 16% 18px, 20% 0, 24% 18px, 28% 0, 32% 18px, 36% 0, 40% 18px, 44% 0, 48% 18px, 52% 0, 56% 18px, 60% 0, 64% 18px, 68% 0, 72% 18px, 76% 0, 80% 18px, 84% 0, 88% 18px, 92% 0, 96% 18px, 100% 0, 100% 100%, 0 100%);
  filter: drop-shadow(0 30px 40px rgba(0,0,0,.5)); }}
.rc .h {{ text-align: center; font: 700 26px IN; letter-spacing: 5px; }}
.rc .r {{ border-top: 3px dashed #8a857c; margin: 22px 0; }}
.rc .l {{ display: flex; justify-content: space-between; font: 700 33px/1.5 IN; letter-spacing: 1px; }}
.rc .x {{ font: 500 27px/1.5 IN; color: #6b6760; padding-left: 34px; letter-spacing: 1px; }}
.rc .x::before {{ content: '+ '; color: var(--goldd); font-weight: 700; }}
.rc .t {{ display: flex; justify-content: space-between; font: 800 40px IN; letter-spacing: 2px; }}
.rc .t span:last-child {{ color: var(--goldd); }}
"""


def page(name, n, total, title, body, swipe=True, src=None):
    top = f'<div class="top"><span>The Non-GMO Master Cookbook</span><span class="n">{n:02d} / {total:02d}</span></div>'
    foot = ''
    if src:
        foot += f'<div class="src">{src}</div>'
    if swipe and not src:
        foot += '<div class="swipe">Swipe &rarr;</div>'
    doc = f'<!doctype html><html><head><meta charset="utf-8"><title>{e(title)}</title><style>{CSS}</style></head><body><div class="s">{top}{body}{foot}<div class="band"></div></div></body></html>'
    open(os.path.join(OUT, name + '.html'), 'w').write(doc)


def receipt(lines, total, x, y, w, rot, head=('CORNER STORE', 'RECEIPT  #0417')):
    rows = ''.join(f'<div class="x">{e(l[1:])}</div>' if l.startswith('+') else
                   f'<div class="l"><span>{e(l.split("|")[0])}</span><span>{e(l.split("|")[1]) if "|" in l else ""}</span></div>' for l in lines)
    return (f'<div class="rc" style="left:{x}px;top:{y}px;width:{w}px;transform:rotate({rot}deg)">'
            f'<div class="h">{e(head[0])}</div><div class="h" style="margin-top:6px">{e(head[1])}</div><div class="r"></div>{rows}'
            f'<div class="r"></div><div class="t"><span>{e(total[0])}</span><span>{e(total[1])}</span></div></div>')


def bookimg(x, y, w, rot=0):
    h = round(w * 2339 / 1653)
    return f'<div class="book" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;transform:rotate({rot}deg);z-index:5"><img src="{A}/p1.jpg"></div>'


def pagecard(src, x, y, w, rot=0, z=1):
    return f'<div class="card" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;transform:rotate({rot}deg);z-index:{z}"><img src="{A}/{src}"></div>'


# ======================================================================== A: THE REAL COST
TA = 9
page('A01', 1, TA, 'cover', f"""
  <h1 style="position:absolute;left:72px;right:72px;top:130px;font-size:104px">Your food comes with a <span style="color:var(--gold)">hidden receipt.</span></h1>
  {receipt(['INSTANT NOODLES|x2', '+FLAVOUR ENHANCER E621', '+ANTIOXIDANT E319', 'SOFT DRINK 50CL|x1', '+GLUCOSE-FRUCTOSE SYRUP',
            'STOCK CUBES|x4', '+HYDROGENATED FAT'], ('TOTAL', 'YOUR HEALTH'), 196, 520, 688, -3)}
  <div class="swipe" style="bottom:70px">Read it &rarr;</div>""", swipe=False)

page('A02', 2, TA, '55%', """
  <div style="position:absolute;left:72px;top:150px" class="lead"><em>MORE THAN HALF</em> OF EVERY PLATE</div>
  <div class="big" style="position:absolute;left:60px;top:250px;font-size:400px">55%</div>
  <div class="lead" style="position:absolute;left:72px;right:90px;top:640px;font-size:52px;line-height:1.25">of the calories Americans eat every day come from <span style="color:var(--gold)">ultra-processed food.</span></div>
  <div style="position:absolute;left:72px;right:72px;top:930px;padding-top:34px;border-top:3px solid rgba(214,176,92,.5)">
    <div class="lead" style="font-size:42px">For children and teens? <span style="font-family:PF;font-weight:900;color:var(--gold);font-size:76px">62%</span></div>
  </div>""", src='Source: <b>CDC</b> · NCHS Data Brief No. 536 · 2025')

page('A03', 3, TA, '+500', """
  <div style="position:absolute;left:72px;top:150px" class="lead"><em>IN A CONTROLLED NIH STUDY</em></div>
  <div class="big" style="position:absolute;left:52px;top:250px;font-size:330px">+500</div>
  <h2 style="position:absolute;left:72px;top:560px;font-size:84px">calories a day.</h2>
  <div class="lead" style="position:absolute;left:72px;right:90px;top:720px;font-size:46px">That's how much more people ate on an ultra-processed diet, without trying. They gained about <em>2 lb (0.9 kg) in just two weeks.</em></div>""",
     src='Source: <b>NIH</b> · Hall et al., Cell Metabolism · 2019')

page('A04', 4, TA, '32', """
  <div style="position:absolute;left:72px;top:150px" class="lead"><em>ONE REVIEW. 45 META-ANALYSES.</em></div>
  <div class="big" style="position:absolute;left:52px;top:240px;font-size:440px">32</div>
  <h2 style="position:absolute;left:72px;top:720px;right:72px;font-size:76px">harmful health effects linked to ultra-processed food.</h2>
  <div class="lead" style="position:absolute;left:72px;right:90px;top:1000px;font-size:44px">Including about a <em>50% higher risk of dying from heart disease.</em></div>""",
     src='Source: <b>The BMJ</b> · Lane et al. · February 2024')

page('A05', 5, TA, 'salt', """
  <div style="position:absolute;left:72px;top:150px" class="lead"><em>THE SALT YOU DON'T SEE</em></div>
  <div class="big" style="position:absolute;left:60px;top:250px;font-size:250px;letter-spacing:-4px">1.89<span style="font-size:120px;letter-spacing:0"> million</span></div>
  <h2 style="position:absolute;left:72px;top:520px;right:72px;font-size:76px">deaths a year are linked to eating too much salt.</h2>
  <div class="lead" style="position:absolute;left:72px;right:90px;top:800px;font-size:44px">The average adult eats <em>10.8 g a day,</em> more than double the 5 g limit. Much of it hides in stock cubes, sauces and packets.</div>""",
     src='Source: <b>World Health Organization</b> · 2023 / 2025')

page('A06', 6, TA, 'every meal', """
  <h1 style="position:absolute;left:72px;right:72px;top:190px;font-size:108px;line-height:1.02">It's not one meal.<br><span style="color:var(--gold)">It's every meal,</span><br>adding up.</h1>
  <div class="rule" style="position:absolute;left:72px;top:600px"></div>
  <div class="lead" style="position:absolute;left:72px;right:90px;top:650px;font-size:50px">An unhealthy diet is one of the leading global risks to health.</div>
  <div style="position:absolute;left:72px;right:60px;top:860px"><span class="chip">Heart disease</span><span class="chip">Diabetes</span><span class="chip">Cancer</span></div>""",
     src='Source: <b>World Health Organization</b> · Healthy diet fact sheet')

page('A07', 7, TA, 'kitchen', f"""
  <div class="photo" style="left:0;top:0;width:1080px;height:1350px;background-image:url({PHOTOS}/n_jollof.jpg);clip-path:polygon(0 52%,100% 38%,100% 100%,0 100%)"></div>
  <div class="photo" style="left:0;top:0;width:1080px;height:760px;background-image:url({PHOTOS}/w_shakshuka.jpg);clip-path:polygon(0 0,100% 0,100% 64.5%,0 87.5%)"></div>
  <div style="position:absolute;left:-40px;right:-40px;top:574px;height:150px;background:var(--forest);transform:rotate(-7.4deg);border-top:4px solid var(--gold);border-bottom:4px solid var(--gold);display:flex;align-items:center;justify-content:center">
    <h2 style="font-size:70px;color:var(--cream)">The answer is your kitchen.</h2></div>
  <div style="position:absolute;left:0;right:0;bottom:22px;height:300px;background:linear-gradient(0deg,rgba(19,40,32,.95),rgba(19,40,32,0))"></div>
  <div class="lead" style="position:absolute;left:72px;right:72px;bottom:70px;font-size:46px;text-align:center">Real food. <em>Nothing hidden.</em></div>""", swipe=False)

page('A08', 8, TA, 'the book', f"""
  {bookimg(72, 150, 420, -2)}
  <div style="position:absolute;left:540px;right:60px;top:170px">
    <h2 style="font-size:66px">The Non-GMO Master Cookbook</h2>
    <div class="rule" style="margin:34px 0"></div>
    <div class="lead" style="font-size:32px;line-height:1.6">
      <div><em>42</em> Western &amp; Nigerian recipes</div>
      <div><em>250+</em> step-by-step pictures</div>
      <div>Nutrition for <em>every</em> dish</div>
      <div>A budget swap on <em>every</em> recipe</div>
      <div><em>No</em> stock cubes. <em>No</em> packets.</div></div></div>
  <div class="lead" style="position:absolute;left:72px;right:72px;top:930px;font-size:46px">By Stephen Wisdom, author of <em>Commandments of Health.</em></div>""")

page('A09', 9, TA, 'cta', f"""
  {bookimg(330, 130, 420, 0)}
  <h2 style="position:absolute;left:72px;right:72px;top:770px;font-size:76px;text-align:center">Start with one real meal this week.</h2>
  <div style="position:absolute;left:0;right:0;top:985px;text-align:center"><span class="pill">GET IT NOW</span></div>
  <div style="position:absolute;left:0;right:0;top:1130px;text-align:center;font:700 38px IN;color:var(--cream)">nestuge.com/nongmomastercookbook</div>
  <div style="position:absolute;left:0;right:0;top:1190px;text-align:center;font:700 23px IN;letter-spacing:3px;color:var(--gold)">ALSO ON LEAFTIN · LINK IN BIO · SAVE THIS POST</div>""", swipe=False)

# ======================================================================== B: INSIDE THE BOOK
TB = 8
page('B01', 1, TB, 'cover', f"""
  <h1 style="position:absolute;left:72px;right:72px;top:130px;font-size:104px">120 pages.<br>42 recipes.<br><span style="color:var(--gold)">Nothing hidden.</span></h1>
  {pagecard('p96.jpg', 90, 640, 400, -9, 1)}
  {pagecard('p97.jpg', 590, 650, 400, 8, 1)}
  {bookimg(340, 560, 400, 0)}
  <div class="swipe" style="bottom:70px">Look inside &rarr;</div>""", swipe=False)

DISH = [('w_shakshuka', 'Shakshuka'), ('n_egusi', 'Egusi Soup'), ('w_roastchk', 'Roast Chicken'),
        ('n_suya', 'Beef Suya'), ('w_pizza', 'Veggie Pizza'), ('n_moimoi', 'Moi Moi')]
grid = ''.join(f'<div style="position:relative;width:300px;height:300px;margin:0 18px 18px 0;background:url({PHOTOS}/{k}.jpg) center/cover;box-shadow:0 14px 30px rgba(0,0,0,.4)">'
               f'<div style="position:absolute;left:0;right:0;bottom:0;padding:40px 18px 14px;background:linear-gradient(0deg,rgba(19,40,32,.92),rgba(19,40,32,0));font:700 26px IN;color:var(--cream)">{e(t)}</div></div>' for k, t in DISH)
page('B02', 2, TB, 'two kitchens', f"""
  <h1 style="position:absolute;left:72px;right:72px;top:130px;font-size:100px">Two kitchens.<br><span style="color:var(--gold)">One table.</span></h1>
  <div style="position:absolute;left:72px;top:400px;width:960px;display:flex;flex-wrap:wrap">{grid}</div>
  <div class="lead" style="position:absolute;left:72px;right:72px;top:1060px;font-size:40px"><em>20</em> Western classics. <em>22</em> Nigerian favourites. Made the real way.</div>""")

page('B03', 3, TB, 'steps', f"""
  <h1 style="position:absolute;left:72px;right:72px;top:130px;font-size:96px">A picture for <span style="color:var(--gold)">every step.</span></h1>
  {pagecard('c_steps.jpg', 80, 370, 920, -1.2)}
  <div class="lead" style="position:absolute;left:72px;right:72px;top:1060px;font-size:42px"><em>250+</em> step pictures. If you can boil water, you can cook this.</div>""")

page('B04', 4, TB, 'nutrition', f"""
  <h1 style="position:absolute;left:72px;right:72px;top:130px;font-size:96px">Know exactly what <span style="color:var(--gold)">you're eating.</span></h1>
  {pagecard('c_nutrition.jpg', 230, 380, 620, 1.5)}
  <div class="lead" style="position:absolute;left:72px;right:72px;top:1070px;font-size:42px">Calories, protein, carbs, fat and fibre, <em>per serving, for every recipe.</em></div>""")

page('B05', 5, TB, 'budget', f"""
  <h1 style="position:absolute;left:72px;right:72px;top:130px;font-size:96px">Eat well on <span style="color:var(--gold)">little money.</span></h1>
  {pagecard('p14.jpg', 600, 440, 400, 6, 1)}
  {pagecard('c_budget.jpg', 72, 470, 620, -2, 2)}
  <div class="lead" style="position:absolute;left:72px;right:72px;top:1060px;font-size:42px">A budget swap on every recipe. <em>Healthy shouldn't be a luxury.</em></div>""")

page('B06', 6, TB, 'shop', f"""
  <h1 style="position:absolute;left:72px;right:72px;top:130px;font-size:84px">Shop like you <span style="color:var(--gold)">mean it.</span></h1>
  {pagecard('p10.jpg', 60, 450, 360, -7, 1)}
  {pagecard('p9.jpg', 360, 420, 360, 0, 3)}
  {pagecard('p12.jpg', 660, 450, 360, 7, 2)}
  <div class="lead" style="position:absolute;left:72px;right:72px;top:1010px;font-size:42px">Non-GMO guides for the supermarket <em>and</em> the open market, including how to read a label.</div>""")

page('B07', 7, TB, 'week', f"""
  <h1 style="position:absolute;left:72px;right:72px;top:130px;font-size:96px">Your week, <span style="color:var(--gold)">sorted.</span></h1>
  {pagecard('p112.jpg', 60, 410, 300, -6, 1)}
  {pagecard('p113.jpg', 280, 390, 300, -2, 2)}
  {pagecard('p72.jpg', 500, 390, 300, 2, 3)}
  {pagecard('p115.jpg', 720, 410, 300, 6, 4)}
  <div style="position:absolute;left:72px;right:40px;top:900px"><span class="chip">Meal plans</span><span class="chip">Swallow guide</span><span class="chip">Drinks &amp; snacks</span><span class="chip">Glossary: English · Yoruba · Igbo · Hausa</span></div>""")

page('B08', 8, TB, 'cta', f"""
  {bookimg(330, 130, 420, 0)}
  <h2 style="position:absolute;left:72px;right:72px;top:770px;font-size:70px;text-align:center">Instant PDF. On your phone today, <span style="color:var(--gold)">in your kitchen tonight.</span></h2>
  <div style="position:absolute;left:0;right:0;top:1000px;text-align:center"><span class="pill">GET IT NOW</span></div>
  <div style="position:absolute;left:0;right:0;top:1140px;text-align:center;font:700 38px IN;color:var(--cream)">nestuge.com/nongmomastercookbook</div>
  <div style="position:absolute;left:0;right:0;top:1200px;text-align:center;font:700 23px IN;letter-spacing:3px;color:var(--gold)">ALSO ON LEAFTIN · LINK IN BIO · SAVE FOR YOUR NEXT MARKET RUN</div>""", swipe=False)

print('html ->', OUT)
