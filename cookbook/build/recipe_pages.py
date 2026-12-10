"""The two-page recipe spread: photo + ingredients + nutrition (left), illustrated steps + benefits (right)."""
import html
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'data'))
from nutrients import per_serving
from illus import panel, place
from icons import ICON
import photos
from theme import C, gingham, adire, mi, folio, eq

DV = dict(protein=50, carbs=275, fat=78, fiber=28)   # FDA daily values, 2,000 kcal diet
CREDITS = {}
_cf = os.path.join(HERE, '..', 'assets', 'photos', 'credits.json')
if os.path.exists(_cf):
    CREDITS = json.load(open(_cf))

LIC = {'by': 'CC BY', 'by-sa': 'CC BY-SA', 'cc0': 'CC0', 'pdm': 'Public domain'}


def e(s):
    return html.escape(str(s), quote=False)


def credit_line(key):
    c = CREDITS.get(key)
    if not c:
        return ''
    lic = LIC.get(c['license'], c['license'].upper()) + (f" {c['license_version']}" if c.get('license_version') and c['license'] not in ('cc0', 'pdm') else '')
    who = c.get('creator') or 'unknown'
    return f'Photo: {e(who)} · {lic} · see Photo Credits'


def mins(m):
    if not m:
        return '—'
    if m < 60:
        return f'{m} min'
    h, r = divmod(m, 60)
    return f'{h} h' + (f' {r} min' if r else '')


def band(part):
    pat = gingham(C['w'], 0.22, 14) if part == 'w' else adire(C['indigo'], C['indigo_soft'], 34)
    return f'<div class="band" style="background-image:{pat}"></div>'


def art_hero(r, part):
    """fallback when no photo: the finished dish drawn top-down on the kitchen's own cloth, ingredients around it"""
    from dishart import flatlay
    pat = gingham(C['w'], 0.2, 30) if part == 'w' else adire(C['indigo'], C['indigo_soft'], 60)
    icons, seen = [], set()
    for x in r['ing']:
        if x[0] == '#':
            continue
        n = icon_name(x[0], x[3])
        if n and n not in seen and n not in ('water', 'salt', 'spice', 'stock', 'yeast', 'oil'):
            seen.add(n); icons.append(n)
    fill = None
    for _, v in reversed(r['steps']):
        if v.get('fill'):
            fill = v['fill']; break
    return f'<div class="hero art" style="background-image:{pat}">{flatlay(r, icons, fill, seed=sum(map(ord, r["id"])))}'


KEY_ICON = {
 'ww_flour': 'flour', 'ww_pasta': 'pasta', 'egg_noodles': 'noodles', 'brown_rice': 'rice', 'ofada': 'rice', 'millet': 'seeds', 'ogi': 'batter',
 'garri': 'flour', 'yam_flour': 'flour', 'plantain_flour': 'flour', 'bread_ww': 'loaf', 'breadcrumbs': 'flour', 'cornmeal': 'flour',
 'lentils_red': 'lentils', 'beans_dry': 'beans', 'kidney_dry': 'beans', 'kidney_cooked': 'beans', 'navy_dry': 'beans', 'chia': 'seeds',
 'baobab_leaf': 'baobab', 'greens': 'ugu', 'hot_pepper': 'chili', 'cheddar': 'cheese', 'mozzarella': 'cheese', 'parmesan': 'cheese',
 'feta': 'cheese', 'chicken_lean': 'chicken', 'beef_lean': 'beef', 'beef_mince': 'mince', 'goat': 'beef', 'white_fish': 'fish',
 'mackerel': 'fish', 'sardines': 'fish', 'olive_oil': 'oil', 'groundnut_oil': 'oil', 'molasses': 'honey', 'palm_oil': 'palm_oil',
}
NAME_ICON = [('cinnamon', 'cinnamon'), ('scent leaf', 'scent_leaf'), ('nchanwu', 'scent_leaf'), ('bitter', 'bitterleaf'), ('ugu', 'ugu'),
             ('waterleaf', 'waterleaf'), ('ewedu', 'ewedu'), ('tatashe', 'bell_pepper'), ('red bell', 'bell_pepper'), ('green bell', 'green_pepper'),
             ('green pepper', 'green_pepper'), ('scotch bonnet', 'chili'), ('rodo', 'chili'), ('atarugu', 'chili'), ('lime', 'lemon'),
             ('thyme', 'herbs'), ('parsley', 'herbs'), ('basil', 'herbs'), ('bay lea', 'herbs'), ('coriander', 'herbs'), ('herb', 'herbs'),
             ('uziza', 'herbs'), ('curry', 'spice'), ('paprika', 'spice'), ('cumin', 'spice'), ('pepper soup spice', 'spice'), ('yaji', 'yaji'),
             ('suya', 'yaji'), ('ginger', 'ginger'), ('garlic', 'garlic'), ('pumpkin', 'pumpkin'), ('mustard', 'mustard'), ('stock', 'stock'),
             ('water', 'water'), ('yeast', 'yeast'), ('coconut milk', 'coconut_milk'), ('periwinkle', None), ('vinegar', None), ('baking', None),
             ('cocoa', None), ('leaves (uma)', 'leaf_none'), ('ramekin', 'leaf_none'), ('foil', 'leaf_none'), ('skewer', None)]


def icon_name(name, key):
    low = name.lower()
    ic = None
    for kw, nm in NAME_ICON:
        if kw in low:
            ic = nm
            break
    else:
        ic = KEY_ICON.get(key, key)
    from icons import _ICONS
    if not ic or ic == 'leaf_none' or ic not in _ICONS:
        return None
    return ic


def ing_icon(name, key):
    ic = icon_name(name, key)
    return f'<svg class="ico" viewBox="0 0 100 100">{ICON(ic)}</svg>' if ic else ''


SCENE_EQ = [('pot', 'pot', 'Large pot'), ('steam', 'steam', 'Steamer or rack'), ('pan', 'pan', 'Frying pan'), ('bowl', 'bowl', 'Bowl'),
            ('board', 'knife', 'Board & knife'), ('blender', 'blender', 'Blender'), ('mortar', 'mortar', 'Mortar & pestle'),
            ('sieve', 'sieve', 'Sieve'), ('tray', 'tray', 'Baking dish'), ('oven', 'oven', 'Oven'), ('grill', 'grill', 'Grill'),
            ('jar', 'jar', 'Jar with lid'), ('glass', 'glass', 'Glasses'), ('leaf', 'leaf', 'Leaves or cups')]
ACT_EQ = [('whisk', 'whisk', 'Whisk'), ('stir', 'spoon', 'Wooden spoon'), ('mix', 'spoon', 'Wooden spoon'), ('mash', 'masher', 'Masher or fork'),
          ('roll', 'pin', 'Rolling pin or bottle'), ('skewer', 'skewer', 'Skewers'), ('shred', 'fork', 'Two forks')]


def equipment(r):
    scenes = [v['s'] for _, v in r['steps']]
    acts = [v.get('act') for _, v in r['steps']]
    out = []
    for sc, ic, lab in SCENE_EQ:
        if sc in scenes:
            if sc == 'pot' and any(v['s'] == 'pot' and v.get('lid') for _, v in r['steps']):
                lab = 'Pot with lid'
            if sc == 'blender' and r['id'].startswith('n_'):
                lab = 'Blender or grinding stone'
            out.append((ic, lab))
    for a, ic, lab in ACT_EQ:
        if a in acts and lab not in [l for _, l in out]:
            out.append((ic, lab))
    return ''.join(f'<span>{eq(ic)}{lab}</span>' for ic, lab in out)


def nutrition(r):
    rows = [x for x in r['ing'] if x[0] != '#']
    n = per_serving(rows, r['serves'])
    if r.get('nut_override'):
        n.update(r['nut_override'])
    return n


def left_page(r, num, part, pno, label):
    n = nutrition(r)
    key = r.get('photo')
    if key and photos.have(key):
        src = photos.prepare(key, 210 / 116, 'hero')
        hero = f'<div class="hero" style="background-image:url({src})">'
        cred = credit_line(key)
    else:
        hero = art_hero(r, part)
        cred = ''
    hero += (f'<div class="num"><small>Recipe</small><span>{num}</span></div>'
             f'<div class="cat">{e(r["cat"])}</div>' + (f'<div class="credit">{cred}</div>' if cred else '') + '</div>')

    cost = ''.join(f'<i class="{"f" if i < r["cost"] else ""}"></i>' for i in range(3))
    cost_lab = {1: 'Very low', 2: 'Low', 3: 'Moderate'}[r['cost']]
    cook = mins(r['cook'])
    if r.get('extra'):
        cook += f' <span style="font-weight:400;font-size:7.4pt">{e(r["extra"])}</span>'
    meta = (f'<div class="meta">'
            f'<div>{mi("serves")}<span><small>Serves</small><b>{e(r["serves"])}{" " + e(r["yields"]) if r.get("yields") else ""}</b></span></div>'
            f'<div>{mi("prep")}<span><small>Prep</small><b>{mins(r["prep"])}</b></span></div>'
            f'<div style="flex:1.5">{mi("cook")}<span><small>Cook</small><b>{cook}</b></span></div>'
            f'<div>{mi("cost")}<span><small>Cost</small><b class="coins">{cost}</b> <span style="font-size:7.4pt">{cost_lab}</span></span></div>'
            f'<div>{mi("level")}<span><small>Level</small><b>{e(r["level"])}</b></span></div></div>')

    trs = []
    for x in r['ing']:
        if x[0] == '#':
            trs.append(f'<tr class="h"><td colspan="3">{e(x[1])}</td></tr>')
        else:
            trs.append(f'<tr><td class="i">{ing_icon(x[0], x[3])}</td><td class="m">{e(x[2])}</td><td>{e(x[0])}</td></tr>')
    note = ''
    if r.get('ing_note'):
        note = f'<div class="note">{e(r["ing_note"])}</div>'

    bars = ''
    for k, lab in (('protein', 'Protein'), ('carbs', 'Carbs'), ('fat', 'Fat'), ('fiber', 'Fibre')):
        g = int(n[k]); pct = round(100 * g / DV[k])
        bars += (f'<div class="bar"><span>{lab}</span><span class="t"><i style="width:{min(100, pct)}%"></i></span>'
                 f'<em>{g} g <small>{pct}%</small></em></div>')
    chips = ''.join(f'<span class="chip">{e(c.strip())}</span>' for c in r['rich'].split('·'))
    nut = (f'<div class="nut"><h3>Per serving</h3>'
           f'<div class="kcal"><b>{n["kcal"]}</b><span>kcal<br>per serving</span></div>{bars}'
           f'<div class="dvnote">% = share of the daily value on a 2,000 kcal diet. Calculated estimate.</div>'
           f'<div class="rich"><span class="lab">Rich in</span>{chips}</div>'
           f'<div class="servew"><span class="lab">Serve with</span><br>{e(r["serve"])}</div></div>')

    body = (f'<div class="rl grow" data-kmax="1.22"><h1>{e(r["title"])}</h1>'
            + (f'<div class="sub">{e(r["local"])}</div>' if r.get('local') else '<div style="height:2.4mm"></div>')
            + f'<div class="intro">{e(r["intro"])}</div>{meta}'
            f'<div class="cols"><div class="ingr"><h3>Ingredients</h3><table>{"".join(trs)}</table>{note}</div>{nut}</div></div>')
    compact = ' compact' if len(r['ing']) > 12 else ''
    return f'<section class="page even {part}{compact}">{hero}{body}{folio(pno, label)}</section>'


def right_page(r, num, part, pno, label, wisdom=None):
    steps = ''
    for i, (txt, v) in enumerate(r['steps']):
        steps += f'<div class="step"><div class="no">{i+1}</div>{panel(v, seed=num * 10 + i)}<p>{e(txt)}</p></div>'
    ben = ''.join(f'<li>{e(b)}</li>' for b in r['benefits'])
    boxes = (f'<div class="boxes">'
             f'<div class="box hb"><h4>{mi("heart", C["health"])}Health benefits</h4><ul>{ben}</ul></div>'
             f'<div class="box gm"><h4>{mi("seed", C["gmo"])}Non-GMO check</h4>{e(r["nongmo"])}</div>'
             f'<div class="box bu"><h4>{mi("coin", C["budget"])}Budget swap</h4>{e(r["budget"])}</div></div>'
             f'<div class="duo" style="grid-template-columns:1fr"><div class="box tp"><h4>{mi("bulb", C["tip"])}Cook\'s tip</h4>{e(r["tip"])}</div></div>')
    head = (f'<div class="head"><h2>{e(r["title"])}</h2><span class="lab">Step by step</span></div>'
            f'<div class="need opt"><span class="lab">You need</span>{equipment(r)}</div>')
    wis = f'<div class="wis"><q>{e(wisdom[0])}</q><span>{e(wisdom[1])}</span></div>' if wisdom else ''
    return (f'<section class="page odd {part}">{band(part)}<div class="rr grow" data-kmax="1.2">{head}<div class="steps">{steps}</div>{boxes}</div>'
            f'{wis}{folio(pno, label)}</section>')


def spread(r, num, part, pno, wisdom=None):
    label = 'Part One · The Western Kitchen' if part == 'w' else 'Part Two · The Nigerian Kitchen'
    return left_page(r, num, part, pno, label) + right_page(r, num, part, pno + 1, r['title'], wisdom)
