"""Front-of-book guides: why non-GMO, GMO facts, shopping (Western & Nigerian), budget, basics, safety,
foundations, how to read a recipe, and the two part dividers."""
import html
import math

import matter as M
import nigerian
import dishart
import photos
import western
from extra_art import fireless, sack
from icons import ICON
from illus import panel, place, flames, badge
from pagemap import P, NUM, RECIPE, fmt
from recipe_pages import credit_line, band
from schema import V
from theme import C, gingham, adire, mi, eq, folio, wheat_band, MI
from front import e, side, thumb, main_icon


def ico(name, mm=None, cls='ico'):
    st = f' style="width:{mm}mm;height:{mm}mm"' if mm else ''
    return f'<svg class="{cls}" viewBox="0 0 100 100"{st}>{ICON(name)}</svg>'


LI = {  # extra 24x24 line icons
    'basket': '<path d="M2.5,10 h19 l-2.2,10.5 h-14.6z M7.5,10 l4,-6.5 M16.5,10 l-4,-6.5 M8,13.5 v4 M12,13.5 v4 M16,13.5 v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>',
    'spray': '<path d="M7,10 h7.5 v10 q0,1.5 -1.5,1.5 h-4.5 q-1.5,0 -1.5,-1.5z M8.5,10 v-3.2 h4.5 V10 M13,6.8 h3.4 l1,2.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M19.5,5 l2,-1.2 M20,8 h2.4 M19.5,11 l2,1.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    'seed': MI['seed'],
    'search': '<circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M15,15 L21,21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M7,10 h6 M10,7 v6" stroke="currentColor" stroke-width="1.3"/>',
}


def li(name, color='currentColor'):
    return f'<svg viewBox="0 0 24 24" style="color:{color}">{LI[name]}</svg>'


def check(col=C['health']):
    return (f'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="{col}"/>'
            f'<path d="M6.8,12.4 l3.4,3.4 l7,-7.4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def header(kick, title, lead=None):
    return (f'<div class="ph"><div class="kick">{kick}</div><h1>{title}</h1>'
            + (f'<div class="lead">{lead}</div>' if lead else '') + '</div>')


def page(n, part, inner, label, extra=''):
    return f'<section class="page {side(n)} {part}">{extra}<div class="pad fill">{inner}</div>{folio(n, label)}</section>'


# ── 8 why ────────────────────────────────────────────────────────────────
def why():
    W = M.WHY
    icons = ['basket', 'spray', 'seed', 'search']
    cards = ''.join(
        f'<div class="card reason"><div class="n">{i + 1}</div><div><div class="icirc" style="margin-bottom:2.4mm">{li(icons[i])}</div>'
        f'<h3>{e(t)}</h3><p>{e(x)}</p></div></div>' for i, (t, x) in enumerate(W['reasons']))
    art = (f'<svg class="ill" viewBox="0 0 240 34" style="width:100%;height:auto;display:block;margin:-1mm 0 4.4mm">'
           + ''.join(place(k, 16 + i * 26, 17, 27, (-8, 6, -4, 10, -6, 4, -10, 8, 0)[i]) for i, k in
                     enumerate(['tomato', 'beans', 'oats', 'yam', 'okra', 'egg', 'plantain', 'ugu', 'rice']))
           + '</svg>')
    inner = (header('Start here', e(W['title']), e(W['lead'])) + art
             + f'<div class="g2" style="gap:4.4mm">{cards}</div>'
             + f'<div class="balance" style="margin-top:5mm"><b>A balanced word.</b> {e(W["balance"])}</div>')
    return page(8, 'x', inner, 'Why Cook Non-GMO?')


# ── 9 GMO facts ──────────────────────────────────────────────────────────
def gmo():
    crops = ''.join(f'<div class="crop">{ico("zucchini" if k == "squash" else k)}<div><b>{e(n)}</b><span>{e(f)}</span></div></div>'
                    for k, n, f in M.HIGH_RISK)
    chips = ''.join(f'<span>{e(h)}</span>' for h in M.HIDDEN)
    labs = ''.join(f'<div><b>{e(t)}</b>{e(x)}</div>' for t, x in M.LABELS)
    tl = ''.join(f'<div><b>{y}</b>{e(t)}</div>' for y, t in M.NIGERIA_TIMELINE)
    inner = (header('The facts', 'Know Your GMOs', 'Where genetically modified crops grow, where they hide, and how far they have reached in Nigeria.')
             + f'<div class="h3">The nine high-risk crops</div><div class="g3" style="gap:2.6mm">{crops}</div>'
             + f'<div class="xs" style="margin-top:1.6mm">{e(M.HIGH_RISK_NOTE)}</div>'
             + f'<div class="g2" style="margin-top:5mm;grid-template-columns:1fr 1.05fr;gap:6mm">'
             f'<div><div class="h3">Hidden on labels</div><div class="chips">{chips}</div></div>'
             f'<div><div class="h3">Labels that help</div><div class="g2 lab4" style="gap:2.6mm 4mm">{labs}</div></div></div>'
             + f'<div class="h3" style="margin-top:5mm;--acc:{C["n"]}">GM crops in Nigeria: a timeline</div><div class="tline">{tl}</div>'
             + f'<div class="sm" style="margin-top:3mm;color:{C["ink2"]}">{e(M.NIGERIA_NOTE)}</div>')
    return page(9, 'x', inner, 'Know Your GMOs')


# ── 10-11 shopping the Western aisle ─────────────────────────────────────
def shop_w():
    S = M.SHOP_W
    safe = ''.join(f'<li>{check()}<span><b>{e(t)}.</b> {e(fmt(x))}</span></li>' for t, x in S['safe'])
    pack = ('<div class="card" style="background:#fff;padding:3.4mm 4mm;font-size:8.6pt;line-height:1.5;box-shadow:0 1mm 3mm rgba(0,0,0,.12)">'
            '<div style="font-family:Anton;font-size:11pt;letter-spacing:.06em;border-bottom:.35mm solid #2B2118;padding-bottom:1mm;margin-bottom:1.6mm">SANDWICH LOAF · BACK OF PACK</div>'
            '<b>INGREDIENTS:</b> Wheat flour, water, <mark>sugar</mark>, <mark>soybean oil</mark>, yeast, <mark>corn syrup</mark>, salt, '
            '<mark>soy lecithin</mark>, <mark>maltodextrin</mark>, preservative (calcium propionate), flavourings.'
            f'<div class="xs" style="margin-top:2mm">Highlighted: ingredients usually made from corn, soy or sugar beet, the most widely grown GM crops.</div></div>')
    tips = ('<ul class="dot-list sm" style="margin-top:3.4mm">'
            '<li><b>Ingredients are listed by weight.</b> The first three make up most of the food.</li>'
            '<li><b>Short is good.</b> Bread needs flour, water, yeast and salt. Everything else is optional.</li>'
            '<li><b>Watch the oils and syrups.</b> “Vegetable oil”, glucose syrup and plain “sugar” are the usual GM sources.</li></ul>')
    left = page(10, 'w', header('Shopping guide · Part One', e(S['title']), e(S['lead']))
                + f'<div class="g2" style="grid-template-columns:1.08fr 1fr;gap:7mm"><div class="safe"><div class="h3">Safe on the shelf</div><ul>{safe}</ul></div>'
                f'<div><div class="h3">How to read a label</div>{pack}{tips}</div></div>'
                + f'<div class="balance" style="margin-top:4mm"><b>Glyphosate warning.</b> {e(S["spray"])}</div>',
                'Shopping the Western Aisle', band('w'))
    rows = ''.join(f'<tr><td>{e(a)}</td><td>{e(b)}</td></tr>' for a, b in S['label'])
    swaps = ''.join(f'<tr><td>{e(a)}</td><td class="arrow">→</td><td>{e(fmt(b))}</td></tr>' for a, b in S['swaps'])
    pantry = ''.join(f'<div>{ico(k)}{e(t)}</div>' for k, t in M.PANTRY_W)
    right = page(11, 'w',
                 f'<div class="h3">Check these packets</div><table class="tbl"><tr><th style="width:44mm">Product</th><th>Watch for</th></tr>{rows}</table>'
                 f'<div class="h3" style="margin-top:7mm">Simple swaps</div><table class="tbl"><tr><th style="width:44mm">Instead of</th><th style="width:6mm"></th><th>Use</th></tr>{swaps}</table>'
                 f'<div class="h3" style="margin-top:7mm">Your non-GMO pantry</div><div class="pantry">{pantry}</div>'
                 f'<div class="sm" style="margin-top:3mm;color:{C["ink2"]}">Stock these twelve and you can cook almost every recipe in Part One.</div>'
                 f'<div class="soft sm" style="margin-top:6mm"><div class="kick" style="margin-bottom:1.4mm">Shop the edges</div>'
                 f'Fresh produce, eggs, dairy, meat, fish and bread usually line the walls of a supermarket; the packets sit in the middle aisles. '
                 f'Fill most of your basket from the edges and visit the middle only for oats, flour, rice, dried beans, canned tomatoes and oil.</div>',
                 'Shopping the Western Aisle', band('w'))
    return left + right


# ── 12-13 shopping the Nigerian market ───────────────────────────────────
def _basin(cx, cy, w, col, rim, items, seed=0):
    """an enamel market basin piled with produce (items = icon names)"""
    h = w * 0.34
    s = (f'<path class="o" d="M{cx-w/2},{cy} L{cx-w/2+w*0.12},{cy+h} H{cx+w/2-w*0.12} L{cx+w/2},{cy} Z" fill="{col}"/>'
         f'<path d="M{cx-w/2+w*0.06},{cy+h*0.45} H{cx+w/2-w*0.06}" stroke="{rim}" stroke-width="2.4" opacity=".55"/>')
    pile = ''
    n = len(items)
    for i, it in enumerate(items):
        row = 0 if i < (n + 1) // 2 + 1 else 1
        k = i if row == 0 else i - ((n + 1) // 2 + 1)
        cnt = (n + 1) // 2 + 1 if row == 0 else n - ((n + 1) // 2 + 1)
        x = cx - (cnt - 1) * w * 0.17 / 2 + k * w * 0.17
        y = cy - 2 - row * w * 0.13
        pile += place(it, x, y, w * 0.26, ((i * 37 + seed * 11) % 50) - 25)
    s = pile + s + f'<ellipse class="o" cx="{cx}" cy="{cy}" rx="{w/2}" ry="{w*0.07}" fill="{rim}"/>'
    return s


def market_art():
    awn = ''.join(f'<path d="M{i*21},0 h21 v13 q-5.25,6 -10.5,0 q-5.25,6 -10.5,0z" fill="{C["n"] if i % 2 == 0 else C["cream"]}" stroke="#2B2118" stroke-width=".6"/>'
                  for i in range(11))
    table = (f'<rect x="0" y="70" width="230" height="40" fill="#A8713F"/>'
             + ''.join(f'<path d="M0,{78+i*9} H230" stroke="#8A5A2E" stroke-width=".8"/>' for i in range(4)))
    b = (_basin(24, 70, 46, '#F7F2E6', C['n'], ['tomato'] * 7, 1) + _basin(68, 72, 42, '#3D6DB5', '#2C4F86', ['chili'] * 6, 2)
         + _basin(110, 70, 46, '#F2C744', '#C9991E', ['onion'] * 6, 3) + _basin(152, 72, 42, '#F7F2E6', C['w'], ['okra'] * 6, 4)
         + _basin(192, 70, 44, '#C8442F', '#8E2A1C', ['bell_pepper'] * 6, 5))
    yams = place('yam', 40, 96, 38, -8) + place('yam', 76, 99, 34, 12) + place('plantain', 132, 97, 38, -15) + place('plantain', 166, 99, 34, 20)
    return (f'<svg class="ill" viewBox="0 0 210 110" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">'
            f'<rect width="210" height="110" fill="#F3E3C3"/>{table}{awn}{b}{yams}</svg>')


def shop_n():
    S = M.SHOP_N
    items = [(k, t, fmt(x)) for k, t, x in S['items']]
    mk = lambda lst: ''.join(f'<div class="mk">{ico(k)}<div><b>{e(t)}</b><p>{e(x)}</p></div></div>' for k, t, x in lst)
    if photos.have('x_market'):
        src = photos.prepare('x_market', 210 / 92, 'wide')
        hero = f'<div class="photo" style="position:absolute;left:0;top:0;width:210mm;height:92mm;background-image:url({src})"><div class="credit">{credit_line("x_market")}</div></div>'
    else:
        hero = f'<div style="position:absolute;left:0;top:0;width:210mm;height:92mm;overflow:hidden">{market_art()}</div>'
    left = (f'<section class="page even n">{hero}<div class="pad" style="top:99mm">'
            + header('Shopping guide · Part Two', e(S['title']), e(S['lead'])) + mk(items[:4])
            + f'</div>{folio(12, "Shopping the Nigerian Market")}</section>')
    pantry = ''.join(f'<div>{ico(k)}{e(t)}</div>' for k, t in M.PANTRY_N)
    right = page(13, 'n',
                 mk(items[4:])
                 + f'<div class="g2" style="gap:4.4mm;margin-top:2mm">'
                 f'<div class="soft sm"><div class="kick" style="margin-bottom:1.4mm">Maize, ogi &amp; kunu</div>{e(S["maize"])}</div>'
                 f'<div class="soft sm" style="background:{C["gmo_soft"]}"><div class="kick" style="margin-bottom:1.4mm;color:{C["gmo"]}">Buy in season</div>{e(fmt(S["season"]))}</div></div>'
                 f'<div class="h3" style="margin-top:6mm">Your non-GMO pantry</div><div class="pantry">{pantry}</div>',
                 'Shopping the Nigerian Market', band('n'))
    return left + right


# ── 14-15 budget ─────────────────────────────────────────────────────────
def _howrow(steps, arts):
    return '<div class="howrow">' + ''.join(
        f'<div class="st"><div class="no">{i + 1}</div>{arts[i]}<b>{e(t)}</b><p>{e(x)}</p></div>' for i, (t, x) in enumerate(steps)) + '</div>'


def budget():
    B = M.BUDGET
    rules = ''.join(f'<div><b>{e(t)}</b>{e(fmt(x))}</div>' for t, x in B['rules'])
    coins = (f'<svg class="ill" viewBox="0 0 240 46" style="width:100%;height:auto;display:block;margin:-1mm 0 4mm">'
             + ''.join(place(k, 16 + i * 26, 24, 34, (-6, 8, -10, 4, 12, -4, 6, -8, 0)[i]) for i, k in
                       enumerate(['beans', 'rice', 'oats', 'egg', 'yam', 'plantain', 'ugu', 'tomato', 'onion']))
             + '</svg>')
    left = page(14, 'n', header('Every naira, every dollar', e(B['title']), e(B['lead'])) + coins
                + f'<div class="rules" style="--acc:{C["budget"]}">{rules}</div>', 'Eat Well on Little Money')
    f_art = [panel(V('pot', fill='beans', heat=3, act='boil', lid=True, t='5–10 min'), 901), fireless(2), fireless(3),
             panel(V('bowl', fill='porridge', act='serve', t='2–4 h'), 904)]
    s_art = [sack(1), sack(2), sack(3), sack(4)]
    right = page(15, 'n',
                 f'<div class="kick">Save fuel</div><h2 class="pf" style="font-size:21pt;font-weight:800;margin:1mm 0 1.6mm">The fireless cooker</h2>'
                 f'<p class="sm" style="max-width:170mm;margin-bottom:4mm">Also called a hay box or wonder box. Heat does the first 10 minutes; the box does the rest, using no fuel at all. It saves up to half the gas, kerosene or charcoal for beans, rice and stews.</p>'
                 + _howrow(B['fireless'], f_art)
                 + f'<div class="kick" style="margin-top:8mm;color:{C["w"]}">Grow your own</div><h2 class="pf" style="font-size:21pt;font-weight:800;margin:1mm 0 1.6mm">The sack garden</h2>'
                 f'<p class="sm" style="max-width:170mm;margin-bottom:4mm">A sack of soil by the door grows greens all year in a small space, with very little water. Ugu, waterleaf, scent leaf, tomatoes, peppers and spinach all do well.</p>'
                 + f'<div style="--acc:{C["w"]}">' + _howrow(B['sack'], s_art) + '</div>'
                 + f'<div class="soft" style="margin-top:7mm;background:{C["budget_soft"]}"><div class="kick" style="color:{C["budget"]};margin-bottom:1.6mm">More fuel savers</div>'
                 f'<ul class="dot-list sm" style="--acc:{C["budget"]};columns:2;column-gap:7mm;margin:0">'
                 f'<li><b>Lid on.</b> A covered pot boils sooner and simmers on a smaller flame.</li>'
                 f'<li><b>Soak first.</b> Soaked beans and grains need far less cooking.</li>'
                 f'<li><b>Cut small.</b> Small pieces of yam, potato and meat cook faster.</li>'
                 f'<li><b>Match the flame.</b> Flames licking up the sides of the pot heat the air, not the food.</li></ul></div>',
                 'Eat Well on Little Money', band('n'))
    return left + right


# ── 16 basics ────────────────────────────────────────────────────────────
def basics():
    B = M.BASICS
    tools = ''.join(f'<div>{eq(k)}{e(t)}</div>' for k, t in B['tools'])
    meas = ''.join(f'<tr><td>{e(a)}</td><td>{e(b)}</td></tr>' for a, b in B['measures'])
    ovens = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{g}</td></tr>' for a, b, g in B['ovens'])
    heat = ''.join(f'<div><svg viewBox="0 0 110 32">{flames(55, 4, lv, 70)}</svg><span><b>{lv} · {e(n)}:</b> {e(t)}</span></div>' for lv, n, t in B['heat'])
    cuts = ''.join(f'<tr><td>{e(a)}</td><td>{e(b)}</td></tr>' for a, b in B['cuts'])
    inner = (header('Kitchen basics', 'Tools, Measures &amp; Heat', 'You do not need a fancy kitchen. Every recipe in this book can be cooked with the tools below, on gas, kerosene, charcoal or electric.')
             + f'<div class="h3">The twelve tools</div><div class="tools">{tools}</div>'
             + f'<div class="g2" style="margin-top:6mm;gap:7mm"><div><div class="h3">Measures</div><table class="tbl">{meas}</table>'
             f'<div class="h3" style="margin-top:5mm">Heat levels in the pictures</div><div class="flames">{heat}</div></div>'
             f'<div><div class="h3">Oven temperatures</div><table class="tbl"><tr><th>Celsius</th><th>Fahrenheit</th><th>Gas mark</th></tr>{ovens}</table>'
             f'<div class="h3" style="margin-top:5mm">Cutting words</div><table class="tbl">{cuts}</table></div></div>')
    return page(16, 'x', inner, 'Kitchen Basics')


# ── 17 safety ────────────────────────────────────────────────────────────
def safety():
    rules = ''.join(f'<div><span class="n">{i + 1}</span><span><b>{e(t)}</b>{e(x)}</span></div>' for i, (t, x) in enumerate(M.SAFETY))
    inner = (header('Kitchen safety', 'Ten Rules for a Safe Kitchen', 'Whole food is safe food when it is handled well. These ten habits prevent most kitchen illness.')
             + f'<div class="saf">{rules}</div>')
    return page(17, 'x', inner, 'Kitchen Safety')


# ── 18-19 foundations ────────────────────────────────────────────────────
def _fnd(f, seed):
    ing = ''.join(f'<div>{ico(k)}<span>{e(t)}</span></div>' for k, t in f['ing'])
    meth = ''.join(f'<li>{e(m)}</li>' for m in f['method'])
    return (f'<div class="fnd"><div>{panel(f["v"], seed)}</div><div><div class="mk2">Makes {e(f["makes"])}</div><h2>{e(f["title"])}</h2>'
            f'<div class="sub">{e(f["local"])}</div><div class="ing">{ing}</div><ol>{meth}</ol><div class="use"><b>Use it:</b> {e(f["use"])}</div></div></div>')


def foundations():
    F = M.FOUNDATIONS
    left = page(18, 'x', header('Make ahead', 'Four Foundations',
                                'Four simple preparations replace the stock cubes, packet sauces and bottled seasonings that hide GM ingredients. Make them on a quiet afternoon and every recipe after that gets quicker.')
                + _fnd(F[0], 181) + _fnd(F[1], 182), 'Four Foundations')
    right = page(19, 'x', _fnd(F[2], 183) + _fnd(F[3], 184)
                 + f'<div class="balance" style="margin-top:3mm"><b>Where they are used.</b> Pepper Base starts the Nigerian stews, jollof and sauces; Cube-Free Seasoning '
                 f'replaces stock cubes everywhere; Homemade Stock goes into soups in both kitchens; Green Seasoning is a marinade for chicken and fish.</div>',
                 'Four Foundations')
    return left + right


# ── 20 how to read a recipe ──────────────────────────────────────────────
def howto():
    def blk(x, y, w, h, col, extra=''):
        return f'<div style="left:{x}%;top:{y}%;width:{w}%;height:{h}%;background:{col};{extra}"></div>'
    L = (blk(0, 0, 100, 38, '#B89A74', f'border-radius:0;background-image:url({photos.prepare("w_shakshuka", 210/116, "hero")});background-size:cover;background-position:center')
         + blk(6, 4, 9, 6.5, C['paper'], 'border-radius:50%') + blk(80, 33, 15, 2.6, C['w'], 'border-radius:2mm')
         + blk(6, 41, 55, 4.6, C['ink']) + blk(6, 47.5, 34, 2, C['w']) + ''.join(blk(6, 51.5 + i * 2.2, 86, 1.1, '#CFC3AE') for i in range(3))
         + blk(6, 60, 88, 5, 'transparent', f'border-top:.3mm solid {C["ink"]};border-bottom:.3mm solid {C["ink"]}')
         + ''.join(blk(6, 68 + i * 3.1, 52, 1.5, '#CFC3AE') for i in range(8))
         + blk(64, 68, 30, 7, C['ink'], 'opacity:.85') + ''.join(blk(64, 78 + i * 3.2, 30, 1.4, C['w']) for i in range(4)) + blk(64, 92, 30, 2.4, C['w_soft']))
    R = (blk(0, 0, 100, 1.8, C['w']) + blk(6, 4.5, 50, 3.4, C['ink']) + blk(6, 10, 88, 2.4, '#D9CDB8')
         + ''.join(blk(6 + (i % 3) * 30, 15 + (i // 3) * 24, 27, 15, '#F3E8D4', 'border:.2mm solid #E0D2BA') + blk(6 + (i % 3) * 30, 31 + (i // 3) * 24, 25, 1.2, '#CFC3AE')
                   + blk(6 + (i % 3) * 30, 33.4 + (i // 3) * 24, 18, 1.2, '#CFC3AE') for i in range(6))
         + blk(6, 64, 48, 18, C['health_soft']) + blk(57, 64, 37, 8.4, C['gmo_soft']) + blk(57, 73.6, 37, 8.4, C['budget_soft'])
         + blk(6, 83.5, 88, 5, C['tip_soft']) + blk(6, 91.5, 88, .5, C['gold']) + blk(6, 93, 60, 1.6, '#CFC3AE'))
    co = [(1, 'l', 19, 7), (2, 'l', 50, 18), (3, 'l', -2, 62.5), (4, 'l', -2, 74), (5, 'l', 99, 72), (6, 'l', 99, 90),
          (7, 'r', -2, 11), (8, 'r', -2, 24), (9, 'r', -2, 71), (10, 'r', -2, 92)]
    def cpos(sd, px, py):
        X = (4 if sd == 'l' else 90) + px / 100 * 84
        Y = 4 + py / 100 * 76
        return (X - 3.2) / 178 * 100, (Y - 3.2) / 84 * 100
    callouts = ''.join(f'<div class="callout" style="left:{cpos(sd, x, y)[0]:.1f}%;top:{cpos(sd, x, y)[1]:.1f}%">{n}</div>' for n, sd, x, y in co)
    keys = ['Recipe number, and the kind of meal', 'Photo of the finished dish',
            'Serves, preparation and cooking time, cost and difficulty', 'Ingredients with picture icons, in cups and spoons',
            'Calories, protein, carbohydrate, fat and fibre per serving', '“Rich in” nutrients, and what to serve it with',
            'The equipment you need', 'Step-by-step pictures: follow the numbers',
            'Health benefits, non-GMO check, budget swap and cook’s tip', 'A word of wisdom to take with you']
    keyh = ''.join(f'<div><span class="k">{i + 1}</span><span>{e(k)}</span></div>' for i, k in enumerate(keys))
    def find(pred):
        for r in western.RECIPES + nigerian.RECIPES:
            for _, v in r['steps']:
                if pred(v):
                    return v
    sym = [(find(lambda v: v['add'] and v['heat'] and v['t']), 'The <b>arrow</b> shows what goes in. <b>Flames</b> show the heat: 1 low, 2 medium, 3 high. The <b>clock</b> says how long.'),
           (find(lambda v: v['s'] == 'oven' and v['temp']), 'The red <b>thermometer</b> gives the oven temperature. See the oven table on page 16.'),
           (find(lambda v: v['act'] == 'blend'), 'The <b>blender</b> means blend smooth. A grinding stone or mortar works too.'),
           (find(lambda v: v['act'] == 'chill'), 'The blue <b>snowflake</b> means chill in the fridge or a cool place.')]
    symh = ''.join(f'<div>{panel(v, 2000 + i)}{t}</div>' for i, (v, t) in enumerate(sym))
    inner = (header('Before you start', 'How to Read a Recipe', 'Every recipe is a two-page spread: what you need on the left, how to make it on the right.')
             + f'<div class="mini" style="height:84mm"><div class="pg">{L}</div><div class="pg">{R}</div>{callouts}</div>'
             + f'<div class="keys">{keyh}</div>'
             + f'<div class="h3" style="margin-top:6mm">The picture symbols</div><div class="sym">{symh}</div>')
    return page(20, 'w', inner, 'How to Read a Recipe')


# ── 21 & 63 part dividers ────────────────────────────────────────────────
def divider(part):
    recs = western.RECIPES if part == 'w' else nigerian.RECIPES
    D = M.PART_ONE if part == 'w' else M.PART_TWO
    n = P['partone'] if part == 'w' else P['parttwo']
    cloth = gingham(C['w'], 0.26, 52) if part == 'w' else adire(C['indigo'], C['indigo_soft'], 96)
    picks = (['w_shakshuka', 'w_pancakes', 'w_salad', 'w_pizza', 'w_beefstew'] if part == 'w'
             else ['n_akara', 'n_egusi', 'n_jollof', 'n_suya', 'n_moimoi'])
    ring = ''
    fb = ['tomato', 'egg', 'oats', 'bell_pepper', 'loaf'] if part == 'w' else ['chili', 'okra', 'yam', 'plantain', 'beans']
    for i, k in enumerate(picks):
        if photos.have(k):
            ring += f'<i style="background-image:url({photos.square(k, 0.86, size=260, tag="th")})"></i>'
        elif part == 'n':
            ring += f'<i style="background:#1F3058;overflow:hidden">{dishart.mini(RECIPE[k])}</i>'
        else:
            ring += f'<i style="background:{C["cream"]};display:flex;align-items:center;justify-content:center">{ico(fb[i], 20)}</i>'
    lst = ''.join(f'<a><b>{NUM[r["id"]]}</b><span>{e(r["title"])}</span><em>{P[r["id"]]}</em></a>' for r in recs)
    if part == 'w':
        lst += f'<a><b>+</b><span>Condiments: ketchup, sauces &amp; pesto</span><em>{P["cond"]}</em></a>'
    else:
        lst += (f'<a><b>+</b><span>The Swallow Guide</span><em>{P["swallow"]}</em></a>'
                f'<a><b>+</b><span>Drinks: zobo &amp; kunu</span><em>{P["drinks"]}</em></a><a><b>+</b><span>Snacks</span><em>{P["snacks"]}</em></a>')
    return (f'<section class="page {side(n)} {part} div"><div class="cloth" style="background-image:{cloth}"></div>'
            f'<div class="cardd"><div class="ring">{ring}</div><div class="pt">PART {"ONE" if part == "w" else "TWO"}</div>'
            f'<h1>{e(D["title"])}</h1><div class="lead">{e(D["lead"])}</div><div class="lst">{lst}</div></div></section>')
