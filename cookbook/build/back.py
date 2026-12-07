"""Back matter: meal plans, nutrition table, glossary, index, about the author, sources & credits, back cover."""
import json
import os
import re
from collections import defaultdict

import matter as M
import nigerian
import photos
import western
from extras import drink_nut
from guides import header, ico, check
from front import e, side, emblem, thumb
from nutrients import per_serving
from pagemap import P, NUM, RECIPE
from recipe_pages import nutrition, CREDITS, LIC
from theme import C, gingham, adire, folio

HERE = os.path.dirname(os.path.abspath(__file__))
DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']


def kcal(r):
    return nutrition(r)['kcal']


def _tok(t):
    """one meal-plan token -> (html, kcal)"""
    if t.startswith('left:'):
        r = RECIPE[t[5:]]
        return f'<span class="itm"><span class="lft">Leftover</span>{e(r["title"])} <em>{P[r["id"]]}</em></span>', kcal(r)
    if t.startswith('sw:'):
        s = next(x for x in nigerian.SWALLOWS if x['name'] == t[3:])
        b = s['base']
        return f'<span class="itm">with {e(s["name"])} <em>{P["swallow"]}</em></span>', per_serving([(b[0], b[1], '', b[2])], 1)['kcal']
    if t.startswith('drink:'):
        d = next(x for x in nigerian.DRINKS if x['id'] == t[6:])
        return f'<span class="itm">{e(d["title"])} <em>{P["drinks"]}</em></span>', drink_nut(d)['kcal']
    if t.startswith('snack:'):
        s = next(x for x in nigerian.SNACKS if x['title'] == t[6:])
        return f'<span class="itm">{e(s["title"])} <em>{P["snacks"]}</em></span>', s['kcal']
    r = RECIPE[t]
    return f'<span class="itm">{e(r["title"])} <em>{P[r["id"]]}</em></span>', kcal(r)


def _cell(spec):
    parts = [_tok(t) for t in spec.split('+')]
    return ''.join(h for h, _ in parts), sum(k for _, k in parts)


BATCH = [
    [('Soak and cook a big pot of beans', 'for the chili and the baked beans'), ('Bake the No-Knead Bread', f'page {P["w_bread"]}'),
     ('Fill four jars of Overnight Oats', f'page {P["w_oats"]}'), ('Make a pot of Homemade Stock', f'page {P["found"]}, for the soups'),
     ('Make Real Tomato Ketchup', f'page {P["cond"]}')],
    [('Make Pepper Base and Cube-Free Seasoning', f'pages {P["found"]}–{P["found"] + 1}'), ('Soak beans', 'for akara, moi moi and gbegiri'),
     ('Cook egusi and okra soup in big pots', 'each feeds two days'), ('Brew zobo and kunu', f'page {P["drinks"]}'),
     ('Wash and slice the greens', 'wrap in a damp cloth in the fridge')],
]


def _plan(i, pl, n):
    part = 'w' if i == 0 else 'n'
    rows, tot = '', []
    for d, (b, l, dn) in zip(DAYS, pl['days']):
        cb, kb = _cell(b); cl, kl = _cell(l); cd, kd = _cell(dn)
        tot.append(kb + kl + kd)
        rows += f'<tr><td>{d.upper()}</td><td>{cb}</td><td>{cl}</td><td>{cd}</td><td>{kb + kl + kd:,}</td></tr>'
    snack_html, snack_k = _cell(pl['snacks'])
    batch = ''.join(f'<li><b>{e(a)}</b>, {e(b)}</li>' for a, b in BATCH[i])
    inner = (header('Plan the week' if i == 0 else 'Plan the week · Part Two', e(pl['title']), e(pl['note']))
             + f'<table class="plan"><tr><th></th><th>Breakfast</th><th>Lunch</th><th>Dinner</th><th style="text-align:right">kcal</th></tr>{rows}</table>'
             + f'<div class="xs" style="margin:1mm 0 5mm">Numbers in colour are page numbers. kcal = the three meals added together, about {min(tot):,}–{max(tot):,} a day. '
               f'Add fruit, groundnuts, milk or a snack to suit your appetite: most adults need about 2,000–2,500 kcal a day.</div>'
             + f'<div class="g2" style="grid-template-columns:1.35fr 1fr;gap:5mm"><div class="soft sm"><div class="kick" style="margin-bottom:1.6mm">Sunday batch-cook</div>'
               f'<ul class="dot-list" style="margin:0">{batch}</ul></div>'
             + f'<div class="soft sm" style="background:{C["gmo_soft"]}"><div class="kick" style="color:{C["gmo"]};margin-bottom:1.6mm">Treat of the week</div>'
               f'{snack_html}<div style="margin-top:2mm">About {snack_k} kcal a serving. Water is the everyday drink; keep a jug of it on the table.</div></div></div>')
    return f'<section class="page {side(n)} {part}"><div class="pad fill">{inner}</div>{folio(n, "Meal Plans")}</section>'


def plans():
    return _plan(0, M.PLANS[0], P['plans']) + _plan(1, M.PLANS[1], P['plans'] + 1)


# ── 114 nutrition at a glance ────────────────────────────────────────────
def nutrition_table():
    allr = western.RECIPES + nigerian.RECIPES
    kmax = max(kcal(r) for r in allr)
    def row(no, title, pg, n):
        return (f'<tr><td class="l" style="color:var(--acc);font-weight:800">{no}</td><td class="l">{e(title)}</td><td>{pg}</td>'
                f'<td class="kc">{n["kcal"]}</td><td class="l"><span class="kb" style="width:{18 * n["kcal"] / kmax:.1f}mm"></span></td>'
                f'<td>{n["protein"]:.0f}</td><td>{n["carbs"]:.0f}</td><td>{n["fat"]:.0f}</td><td>{n["fiber"]:.0f}</td></tr>')
    body = ''
    for part, recs, lab in (('w', western.RECIPES, 'Part One · The Western Kitchen'), ('n', nigerian.RECIPES, 'Part Two · The Nigerian Kitchen')):
        acc = C['w'] if part == 'w' else C['n']
        body += f'<tr class="sec" style="--acc:{acc}"><td colspan="9">{lab}</td></tr>'
        body += ''.join(f'<tbody style="--acc:{acc}">{row(NUM[r["id"]], r["title"], P[r["id"]], nutrition(r))}</tbody>' for r in recs)
    body += f'<tr class="sec" style="--acc:{C["forest"]}"><td colspan="9">Drinks · per glass</td></tr>'
    body += ''.join(f'<tbody style="--acc:{C["forest"]}">{row("", d["title"], P["drinks"], drink_nut(d))}</tbody>' for d in nigerian.DRINKS)
    inner = (header('Reference', 'Nutrition at a Glance', 'Per serving, from USDA FoodData Central and the FAO/INFOODS West Africa tables. Grams rounded.')
             + f'<table class="ntab"><tr><th class="l">No.</th><th class="l">Recipe</th><th>Page</th><th>kcal</th><th></th><th>Protein g</th><th>Carbs g</th><th>Fat g</th><th>Fibre g</th></tr>{body}</table>')
    return f'<section class="page even x"><div class="pad fill">{inner}</div>{folio(114, "Nutrition at a Glance")}</section>'


# ── 115 glossary ─────────────────────────────────────────────────────────
def glossary():
    rows = ''.join(f'<tr><td>{e(a)}</td><td>{e(b)}</td><td>{e(c)}</td><td>{e(d)}</td></tr>' for a, b, c, d in M.GLOSSARY)
    inner = (header('Reference', 'Glossary in Four Languages', 'Market names for the foods in this book, in English, Yoruba, Igbo and Hausa.')
             + f'<table class="gl"><tr><th style="width:34%">English</th><th>Yoruba</th><th>Igbo</th><th>Hausa</th></tr>{rows}</table>'
             + f'<div class="xs" style="margin-top:2.4mm">{e(M.GLOSSARY_NOTE)}</div>')
    return f'<section class="page odd x"><div class="pad fill">{inner}</div>{folio(115, "Glossary")}</section>'


# ── 116-117 index ────────────────────────────────────────────────────────
KEY_TERM = {
    'avocado': 'Avocado', 'banana': 'Banana', 'baobab_leaf': 'Baobab leaf (kuka)', 'beans_dry': 'Beans (cowpea)', 'beef_lean': 'Beef & goat meat',
    'beef_mince': 'Beef, minced', 'bell_pepper': 'Bell pepper (tatashe)', 'bread_ww': 'Bread', 'brown_rice': 'Rice, brown', 'butter': 'Butter',
    'cabbage': 'Cabbage', 'carrot': 'Carrots', 'catfish': 'Catfish', 'celery': 'Celery', 'cheddar': 'Cheese', 'chia': 'Flaxseed & chia',
    'chicken': 'Chicken', 'coconut': 'Coconut', 'crayfish': 'Crayfish', 'cucumber': 'Cucumber', 'dried_fish': 'Fish, smoked & dried',
    'dried_pepper': 'Pepper, dried', 'egg': 'Eggs', 'egg_noodles': 'Noodles', 'egusi': 'Egusi (melon seed)', 'ewedu': 'Ewedu (jute leaf)',
    'feta': 'Cheese', 'flour': 'Flour', 'garden_egg': 'Garden egg', 'ginger': 'Ginger', 'green_beans': 'Green beans',
    'groundnut_oil': 'Groundnut oil', 'honey': 'Honey', 'hot_pepper': 'Scotch bonnet', 'iru': 'Iru (locust beans)',
    'kidney_cooked': 'Beans, kidney & black', 'lemon': 'Lemon & lime', 'lentils': 'Lentils', 'lentils_red': 'Lentils', 'lettuce': 'Lettuce',
    'mackerel': 'Mackerel & sardines', 'milk': 'Milk', 'mozzarella': 'Cheese', 'mushroom': 'Mushrooms', 'navy_dry': 'Beans, white (navy)',
    'oats': 'Oats', 'ofada': 'Rice, ofada', 'ogbono': 'Ogbono', 'ogi': 'Ogi (pap)', 'okra': 'Okra', 'olive_oil': 'Olive oil',
    'palm_fruit': 'Palm fruit', 'palm_oil': 'Palm oil', 'parmesan': 'Cheese', 'peanut_butter': 'Groundnuts', 'peanuts': 'Groundnuts',
    'peas': 'Peas', 'periwinkle': 'Periwinkles', 'plantain': 'Plantain', 'potato': 'Potatoes', 'pumpkin': 'Pumpkin & squash',
    'raisins': 'Raisins & dates', 'rice': 'Rice', 'seeds': 'Seeds', 'spinach': 'Spinach & efo', 'stock': 'Stock',
    'stockfish': 'Stockfish', 'sweet_potato': 'Sweet potato', 'tomato': 'Tomatoes', 'tomato_can': 'Tomatoes', 'tomato_paste': 'Tomatoes',
    'waterleaf': 'Waterleaf', 'white_fish': 'Fish, white', 'ww_flour': 'Flour, whole-wheat', 'ww_pasta': 'Pasta, whole-wheat', 'yam': 'Yam',
    'yogurt': 'Yogurt', 'zucchini': 'Zucchini', 'molasses': 'Molasses', 'breadcrumbs': 'Bread', 'mustard': 'Mustard',
}
NAME_TERM = [('ugu', 'Ugu (pumpkin leaf)'), ('bitter leaf', 'Bitter leaf'), ('scent lea', 'Scent leaf'), ('uziza', 'Uziza'),
             ('banga spice', 'Banga spice'), ('suya', 'Yaji (suya spice)'), ('yaji', 'Yaji (suya spice)')]
SKIP = {'Onions', 'Garlic', 'Salt', 'Water', 'Tomatoes', 'Scotch bonnet', 'Bell pepper (tatashe)', 'Groundnut oil', 'Olive oil', 'Palm oil', 'Stock'}
TOPICS = [('Aflatoxin', [P['shopN'], P['safety']]), ('Budget cooking', [P['budget']]), ('Bt cowpea', [P['gmo'], P['shopN']]),
          ('Cassava safety', [P['safety']]), ('Cube-Free Seasoning', [P['found'] + 1]), ('Cutting words', [P['basics']]),
          ('Fireless cooker', [P['budget'] + 1]), ('Food safety', [P['safety']]), ('Fuel, saving', [P['budget'] + 1]),
          ('Glyphosate', [P['why'], P['shopW']]), ('GM crops in Nigeria', [P['gmo'], P['shopN']]), ('Green Seasoning', [P['found'] + 1]),
          ('Healthy plate', [P['swallow'] + 1]), ('Hidden GM ingredients', [P['gmo'], P['shopW']]), ('High-risk crops', [P['gmo']]),
          ('Homemade Stock', [P['found']]), ('Labels, reading', [P['gmo'], P['shopW']]), ('Leftovers', [P['safety'], P['plans']]),
          ('Market shopping', [P['shopN']]), ('Meal plans', [P['plans']]), ('Measures', [P['basics']]), ('Nutrition table', [P['nutrition']]),
          ('Oven temperatures', [P['basics']]), ('Pantry lists', [P['shopW'] + 1, P['shopN'] + 1]), ('Pepper Base', [P['found']]),
          ('Rice, cooling safely', [P['safety']]), ('Sack garden', [P['budget'] + 1]), ('Stock cubes, replacing', [P['shopN'] + 1, P['found'] + 1]),
          ('Supermarket shopping', [P['shopW']]), ('Swallow Guide', [P['swallow']]), ('TELA maize', [P['gmo'], P['shopN'] + 1]),
          ('Tools', [P['basics']]), ('“Vegetable oil”', [P['shopW'] + 1, P['shopN'] + 1])]


def _index_entries():
    out = []
    # recipes A-Z (with local names)
    rec = [(r['title'], P[r['id']], r.get('local')) for r in western.RECIPES + nigerian.RECIPES]
    rec += [(c['title'], P['cond'], None) for c in western.CONDIMENTS]
    rec += [(d['title'], P['drinks'], d['local']) for d in nigerian.DRINKS]
    rec += [(s['title'], P['snacks'], s['local']) for s in nigerian.SNACKS]
    rec += [(f'{s["name"]} ({s["local"]})' if s['local'][0].isupper() else s['name'], P['swallow'], None) for s in nigerian.SWALLOWS]
    rec += [(f['title'], P['found'] + (1 if i > 1 else 0), None) for i, f in enumerate(M.FOUNDATIONS)]
    out.append('<div class="grp">Recipes A–Z</div>')
    letter = ''
    for t, pg, loc in sorted(rec, key=lambda x: x[0].lower().lstrip('“')):
        L = t.lstrip('“')[0].upper()
        if L != letter:
            letter = L; out.append(f'<h4>{L}</h4>')
        out.append(f'<div>{e(t)}, <em>{pg}</em></div>')
    out.append('<div class="grp" style="margin-top:4mm">Topics</div>')
    for t, pgs in TOPICS:
        out.append(f'<div>{e(t)}, <em>{", ".join(str(p) for p in sorted(set(pgs)))}</em></div>')
    # cook by ingredient
    use = defaultdict(dict)
    for r in western.RECIPES + nigerian.RECIPES:
        for x in r['ing']:
            if x[0] == '#':
                continue
            low = x[0].lower()
            terms = [t for kw, t in NAME_TERM if kw in low] or [KEY_TERM.get(x[3])]
            for t in terms:
                if t and t not in SKIP:
                    use[t][r['id']] = r
    extra = {'Hibiscus (zobo)': [('Zobo', P['drinks'])], 'Tiger nuts': [('Kunu', P['drinks'])], 'Pineapple': [('Zobo', P['drinks'])],
             'Yam flour (elubo)': [('Amala', P['swallow'])], 'Garri': [('Eba', P['swallow'])], 'Maize (corn)': [('Roasted Corn & Coconut', P['snacks'])]}
    out.append('<div class="grp" style="margin-top:4mm">Cook by ingredient</div>')
    out.append('<div class="xs" style="text-indent:0;padding:0 0 1.4mm">Onions, garlic, salt, tomatoes, peppers, oils and stock are used throughout and are not listed.</div>')
    items = {t: sorted(((r['title'], P[k]) for k, r in rs.items()), key=lambda z: z[1]) for t, rs in use.items()}
    for t, lst in extra.items():
        items[t] = items.get(t, []) + lst
    for t in sorted(items, key=lambda s: s.lower().lstrip('“')):
        lst = items[t]
        out.append(f'<div><b>{e(t)}</b>: ' + '; '.join(f'{e(a)} <em>{p}</em>' for a, p in lst) + '</div>')
    return out


def index():
    ents = ''.join(_index_entries())
    left = (f'<section class="page even x"><div class="pad">' + header('Reference', 'Index') +
            f'<div class="idx flow" id="idx1" data-next="idx2" style="height:206mm">{ents}</div></div>{folio(116, "Index")}</section>')
    right = (f'<section class="page odd x"><div class="pad"><div class="idx" id="idx2" style="height:254mm;column-fill:balance"></div></div>'
             f'{folio(117, "Index")}</section>')
    return left + right


# ── 118 about the author ─────────────────────────────────────────────────
def about():
    paras = ''.join(f'<p>{p}</p>' for p in M.ABOUT)
    inner = (f'<div class="g2" style="grid-template-columns:62mm 1fr;gap:10mm;margin-top:8mm">'
             f'<div><img class="coh" src="../../assets/misc/coh_cover.jpg" style="width:62mm"></div>'
             f'<div class="about">{header("About the author", e(M.AUTHOR))}{paras}</div></div>'
             f'<div class="balance" style="margin-top:9mm;background:{C["w_soft"]};border-color:{C["w"]}"><div class="kick" style="color:{C["w"]};margin-bottom:1.6mm">Also by Stephen Wisdom</div>'
             f'<b class="pf" style="font-size:14pt">Commandments of Health</b><br>{e(M.COH_BLURB)}</div>'
             f'<div style="margin-top:12mm;display:flex;justify-content:center">{emblem(30, 13)}</div>'
             f'<div class="pf it" style="text-align:center;margin-top:5mm;font-size:13pt;color:{C["forest"]}">“{e(M.BACK["quote"][0])}”</div>')
    return f'<section class="page even x"><div class="pad fill">{inner}</div>{folio(118, "About the Author")}</section>'


# ── 119 sources & credits ────────────────────────────────────────────────
def photo_uses(cover_keys=(), extra=()):
    uses = defaultdict(set)
    for r in western.RECIPES + nigerian.RECIPES:
        k = r.get('photo')
        if k and photos.have(k):
            uses[k].add(P[r['id']])
            uses[k].add(6 if r['id'].startswith('w_') else 7)
    for k in cover_keys:
        if k and photos.have(k):
            uses[k].add(1)
    for k, pg in extra:
        if photos.have(k):
            uses[k].add(pg)
    return uses


def credits(cover_keys=('w_shakshuka',)):
    divw = ['w_shakshuka', 'w_pancakes', 'w_salad', 'w_pizza', 'w_beefstew']
    divn = ['n_akara', 'n_egusi', 'n_jollof', 'n_suya', 'n_moimoi']
    extra = [(k, P['partone']) for k in divw] + [(k, P['parttwo']) for k in divn] + [('w_shakshuka', P['howto']),
             ('x_market', P['shopN']), ('n_swallow', P['swallow']), ('n_swallow', 7), ('n_drinks', P['drinks'])]
    uses = photo_uses(cover_keys, extra)
    names = {r['photo']: r['title'] for r in western.RECIPES + nigerian.RECIPES if r.get('photo')}
    names.update({'x_market': 'Market', 'n_swallow': 'Swallows', 'n_drinks': 'Zobo'})
    rows = []
    lics = {}
    for k, pgs in sorted(uses.items(), key=lambda kv: min(kv[1])):
        c = CREDITS.get(k)
        if not c:
            continue
        lic = LIC.get(c['license'], c['license'].upper()) + (f" {c['license_version']}" if c.get('license_version') and c['license'] not in ('cc0', 'pdm') else '')
        lics[lic] = c.get('license_url') or ''
        src = (c.get('foreign_landing_url') or '').replace('https://', '').replace('http://', '').replace('www.', '')
        title = (c.get('title') or 'Untitled').strip()
        if c.get('source') == 'wikimedia' and (c.get('id') or '').startswith('File:'):
            # the file name is the address: commons.wikimedia.org/wiki/File:<name> (explained in the note above)
            title, src = c['id'][5:].replace('_', ' '), 'Wikimedia Commons'
        pages = ', '.join(str(p) for p in sorted(pgs))
        rows.append(f'<div><b>{e(names.get(k, k))}</b> (p. {pages}): “{e(title)}” by {e(c.get("creator") or "unknown")}, {lic}. {e(src)}</div>')
    lic_note = ' · '.join(f'{e(l)}: {e(u.replace("https://", ""))}' for l, u in sorted(lics.items()) if u)
    srcs = ''.join(f'<div><b>{e(t)}.</b> {e(x)}</div>' for t, x in M.SOURCES)
    inner = (header('Reference', 'Sources &amp; Photo Credits')
             + f'<div class="h3">Sources</div><div class="srcs" style="columns:2;column-gap:7mm">{srcs}</div>'
             + f'<div class="h3" style="margin-top:5mm">Photo credits</div>'
             + f'<div class="xs" style="margin-bottom:2.4mm">Every dish photograph is by the photographer named and is used under the Creative Commons licence shown. '
               f'Photos were cropped, resized and colour-adjusted for print; adaptations of ShareAlike (BY-SA) photos are shared under the same licence. '
               f'Wikimedia Commons photos are found at commons.wikimedia.org/wiki/File: followed by the file name in quotes. '
               f'Licences: {lic_note}. All drawings, icons and patterns are original to this book.</div>'
             + f'<div class="cred">{"".join(rows)}</div>')
    return f'<section class="page odd x"><div class="pad fill">{inner}</div>{folio(119, "Sources & Credits")}</section>'


# ── 120 back cover ───────────────────────────────────────────────────────
def back_cover():
    B = M.BACK
    pts = ''.join(f'<li>{e(p)}</li>' for p in B['points'])
    dishes = [('w_pancakes', 'Banana Pancakes'), ('n_egusi', 'Egusi Soup'), ('w_roastchk', 'Roast Chicken'), ('n_suya', 'Beef Suya'),
              ('n_akara', 'Akara'), ('w_minestrone', 'Minestrone'), ('n_porridge', 'Beans & Plantain'), ('w_pizza', 'Whole-Wheat Pizza')]
    grid = ''.join(f'<figure><i style="background-image:url({photos.square(k, 0.86, size=700, tag="bk")})"></i><figcaption>{e(t)}</figcaption></figure>'
                   for k, t in dishes if photos.have(k))
    return (f'<section class="page even bk"><div class="in">'
            f'<div style="display:flex;justify-content:center">{emblem(24, 11)}</div>'
            f'<div class="bl">{e(B["blurb"])}</div>'
            f'<div class="grid">{grid}</div><ul>{pts}</ul>'
            f'<q>{e(B["quote"][0])}</q><div class="qs">{e(B["quote"][1])}</div></div>'
            f'<div class="band2"><i style="background-image:{gingham(C["w"], 0.26, 30)}"></i><i style="background-image:{adire(C["indigo"], C["indigo_soft"], 54)}"></i></div>'
            f'<div class="au">{e(M.AUTHOR.upper())}<small>From the author of <em>Commandments of Health</em></small></div></section>')
