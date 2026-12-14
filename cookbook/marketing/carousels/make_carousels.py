"""Two Instagram carousels (1080 x 1350, 4:5) for The Non-GMO Master Cookbook, built on the carousel-writer method.

Spine, slide text, design system and caption live in brief.md and captions.md. One template for every slide:
  top bar  : wordmark left, kicker right (where you are in the spine)
  visual   : one card, same frame on every body slide (receipt stat, real photo or real book page)
  text     : ONE headline (Playfair) + at most ONE supporting line (Inter)
  footer   : n/N bottom-left, source (or link) centred, swipe arrow bottom-right
  palette  : forest, cream, gold only

usage:  python3 make_carousels.py                                 writes html/*.html
        NODE_PATH=/opt/node-tools/node_modules node shoot.cjs     renders png2x/*.png (2x)
        python3 make_carousels.py --jpg                           out/*.jpg, 1080 x 1350
"""
import glob
import html
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'html')
FONTS = '../../../fonts/static'
PH = '../../../assets/photos'
A = '../assets'
e = html.escape

if '--jpg' in sys.argv:
    from PIL import Image
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    for f in glob.glob(os.path.join(HERE, 'out', '*.jpg')):
        os.remove(f)
    for p in sorted(glob.glob(os.path.join(HERE, 'png2x', '*.png'))):
        im = Image.open(p).convert('RGB').resize((1080, 1350), Image.LANCZOS)
        im.save(os.path.join(HERE, 'out', os.path.basename(p)[:-4] + '.jpg'), quality=95, subsampling=0)
    print('jpg', len(glob.glob(os.path.join(HERE, 'out', '*.jpg'))))
    sys.exit()

os.makedirs(OUT, exist_ok=True)
for f in glob.glob(os.path.join(OUT, '*.html')):
    os.remove(f)

FF = ''.join(f"@font-face{{font-family:{n};src:url({FONTS}/{f}-{w}.ttf);font-weight:{w}}}"
             for n, f, ws in (('PF', 'PlayfairDisplay', (700, 800, 900)), ('IN', 'Inter', (500, 600, 700, 800))) for w in ws)
ZIG = ','.join(f'{i * 2.5}% {0 if i % 2 else 16}px' for i in range(41))
CSS = FF + f"""
:root{{--forest:#1E3A2E;--deep:#132820;--cream:#F6F0E2;--gold:#D6B05C;--goldd:#8A6A1E;--ink:#1C1B19}}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:1080px;height:1350px;overflow:hidden;background:var(--forest)}}
.s{{position:relative;width:1080px;height:1350px;overflow:hidden;color:var(--cream);font-family:IN;
  background:radial-gradient(120% 70% at 50% 0%,rgba(255,255,255,.06),transparent 60%),
  repeating-linear-gradient(45deg,rgba(0,0,0,.035) 0 2px,transparent 2px 9px),var(--forest)}}
.top{{position:absolute;left:72px;right:72px;top:52px;display:flex;justify-content:space-between;
  font:700 21px IN;letter-spacing:4px;text-transform:uppercase;color:rgba(246,240,226,.7)}}
.top .k{{color:var(--gold)}}
.vis{{position:absolute;left:72px;top:118px;width:936px;height:640px;border-radius:26px;overflow:hidden;
  box-shadow:0 30px 70px rgba(0,0,0,.45)}}
.txt{{position:absolute;left:72px;right:72px;top:812px;display:flex;flex-direction:column;gap:26px}}
h1,h2{{font-family:PF;font-weight:800;line-height:1.04;letter-spacing:-.5px}}
h2{{font-size:86px}} h1{{font-size:112px;line-height:1}}
em{{font-style:normal;color:var(--gold)}}
.sup{{font:600 41px/1.32 IN;color:rgba(246,240,226,.86)}}
.foot{{position:absolute;left:72px;right:72px;bottom:58px;display:flex;align-items:center;justify-content:space-between;gap:24px}}
.foot .n{{font:800 26px IN;color:var(--gold);letter-spacing:2px;min-width:70px}}
.foot .src{{flex:1;text-align:center;font:600 19px/1.3 IN;letter-spacing:2px;text-transform:uppercase;color:rgba(246,240,226,.6)}}
.foot .a{{font:700 26px IN;color:var(--gold);letter-spacing:3px;min-width:70px;text-align:right;white-space:nowrap}}
.band{{position:absolute;left:0;right:0;bottom:0;height:22px;background:
  repeating-linear-gradient(90deg,rgba(185,200,168,.55) 0 22px,transparent 22px 44px),
  repeating-linear-gradient(0deg,rgba(185,200,168,.55) 0 11px,transparent 11px 22px),var(--cream)}}
.band::before{{content:'';position:absolute;left:0;right:0;top:-4px;height:4px;background:var(--gold)}}
/* receipt card */
.rc{{background:var(--cream);color:var(--ink);display:flex;flex-direction:column;justify-content:center;align-items:stretch;padding:46px 70px 40px;
  clip-path:polygon({ZIG},100% 100%,0 100%)}}
.rc .h{{display:flex;justify-content:space-between;font:700 24px IN;letter-spacing:5px;color:#6b6760}}
.rc .r{{border-top:3px dashed #9a958a;margin:20px 0}}
.rc .big{{font-family:PF;font-weight:900;color:var(--forest);text-align:center;line-height:1;letter-spacing:-4px}}
.rc .lab{{text-align:center;font:800 32px IN;letter-spacing:4px;margin-top:34px}}
.rc .t{{display:flex;justify-content:space-between;font:800 32px IN;letter-spacing:3px}}
.rc .t span:last-child{{color:var(--goldd)}}
.rc .l{{display:flex;justify-content:space-between;font:700 36px/1.4 IN;letter-spacing:1px}}
.rc .x{{font:500 29px/1.4 IN;color:#6b6760;padding-left:30px}}
.rc .x::before{{content:'+ ';color:var(--goldd);font-weight:800}}
.ph{{background-size:cover;background-position:center}}
.pg{{position:absolute;background:#fff;box-shadow:0 24px 50px rgba(0,0,0,.45)}}
.pg img{{display:block;width:100%}}
.book{{position:absolute;box-shadow:0 36px 70px rgba(0,0,0,.6)}}
.book img{{display:block;width:100%}}
.book::after{{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.3),rgba(255,255,255,.16) 1.4%,transparent 4.5%)}}
.mark{{position:absolute;left:50%;top:50%;width:250px;height:330px;transform:translate(-50%,-50%);background:var(--gold);
  clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%);display:flex;justify-content:center;padding-top:96px;
  font:800 46px IN;letter-spacing:6px;color:var(--forest)}}
"""


def slide(name, n, N, kicker, vis, head, sup=None, src='', cover=False):
    top = f'<div class="top"><span>The Non-GMO Master Cookbook</span><span class="k">{kicker}</span></div>'
    arrow = 'Swipe &rarr;' if n == 1 else ('&rarr;' if n < N else '')
    foot = f'<div class="foot"><span class="n">{n}/{N}</span><span class="src">{src}</span><span class="a">{arrow}</span></div>'
    if cover:
        body = (f'<div class="txt" style="top:112px;gap:30px"><h1>{head}</h1><div class="sup" style="font:700 44px IN;color:var(--gold)">{sup}</div></div>'
                f'<div class="vis" style="top:640px;height:560px">{vis}</div>')
    else:
        body = f'<div class="vis">{vis}</div><div class="txt"><h2>{head}</h2>' + (f'<div class="sup">{sup}</div>' if sup else '') + '</div>'
    doc = (f'<!doctype html><html><head><meta charset="utf-8"><title>{name}</title><style>{CSS}</style></head>'
           f'<body><div class="s">{top}{body}{foot}<div class="band"></div></div></body></html>')
    open(os.path.join(OUT, name + '.html'), 'w').write(doc)


def stat(k, big, size, lab):
    return (f'<div class="rc" style="width:100%;height:100%"><div class="h"><span>HIDDEN RECEIPT</span><span>{k}</span></div><div class="r"></div>'
            f'<div class="big" style="font-size:{size}px">{big}</div><div class="lab">{lab}</div><div class="r"></div>'
            f'<div class="t"><span>CHARGED TO</span><span>YOUR HEALTH</span></div></div>')


def photos(*fs, cols=None):
    cols = cols or len(fs)
    cells = ''.join(f'<div class="ph" style="background-image:url({PH}/{f})"></div>' for f in fs)
    return f'<div style="display:grid;grid-template-columns:repeat({cols},1fr);gap:8px;width:100%;height:100%;background:var(--deep)">{cells}</div>'


def pagecrop(f, pad=34):
    return (f'<div style="width:100%;height:100%;background:var(--cream);display:flex;align-items:center;justify-content:center;padding:{pad}px">'
            f'<img src="{A}/{f}" style="max-width:100%;max-height:100%;box-shadow:0 10px 30px rgba(0,0,0,.18)"></div>')


def pages(*fs, w=400, rot=(-3, 3)):
    gap = 40
    x0 = (936 - len(fs) * w - (len(fs) - 1) * gap) // 2
    cards = ''.join(f'<div class="pg" style="left:{x0 + i * (w + gap)}px;top:36px;width:{w}px;transform:rotate({rot[i % 2]}deg)"><img src="{A}/{f}"></div>'
                    for i, f in enumerate(fs))
    return f'<div style="position:relative;width:100%;height:100%;background:var(--deep)">{cards}</div>'


def bookset(bw=330, fan=('p72.jpg', 'p112.jpg')):
    bh = round(bw * 2339 / 1653)
    l, r = fan
    return (f'<div style="position:relative;width:100%;height:100%;background:radial-gradient(60% 70% at 50% 45%,#2b5140,var(--deep))">'
            f'<div class="pg" style="left:110px;top:{(640 - 360 * 1.415) / 2 + 30:.0f}px;width:300px;transform:rotate(-8deg)"><img src="{A}/{l}"></div>'
            f'<div class="pg" style="left:526px;top:{(640 - 360 * 1.415) / 2 + 30:.0f}px;width:300px;transform:rotate(8deg)"><img src="{A}/{r}"></div>'
            f'<div class="book" style="left:{(936 - bw) // 2}px;top:{(640 - bh) // 2}px;width:{bw}px;z-index:5"><img src="{A}/p1.jpg"></div></div>')


def savecard(f):
    return (f'<div class="ph" style="position:relative;width:100%;height:100%;background-image:linear-gradient(rgba(19,40,32,.5),rgba(19,40,32,.5)),url({PH}/{f})">'
            f'<div class="mark">SAVE</div></div>')


# ============================================================ A  "The Real Cost"   (listicle: 5 hidden costs)
N = 9
slide('A01', 1, N, '5 hidden costs',
      '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:var(--deep)">'
      '<div class="rc" style="width:800px;height:520px;transform:rotate(-2deg);padding:46px 64px 34px;zoom:1.0">'
      '<div class="h" style="justify-content:center">EVERYDAY SHOP &middot; RECEIPT</div><div class="r" style="margin:14px 0"></div>'
      '<div class="l"><span>INSTANT NOODLES</span><span>x2</span></div><div class="x">FLAVOUR ENHANCER E621</div>'
      '<div class="l"><span>SOFT DRINK 50CL</span><span>x1</span></div><div class="x">GLUCOSE-FRUCTOSE SYRUP</div>'
      '<div class="l"><span>STOCK CUBES</span><span>x4</span></div><div class="x">HYDROGENATED FAT</div>'
      '<div class="r" style="margin:14px 0"></div><div class="t"><span>TOTAL</span><span>YOUR HEALTH</span></div></div></div>',
      'Your food comes with a <em>hidden receipt.</em>', '5 costs nobody prints on the label', cover=True)
slide('A02', 2, N, 'Cost 1 of 5', stat('01', '55%', 280, 'OF DAILY CALORIES'),
      'Over half of what we eat is <em>ultra-processed.</em>', 'For children and teens, it is 62%.',
      'CDC &middot; NCHS Data Brief 536 &middot; 2025')
slide('A03', 3, N, 'Cost 2 of 5', stat('02', '+500', 270, 'CALORIES A DAY'),
      'It makes you eat <em>more</em> without noticing.', 'People gained about 2 lb (0.9 kg) in just two weeks.',
      'NIH &middot; Hall et al., Cell Metabolism &middot; 2019')
slide('A04', 4, N, 'Cost 3 of 5', stat('03', '32', 290, 'HARMFUL HEALTH EFFECTS'),
      'Linked to <em>32 ways</em> of harming your health.', 'Including about a 50% higher risk of dying from heart disease.',
      'The BMJ &middot; Lane et al. &middot; 2024')
slide('A05', 5, N, 'Cost 4 of 5', stat('04', '10.8 g', 240, 'SALT A DAY &middot; LIMIT 5 g'),
      'We eat <em>double</em> the salt we should.', 'Most of it hides in stock cubes, sauces and packets.',
      'World Health Organization &middot; 2023')
slide('A06', 6, N, 'Cost 5 of 5', stat('05', '1.89M', 240, 'DEATHS A YEAR'),
      'Too much salt is linked to <em>1.89 million deaths</em> a year.', 'The good news is on the next slide.',
      'World Health Organization &middot; 2025')
slide('A07', 7, N, 'The fix', photos('w_shakshuka.jpg', 'n_jollof.jpg'),
      'Real food comes <em>without</em> a hidden receipt.', 'Cook it yourself and you know every ingredient.')
slide('A08', 8, N, 'Where to start', bookset(),
      '<em>42 real-food recipes</em> to start tonight.', 'Western and Nigerian. 120 pages. Instant PDF.',
      'nestuge.com/nongmomastercookbook')
slide('A09', 9, N, 'Keep this', savecard('n_egusi.jpg'),
      'Save this for your next <em>grocery run.</em>', 'Then cook one real meal this week.',
      'The book: link in bio')

# ============================================================ B  "Inside the Book"   (listicle: 6 things inside)
N = 9
slide('B01', 1, N, '6 things inside', bookset(360, ('p96.jpg', 'p97.jpg')),
      '120 pages.<br>42 recipes.<br><em>Nothing hidden.</em>', "Here's everything inside the book", cover=True)
slide('B02', 2, N, 'Inside 1 of 6',
      photos('n_jollof.jpg', 'w_roastchk.jpg', 'n_egusi.jpg', 'w_pancakes.jpg', 'n_moimoi.jpg', 'w_minestrone.jpg', cols=3),
      'Two kitchens. <em>One table.</em>', '20 Western classics. 22 Nigerian favourites.')
slide('B03', 3, N, 'Inside 2 of 6', pagecrop('c_steps.jpg'),
      'A picture for <em>every step.</em>', 'If you can boil water, you can cook this.')
slide('B04', 4, N, 'Inside 3 of 6', pagecrop('c_nutrition.jpg', 60),
      'Know exactly what <em>you are eating.</em>', 'Calories, protein, carbs, fat and fibre for every recipe.')
slide('B05', 5, N, 'Inside 4 of 6', pagecrop('c_budget.jpg', 60),
      'Eat well on <em>little money.</em>', 'A budget swap on every recipe.')
slide('B06', 6, N, 'Inside 5 of 6', pages('p10.jpg', 'p12.jpg'),
      'Shop like <em>you mean it.</em>', 'Non-GMO guides for the supermarket and the open market.')
slide('B07', 7, N, 'Inside 6 of 6', pages('p112.jpg', 'p113.jpg'),
      'Your week, <em>sorted.</em>', 'Ready-made meal plans, plus a glossary in Yoruba, Igbo and Hausa.')
slide('B08', 8, N, 'All in one', bookset(),
      'Everything you need to cook <em>real food at home.</em>', 'Instant PDF. On your phone today, in your kitchen tonight.',
      'nestuge.com/nongmomastercookbook')
slide('B09', 9, N, 'Keep this', savecard('w_shakshuka.jpg'),
      'Save this for your next <em>market run.</em>', 'Then pick one recipe to cook this week.',
      'The book: link in bio')
print('html', len(os.listdir(OUT)))
