"""Flat, ink-outlined food icons drawn in a 100x100 box (centre 50,50).
All outlines use class "o" (stroke set by the page CSS, non-scaling)."""
import math

INK = '#2B2118'


def _leafpath(cx, cy, l, w, ang):
    """a pointed leaf centred at cx,cy with length l, width w, rotated ang degrees."""
    return (f'<g transform="translate({cx},{cy}) rotate({ang})">'
            f'<path class="o" d="M{-l/2},0 Q0,{-w} {l/2},0 Q0,{w} {-l/2},0Z" fill="{{c}}"/>'
            f'<path d="M{-l/2+3},0 L{l/2-4},0" stroke="{{v}}" stroke-width="1.2" fill="none"/></g>')


def leaf(cx, cy, l, w, ang, c, v='#ffffff55'):
    return _leafpath(cx, cy, l, w, ang).replace('{c}', c).replace('{v}', v)


def blob(cx, cy, r, c, n=7, j=0.18, seed=1, cls='o'):
    """irregular round lump"""
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        rr = r * (1 + j * math.sin(seed * 3.7 + i * 2.3))
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d = f'M{(pts[0][0]+pts[-1][0])/2:.1f},{(pts[0][1]+pts[-1][1])/2:.1f} '
    for i in range(n):
        p, q = pts[i], pts[(i + 1) % n]
        d += f'Q{p[0]:.1f},{p[1]:.1f} {(p[0]+q[0])/2:.1f},{(p[1]+q[1])/2:.1f} '
    return f'<path class="{cls}" d="{d}Z" fill="{c}"/>'


def heap(color, dots, dot_r=3.2, seed=3, n=26, dark=None):
    """a little mound of grains/seeds/flakes"""
    s = f'<path class="o" d="M10,80 Q18,38 50,30 Q82,38 90,80 Z" fill="{color}"/>'
    import random
    rnd = random.Random(seed)
    for i in range(n):
        x = rnd.uniform(18, 82); y = rnd.uniform(40, 78)
        if y < 30 + abs(x - 50) * 0.9 + 8: continue
        c = dots if not dark or rnd.random() > 0.25 else dark
        s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{dot_r}" ry="{dot_r*0.62:.1f}" fill="{c}" transform="rotate({rnd.randint(0,180)} {x:.1f} {y:.1f})"/>'
    return s + '<path class="o" d="M10,80 L90,80" fill="none"/>'


def bottle(liquid, label='#fff', cap='#3A3F44'):
    return (f'<path class="o" d="M40,8 h20 v12 q0,6 8,14 q10,10 10,22 v42 q0,4 -4,4 h-48 q-4,0 -4,-4 v-42 q0,-12 10,-22 q8,-8 8,-14z" fill="#EAF4F6"/>'
            f'<path d="M24,52 h52 v42 q0,3 -3,3 h-46 q-3,0 -3,-3z" fill="{liquid}"/>'
            f'<rect x="27" y="62" width="46" height="18" rx="2" fill="{label}" opacity=".9"/>'
            f'<rect class="o" x="40" y="3" width="20" height="9" rx="2" fill="{cap}"/>'
            f'<path class="o" d="M40,8 h20 v12 q0,6 8,14 q10,10 10,22 v42 q0,4 -4,4 h-48 q-4,0 -4,-4 v-42 q0,-12 10,-22 q8,-8 8,-14z" fill="none"/>'
            f'<path d="M30,60 v30" stroke="#ffffff" stroke-width="3" opacity=".6"/>')


def jug(liquid):
    return (f'<path class="o" d="M26,22 h44 l-4,6 q8,30 6,62 q0,6 -6,6 h-36 q-6,0 -6,-6 q-2,-32 4,-62z" fill="#EAF4F6"/>'
            f'<path d="M27,46 q22,4 42,0 q4,22 3,44 q0,4 -4,4 h-36 q-4,0 -4,-4 q-1,-22 -1,-44z" fill="{liquid}"/>'
            f'<path class="o" d="M70,34 q16,2 14,18 q-2,14 -14,16" fill="none" stroke-width="3"/>'
            f'<path class="o" d="M26,22 h44 l-4,6 q8,30 6,62 q0,6 -6,6 h-36 q-6,0 -6,-6 q-2,-32 4,-62z" fill="none"/>'
            f'<path d="M20,22 l8,-6" class="o" fill="none"/>'
            f'<path d="M33,50 v36" stroke="#fff" stroke-width="3" opacity=".55"/>')


def jar(fill, lid='#C8442F', label=None):
    s = (f'<rect class="o" x="24" y="24" width="52" height="68" rx="9" fill="#EEF6F7"/>'
         f'<rect x="27" y="40" width="46" height="49" rx="6" fill="{fill}"/>'
         f'<rect class="o" x="22" y="12" width="56" height="14" rx="3" fill="{lid}"/>'
         f'<path d="M32,44 v38" stroke="#fff" stroke-width="3" opacity=".5"/>')
    if label:
        s += f'<rect x="32" y="56" width="36" height="16" rx="2" fill="{label}"/>'
    return s


def sack(color, mark):
    return (f'<path class="o" d="M24,30 q-6,30 -2,58 q0,6 6,6 h44 q6,0 6,-6 q4,-28 -2,-58 z" fill="{color}"/>'
            f'<path class="o" d="M22,30 q4,-14 10,-18 q6,6 10,0 q6,6 10,0 q6,6 10,0 q6,4 12,18z" fill="{color}"/>'
            f'<path class="o" d="M28,32 q22,8 44,0" fill="none"/>'
            f'{mark}')


WHEAT = ('<path d="M50,84 L50,46" stroke="#B07B2C" stroke-width="2.5"/>'
         + ''.join(f'<ellipse cx="{50+s*6}" cy="{54+i*8}" rx="5" ry="3" fill="#D9A441" transform="rotate({s*-35} {50+s*6} {54+i*8})"/>'
                   for i in range(3) for s in (-1, 1))
         + '<ellipse cx="50" cy="46" rx="3" ry="5" fill="#D9A441"/>')


def chili(c='#E2521C', stem='#3F7D2E'):
    return (f'<path class="o" d="M30,40 q-6,24 8,44 q8,10 14,8 q2,-8 8,-8 q8,0 10,6 q12,-6 10,-26 q-2,-18 -14,-26 q-18,-8 -36,2z" fill="{c}"/>'
            f'<path d="M40,44 q-2,18 6,34" stroke="#ffffff66" stroke-width="3" fill="none"/>'
            f'<path class="o" d="M44,34 q4,-14 16,-18" fill="none" stroke="{stem}" stroke-width="4"/>'
            f'<path class="o" d="M36,38 q10,-8 26,-4 q-6,6 -26,4z" fill="{stem}"/>')


def bell(c='#C8302A', stem='#3F7D2E'):
    return (f'<path class="o" d="M50,26 q-24,-6 -32,14 q-8,22 4,40 q8,12 18,8 q4,6 10,6 q6,0 10,-6 q10,4 18,-8 q12,-18 4,-40 q-8,-20 -32,-14z" fill="{c}"/>'
            f'<path d="M30,40 q-6,18 2,32" stroke="#ffffff66" stroke-width="4" fill="none"/>'
            f'<path d="M50,30 q0,30 0,58" stroke="#0000001f" stroke-width="2" fill="none"/>'
            f'<path class="o" d="M50,28 q-2,-12 8,-18" fill="none" stroke="{stem}" stroke-width="5"/>'
            f'<path class="o" d="M36,28 q14,-8 28,0 q-14,6 -28,0z" fill="{stem}"/>')


def fish_body(c, belly, fin, whiskers=False, dried=False):
    s = (f'<path class="o" d="M12,52 q18,-26 50,-20 q14,4 22,14 l12,-12 q-2,18 0,34 l-12,-12 q-8,10 -22,14 q-32,6 -50,-18z" fill="{c}"/>'
         f'<path d="M20,58 q20,10 44,4" stroke="{belly}" stroke-width="5" fill="none" opacity=".8"/>'
         f'<path class="o" d="M42,32 q8,-10 18,-6 q-2,6 -4,8" fill="{fin}"/>'
         f'<circle cx="24" cy="48" r="3.2" fill="{INK}"/><circle cx="23" cy="47" r="1" fill="#fff"/>'
         f'<path d="M32,40 q4,10 0,20" stroke="{INK}" stroke-width="1.5" fill="none"/>')
    if whiskers:
        s += f'<path d="M14,52 q-10,4 -12,14 M16,54 q-6,10 -4,18 M14,50 q-10,-4 -12,-2" stroke="{INK}" stroke-width="1.6" fill="none"/>'
    if dried:
        s += ''.join(f'<path d="M{44+i*9},40 q3,10 0,20" stroke="#00000033" stroke-width="2" fill="none"/>' for i in range(4))
    return s


def _seed_pile(c, edge, n=14, seed=5, rx=6, ry=4):
    import random
    rnd = random.Random(seed)
    s = ''
    for i in range(n):
        x = rnd.uniform(22, 78); y = rnd.uniform(48, 80)
        a = rnd.randint(0, 180)
        s += f'<ellipse class="o" cx="{x:.1f}" cy="{y:.1f}" rx="{rx}" ry="{ry}" fill="{c}" stroke="{edge}" transform="rotate({a} {x:.1f} {y:.1f})"/>'
    return s


def shrimp(x, y, s, a, c='#E07848'):
    return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
            f'<path class="o" d="M-10,-4 q8,-10 18,-2 q6,6 0,12 q-4,4 -10,2 l2,-4 q4,0 5,-3 q0,-4 -6,-5 q-6,0 -9,4z" fill="{c}"/></g>')


def ICON(name):
    """Return SVG markup for a named icon in a 100x100 box."""
    f = _ICONS.get(name)
    if f is None:
        return f'<circle class="o" cx="50" cy="50" r="30" fill="#ddd"/><text x="50" y="56" font-size="14" text-anchor="middle">{name[:6]}</text>'
    return f() if callable(f) else f


_ICONS = {
 'tomato': lambda: ('<circle class="o" cx="50" cy="56" r="33" fill="#D7402F"/>'
                    '<ellipse cx="36" cy="44" rx="8" ry="5" fill="#ffffff70" transform="rotate(-30 36 44)"/>'
                    '<path class="o" d="M50,22 l5,9 l10,-3 l-6,8 l8,6 l-10,0 l-2,9 l-5,-8 l-5,8 l-2,-9 l-10,0 l8,-6 l-6,-8 l10,3z" fill="#4E8A3A"/>'),
 'onion': lambda: ('<path class="o" d="M50,12 q4,14 18,24 q16,12 14,32 q-2,22 -32,24 q-30,-2 -32,-24 q-2,-20 14,-32 q14,-10 18,-24z" fill="#C98A4B"/>'
                   '<path d="M50,20 q-14,26 -12,70 M50,20 q14,26 12,70" stroke="#8C5A2B" stroke-width="2" fill="none"/>'
                   '<path d="M42,92 l-4,6 M50,92 v7 M58,92 l4,6" stroke="#8C5A2B" stroke-width="2"/>'),
 'garlic': lambda: ('<path class="o" d="M50,14 q4,12 14,20 q18,14 14,34 q-4,24 -28,26 q-24,-2 -28,-26 q-4,-20 14,-34 q10,-8 14,-20z" fill="#F4EFE4"/>'
                    '<path d="M50,24 q-14,24 -8,66 M50,24 q14,24 8,66 M50,24 v68" stroke="#C9BFAF" stroke-width="2" fill="none"/>'),
 'ginger': lambda: (blob(40, 56, 22, '#D9A86C', seed=2) + blob(66, 46, 14, '#D9A86C', seed=5) + blob(58, 72, 12, '#D9A86C', seed=9)
                    + '<path d="M30,52 q6,-2 10,2 M58,44 q4,-2 8,1" stroke="#9C6B3A" stroke-width="2" fill="none"/>'),
 'bell_pepper': lambda: bell(),
 'green_pepper': lambda: bell('#4C8C3A', '#2F5E25'),
 'chili': lambda: chili(),
 'chili_green': lambda: chili('#5DA13A', '#2F5E25'),
 'dried_pepper': lambda: (''.join(f'<g transform="rotate({a} 50 50)"><path class="o" d="M30,46 q20,-10 44,-2 q8,4 2,10 q-24,10 -46,0z" fill="#9E2A1C"/>'
                                   f'<path d="M36,48 q16,-4 30,0" stroke="#ffffff40" stroke-width="2" fill="none"/></g>' for a in (-25, 10, 40))),
 'carrot': lambda: ('<path class="o" d="M30,30 q14,-8 26,4 l-26,58 q-4,6 -6,-2z" fill="#EC7F2A" transform="rotate(20 50 50)"/>'
                    '<path d="M38,40 h8 M34,52 h8 M31,64 h6" stroke="#C25E14" stroke-width="2" transform="rotate(20 50 50)"/>'
                    + leaf(56, 22, 26, 6, -60, '#4E8A3A') + leaf(64, 26, 24, 6, -20, '#5E9E46') + leaf(48, 18, 22, 6, -95, '#4E8A3A')),
 'celery': lambda: (''.join(f'<path class="o" d="M{40+i*8},92 q-2,-40 {6-i*2},-62 l6,0 q-2,30 0,62z" fill="#9CC55B"/>' for i in range(3))
                    + leaf(46, 24, 20, 7, -70, '#6FA83F') + leaf(58, 22, 20, 7, -110, '#6FA83F')),
 'corn': lambda: ('<path class="o" d="M50,8 q20,8 20,44 q0,30 -20,40 q-20,-10 -20,-40 q0,-36 20,-44z" fill="#F2C744"/>'
                 + ''.join(f'<circle cx="{x}" cy="{y}" r="3.2" fill="#E0A92A"/>' for y in range(22, 86, 8) for x in (42, 50, 58) if not (y > 78 and x != 50))
                 + '<path class="o" d="M50,96 q-30,-8 -32,-46 q14,16 26,30z" fill="#7DB04A"/><path class="o" d="M50,96 q30,-8 32,-46 q-14,16 -26,30z" fill="#5E9A3A"/>'),
 'soy': lambda: ('<path class="o" d="M16,76 q-6,-20 12,-34 q20,-16 44,-18 q16,0 14,14 q-4,22 -34,36 q-26,12 -36,2z" fill="#A9C25E"/>'
                 + ''.join(f'<circle class="o" cx="{x}" cy="{y}" r="9" fill="#E7D48A"/>' for x, y in ((32, 60), (50, 48), (68, 36)))
                 + '<path d="M84,22 q8,-6 10,-14" stroke="#5E7A2A" stroke-width="3" fill="none" stroke-linecap="round"/>'),
 'canola': lambda: ('<path d="M50,96 V40 M50,70 q-14,-6 -20,-18 M50,58 q12,-4 18,-14" stroke="#4E8A3A" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
                    + ''.join(f'<g transform="translate({x},{y})">' + ''.join(f'<ellipse class="o" cx="0" cy="-7" rx="5" ry="7" fill="#F5D33C" transform="rotate({a})"/>' for a in (0, 90, 180, 270)) + '<circle cx="0" cy="0" r="3" fill="#E39B1C"/></g>'
                              for x, y in ((50, 28), (28, 48), (70, 40)))),
 'beet': lambda: ('<path class="o" d="M50,94 q-4,-8 -2,-12 q-30,-8 -30,-34 q0,-22 32,-24 q32,2 32,24 q0,26 -30,34 q2,4 -2,12z" fill="#EFE6D2"/>'
                  '<path d="M30,52 q20,6 40,0" stroke="#D8C9A8" stroke-width="2" fill="none"/>'
                  '<path class="o" d="M42,26 q-14,-18 -6,-22 q10,2 12,20z" fill="#5E9A3A"/><path class="o" d="M56,25 q8,-20 18,-18 q4,8 -14,20z" fill="#4E8A3A"/>'),
 'cotton': lambda: ('<path class="o" d="M30,78 q-16,-2 -16,-18 q0,-14 14,-16 q-2,-16 14,-20 q12,-2 16,8 q14,-8 22,4 q8,10 0,22 q14,6 8,18 q-6,12 -20,8 q-6,10 -18,6 q-12,-2 -14,-12z" fill="#FFFFFF"/>'
                    '<path d="M50,90 V72 M50,90 q-12,-2 -18,-8 M50,90 q12,-2 18,-8" stroke="#7A5135" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
                    '<path d="M40,50 q6,6 14,0 M56,40 q4,8 12,6" stroke="#D9D2C2" stroke-width="2" fill="none"/>'),
 'alfalfa': lambda: ('<path d="M50,94 V30 M50,60 q-16,-4 -24,-20 M50,48 q14,-2 22,-16" stroke="#4E8A3A" stroke-width="3" fill="none" stroke-linecap="round"/>'
                     + ''.join(leaf(x, y, 18, 9, a, '#6DAA48') for x, y, a in ((26, 38, -60), (34, 34, -20), (72, 30, 40), (64, 26, 70), (50, 24, 90), (44, 18, 60)))
                     + ''.join(f'<circle class="o" cx="{x}" cy="{y}" r="4" fill="#8E6BC0"/>' for x, y in ((50, 12), (40, 14), (58, 14)))),
 'papaya': lambda: ('<path class="o" d="M50,8 q34,4 36,46 q0,38 -36,40 q-36,-2 -36,-40 q2,-42 36,-46z" fill="#7DB04A"/>'
                    '<path class="o" d="M50,16 q26,4 28,38 q0,30 -28,32 q-28,-2 -28,-32 q2,-34 28,-38z" fill="#F08A3A"/>'
                    '<ellipse cx="50" cy="56" rx="11" ry="22" fill="#F6B26B"/>'
                    + ''.join(f'<circle cx="{50 + (i % 2) * 5 - 2.5}" cy="{40 + i * 4}" r="2.6" fill="#2B2118"/>' for i in range(8))),
 'potato': lambda: (blob(50, 54, 32, '#C9965A', n=8, j=0.12, seed=4)
                    + ''.join(f'<circle cx="{x}" cy="{y}" r="2" fill="#8C6236"/>' for x, y in ((36, 46), (58, 40), (64, 62), (44, 66)))),
 'sweet_potato': lambda: ('<path class="o" d="M14,58 q10,-28 40,-26 q28,2 34,22 q-4,22 -34,22 q-26,2 -40,-18z" fill="#B5654A"/>'
                          '<path d="M30,50 q6,-4 12,0 M58,46 q6,-2 10,2" stroke="#7E3F2A" stroke-width="2" fill="none"/>'),
 'yam': lambda: ('<path class="o" d="M10,60 q2,-20 30,-26 q34,-8 50,8 q8,10 0,22 q-20,16 -56,10 q-22,-4 -24,-14z" fill="#7A5135"/>'
                 '<ellipse class="o" cx="88" cy="52" rx="7" ry="11" fill="#F4EEDC"/>'
                 + ''.join(f'<path d="M{x},{y} q4,3 8,0" stroke="#4E321F" stroke-width="2" fill="none"/>' for x, y in ((24, 52), (40, 44), (56, 48), (34, 62), (60, 62)))),
 'plantain': lambda: ('<path class="o" d="M12,40 q30,40 78,18 l6,6 q-50,34 -90,-18z" fill="#E4C23A"/>'
                      '<path d="M16,44 q30,30 70,16" stroke="#B89322" stroke-width="2" fill="none"/>'
                      '<path class="o" d="M88,56 l8,-4 l2,8z" fill="#3C2A1A"/><path class="o" d="M8,38 l6,-2 l2,6z" fill="#3C2A1A"/>'),
 'banana': lambda: ('<path class="o" d="M16,34 q14,44 70,30 l6,4 q-56,30 -82,-30z" fill="#F2D04A"/>'
                    '<path d="M22,40 q16,30 60,24" stroke="#C9A52A" stroke-width="2" fill="none"/>'
                    '<path class="o" d="M10,34 l8,-4 l2,6z" fill="#5A4322"/>'),
 'garden_egg': lambda: ('<ellipse class="o" cx="50" cy="58" rx="30" ry="28" fill="#F1EFD9"/>'
                        '<path d="M30,52 q20,-12 40,0 M28,62 q22,-10 44,2" stroke="#BFD39A" stroke-width="3" fill="none"/>'
                        '<path class="o" d="M36,34 q14,-12 28,0 q-6,6 -14,4 q-8,2 -14,-4z" fill="#4E8A3A"/><path class="o" d="M50,30 v-12" stroke="#4E8A3A" stroke-width="4"/>'),
 'okra': lambda: (''.join(f'<g transform="rotate({a} 50 50)"><path class="o" d="M48,18 q12,2 10,14 l-6,58 q-2,4 -4,0 l-6,-58 q-2,-12 6,-14z" fill="#5E9E3E"/>'
                          f'<path d="M50,32 v52" stroke="#3E7426" stroke-width="1.5"/><path class="o" d="M44,20 q6,-6 12,0z" fill="#3E7426"/></g>' for a in (-20, 12))),
 'spinach': lambda: (leaf(40, 52, 50, 22, -60, '#3F8A3A') + leaf(60, 50, 50, 22, -120, '#4E9A42') + leaf(50, 46, 52, 24, -90, '#5AA64C')
                     + '<path d="M50,92 v-24 M44,90 l4,-20 M56,90 l-4,-20" stroke="#2F6B2A" stroke-width="3"/>'),
 'ugu': lambda: (leaf(32, 50, 46, 20, -40, '#2E6B2E') + leaf(68, 50, 46, 20, -140, '#2E6B2E') + leaf(50, 40, 50, 22, -90, '#3B7D35')
                 + '<path d="M50,92 v-30" stroke="#1F4F22" stroke-width="3"/>'),
 'bitterleaf': lambda: (leaf(40, 50, 60, 16, -65, '#5B8C3E') + leaf(60, 50, 60, 16, -115, '#4F7F36') + leaf(50, 52, 56, 14, -90, '#6A9C48')),
 'waterleaf': lambda: (''.join(leaf(50 + 18 * math.cos(a), 54 + 16 * math.sin(a), 26, 14, math.degrees(a), '#6FB24B') for a in (0, 1.2, 2.4, 3.6, 4.8))
                       + '<circle class="o" cx="50" cy="54" r="6" fill="#8CC66A"/>'),
 'ewedu': lambda: (leaf(36, 54, 44, 20, -50, '#4F9A3F') + leaf(64, 54, 44, 20, -130, '#4F9A3F') + leaf(50, 42, 46, 20, -90, '#5FAA4C')
                   + '<path d="M50,92 v-34" stroke="#2F6B2A" stroke-width="3"/>'),
 'scent_leaf': lambda: (leaf(38, 52, 36, 22, -45, '#5AA04A') + leaf(62, 52, 36, 22, -135, '#5AA04A') + leaf(50, 40, 38, 24, -90, '#6BB35A')
                        + '<path d="M50,92 v-36" stroke="#2F6B2A" stroke-width="3"/>'),
 'herbs': lambda: ('<path d="M50,92 q-4,-40 6,-74" stroke="#3E7426" stroke-width="3" fill="none"/>'
                   + ''.join(leaf(50 + s * 10 - i, 74 - i * 14, 22, 10, -90 + s * 50, '#5E9E46') for i in range(4) for s in (-1, 1))),
 'lettuce': lambda: (blob(50, 56, 34, '#8CC152', n=11, j=0.12, seed=7) + blob(50, 54, 22, '#A9D46F', n=9, j=0.15, seed=2)
                     + '<path d="M50,40 v34 M38,52 q12,6 24,0" stroke="#6E9F3A" stroke-width="2" fill="none"/>'),
 'cabbage': lambda: ('<circle class="o" cx="50" cy="54" r="34" fill="#B5D486"/>'
                     '<path d="M50,22 q-18,30 0,66 M50,22 q18,30 0,66 M22,46 q28,10 56,0" stroke="#7FA552" stroke-width="2" fill="none"/>'),
 'cucumber': lambda: ('<rect class="o" x="12" y="38" width="76" height="26" rx="13" fill="#4F8F3A" transform="rotate(-15 50 51)"/>'
                      '<path d="M20,52 h60 M24,46 h50" stroke="#7DB55E" stroke-width="2" transform="rotate(-15 50 51)"/>'),
 'zucchini': lambda: ('<rect class="o" x="12" y="40" width="72" height="22" rx="11" fill="#3D7A34" transform="rotate(-15 50 51)"/>'
                      '<rect class="o" x="82" y="46" width="10" height="10" rx="2" fill="#7A9A3A" transform="rotate(-15 50 51)"/>'
                      '<path d="M20,48 h56" stroke="#6FA85A" stroke-width="2" transform="rotate(-15 50 51)"/>'),
 'green_beans': lambda: (''.join(f'<path class="o" d="M{20+i*6},{70-i*10} q30,-24 64,-30 q2,4 -2,6 q-30,8 -60,30z" fill="#5C9E3C"/>' for i in range(3))),
 'peas': lambda: ('<path class="o" d="M10,58 q40,-36 82,-8 q-40,30 -82,8z" fill="#7DBB48"/>'
                  + ''.join(f'<circle class="o" cx="{28+i*14}" cy="{50+ (i%2)}" r="7" fill="#9AD25E"/>' for i in range(4))),
 'mushroom': lambda: ('<path class="o" d="M14,52 q2,-34 36,-36 q34,2 36,36z" fill="#C8A27A"/>'
                      '<path class="o" d="M38,52 h24 l4,34 q-16,6 -32,0z" fill="#F2E6D0"/>'
                      '<circle cx="34" cy="38" r="4" fill="#E4CAA6"/><circle cx="60" cy="32" r="3" fill="#E4CAA6"/>'),
 'avocado': lambda: ('<path class="o" d="M50,10 q20,4 26,40 q6,40 -26,44 q-32,-4 -26,-44 q6,-36 26,-40z" fill="#3E6B2A"/>'
                     '<path d="M50,18 q16,4 20,34 q4,32 -20,34 q-24,-2 -20,-34 q4,-30 20,-34z" fill="#C9DE8B"/>'
                     '<circle class="o" cx="50" cy="62" r="13" fill="#8C5A2B"/><circle cx="46" cy="58" r="3" fill="#B98250"/>'),
 'lemon': lambda: ('<ellipse class="o" cx="50" cy="54" rx="34" ry="26" fill="#F5D547"/>'
                   '<path class="o" d="M14,54 q-4,-2 -4,0 q0,2 4,0 M86,54 q4,-2 4,0 q0,2 -4,0" fill="#F5D547"/>'
                   '<ellipse cx="38" cy="44" rx="10" ry="5" fill="#ffffff80" transform="rotate(-15 38 44)"/>'),
 'pineapple': lambda: ('<ellipse class="o" cx="50" cy="64" rx="26" ry="30" fill="#E9B33A"/>'
                       + ''.join(f'<path d="M{28+i*8},40 l20,46" stroke="#B9821C" stroke-width="1.5"/><path d="M{72-i*8},40 l-20,46" stroke="#B9821C" stroke-width="1.5"/>' for i in range(4))
                       + leaf(50, 22, 28, 8, -90, '#4E8A3A') + leaf(42, 26, 24, 7, -120, '#3E7A2E') + leaf(58, 26, 24, 7, -60, '#3E7A2E')),
 'coconut': lambda: ('<circle class="o" cx="50" cy="54" r="34" fill="#7B5235"/>'
                     '<path class="o" d="M20,62 q30,-30 60,0 q-30,30 -60,0z" fill="#FBF7EE"/>'
                     '<path d="M26,62 q24,-20 48,0" stroke="#E9DFC9" stroke-width="3" fill="none"/>'
                     '<circle cx="40" cy="34" r="3" fill="#4E321F"/><circle cx="52" cy="30" r="3" fill="#4E321F"/>'),
 'pumpkin': lambda: ('<ellipse class="o" cx="50" cy="58" rx="38" ry="30" fill="#E8892B"/>'
                     '<path d="M50,30 q-18,28 0,58 M50,30 q18,28 0,58 M30,34 q-12,24 4,50 M70,34 q12,24 -4,50" stroke="#B9601A" stroke-width="2" fill="none"/>'
                     '<path class="o" d="M48,30 q0,-12 8,-16 l3,4 q-6,4 -5,12z" fill="#4E7A2E"/>'),
 'raisins': lambda: ''.join(blob(x, y, 9, '#5A2D46', n=6, j=0.25, seed=i) for i, (x, y) in enumerate(((36, 50), (56, 46), (46, 64), (66, 62), (30, 68)))),
 'dates': lambda: ''.join(f'<ellipse class="o" cx="{x}" cy="{y}" rx="18" ry="10" fill="#7A4423" transform="rotate({a} {x} {y})"/>'
                          f'<path d="M{x-8},{y-2} q8,-4 16,0" stroke="#A8693F" stroke-width="2" fill="none" transform="rotate({a} {x} {y})"/>'
                          for x, y, a in ((40, 48, -20), (62, 56, 15), (44, 70, 5))),
 'tigernut': lambda: ''.join(blob(x, y, 10, '#A67845', n=7, j=0.22, seed=i) + f'<path d="M{x-5},{y} q5,-3 10,0" stroke="#6E4A26" stroke-width="1.5" fill="none"/>'
                             for i, (x, y) in enumerate(((34, 50), (56, 44), (46, 66), (68, 62), (28, 70), (60, 80)))),
 'hibiscus': lambda: ''.join(f'<g transform="translate({x},{y}) rotate({a})"><path class="o" d="M0,-14 q10,6 6,16 q-6,8 -12,0 q-4,-10 6,-16z" fill="#8E1B2E"/>'
                             f'<path d="M0,-10 v14" stroke="#5E0F1D" stroke-width="1.5"/></g>'
                             for x, y, a in ((36, 50, -20), (56, 44, 15), (46, 66, 40), (68, 64, -30), (30, 72, 10))),
 'palm_fruit': lambda: ''.join(f'<ellipse class="o" cx="{x}" cy="{y}" rx="11" ry="14" fill="{c}" transform="rotate({a} {x} {y})"/>'
                               for x, y, a, c in ((40, 46, -20, '#C8401E'), (60, 44, 20, '#B5361A'), (32, 66, -10, '#E0561B'),
                                                  (52, 64, 0, '#C8401E'), (70, 64, 15, '#3A2318'), (46, 82, 10, '#D94A1C'))),
 'egg': lambda: ('<path class="o" d="M50,14 q26,0 30,40 q2,34 -30,36 q-32,-2 -30,-36 q4,-40 30,-40z" fill="#F7F0E1"/>'
                 '<ellipse cx="40" cy="38" rx="6" ry="10" fill="#ffffff" transform="rotate(20 40 38)"/>'),
 'egg_fried': lambda: (blob(50, 52, 34, '#FFFFFF', n=8, j=0.16, seed=6) + '<circle class="o" cx="52" cy="50" r="14" fill="#F7B92E"/>'
                       '<circle cx="47" cy="45" r="4" fill="#FDE08A"/>'),
 'egg_boiled': lambda: ('<ellipse class="o" cx="50" cy="52" rx="34" ry="26" fill="#FFFFFF"/><circle class="o" cx="50" cy="52" r="14" fill="#F2C230"/>'),
 'milk': lambda: ('<path class="o" d="M30,30 l10,-16 h20 l10,16 v60 q0,4 -4,4 h-32 q-4,0 -4,-4z" fill="#FFFFFF"/>'
                  '<path class="o" d="M30,30 h40" fill="none"/><rect x="30" y="48" width="40" height="24" fill="#5B8DB8"/>'
                  '<path d="M38,60 q6,-8 12,0 q6,8 12,0" stroke="#fff" stroke-width="2" fill="none"/>'
                  '<path class="o" d="M30,30 l10,-16 h20 l10,16 v60 q0,4 -4,4 h-32 q-4,0 -4,-4z" fill="none"/>'),
 'yogurt': lambda: ('<path class="o" d="M24,30 h52 l-6,58 q-1,6 -7,6 h-26 q-6,0 -7,-6z" fill="#FAF6EE"/>'
                    '<rect class="o" x="20" y="22" width="60" height="10" rx="3" fill="#7FB2D9"/>'
                    '<path d="M30,52 h40" stroke="#7FB2D9" stroke-width="6"/>'),
 'cheese': lambda: ('<path class="o" d="M14,70 l70,-34 l6,16 v26 l-76,10z" fill="#F2C14E"/><path class="o" d="M14,70 l76,-18" fill="none"/>'
                    '<circle cx="40" cy="78" r="4" fill="#D9A22E"/><circle cx="66" cy="70" r="3" fill="#D9A22E"/><circle cx="58" cy="52" r="3" fill="#D9A22E"/>'),
 'butter': lambda: ('<path class="o" d="M16,56 l46,-16 l24,10 v18 l-46,16 l-24,-10z" fill="#F6DA7A"/>'
                    '<path class="o" d="M16,56 l24,10 l46,-16 M40,66 v18" fill="none"/>'
                    '<path d="M16,62 l24,10 v12 l-24,-10z" fill="#E9EEF2" opacity=".9"/>'),
 'honey': lambda: (jar('#E8A33A', lid='#8C5A2B') + '<path class="o" d="M64,6 l14,30" stroke-width="3"/><ellipse class="o" cx="80" cy="40" rx="6" ry="8" fill="#C8925A"/>'
                   '<path d="M34,60 h32" stroke="#F5C15C" stroke-width="3"/>'),
 'oil': lambda: bottle('#E8B53A', label='#F7F1E0'),
 'palm_oil': lambda: bottle('#D9481C', label='#FBE6C8', cap='#2F6B2A'),
 'flour': lambda: sack('#F1EADB', WHEAT),
 'yeast': lambda: ('<rect class="o" x="22" y="26" width="56" height="52" rx="4" fill="#E6D3A8"/>'
                   '<path class="o" d="M22,36 h56" fill="none"/><circle cx="50" cy="58" r="10" fill="#C79A4C"/>'),
 'salt': lambda: ('<path class="o" d="M32,30 h36 l4,60 q0,4 -4,4 h-36 q-4,0 -4,-4z" fill="#F7F7F7"/>'
                  '<path class="o" d="M32,30 q18,-20 36,0z" fill="#B9C2C8"/>'
                  + ''.join(f'<circle cx="{44+i*6}" cy="{22+abs(i-1)*2}" r="1.6" fill="{INK}"/>' for i in range(3))),
 'spice': lambda: (jar('#B5562C', lid='#2F6B2A')),
 'cinnamon': lambda: (''.join(f'<g transform="rotate({a} 50 50)"><rect class="o" x="14" y="42" width="72" height="14" rx="6" fill="#9B5B2E"/>'
                              f'<path d="M18,49 h64" stroke="#6E3D1C" stroke-width="2"/></g>' for a in (-20, 10))),
 'mustard': lambda: jar('#D8B020', lid='#7A5135'),
 'oats': lambda: heap('#E8D5A6', '#C9AE72', dot_r=4.2, seed=8, n=30),
 'rice': lambda: heap('#FBF7EC', '#E6DCC5', dot_r=3.5, seed=4, n=40),
 'lentils': lambda: heap('#E0703A', '#C4552A', dot_r=3, seed=6, n=40),
 'beans': lambda: (heap('#EADFC8', '#D8C9A9', dot_r=4, seed=2, n=18)
                   + ''.join(f'<ellipse class="o" cx="{x}" cy="{y}" rx="7" ry="5" fill="#EFE5D0"/><circle cx="{x}" cy="{y}" r="1.8" fill="{INK}"/>'
                             for x, y in ((36, 62), (52, 52), (64, 66), (46, 72), (58, 40)))),
 'pasta': lambda: (''.join(f'<path d="M{20+i*5},{82-i*2} L{70+i*3},{18+i}" stroke="#E8C46A" stroke-width="4"/>' for i in range(7))
                   + '<rect class="o" x="38" y="40" width="22" height="16" rx="3" fill="#5B8DB8" transform="rotate(-50 49 48)"/>'),
 'noodles': lambda: ('<path class="o" d="M18,62 q32,30 64,0 z" fill="#F1E4CC"/>'
                     + ''.join(f'<path d="M{24+i*8},60 q4,-10 8,0 q4,10 8,0 q4,-10 8,0" stroke="#E8C46A" stroke-width="3" fill="none"/>' for i in range(5))),
 'peanuts': lambda: (''.join(f'<g transform="translate({x},{y}) rotate({a})"><path class="o" d="M-16,0 q0,-10 8,-10 q4,0 8,4 q4,-4 8,-4 q8,0 8,10 q0,10 -8,10 q-4,0 -8,-4 q-4,4 -8,4 q-8,0 -8,-10z" fill="#D2A46A"/>'
                                f'<path d="M-10,-4 l0,8 M-4,-4 l0,8 M6,-4 l0,8" stroke="#A97C44" stroke-width="1.2"/></g>' for x, y, a in ((40, 46, -20), (62, 60, 25), (36, 72, 10)))
                     + '<ellipse class="o" cx="68" cy="34" rx="7" ry="5" fill="#E9C48E"/>'),
 'peanut_butter': lambda: jar('#A9693A', lid='#C8442F'),
 'seeds': lambda: _seed_pile('#E1D2A8', INK, n=16, rx=5, ry=3),
 'egusi': lambda: (heap('#F2E8CF', '#E0D2AE', dot_r=4.5, seed=11, n=24)),
 'ogbono': lambda: (heap('#B9955F', '#9C7A48', dot_r=3.5, seed=12, n=28)),
 'iru': lambda: (''.join(blob(x, y, 9, '#5A3A22', n=6, j=0.3, seed=i) for i, (x, y) in enumerate(((36, 54), (56, 48), (48, 68), (66, 66), (30, 72))))
                 + '<circle cx="54" cy="46" r="2" fill="#ffffff70"/><circle cx="34" cy="52" r="2" fill="#ffffff70"/>'),
 'crayfish': lambda: (''.join(shrimp(x, y, 1.5, a) for x, y, a in ((38, 46, -10), (60, 52, 30), (44, 70, 60), (66, 74, -20)))),
 'dried_fish': lambda: ('<g transform="rotate(-10 50 50)">' + fish_body('#7A4A2A', '#A8693F', '#5A341C', dried=True) + '</g>'),
 'stockfish': lambda: ('<g transform="rotate(-25 50 50)">' + fish_body('#CFC2A6', '#E6DDC9', '#B5A684', dried=True) + '</g>'),
 'fish': lambda: fish_body('#9DB3C2', '#DDE7EE', '#7D95A6'),
 'catfish': lambda: fish_body('#5D6266', '#9AA0A4', '#45494D', whiskers=True),
 'fish_steak': lambda: ('<ellipse class="o" cx="50" cy="52" rx="30" ry="24" fill="#F1E3CF"/>'
                        '<path class="o" d="M50,28 q-30,0 -30,24 q0,24 30,24" fill="none" stroke-width="4" stroke="#5D6266"/>'
                        '<circle cx="50" cy="52" r="4" fill="#E0CDB0"/>'),
 'chicken': lambda: ('<path class="o" d="M30,30 q24,-20 40,6 q10,20 -8,32 l-14,10 q-26,8 -30,-14 q-2,-20 12,-34z" fill="#D99A55"/>'
                     '<path d="M34,36 q12,-10 24,-4" stroke="#F2C48A" stroke-width="4" fill="none"/>'
                     '<path class="o" d="M48,72 l18,16 q6,-2 8,4 q2,6 -6,6 q2,6 -4,8 q-6,0 -6,-6 l-16,-18z" fill="#F7F1E4"/>'),
 'beef': lambda: ('<path class="o" d="M16,40 q20,-18 52,-12 q22,6 18,30 q-4,26 -36,28 q-34,0 -34,-24 q-2,-12 0,-22z" fill="#B5443A"/>'
                  '<path d="M26,44 q16,-8 34,-2 q14,6 14,18 M30,64 q14,6 30,0" stroke="#F3D6CC" stroke-width="3" fill="none"/>'),
 'mince': lambda: (blob(50, 58, 32, '#A8473A', n=9, j=0.1, seed=3)
                   + ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="#C96A5A"/>' for x, y in ((36, 50), (48, 44), (60, 52), (44, 64), (62, 66), (54, 74), (32, 66)))),
 'stock': lambda: jug('#E8B65A'),
 'water': lambda: jug('#8EC9E8'),
 'coconut_milk': lambda: jug('#FBF7EE'),
 'tomato_can': lambda: ('<rect class="o" x="24" y="20" width="52" height="70" rx="4" fill="#C9D1D6"/>'
                        '<rect x="25" y="34" width="50" height="42" fill="#C8302A"/>'
                        '<circle cx="50" cy="55" r="11" fill="#E8564A"/><path d="M45,45 l5,4 l5,-4" stroke="#4E8A3A" stroke-width="3" fill="none"/>'
                        '<ellipse class="o" cx="50" cy="20" rx="26" ry="5" fill="#E4E9EC"/>'),
 'tomato_paste': lambda: ('<rect class="o" x="28" y="34" width="44" height="50" rx="3" fill="#C9D1D6"/>'
                          '<rect x="29" y="44" width="42" height="30" fill="#C8302A"/>'
                          '<path d="M34,56 h32" stroke="#fff" stroke-width="3"/>'
                          '<ellipse class="o" cx="50" cy="34" rx="22" ry="5" fill="#E4E9EC"/>'),
 'pepper_blend': lambda: ('<path class="o" d="M14,46 q36,50 72,0z" fill="#E8E1D3"/><ellipse class="o" cx="50" cy="46" rx="36" ry="10" fill="#D2432C"/>'
                          '<ellipse cx="40" cy="44" rx="8" ry="3" fill="#F07A5E"/>'),
 'yaji': lambda: ('<path class="o" d="M14,46 q36,50 72,0z" fill="#E8E1D3"/><ellipse class="o" cx="50" cy="46" rx="36" ry="10" fill="#A65B32"/>'
                  + ''.join(f'<circle cx="{x}" cy="{y}" r="1.6" fill="#6E3A1E"/>' for x, y in ((36, 44), (50, 48), (62, 44), (44, 42), (58, 49)))),
 'baobab': lambda: ('<path class="o" d="M14,46 q36,50 72,0z" fill="#E8E1D3"/><ellipse class="o" cx="50" cy="46" rx="36" ry="10" fill="#6E8B3D"/>'
                    + leaf(76, 28, 22, 9, -40, '#5A7A30')),
 'batter': lambda: ('<path class="o" d="M60,10 l-12,44" stroke-width="5"/><path class="o" d="M20,56 q30,40 60,0z" fill="#C9D1D6"/>'
                    '<ellipse class="o" cx="50" cy="56" rx="30" ry="8" fill="#E9C98B"/>'),
 # ---- things that sit inside vessels / on plates
 'akara': lambda: (blob(50, 52, 30, '#C77A2C', n=9, j=0.14, seed=4) + '<path d="M34,48 q8,-8 18,-6 M44,62 q10,4 18,-4" stroke="#8E4E17" stroke-width="2.5" fill="none"/>'
                   '<circle cx="40" cy="40" r="3" fill="#E9A25A"/>'),
 'yam_slice': lambda: ('<ellipse class="o" cx="50" cy="54" rx="36" ry="22" fill="#F4EEDC"/><ellipse cx="50" cy="54" rx="30" ry="17" fill="#FBF7EC"/>'),
 'yam_cube': lambda: ('<path class="o" d="M20,44 l30,-14 l30,14 v26 l-30,14 l-30,-14z" fill="#F6E7B0"/><path class="o" d="M20,44 l30,14 l30,-14 M50,58 v26" fill="none"/>'),
 'plantain_boiled': lambda: ('<path class="o" d="M12,56 q36,-30 76,-6 q-4,12 -10,12 q-30,-10 -60,6 q-6,-2 -6,-12z" fill="#F2D35C"/>'),
 'plantain_chunk': lambda: ('<ellipse class="o" cx="50" cy="52" rx="28" ry="20" fill="#F2C24A"/><ellipse cx="50" cy="52" rx="20" ry="13" fill="#F7D978"/>'),
 'egusi_lump': lambda: blob(50, 52, 26, '#F1DD9A', n=8, j=0.22, seed=3),
 'moimoi': lambda: ('<path class="o" d="M18,70 l14,-40 h36 l14,40z" fill="#D9774A"/><path d="M26,58 h48" stroke="#E99A72" stroke-width="3"/>'
                    '<ellipse cx="50" cy="50" rx="8" ry="6" fill="#FFFFFF"/><circle cx="50" cy="50" r="3.5" fill="#F2C230"/>'),
 'stuffed_pepper': lambda: (bell('#C8302A') + '<ellipse class="o" cx="50" cy="32" rx="22" ry="8" fill="#C48A55"/>'
                            '<circle cx="44" cy="30" r="3" fill="#7A3B22"/><circle cx="56" cy="32" r="3" fill="#F2C14E"/>'),
 'pie': lambda: ('<rect class="o" x="12" y="40" width="76" height="40" rx="8" fill="#D9D2C5"/><path class="o" d="M16,46 q34,-14 68,0 v8 q-34,10 -68,0z" fill="#E7B25A"/>'
                 '<path d="M24,48 q6,-4 12,0 q6,-4 12,0 q6,-4 12,0 q6,-4 12,0" stroke="#C8862E" stroke-width="2" fill="none"/>'),
 'mac': lambda: ('<rect class="o" x="12" y="40" width="76" height="40" rx="8" fill="#D9D2C5"/><path class="o" d="M16,46 q34,-14 68,0 v8 q-34,10 -68,0z" fill="#F0B63E"/>'
                 + ''.join(f'<path d="M{24+i*10},{46+(i%2)*3} q4,-4 8,0" stroke="#C8862E" stroke-width="2.5" fill="none"/>' for i in range(6))),
 'pizza': lambda: ('<circle class="o" cx="50" cy="52" r="38" fill="#D9A35C"/><circle cx="50" cy="52" r="31" fill="#D2432C"/>'
                   '<path d="M30,44 q10,-8 20,0 q10,8 22,-2 M28,62 q12,6 24,-2 q10,-6 20,4" stroke="#F7E6A6" stroke-width="7" fill="none" stroke-linecap="round"/>'
                   + ''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="{c}"/>' for x, y, c in ((40, 36, '#4E8A3A'), (62, 46, '#8C5A2B'), (46, 70, '#4E8A3A'), (66, 64, '#C8302A'), (34, 56, '#8C5A2B')))),
 'dough': lambda: ('<ellipse class="o" cx="50" cy="58" rx="34" ry="24" fill="#EAD3A2"/><ellipse cx="40" cy="48" rx="10" ry="5" fill="#F6E6C4"/>'),
 'dough_flat': lambda: ('<ellipse class="o" cx="50" cy="56" rx="40" ry="18" fill="#EAD3A2"/><ellipse cx="50" cy="54" rx="32" ry="13" fill="#F1DDB4"/>'),
 'dutch_oven': lambda: ('<path class="o" d="M16,46 h68 v30 q0,10 -10,10 h-48 q-10,0 -10,-10z" fill="#3C3F44"/><path class="o" d="M12,46 q38,-26 76,0z" fill="#4A4E54"/>'
                        '<rect class="o" x="44" y="26" width="12" height="7" rx="2" fill="#2B2E33"/><path class="o" d="M10,56 h6 M84,56 h6" stroke-width="4"/>'),
 'loaf': lambda: ('<path class="o" d="M10,74 q-2,-40 40,-44 q42,4 40,44z" fill="#B8793E"/>'
                  '<path d="M30,46 q8,8 6,20 M48,40 q8,10 6,24 M66,46 q8,8 6,20" stroke="#E2B47A" stroke-width="3" fill="none"/>'),
 'cookie': lambda: ('<circle class="o" cx="50" cy="52" r="32" fill="#C9944E"/>'
                    + ''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="#5A2D46"/>' for x, y in ((38, 44), (60, 40), (54, 62), (36, 62)))
                    + '<path d="M30,40 q4,-4 8,0 M58,54 q4,-4 8,0" stroke="#E3B877" stroke-width="2" fill="none"/>'),
 'skewer': lambda: ('<path class="o" d="M6,86 L94,14" stroke="#C8925A" stroke-width="3"/>'
                    + ''.join(f'<rect class="o" x="{x-11}" y="{y-8}" width="22" height="16" rx="4" fill="#8B3A22" transform="rotate(-39 {x} {y})"/>'
                              f'<circle cx="{x-3}" cy="{y-2}" r="1.6" fill="#E0A36A"/><circle cx="{x+4}" cy="{y+2}" r="1.4" fill="#E0A36A"/>' for x, y in ((30, 66), (50, 50), (70, 34)))),
 'sauce_dollop': lambda: blob(50, 54, 26, '#6B2A1A', n=8, j=0.2, seed=8) + '<ellipse cx="44" cy="46" rx="6" ry="3" fill="#B5492E"/>',
}
