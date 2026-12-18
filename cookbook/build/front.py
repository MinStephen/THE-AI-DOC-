"""Cover and front matter: cover, inside cover, title, copyright, author's note, contents."""
import html
import random

import matter as M
import nigerian
import dishart
import photos
import western
from extra_art import fork_svg, spoon_svg
from illus import place
from icons import ICON
from pagemap import P, NUM, RECIPE, fmt
from recipe_pages import ing_icon, credit_line
from theme import C, gingham, adire, wheat_band, folio


def e(s):
    return html.escape(str(s), quote=False)


def side(n):
    return 'even' if n % 2 == 0 else 'odd'


SPROUT = ('<svg class="ill" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">'
          '<path class="o" d="M20,84 Q50,74 80,84 L76,92 Q50,86 24,92 Z" fill="#8A5A2E"/>'
          '<path d="M50,82 C50,64 50,52 51,40" stroke="#3F7F30" stroke-width="4" fill="none" stroke-linecap="round"/>'
          '<path class="o" d="M50,56 C34,58 22,48 18,30 C36,28 48,38 50,56 Z" fill="#5AA64C"/>'
          '<path class="o" d="M51,44 C60,26 74,18 90,20 C88,38 72,48 51,44 Z" fill="#4E9A42"/>'
          '<path d="M24,34 Q38,40 48,53 M86,24 Q70,32 55,43" stroke="#ffffff88" stroke-width="2" fill="none"/></svg>')


def emblem(size_mm, inner_mm=None, icon='seeds'):
    """split circle: gingham | adire, with a cream centre holding an icon"""
    inner = inner_mm or size_mm * 0.42
    return (f'<div class="emblem" style="width:{size_mm}mm;height:{size_mm}mm">'
            f'<i style="background-image:{gingham(C["w"], 0.26, 22)}"></i>'
            f'<i style="background-image:{adire(C["indigo"], C["indigo_soft"], 40)}"></i>'
            f'<div class="c" style="width:{inner}mm;height:{inner}mm">{SPROUT.replace("<svg ", f'<svg style="width:{inner*0.7}mm;height:{inner*0.7}mm" ', 1)}</div></div>')


def main_icon(r):
    for x in r['ing']:
        if x[0] == '#':
            continue
        s = ing_icon(x[0], x[3])
        if s:
            return s
    return f'<svg class="ico" viewBox="0 0 100 100">{ICON("pie")}</svg>'


def thumb(key, cls='th'):
    if key and photos.have(key):
        return f'<span class="{cls}" style="background-image:url({photos.square(key, 0.86, size=260, tag="th")})"></span>'
    return None


# ── 1 cover ──────────────────────────────────────────────────────────────
def _jollof(cx, cy, r, clip):
    """drawn jollof rice (fallback when no photo): grains of tomato-red rice with peas and pepper"""
    rnd = random.Random(42)
    tones = ['#E2672E', '#EC7B3C', '#D4541F', '#F08F4E', '#C9471E', '#F2A25E']
    s = f'<g clip-path="url(#{clip})"><circle cx="{cx}" cy="{cy}" r="{r}" fill="#D35A26"/>'
    for i in range(1700):
        a = rnd.uniform(0, 6.283); d = r * rnd.random() ** 0.5
        x = cx + d * __import__('math').cos(a); y = cy + d * __import__('math').sin(a)
        s += (f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="1.7" ry=".62" fill="{rnd.choice(tones)}" '
              f'transform="rotate({rnd.randint(0, 179)} {x:.1f} {y:.1f})" stroke="#A8391A" stroke-width=".12"/>')
    for i in range(50):
        a = rnd.uniform(0, 6.283); d = r * rnd.random() ** 0.5
        x = cx + d * __import__('math').cos(a); y = cy + d * __import__('math').sin(a)
        s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="1.05" fill="#6FA845" stroke="#3F6E25" stroke-width=".2"/>'
    return s + '</g>'


def cover(wkey='w_shakshuka', nkey=None, wzoom=0.8, nzoom=0.8, nfocus=None):
    cx, cy, R, F = 105, 90, 67, 58
    lh = f'M{cx},{cy-F} A{F},{F} 0 0 0 {cx},{cy+F} Z'
    rh = f'M{cx},{cy-F} A{F},{F} 0 0 1 {cx},{cy+F} Z'
    wimg = photos.square(wkey, wzoom, size=1100, tag='plate')
    left = f'<image href="{wimg}" x="{cx-F}" y="{cy-F}" width="{2*F}" height="{2*F}" preserveAspectRatio="xMidYMid slice" clip-path="url(#lh)"/>'
    if nkey and photos.have(nkey):
        nimg = photos.square(nkey, nzoom, focus=nfocus, size=1100, tag='plate')
        right = f'<image href="{nimg}" x="{cx-F}" y="{cy-F}" width="{2*F}" height="{2*F}" preserveAspectRatio="xMidYMid slice" clip-path="url(#rh)"/>'
    else:
        right = _jollof(cx, cy, F, 'rh')
    fork = fork_svg().replace('<svg ', f'<svg x="8" y="42" width="24" height="130" preserveAspectRatio="xMidYMid meet" filter="url(#sh2)" ', 1)
    spoon = spoon_svg().replace('<svg ', f'<svg x="177" y="42" width="27" height="130" preserveAspectRatio="xMidYMid meet" filter="url(#sh2)" ', 1)

    def tag(x, y, text, col, anchor='start'):
        w = len(text) * 2.32 + 9
        x0 = x if anchor == 'start' else x - w
        return (f'<g filter="url(#sh2)"><rect x="{x0}" y="{y}" width="{w:.1f}" height="8.4" rx="1.4" fill="{C["cream"]}"/></g>'
                f'<rect x="{x0 + 1.2}" y="{y + 1.2}" width="{w - 2.4:.1f}" height="6" rx=".9" fill="none" stroke="{col}" stroke-width=".25"/>'
                f'<text x="{x0 + w/2:.1f}" y="{y + 5.5}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="3" letter-spacing=".55" fill="{col}">{text}</text>')

    icons = (place('tomato', 24, 30, 19, -8) + place('egg', 44, 24, 14, 20) + place('garlic', 60, 30, 13, -12)
             + place('lemon', 50, 165, 17, 15) + place('herbs', 70, 167, 17, -10)
             + place('chili', 152, 167, 15, -30) + place('okra', 140, 166, 15, 35)
             + place('palm_fruit', 186, 28, 15) + place('yam_slice', 168, 168, 16, 10))
    seal_r = 15
    seal = (f'<g transform="translate(159,39) rotate(-10)" filter="url(#sh2)"><circle r="{seal_r}" fill="{C["gold"]}"/></g>'
            f'<g transform="translate(159,39) rotate(-10)">'
            f'<circle r="13.4" fill="none" stroke="{C["cream"]}" stroke-width=".35" stroke-dasharray="1.1 .7"/>'
            f'<path id="sealp" d="M-10.3,0 A10.3,10.3 0 1 1 10.3,0 A10.3,10.3 0 1 1 -10.3,0" fill="none"/>'
            f'<text font-family="Inter" font-size="2.35" font-weight="800" fill="{C["forest"]}"><textPath href="#sealp" textLength="63.5" lengthAdjust="spacing">STEP BY STEP · WHOLE FOOD · EVERY BUDGET ·</textPath></text>'
            f'<text y="2.4" text-anchor="middle" font-family="Playfair Display" font-weight="800" font-size="10.5" fill="{C["forest"]}">42</text>'
            f'<text y="6.4" text-anchor="middle" font-family="Inter" font-weight="800" font-size="2.5" letter-spacing=".45" fill="{C["forest"]}">RECIPES</text></g>')
    scene = (f'<svg class="scene ill" viewBox="0 0 210 177" xmlns="http://www.w3.org/2000/svg">'
             f'<defs><radialGradient id="pl" cx="50%" cy="46%" r="54%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".8" stop-color="#FAF7F1"/>'
             f'<stop offset=".93" stop-color="#ECE5D8"/><stop offset="1" stop-color="#D9CFBE"/></radialGradient>'
             f'<radialGradient id="fd" cx="50%" cy="50%" r="50%"><stop offset=".9" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>'
             f'<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2.4" stdDeviation="2.6" flood-color="#000" flood-opacity=".5"/></filter>'
             f'<filter id="sh2" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".6" dy="1.2" stdDeviation="1" flood-color="#000" flood-opacity=".35"/></filter>'
             f'<clipPath id="lh"><path d="{lh}"/></clipPath><clipPath id="rh"><path d="{rh}"/></clipPath></defs>'
             f'{fork}{spoon}'
             f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="url(#pl)" filter="url(#sh)"/>'
             f'<circle cx="{cx}" cy="{cy}" r="{F+3.2}" fill="none" stroke="#E2D9C8" stroke-width=".7"/>'
             f'{left}{right}<circle cx="{cx}" cy="{cy}" r="{F}" fill="url(#fd)"/>'
             f'<path d="M{cx},{cy-F} V{cy+F}" stroke="{C["gold"]}" stroke-width="1.1"/>'
             f'{icons}{seal}'
             f'{tag(8, 6, "THE WESTERN KITCHEN", C["w_deep"])}{tag(202, 6, "THE NIGERIAN KITCHEN", C["n_deep"], "end")}</svg>')
    return (f'<section class="page odd cover">'
            f'<div class="top"><div class="eyebrow">Western &amp; Nigerian whole-food recipes</div>'
            f'<div class="t1">THE NON-GMO</div><div class="t2">Master Cookbook</div>'
            f'<div class="tag"><i></i>{e(M.TAGLINE)}<i></i></div></div>'
            f'<div class="table"><div class="cloth l" style="background-image:{gingham(C["w"], 0.24, 46)}"></div>'
            f'<div class="cloth r" style="background-image:{adire(C["indigo"], C["indigo_soft"], 84)}"></div><div class="seam"></div>{scene}</div>'
            f'<div class="foot"><b>{e(M.AUTHOR.upper())}</b><span>From the author of <i>Commandments of Health</i></span></div></section>')


# ── 2 inside cover ───────────────────────────────────────────────────────
def inside():
    (g, gref), (j, jref) = M.SCRIPTURE
    return (f'<section class="page even ic"><div class="frame"></div><div class="in">'
            f'<q class="big">{e(g)}</q><div class="ref">{gref}</div>'
            f'<div class="sep" style="background-image:{wheat_band(C["gold"])}"></div>'
            f'<q class="small">{e(j)}</q><div class="ref">{jref}</div></div></section>')


# ── 3 title page ─────────────────────────────────────────────────────────
def title():
    return (f'<section class="page odd tp x">{emblem(50, 21, "seeds")}'
            f'<div class="t"><div class="k">THE NON-GMO</div><h1>Master<br>Cookbook</h1>'
            f'<div class="tg">{e(M.TAGLINE)}</div><div class="st">{e(M.SUBTITLE)}</div></div>'
            f'<div class="au">{e(M.AUTHOR.upper())}</div>'
            f'<div class="pub"><i></i>Published in Nigeria · First Edition 2026</div></section>')


# ── 4 copyright ──────────────────────────────────────────────────────────
def copyright_page():
    ps = [fmt(p) for p in M.COPYRIGHT]
    body = f'<p class="first">{ps[0]}</p>' + ''.join(f'<p>{p}</p>' for p in ps[1:])
    return f'<section class="page even x"><div class="cr">{body}</div>{folio(4, "")}</section>'


# ── 5 dedication + author's note ─────────────────────────────────────────
def note():
    paras = ''.join(f'<p{" class=dc" if i == 0 else ""}>{p}</p>' for i, p in enumerate(M.AUTHOR_NOTE))
    return (f'<section class="page odd n">'
            f'<div class="ded"><div class="orn" style="background-image:{wheat_band(C["gold"])}"></div><p>{e(M.DEDICATION)}</p></div>'
            f'<div class="note"><div class="kick">A word from the author</div><h2>Before You Cook</h2>{paras}'
            f'<div class="sig"><b>{e(M.AUTHOR)}</b><span>Author, <i>Commandments of Health</i></span></div></div>'
            f'{folio(5, "Before You Cook")}</section>')


# ── 6-7 contents ─────────────────────────────────────────────────────────
def _entry(r, sub=None):
    t = thumb(r.get('photo'))
    if not t:
        t = f'<span class="th dish">{dishart.mini(r)}</span>' if r['id'].startswith('n_') else f'<span class="th ic">{main_icon(r)}</span>'
    return (f'<a><span class="no">{NUM[r["id"]]}</span>{t}<span class="nm">{e(r["title"])}<small>{e(sub or r["cat"])}</small></span>'
            f'<em>{P[r["id"]]}</em></a>')


def _plain(items):
    return '<div class="tl plain">' + ''.join(f'<a><span class="nm">{e(t)}</span><em>{p}</em></a>' for t, p in items) + '</div>'


def contents():
    before = [('Before You Cook', P['note']), ('Why Cook Non-GMO?', P['why']), ('Know Your GMOs', P['gmo']),
              ('Shopping the Western Aisle', P['shopW']), ('Shopping the Nigerian Market', P['shopN']),
              ('Eat Well on Little Money', P['budget']), ('Kitchen Basics', P['basics']), ('Kitchen Safety', P['safety']),
              ('Four Foundations', P['found']), ('How to Read a Recipe', P['howto'])]
    w = ''.join(_entry(r) for r in western.RECIPES)
    left = (f'<section class="page even x toc"><div class="pad">'
            f'<div class="kick">Inside this book</div><h1>Contents</h1>'
            f'<div class="sec"><b>Start here</b><i></i></div>{_plain(before)}'
            f'<div class="sec w" style="--acc:{C["w"]}"><b>Part One</b><span>The Western Kitchen</span><i></i><em class="kick" style="color:{C["w"]}">p. {P["partone"]}</em></div>'
            f'<div class="tl w">{w}</div></div>{folio(6, "Contents")}</section>')
    n = ''
    for r in nigerian.RECIPES:
        if r['id'] == 'n_stew':
            sw = thumb('n_swallow') or f'<span class="th ic"><svg class="ico" viewBox="0 0 100 100">{ICON("yam")}</svg></span>'
            n += (f'<a><span class="no"></span>{sw}'
                  f'<span class="nm">The Swallow Guide<small>Six swallows compared</small></span><em>{P["swallow"]}</em></a>')
        n += _entry(r)
    after = [('Condiments: Ketchup, Sauces & Pesto', P['cond']), ('Drinks: Zobo & Kunu', P['drinks']), ('Snacks', P['snacks']),
             ('Two Weeks of Meal Plans', P['plans']), ('Nutrition at a Glance', P['nutrition']), ('Glossary: Four Languages', P['glossary']),
             ('Index', P['index']), ('About the Author', P['about']), ('Sources & Photo Credits', P['credits'])]
    right = (f'<section class="page odd n toc"><div class="pad">'
             f'<div class="sec"><b>Part Two</b><span>The Nigerian Kitchen</span><i></i><em class="kick">p. {P["parttwo"]}</em></div>'
             f'<div class="tl">{n}</div>'
             f'<div class="sec" style="--acc:{C["forest"]}"><b>Extras &amp; reference</b><i></i></div>{_plain(after)}'
             f'</div>{folio(7, "Contents")}</section>')
    return left + right
