"""Pages inside the two parts that are not recipe spreads: condiments, the swallow guide, drinks and snacks."""
import nigerian
import photos
import western
import matter as M
from icons import ICON, blob
from illus import panel, place
from nutrients import per_serving
from pagemap import P
from recipe_pages import credit_line, band, ing_icon
from schema import V
from theme import C, gingham, adire, mi, folio
from front import e, side
from guides import header, ico


# ── 62 condiments ────────────────────────────────────────────────────────
COND_V = [V('pan', 'tomato_paste', 'honey', fill='tomato', heat=1, act='simmer', t='5 min'),
          V('bowl', 'yogurt', 'garlic', 'lemon', fill='milk', act='stir', t='10 min'),
          V('mortar', 'herbs', 'peanuts', 'garlic', fill='green_sauce', act='pound'),
          V('jar', 'salt', 'herbs', 'garlic', fill='flour', act='shake')]


def condiments():
    cards = ''
    for i, c in enumerate(western.CONDIMENTS):
        ing = ''.join(f'<li>{e(x.strip())}</li>' for x in c['ing'].split('·'))
        cards += (f'<div class="card"><div class="top"><div class="pic">{panel(COND_V[i], 620 + i)}</div><div><h3>{e(c["title"])}</h3>'
                  f'<div class="mk2">Makes {e(c["makes"])}</div><ul>{ing}</ul></div></div>'
                  f'<p>{e(c["method"])}</p><p class="why"><b>Why make it:</b> {e(c["why"])}</p></div>')
    inner = (header('Part One · Extras', 'Condiments Without the Syrup', e(M.CONDIMENTS_INTRO))
             + f'<div class="cond">{cards}</div>')
    return f'<section class="page even w">{band("w")}<div class="pad fill" style="top:13mm">{inner}</div>{folio(62, "Part One · The Western Kitchen")}</section>'


# ── 72-73 the swallow guide ──────────────────────────────────────────────
SW_V = [V('mortar', 'yam', fill='yam_mash', act='pound'), V('pot', 'flour', fill='amala', heat=1, act='stir', t='3 min'),
        V('bowl', 'flour', fill='eba', act='stir'), V('pot', 'rice', fill='tuwo', heat=1, act='mash', t='25 min'),
        V('pot', 'flour', fill='plantain_dough', heat=1, act='stir', t='5 min'), V('pot', 'oats', fill='oat_dough', heat=1, act='stir', t='5 min')]
SW_COL = ['#F6EED8', '#5E4436', '#F1DFA8', '#F7F2E6', '#9A8466', '#DCC9A0']


def _sw_art():
    """six swallows on leaf plates across an adire cloth (used when there is no swallow photo)"""
    s = (f'<svg class="ill" viewBox="0 0 210 100" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">'
         f'<defs><filter id="swsh"><feDropShadow dx=".4" dy="1" stdDeviation=".9" flood-opacity=".35"/></filter></defs>')
    for i, sw in enumerate(nigerian.SWALLOWS):
        cx = 22 + i * 33.2; cy = 48 + (8 if i % 2 else -6)
        s += (f'<g filter="url(#swsh)"><ellipse cx="{cx}" cy="{cy + 6}" rx="16" ry="12" fill="#4E8A3A"/></g>'
              f'<path d="M{cx - 15},{cy + 6} Q{cx},{cy + 1} {cx + 15},{cy + 6}" stroke="#ffffff66" stroke-width=".6" fill="none"/>'
              f'<g filter="url(#swsh)">{blob(cx, cy + 2, 9.5, SW_COL[i], n=8, j=0.06, seed=i + 2)}</g>'
              f'<ellipse cx="{cx - 3}" cy="{cy - 2}" rx="3.5" ry="2" fill="#ffffff" opacity=".35"/>'
              f'<rect x="{cx - 15}" y="{cy + 21}" width="30" height="6.4" rx="3.2" fill="{C["cream"]}"/>'
              f'<text x="{cx}" y="{cy + 25.6}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="3.1" fill="{C["n_deep"]}">{e(sw["name"].upper())}</text>')
    return s + '</svg>'


def swallow_guide():
    sws = nigerian.SWALLOWS
    data = []
    for s in sws:
        b = s['base']
        n = per_serving([(b[0], b[1], '', b[2])], 1)
        data.append((s, n))
    kmax = max(n['kcal'] for _, n in data); fmax = max(n['fiber'] for _, n in data)
    rows = ''.join(
        f'<div class="row"><b>{e(s["name"])}</b>'
        f'<div class="bar2"><i style="width:{100 * n["kcal"] / kmax:.0f}%;background:{C["n"]};opacity:.85"></i></div><span class="v">{n["kcal"]} kcal</span>'
        f'<div class="bar2"><i style="width:{100 * n["fiber"] / fmax:.0f}%;background:{C["health"]}"></i></div><span class="v">{n["fiber"]:.0f} g</span></div>'
        for s, n in data)
    if photos.have('n_swallow'):
        hero = (f'<div class="photo" style="position:absolute;left:0;top:0;width:210mm;height:100mm;background-image:url({photos.prepare("n_swallow", 2.1, "hero")})">'
                f'<div class="credit">{credit_line("n_swallow")}</div></div>')
    else:
        hero = f'<div style="position:absolute;left:0;top:0;width:210mm;height:100mm;overflow:hidden;background-image:{adire(C["indigo"], C["indigo_soft"], 70)}">{_sw_art()}</div>'
    portions = ', '.join(f'{s["base"][1]} g {s["base"][0].lower()}' for s in sws[:2])
    left = (f'<section class="page even n">{hero}<div class="pad fill" style="top:107mm">'
            + header('Part Two · Extras', 'The Swallow Guide', e(M.SWALLOW_INTRO))
            + f'<div class="chart"><div class="row hd"><span>Per portion</span><span>Energy</span><span></span><span>Fibre</span><span></span></div>{rows}</div>'
            + f'<div class="xs" style="margin-top:2.4mm">One portion = {sws[0]["base"][1]} g fresh yam, or {sws[1]["base"][1]} g dry flour or grain '
              f'({sws[5]["base"][1]} g for oats). Calculated from USDA and FAO/INFOODS food tables. A fist-sized ball is about one portion.</div>'
            + f'</div>{folio(72, "Part Two · The Nigerian Kitchen")}</section>')
    cards = ''.join(
        f'<div class="card">{panel(SW_V[i], 720 + i)}<h3>{e(s["name"])}<small>{e(s["local"])}</small></h3>'
        f'<p>{e(s["how"])}</p><div class="nt">{e(s["note"])}</div></div>' for i, s in enumerate(sws))
    right = (f'<section class="page odd n">{band("n")}<div class="pad fill" style="top:13mm">'
             f'<div class="h3">Six swallows, step by step</div><div class="swc g3">{cards}</div>'
             f'<div class="soft sm" style="margin-top:4.4mm"><b>The healthy plate:</b> a fist-sized ball of swallow, a big bowl of soup full of greens, '
             f'and a piece of fish, meat or egg. Choose the whole-yam, plantain or oat swallows more often than garri.</div>'
             f'</div>{folio(73, "The Swallow Guide")}</section>')
    return left + right


# ── 110 drinks ───────────────────────────────────────────────────────────
def drink_nut(d):
    n = per_serving([x for x in d['ing'] if x[0] != '#'], d['serves'])
    if d['id'] == 'kunu':
        n['fiber'] = 2   # most of the tiger-nut fibre stays behind in the straining cloth
    return n


def drinks():
    secs = ''
    for d in nigerian.DRINKS:
        rows = [x for x in d['ing'] if x[0] != '#']
        n = drink_nut(d)
        if photos.have(d.get('photo')) and d['id'] == 'zobo':
            img = f'<div class="photo" style="height:42mm;border-radius:2.4mm;background-image:url({photos.square(d["photo"], 0.9, size=600, tag="dr")})"></div>'
        else:
            img = panel(d['steps'][-1][1] | {'t': None}, 1100 + len(secs))
        ing = ''.join(f'<li>{ing_icon(x[0], x[3])}<b>{e(x[2])}</b><span>{e(x[0])}</span></li>' for x in rows)
        st = ''.join(f'<div class="st"><div class="no">{i + 1}</div>{panel(v, 1110 + i + (10 if d["id"] == "kunu" else 0))}<p>{e(t)}</p></div>'
                     for i, (t, v) in enumerate(d['steps']))
        secs += (f'<div class="drink"><div>{img}<ul style="margin-top:3mm">{ing}</ul></div><div><h2>{e(d["title"])}</h2><div class="sub">{e(d["local"])}</div>'
                 f'<div class="stps">{st}</div><div class="why"><div class="box hb" style="grid-row:auto"><h4>{mi("heart", C["health"])}Why drink it</h4>{e(d["why"])}</div>'
                 f'<div class="kc"><b>{n["kcal"]}</b><span>kcal / glass</span><br><span>makes {d["serves"]} glasses</span></div></div></div></div>')
    inner = header('Part Two · Extras', 'Drinks: Zobo &amp; Kunu', e(M.DRINKS_INTRO)) + secs
    return f'<section class="page even n"><div class="pad fill">{inner}</div>{folio(110, "Part Two · The Nigerian Kitchen")}</section>'


# ── 111 snacks ───────────────────────────────────────────────────────────
def _chips(cx, cy):
    s = ''
    for i, (dx, dy, r) in enumerate([(-14, 4, 7), (-4, -4, 7.5), (8, 3, 7), (18, -5, 6.5), (2, 10, 6.8), (-18, -6, 6.2), (16, 9, 6)]):
        s += (f'<ellipse class="o" cx="{cx + dx}" cy="{cy + dy}" rx="{r}" ry="{r * .82}" fill="#EBC15A" transform="rotate({i * 23} {cx + dx} {cy + dy})"/>'
              f'<ellipse cx="{cx + dx}" cy="{cy + dy}" rx="{r * .55}" ry="{r * .42}" fill="#F3D57E"/>')
    return s


SNACK_ART = [
    lambda: place('plantain', 92, 42, 72, -20) + place('peanuts', 150, 46, 52) + place('peanuts', 172, 34, 40, 30),
    lambda: _chips(108, 44) + _chips(150, 40) + place('plantain', 70, 42, 50, 25),
    lambda: place('corn', 90, 40, 70, -30) + place('corn', 114, 46, 66, -10) + place('coconut', 162, 44, 56),
    lambda: place('papaya', 72, 44, 58, -10) + place('pineapple', 118, 38, 64) + place('banana', 160, 46, 52, 15) + place('lemon', 188, 50, 28),
]


def snacks():
    cards = ''
    for i, s in enumerate(nigerian.SNACKS):
        bg = [C['n_soft'], C['gmo_soft'], C['w_soft'], '#E5F1E8'][i]
        art = (f'<svg class="ill" viewBox="0 0 240 80" preserveAspectRatio="xMidYMid meet">'
               f'<ellipse cx="120" cy="50" rx="92" ry="22" fill="#FFFDF8" stroke="#E2D9C8" stroke-width="1.2"/>{SNACK_ART[i]()}</svg>')
        cards += (f'<div class="card"><div class="art" style="background:{bg}">{art}</div><div class="bd">'
                  f'<h3>{e(s["title"])}<small>{s["kcal"]} kcal</small></h3><div class="sub">{e(s["local"])}</div>'
                  f'<p>{e(s["how"])}</p><p class="why">{e(s["why"])}</p></div></div>')
    inner = (header('Part Two · Extras', 'Snacks', e(M.SNACKS_INTRO) + ' Each one is a whole food you can buy at any market, with nothing added from a factory.')
             + f'<div class="snk">{cards}</div>'
             + f'<div class="soft sm" style="margin-top:5mm"><b>Kcal</b> are per snack portion: one plantain with a handful of groundnuts; one plantain of chips; one cob with a few slices (about 60 g) of coconut; a bowl of fruit.</div>')
    return f'<section class="page odd n">{band("n")}<div class="pad fill" style="top:13mm">{inner}</div>{folio(111, "Part Two · The Nigerian Kitchen")}</section>'
