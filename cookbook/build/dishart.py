"""Top-down 'flat-lay' illustration of a finished dish, used as the hero when a recipe has no photograph.
Coordinates are millimetres in a 210 x 116 box (the hero size)."""
import math
import random

from icons import ICON, blob
from illus import FILLS, place

INK = '#2B2118'


def shade(h, f):
    """lighten (f>0) or darken (f<0) a #rrggbb colour"""
    h = h.lstrip('#')
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    if f >= 0:
        r, g, b = (int(c + (255 - c) * f) for c in (r, g, b))
    else:
        r, g, b = (int(c * (1 + f)) for c in (r, g, b))
    return f'#{r:02x}{g:02x}{b:02x}'


def _pts(rnd, cx, cy, r, n, margin=0.0):
    for _ in range(n):
        a = rnd.uniform(0, 2 * math.pi)
        d = (r - margin) * math.sqrt(rnd.random())
        yield cx + d * math.cos(a), cy + d * math.sin(a), rnd


def texture(kind, cx, cy, r, base, seed=1):
    rnd = random.Random(seed)
    s = ''
    if kind == 'grains':
        tones = [shade(base, .18), shade(base, .32), base, shade(base, -.08), shade(base, .45)]
        for x, y, _ in _pts(rnd, cx, cy, r, int(r * r * 0.62)):
            s += (f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="1.45" ry=".55" fill="{rnd.choice(tones)}" stroke="{shade(base, -.3)}" stroke-width=".1" '
                  f'transform="rotate({rnd.randint(0, 179)} {x:.1f} {y:.1f})"/>')
    elif kind in ('beans', 'nuts'):
        tones = [shade(base, -.15), shade(base, -.3), shade(base, .1)]
        for x, y, _ in _pts(rnd, cx, cy, r, int(r * r * 0.12)):
            s += (f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="2.1" ry="1.35" fill="{rnd.choice(tones)}" stroke="{shade(base, -.45)}" stroke-width=".15" '
                  f'transform="rotate({rnd.randint(0, 179)} {x:.1f} {y:.1f})"/>')
    elif kind == 'leaves':
        greens = ['#3E7A2E', '#4E8A3A', '#2E5E25', '#5C9A44']
        for x, y, _ in _pts(rnd, cx, cy, r, int(r * r * 0.05), 2):
            a = rnd.randint(0, 179); l = rnd.uniform(4, 7)
            s += (f'<g transform="translate({x:.1f},{y:.1f}) rotate({a})"><path d="M{-l/2:.1f},0 Q0,{-l*.42:.1f} {l/2:.1f},0 Q0,{l*.42:.1f} {-l/2:.1f},0Z" '
                  f'fill="{rnd.choice(greens)}" stroke="#23461B" stroke-width=".15"/></g>')
    elif kind == 'lumps':
        for i, (x, y, _) in enumerate(_pts(rnd, cx, cy, r, int(r * r * 0.03), 3)):
            s += blob(x, y, rnd.uniform(1.6, 2.8), shade(base, .35), n=6, j=.25, seed=i, cls='')
    elif kind == 'okra':
        for x, y, _ in _pts(rnd, cx, cy, r, int(r * r * 0.03), 2):
            rr = rnd.uniform(1.7, 2.4)
            s += (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rr:.1f}" fill="#9CCB6A" stroke="#3F6E25" stroke-width=".3"/>'
                  + ''.join(f'<circle cx="{x + rr*.5*math.cos(k*1.256):.1f}" cy="{y + rr*.5*math.sin(k*1.256):.1f}" r=".32" fill="#F4F1DC"/>' for k in range(5)))
    elif kind == 'swirl':
        d = ''
        for t in range(0, 900, 6):
            a = t / 60; rr = r * 0.9 * t / 900
            d += ('M' if t == 0 else 'L') + f'{cx + rr * math.cos(a):.1f},{cy + rr * math.sin(a):.1f} '
        s += f'<path d="{d}" stroke="{shade(base, .3)}" stroke-width="1" fill="none" opacity=".35"/>'
    elif kind in ('chunks', 'crumbs', 'egg_bits'):
        tones = [shade(base, -.2), shade(base, .25), '#8DBA5A', '#F2C744'] if kind == 'chunks' else [shade(base, -.25), shade(base, .3)]
        n = int(r * r * (0.04 if kind == 'chunks' else 0.12))
        for x, y, _ in _pts(rnd, cx, cy, r, n, 2):
            w = rnd.uniform(1.6, 3.2) if kind == 'chunks' else rnd.uniform(.5, 1.1)
            s += f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{w*.8:.1f}" rx="{w*.3:.1f}" fill="{rnd.choice(tones)}" transform="rotate({rnd.randint(0, 89)} {x:.1f} {y:.1f})"/>'
    # mottling and gloss for liquids
    if kind in ('sheen', 'swirl', 'leaves'):
        h = base.lstrip('#'); light = sum(int(h[i:i + 2], 16) for i in (0, 2, 4)) / 3 > 190
        for i, (x, y, _) in enumerate(_pts(rnd, cx, cy, r, 12, 5)):   # pale foods (pap, tuwo) only get a faint, warm mottle
            s += f'<g opacity="{".22" if light else ".28"}">{blob(x, y, rnd.uniform(2.5, 5.5), shade(base, -.1 if light else -.35), n=7, j=.3, seed=i + seed, cls="")}</g>'
        for x, y, _ in _pts(rnd, cx, cy, r, 7, 5):
            s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rnd.uniform(1.2, 2.6):.1f}" fill="none" stroke="#FFD36A" stroke-width=".5" opacity=".7"/>'
    if kind in ('sheen', 'leaves', 'lumps', 'okra', 'swirl', 'chunks', 'crumbs', 'egg_bits', None):
        for x, y, _ in _pts(rnd, cx, cy, r, 14, 4):
            s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rnd.uniform(.6, 1.6):.1f}" fill="#FFE08A" opacity=".55"/>'
        s += (f'<path d="M{cx - r * .62:.1f},{cy - r * .5:.1f} A{r * .8:.1f},{r * .8:.1f} 0 0 1 {cx + r * .1:.1f},{cy - r * .78:.1f}" '
              f'stroke="#fff" stroke-width="1.6" fill="none" opacity=".35" stroke-linecap="round"/>')
    return s


# ── toppings ─────────────────────────────────────────────────────────────
def meat(x, y, s=1, c='#7A3B22', seed=0):
    """a stewed chunk of meat: dark seared edge, lighter top, a fat seam and a highlight"""
    return (blob(x, y, 3.8 * s, shade(c, -.3), n=7, j=.22, seed=seed)
            + blob(x - .4 * s, y - .5 * s, 2.9 * s, c, n=7, j=.25, seed=seed + 2, cls='')
            + f'<path d="M{x - 2.2 * s:.1f},{y + .6 * s:.1f} q{1.6 * s:.1f},{-1.2 * s:.1f} {3.6 * s:.1f},{-.4 * s:.1f}" stroke="{shade(c, .4)}" stroke-width="{.5 * s:.2f}" fill="none" opacity=".8"/>'
            + f'<ellipse cx="{x - 1.2 * s:.1f}" cy="{y - 1.3 * s:.1f}" rx="{1.3 * s:.1f}" ry="{.6 * s:.1f}" fill="#fff" opacity=".3"/>')


def fish_steak(x, y, a=0, s=1):
    return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})"><path class="o" d="M-7,-4 Q0,-7 7,-4 Q9,0 7,4 Q0,7 -7,4 Q-9,0 -7,-4Z" fill="#F1D7B8"/>'
            f'<path d="M-6,-3.2 Q0,-6 6,-3.2" stroke="#9A6B4A" stroke-width="1" fill="none"/><circle cx="0" cy="0" r="1.2" fill="#E2BF96" stroke="#9A6B4A" stroke-width=".3"/></g>')


def egg_half(x, y, a=0, s=1):
    return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})"><ellipse class="o" cx="0" cy="0" rx="5.4" ry="4" fill="#FFFDF5"/>'
            f'<circle cx=".3" cy="0" r="2.3" fill="#F5B932"/></g>')


def dodo(x, y, a=0, s=1):
    return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})"><ellipse class="o" cx="0" cy="0" rx="5.2" ry="3" fill="#E89B3A"/>'
            f'<ellipse cx="0" cy="0" rx="3.8" ry="1.9" fill="#F4C25A"/></g>')


def onion_ring(x, y, r=3.4):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#C97BB0" stroke-width="1.1"/><circle cx="{x}" cy="{y}" r="{r - 1.1:.1f}" fill="none" stroke="#E6B4D6" stroke-width=".6"/>'


def tomato_slice(x, y, r=4):
    return (f'<circle class="o" cx="{x}" cy="{y}" r="{r}" fill="#D7402F"/><circle cx="{x}" cy="{y}" r="{r * .68:.1f}" fill="#F06A55"/>'
            + ''.join(f'<ellipse cx="{x + r*.4*math.cos(k*2.09):.1f}" cy="{y + r*.4*math.sin(k*2.09):.1f}" rx=".9" ry=".5" fill="#F7D35C"/>' for k in range(3)))


# ── vessels ──────────────────────────────────────────────────────────────
def bowl(cx, cy, r, band='#24386A'):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#FFFFFF" stroke="{INK}" stroke-width=".45" filter="url(#dsh)"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r - 1.4}" fill="none" stroke="{band}" stroke-width="1.6"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r * .86:.1f}" fill="#EFE9DE" stroke="#D8CFBF" stroke-width=".4"/>')


def plate(cx, cy, r):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#FFFFFF" stroke="{INK}" stroke-width=".45" filter="url(#dsh)"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r * .72:.1f}" fill="#FAF7F1" stroke="#E2D9C8" stroke-width=".5"/>')


def leaf_under(cx, cy, r):
    return (f'<g filter="url(#dsh)"><path d="M{cx - r * 1.25:.1f},{cy + 4} Q{cx - r * .3:.1f},{cy - r * 1.35:.1f} {cx + r * 1.25:.1f},{cy - 6} '
            f'Q{cx + r * .2:.1f},{cy + r * 1.3:.1f} {cx - r * 1.25:.1f},{cy + 4}Z" fill="#3F8A3A" stroke="#23461B" stroke-width=".5"/></g>'
            f'<path d="M{cx - r * 1.2:.1f},{cy + 3.6} Q{cx:.1f},{cy - 4} {cx + r * 1.2:.1f},{cy - 5.6}" stroke="#7FBF6A" stroke-width=".9" fill="none"/>'
            + ''.join(f'<path d="M{cx - r + k * r * .25:.1f},{cy + 2 - k * .9:.1f} l{3 + k % 2 * 2},{-r * .55:.1f}" stroke="#5FA650" stroke-width=".5"/>' for k in range(9)))


def depth(cx, cy, r, uid):
    """radial light so a surface reads as food in a bowl rather than a flat disc"""
    gid = f'dp_{uid}'
    return (f'<radialGradient id="{gid}" cx=".42" cy=".38" r=".64">'
            f'<stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>'
            f'<stop offset=".8" stop-color="#000" stop-opacity=".07"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></radialGradient>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{gid})"/>')


def food(cx, cy, r, fill, seed, uid='x', extra=''):
    base, kind = FILLS.get(fill, ('#C8702E', 'sheen'))
    cid = f'fc_{uid}_{seed}_{int(cx)}_{int(cy)}'
    return (f'<clipPath id="{cid}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>'
            f'<g clip-path="url(#{cid})"><circle cx="{cx}" cy="{cy}" r="{r}" fill="{base}"/>{texture(kind, cx, cy, r, base, seed)}{extra}'
            f'{depth(cx, cy, r, cid)}</g>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{shade(base, -.35)}" stroke-width=".5" opacity=".6"/>')


def oil(cx, cy, r, seed, n=9, col='#D8401A'):
    """pools of palm oil floating on a soup"""
    rnd = random.Random(seed * 31 + 7); s = ''
    for i, (x, y, _) in enumerate(_pts(rnd, cx, cy, r, n, 6)):
        rr = rnd.uniform(1.6, 4.6)
        s += (f'<g opacity=".6">{blob(x, y, rr, col, n=7, j=.3, seed=i + seed, cls="")}</g>'
              f'<ellipse cx="{x - rr * .28:.1f}" cy="{y - rr * .3:.1f}" rx="{rr * .38:.1f}" ry="{rr * .16:.1f}" fill="#FFD9A0" opacity=".75"/>')
    return s


def droplets(cx, cy, r, seed, n=18):
    """little rounds of fat on a clear broth"""
    rnd = random.Random(seed * 17 + 3); s = ''
    for x, y, _ in _pts(rnd, cx, cy, r, n, 5):
        s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rnd.uniform(.7, 2.2):.1f}" fill="#F6B04A" opacity=".5" stroke="#FFE0A0" stroke-width=".3"/>'
    return s


def leaf_bits(cx, cy, r, seed, n=9, greens=('#2E6B2E', '#3E7A2E', '#4E8A3A')):
    """torn green leaves (scent leaf, ugu) scattered on top"""
    rnd = random.Random(seed * 5 + 11); s = ''
    for x, y, _ in _pts(rnd, cx, cy, r, n, 6):
        l = rnd.uniform(3.5, 6); a = rnd.randint(0, 179)
        s += (f'<g transform="translate({x:.1f},{y:.1f}) rotate({a})"><path d="M{-l / 2:.1f},0 Q0,{-l * .5:.1f} {l / 2:.1f},0 Q0,{l * .5:.1f} {-l / 2:.1f},0Z" '
              f'fill="{rnd.choice(greens)}" stroke="#1F4218" stroke-width=".2"/><path d="M{-l / 2:.1f},0 H{l / 2:.1f}" stroke="#8FC46E" stroke-width=".25"/></g>')
    return s


SWALLOW = {'pounded_yam': '#F7F0DC', 'eba': '#E9C766', 'amala': '#6A4A3A', 'tuwo': '#F8F4EA', 'starch': '#F0D592', 'fufu': '#F3EEDF'}


def swallow_ball(x, y, r, kind, uid):
    """a smooth, hand-shaped mound of swallow with a fold where it was turned, soft light on top"""
    c = SWALLOW[kind]; gid = f'sw_{uid}'
    return (f'<radialGradient id="{gid}" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="{shade(c, .6)}"/>'
            f'<stop offset=".5" stop-color="{c}"/><stop offset="1" stop-color="{shade(c, -.26)}"/></radialGradient>'
            f'<g filter="url(#ish)">{blob(x, y, r, f"url(#{gid})", n=8, j=.09, seed=5)}</g>'
            f'<path d="M{x - r * .55:.1f},{y + r * .35:.1f} Q{x - r * .05:.1f},{y + r * .05:.1f} {x + r * .5:.1f},{y + r * .42:.1f}" '
            f'stroke="{shade(c, -.2)}" stroke-width=".6" fill="none" opacity=".8" stroke-linecap="round"/>'
            f'<ellipse cx="{x - r * .32:.1f}" cy="{y - r * .4:.1f}" rx="{r * .34:.1f}" ry="{r * .15:.1f}" fill="#fff" opacity=".6" '
            f'transform="rotate(-30 {x - r * .32:.1f} {y - r * .4:.1f})"/>')


def side_dish(kind, x, y, uid, r=18):
    """small plate beside the bowl: a mound of swallow on a piece of leaf, or boiled yam for pepper soup"""
    s = plate(x, y, r)
    if kind == 'yam':
        s += place('yam_slice', x - 4.5, y - 2, 17, -25) + place('yam_slice', x + 4.5, y + 3, 17, 20)
    else:
        lf = r * .78
        s += (f'<path d="M{x - lf:.1f},{y + 3:.1f} Q{x - lf * .2:.1f},{y - lf * 1.15:.1f} {x + lf:.1f},{y - 3:.1f} Q{x + lf * .2:.1f},{y + lf * 1.1:.1f} {x - lf:.1f},{y + 3:.1f}Z" '
              f'fill="#4E8A3A" stroke="#23461B" stroke-width=".4"/><path d="M{x - lf:.1f},{y + 3:.1f} Q{x:.1f},{y - 1:.1f} {x + lf:.1f},{y - 3:.1f}" stroke="#8FC46E" stroke-width=".5" fill="none"/>')
        s += swallow_ball(x - .4, y - .6, r * .6, kind, uid)
    return s


def spoon(x, y, a=0, s=1):
    return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})" filter="url(#ish)">'
            f'<rect x="3.5" y="-.9" width="20" height="1.8" rx=".9" fill="#C9CFD6" stroke="{INK}" stroke-width=".35"/>'
            f'<ellipse cx="0" cy="0" rx="5" ry="3.4" fill="#D9DEE4" stroke="{INK}" stroke-width=".35"/>'
            f'<ellipse cx="-.8" cy="-.8" rx="2.4" ry="1.2" fill="#fff" opacity=".7"/></g>')


def akara_ball(x, y, r, seed):
    """one bean fritter: crisp dark edge, golden top, little craters"""
    rnd = random.Random(seed * 7 + 1)
    s = blob(x, y, r, '#A2561B', n=9, j=.15, seed=seed)
    s += blob(x - r * .1, y - r * .14, r * .8, '#CB7E2E', n=8, j=.22, seed=seed + 3, cls='')
    s += blob(x - r * .22, y - r * .28, r * .45, '#E4A44C', n=7, j=.25, seed=seed + 5, cls='')
    for _ in range(7):
        a = rnd.uniform(0, 6.283); d = rnd.uniform(.1, .72) * r
        s += f'<circle cx="{x + d * math.cos(a):.1f}" cy="{y + d * math.sin(a):.1f}" r="{rnd.uniform(.35, .8):.2f}" fill="#7A3A10" opacity=".75"/>'
    return s


def akara_heap(cx, cy, n=16, r=6.8, spread=22, seed=4):
    rnd = random.Random(seed)
    pts = [(cx + spread * math.sqrt((i + .5) / n) * math.cos(i * 2.399) + rnd.uniform(-1, 1),
            cy + spread * .92 * math.sqrt((i + .5) / n) * math.sin(i * 2.399) + rnd.uniform(-1, 1)) for i in range(n)]
    return ''.join(akara_ball(x, y, r * rnd.uniform(.9, 1.1), i) for i, (x, y) in enumerate(sorted(pts, key=lambda p: p[1])))


def moimoi_round(x, y, r, seed, egg=True):
    """a moi moi turned out of its cup, seen from above, with egg or fish inside"""
    rnd = random.Random(seed)
    s = blob(x, y, r, '#C35E36', n=10, j=.04, seed=seed)
    s += f'<circle cx="{x - r * .05:.1f}" cy="{y - r * .07:.1f}" r="{r * .86:.1f}" fill="#E38556"/>'
    s += f'<circle cx="{x - r * .22:.1f}" cy="{y - r * .24:.1f}" r="{r * .5:.1f}" fill="#F0A07A" opacity=".55"/>'
    for _ in range(20):
        a = rnd.uniform(0, 6.283); d = rnd.uniform(0, .8) * r
        s += f'<circle cx="{x + d * math.cos(a):.1f}" cy="{y + d * math.sin(a):.1f}" r="{rnd.uniform(.25, .5):.2f}" fill="#A8361C" opacity=".8"/>'
    if egg:
        s += (f'<ellipse cx="{x + r * .15:.1f}" cy="{y + r * .1:.1f}" rx="{r * .42:.1f}" ry="{r * .33:.1f}" fill="#FFFDF5" stroke="#E2D2AE" stroke-width=".4"/>'
              f'<circle cx="{x + r * .18:.1f}" cy="{y + r * .1:.1f}" r="{r * .17:.1f}" fill="#F2B12E"/>')
    else:
        s += (f'<path d="M{x - r * .35:.1f},{y + r * .22:.1f} q{r * .3:.1f},{-r * .38:.1f} {r * .74:.1f},{-r * .06:.1f} q{-r * .2:.1f},{r * .32:.1f} {-r * .74:.1f},{r * .06:.1f}z" '
              f'fill="#DCCDB6" stroke="#8E7A62" stroke-width=".35"/>')
    s += (f'<path d="M{x - r * .75:.1f},{y - r * .35:.1f} A{r * .85:.1f},{r * .85:.1f} 0 0 1 {x - r * .1:.1f},{y - r * .82:.1f}" '
          f'stroke="#fff" stroke-width=".9" fill="none" opacity=".45" stroke-linecap="round"/>')
    return s


def yam_piece(x, y, w, a=0):
    """a thick half-round of peeled, boiled white yam"""
    h = w * .62
    return (f'<g transform="translate({x:.1f},{y:.1f}) rotate({a})">'
            f'<path class="o" d="M{-w / 2:.1f},{h / 2:.1f} L{-w / 2:.1f},{-h * .05:.1f} Q{-w / 2:.1f},{-h / 2:.1f} 0,{-h / 2:.1f} Q{w / 2:.1f},{-h / 2:.1f} {w / 2:.1f},{-h * .05:.1f} L{w / 2:.1f},{h / 2:.1f}Z" fill="#E9DDB8"/>'
            f'<path d="M{-w * .42:.1f},{h * .38:.1f} L{-w * .42:.1f},{-h * .02:.1f} Q{-w * .42:.1f},{-h * .4:.1f} 0,{-h * .4:.1f} Q{w * .42:.1f},{-h * .4:.1f} {w * .42:.1f},{-h * .02:.1f} L{w * .42:.1f},{h * .38:.1f}Z" fill="#F8F2DE"/>'
            f'<ellipse cx="{-w * .12:.1f}" cy="{-h * .12:.1f}" rx="{w * .22:.1f}" ry="{h * .12:.1f}" fill="#fff" opacity=".85"/>'
            + ''.join(f'<circle cx="{w * (k * .17 - .3):.1f}" cy="{h * (.12 + (k % 2) * .1):.1f}" r=".28" fill="#D9C99A"/>' for k in range(5))
            + '</g>')


def egg_sauce(x, y, r, seed):
    """scrambled egg folded through a tomato and pepper base"""
    rnd = random.Random(seed * 3 + 2); cid = f'es_{seed}_{int(x)}'
    s = (f'<clipPath id="{cid}"><circle cx="{x}" cy="{y}" r="{r * .93:.1f}"/></clipPath>'
         f'<g filter="url(#ish)">{blob(x, y, r, "#E0782E", n=9, j=.06, seed=seed)}</g><g clip-path="url(#{cid})">')
    for px, py, _ in _pts(rnd, x, y, r, 34, 1.5):
        s += blob(px, py, rnd.uniform(1.3, 2.6), rnd.choice(['#F7D35C', '#F2C744', '#FBE38A']), n=6, j=.3, seed=rnd.randint(0, 99), cls='')
    for px, py, _ in _pts(rnd, x, y, r, 22, 2):
        s += f'<rect x="{px:.1f}" y="{py:.1f}" width="1.5" height="1.1" rx=".3" fill="{rnd.choice(["#C8392B", "#B5301F", "#E0503A"])}" transform="rotate({rnd.randint(0, 89)} {px:.1f} {py:.1f})"/>'
    for px, py, _ in _pts(rnd, x, y, r, 8, 3):
        s += f'<rect x="{px:.1f}" y="{py:.1f}" width="1.3" height=".6" fill="#5C9A44" transform="rotate({rnd.randint(0, 179)} {px:.1f} {py:.1f})"/>'
    return s + f'{depth(x, y, r, cid)}</g>'


def plantain_piece(x, y, l, a=0):
    """a length of boiled unripe plantain: pale yellow flesh, a darker seam down the middle"""
    w = l * .34
    return (f'<g transform="translate({x:.1f},{y:.1f}) rotate({a})">'
            f'<rect class="o" x="{-l / 2:.1f}" y="{-w / 2:.1f}" width="{l:.1f}" height="{w:.1f}" rx="{w * .45:.1f}" fill="#E6C24C"/>'
            f'<rect x="{-l * .44:.1f}" y="{-w * .3:.1f}" width="{l * .88:.1f}" height="{w * .6:.1f}" rx="{w * .3:.1f}" fill="#F1D778"/>'
            f'<path d="M{-l * .38:.1f},0 H{l * .38:.1f}" stroke="#C9A23C" stroke-width=".5" stroke-dasharray="1.2 1"/>'
            f'<ellipse cx="{-l * .15:.1f}" cy="{-w * .18:.1f}" rx="{l * .18:.1f}" ry="{w * .1:.1f}" fill="#fff" opacity=".6"/></g>')


def leaf_parcel(x, y, s=1, a=0):
    """moi moi steamed in a folded leaf"""
    return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})" filter="url(#ish)">'
            f'<path class="o" d="M-12,8 L0,-13 L12,8 Q0,12 -12,8Z" fill="#4C8A3C"/>'
            f'<path d="M0,-13 L-1,9 M-6,-2 L-1,1 M6,-2 L1,1 M-9,4 L-2,6 M9,4 L2,6" stroke="#2E5E25" stroke-width=".5" fill="none"/>'
            f'<path class="o" d="M-12,8 Q0,2.5 12,8 Q0,12 -12,8Z" fill="#6FA85A"/></g>')


def ring(items, cx, cy, rr, s, rot0=0, jitter=0):
    out = ''
    for i, it in enumerate(items):
        a = rot0 + 2 * math.pi * i / len(items)
        out += place(it, cx + rr * math.cos(a), cy + rr * math.sin(a), s, (i * 47) % 60 - 30 + jitter)
    return out


# ── per-dish compositions ────────────────────────────────────────────────
CX, CY = 105, 60


def compose(rid, fill_guess=None, seed=1):
    """SVG body for the dish centred at CX,CY, and the circles the ingredient icons must keep clear of"""
    b = ''
    avoid = []
    if rid == 'n_akara':
        b = plate(CX - 12, CY, 42) + akara_heap(CX - 12, CY, seed=seed)
        b += bowl(CX + 44, CY + 26, 19, '#C0451B') + food(CX + 44, CY + 26, 15.5, 'pap', seed, rid) + spoon(CX + 50, CY + 30, -35, .9)
        avoid.append((CX + 44, CY + 26, 21))
    elif rid == 'n_moimoi':
        b = plate(CX - 8, CY, 42) + moimoi_round(CX - 21, CY - 7, 14, 1, True) + moimoi_round(CX + 6, CY + 11, 14, 2, False)
        b += moimoi_round(CX + 9, CY - 16, 11, 3, True) + leaf_parcel(CX + 46, CY + 22, 1.25, 18)
        avoid.append((CX + 46, CY + 22, 17))
    elif rid == 'n_yamegg':
        b = plate(CX, CY, 42)
        b += ''.join(yam_piece(CX - 17 + dx, CY + dy, 17, a) for dx, dy, a in ((-4, -15, -15), (3, -3, 8), (-6, 10, -6), (4, 21, 12), (-14, 2, 80)))
        b += egg_sauce(CX + 15, CY + 2, 19, seed)
    elif rid == 'n_plantain':
        b = plate(CX, CY, 42)
        b += ''.join(plantain_piece(CX - 15 + dx, CY + dy, 25, a) for dx, dy, a in ((0, -18, -12), (-3, -7, -4), (-1, 4, 6), (2, 15, 14), (-12, 23, 22)))
        b += food(CX + 15, CY + 2, 17, 'garden_sauce', seed, rid, oil(CX + 15, CY + 2, 17, seed, n=5))
        b += place('garden_egg', CX + 6, CY - 24, 12, -20) + place('garden_egg', CX + 26, CY - 18, 11, 25)
    elif rid == 'n_gbegiri':
        X = CX - 10
        b = bowl(X, CY, 44, '#24386A')
        r = 44 * .86
        b += (f'<clipPath id="gl_{rid}"><path d="M{X},{CY - r} A{r},{r} 0 0 0 {X},{CY + r}Z"/></clipPath><clipPath id="gr_{rid}"><path d="M{X},{CY - r} A{r},{r} 0 0 1 {X},{CY + r}Z"/></clipPath>'
              f'<g clip-path="url(#gl_{rid})">{food(X, CY, r, "gbegiri", seed, rid)}</g><g clip-path="url(#gr_{rid})">{food(X, CY, r, "ewedu", seed + 1, rid)}</g>'
              f'<path d="M{X - 6},{CY - 22} Q{X + 8},{CY - 6} {X - 4},{CY + 8} Q{X - 14},{CY + 20} {X + 4},{CY + 28}" stroke="#B5301F" stroke-width="7" fill="none" stroke-linecap="round" opacity=".92"/>'
              + meat(X + 2, CY - 4, 1.1, seed=3) + meat(X - 6, CY + 16, 1, seed=5))
        b += side_dish('amala', CX + 45, CY + 27, rid)
        avoid.append((CX + 45, CY + 27, 19))
    elif rid in ('n_jollof', 'n_coconut', 'n_ofada'):
        if rid == 'n_ofada':
            b = leaf_under(CX, CY, 46) + food(CX - 8, CY + 2, 26, 'rice_brown', seed, rid)
            b += f'<g>{food(CX + 22, CY - 8, 14, "green_sauce", seed + 1, rid)}</g>' + meat(CX + 20, CY - 10, 1.1, seed=2) + egg_half(CX + 26, CY + 10, 25)
        else:
            b = plate(CX, CY, 43) + food(CX - 4, CY, 30, 'jollof' if rid == 'n_jollof' else 'coconut_rice', seed, rid)
            b += ''.join(dodo(CX + 24 + (i % 2) * 6, CY - 14 + i * 9, 30 + i * 20) for i in range(4))
            b += place('chicken', CX - 16, CY + 14, 28, -30)
            if rid == 'n_coconut':
                b += ''.join(f'<circle cx="{CX - 22 + (k * 29) % 40}" cy="{CY - 20 + (k * 17) % 36}" r="1.3" fill="{("#6FA845", "#E8742C")[k % 2]}" stroke="#3F6E25" stroke-width=".2"/>' for k in range(26))
    elif rid == 'n_agoyin':
        b = plate(CX, CY, 42) + food(CX, CY, 28, 'agoyin_mash', seed, rid) + food(CX + 2, CY - 2, 13, 'agoyin', seed + 1, rid)
        b += place('loaf', CX + 40, CY + 30, 26, 15)
    elif rid == 'n_suya':
        b = plate(CX, CY, 43)
        for i in range(3):
            y = CY - 16 + i * 15
            b += f'<path d="M{CX - 34},{y + 6} L{CX + 34},{y - 6}" stroke="#C8925A" stroke-width="1.4"/>'
            b += ''.join(meat(CX - 24 + k * 10, y + 4.2 - k * 1.8, .95, '#8B3A22', seed=i * 5 + k) for k in range(6))
        b += ''.join(onion_ring(CX + 30 + (k % 2) * 6, CY + 22 + k * 3) for k in range(3)) + tomato_slice(CX - 28, CY + 24) + tomato_slice(CX - 20, CY + 30, 3.4)
        b += f'<g opacity=".9">' + ''.join(f'<circle cx="{CX - 30 + (k * 37) % 60}" cy="{CY - 20 + (k * 23) % 40}" r=".7" fill="#B5301F"/>' for k in range(40)) + '</g>'
    elif rid == 'w_cookies':
        b = plate(CX, CY, 42) + ring(['cookie'] * 6, CX, CY, 20, 20) + place('cookie', CX, CY, 21)
    elif rid == 'w_beans':
        b = plate(CX, CY, 42) + place('loaf', CX - 10, CY + 2, 46, -12) + food(CX + 8, CY - 2, 18, 'baked_beans', seed, rid) + place('herbs', CX + 20, CY + 22, 12)
    else:
        f = fill_guess or 'stew'
        side = SIDES.get(rid)
        X = CX - 10 if side else CX
        R = 44 * .86
        extra = ''
        if rid in OILY:
            extra = oil(X, CY, R, seed)
        elif rid == 'n_peppersoup':
            extra = droplets(X, CY, R, seed)
        b = bowl(X, CY, 44, '#24386A' if rid.startswith('n_') else '#4E7A39') + food(X, CY, R, f, seed, rid, extra)
        top = TOPS.get(rid, [])
        rnd = random.Random(seed)
        for i, t in enumerate(top):
            dx, dy = SPOTS[i % len(SPOTS)] if len(top) > 1 else (0, 0)
            x, y = X + dx, CY + dy
            if t == 'meat':
                b += meat(x, y, 1.3, seed=i)
            elif t == 'fish':
                b += fish_steak(x, y, rnd.randint(-40, 40), 1.2)
            elif t == 'egg':
                b += egg_half(x, y, rnd.randint(-40, 40), 1.2)
            elif t == 'snail':
                b += ''.join(f'<circle cx="{x + k * 3}" cy="{y + (k % 2) * 3}" r="1.6" fill="#3B2A22" stroke="#9A7A5A" stroke-width=".4"/>' for k in range(4))
            else:
                b += place(t, x, y, {'chicken': 25, 'crayfish': 15, 'stockfish': 20}.get(t, 18), rnd.randint(-40, 40))
        if rid in GREENS:
            b += leaf_bits(X, CY, R, seed, greens=GREENS[rid])
        if side:
            b += side_dish(side, CX + 45, CY + 27, rid)
            avoid.append((CX + 45, CY + 27, 19))
    return b, avoid


TOPS = {'n_stew': ['chicken', 'chicken', 'meat'], 'n_egusi': ['meat', 'fish', 'meat', 'stockfish', 'meat', 'crayfish'],
        'n_eforiro': ['meat', 'fish', 'meat'], 'n_ogbono': ['meat', 'fish', 'meat', 'crayfish', 'meat'],
        'n_okra': ['fish', 'meat', 'fish', 'crayfish', 'meat'], 'n_edikang': ['meat', 'snail', 'fish', 'meat', 'crayfish', 'meat'],
        'n_banga': ['fish', 'meat', 'fish', 'meat', 'crayfish'], 'n_kuka': ['meat', 'meat', 'crayfish', 'meat'],
        'n_groundnut': ['chicken', 'meat', 'meat', 'meat'], 'n_peppersoup': ['fish', 'fish', 'fish', 'fish'],
        'n_porridge': ['plantain_chunk'] * 5, 'n_asaro': ['yam_cube'] * 6}
# where the toppings sit, in mm from the bowl centre (soup radius ~38)
SPOTS = [(-13, -11), (12, -13), (15, 10), (-11, 14), (1, 0), (-24, 2), (25, -1)]
SIDES = {'n_egusi': 'pounded_yam', 'n_ogbono': 'eba', 'n_okra': 'eba', 'n_edikang': 'pounded_yam', 'n_banga': 'starch',
         'n_kuka': 'tuwo', 'n_groundnut': 'tuwo', 'n_peppersoup': 'yam'}
OILY = {'n_egusi', 'n_ogbono', 'n_okra', 'n_edikang', 'n_banga', 'n_kuka', 'n_groundnut', 'n_porridge', 'n_asaro', 'n_stew', 'n_eforiro'}
GREENS = {'n_peppersoup': ('#2E6B2E', '#3E7A2E', '#4E8A3A'), 'n_groundnut': ('#2E6B2E', '#3E7A2E'), 'n_asaro': ('#3E7A2E', '#4E8A3A')}

# ingredient icons around the dish; the top-left spot sits below the recipe number badge
POS = [(30, 38), (16, 66), (24, 98), (52, 13), (50, 106), (188, 24), (194, 60), (186, 96), (160, 13), (162, 106)]


def flatlay(r, icons, fill_guess=None, seed=7):
    """the whole hero SVG: dish in the middle, ingredient icons around it"""
    body, avoid = compose(r['id'], fill_guess, seed)
    free = [(x, y) for x, y in POS if all(math.hypot(x - ax, y - ay) > ar + 13 for ax, ay, ar in avoid)]
    around = ''
    for (x, y), ic in zip(free, icons[:10]):
        around += f'<g filter="url(#ish)">{place(ic, x, y, 25, ((x * 7 + y * 3) % 50) - 25)}</g>'
    return (f'<svg class="ill" viewBox="0 0 210 116" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'
            f'<defs>{FILTERS}</defs>{around}{body}</svg>')


FILTERS = ('<filter id="dsh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx=".8" dy="2" stdDeviation="2" flood-color="#000" flood-opacity=".38"/></filter>'
           '<filter id="ish" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".5" dy="1" stdDeviation=".8" flood-color="#000" flood-opacity=".3"/></filter>')
# centre and radius of the main plate or bowl, where it is not the plain centred bowl
MAIN = {'n_akara': (CX - 12, CY, 42), 'n_moimoi': (CX - 8, CY, 42), 'n_gbegiri': (CX - 10, CY, 44)}


def dish_fill(r):
    """what the last step leaves in the pot: the surface colour of a generic bowl"""
    for _, v in reversed(r['steps']):
        if v.get('fill'):
            return v['fill']


def mini(r, bg='#1F3058'):
    """the drawn dish cropped to its main plate or bowl, for round thumbnails (same seed as the hero, so it matches)"""
    rid = r['id']
    body, _ = compose(rid, dish_fill(r), sum(map(ord, rid)))
    x, y, rad = MAIN.get(rid, (CX - 10 if rid in SIDES else CX, CY, 44))
    v = rad + 3
    return (f'<svg class="ill dishmini" viewBox="{x - v} {y - v} {2 * v} {2 * v}" preserveAspectRatio="xMidYMid slice">'
            f'<defs>{FILTERS}</defs><rect x="{x - v}" y="{y - v}" width="{2 * v}" height="{2 * v}" fill="{bg}"/>{body}</svg>')
