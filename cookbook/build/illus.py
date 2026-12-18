"""Step illustrations: compose a 240x160 SVG panel from a visual spec (see data/schema.V)."""
import math
import random
from icons import ICON, INK, leaf, blob

W, H = 240, 160
_uid = [0]


def uid(p='c'):
    _uid[0] += 1
    return f'{p}{_uid[0]}'


def place(name, x, y, s, rot=0, op=1):
    return (f'<g transform="translate({x - s/2:.1f},{y - s/2:.1f}) rotate({rot} {s/2:.1f} {s/2:.1f}) scale({s/100:.3f})"'
            + (f' opacity="{op}"' if op < 1 else '') + f'>{ICON(name)}</g>')


# fill colour + surface texture for what is in a vessel
FILLS = {
 'batter': ('#E9C98B', None), 'oats': ('#E3CFA0', 'flakes'), 'milk': ('#FBF5E6', None), 'egg': ('#F7D35C', 'egg'),
 'oil': ('#F0C04A', 'sheen'), 'pancake': ('#F0C04A', 'pancake'), 'pepper': ('#D8572F', 'chunks'), 'tomato': ('#C8392B', 'chunks'),
 'broth': ('#E8B65A', 'sheen'), 'soup': ('#E3893A', 'sheen'), 'veg': ('#8DBA5A', 'chunks'), 'minestrone': ('#D06A3A', 'chunks'),
 'water': ('#A8D8EE', 'water'), 'dressing': ('#E6C25A', 'sheen'), 'salad': ('#7DB84E', 'leaves'), 'marinade': ('#C9763A', 'sheen'),
 'mince': ('#9E4A36', 'crumbs'), 'bolognese': ('#A63A28', 'crumbs'), 'mash': ('#F1D58E', 'swirl'), 'lentil_stew': ('#8E5A34', 'crumbs'),
 'chili': ('#8E2F1E', 'beans'), 'stew': ('#B5301F', 'sheen'), 'roux': ('#E6C27A', None), 'cheese': ('#F2B83E', 'swirl'),
 'filling': ('#B9673E', 'crumbs'), 'dough': ('#EAD3A2', None), 'dough_risen': ('#EAD3A2', 'dome'), 'flour': ('#F6F1E6', 'crumbs_light'),
 'baked_beans': ('#C8562F', 'beans'), 'bean_paste': ('#EDE0C6', 'swirl'), 'pap': ('#F4E7C9', 'swirl'), 'moimoi': ('#E08A5A', 'swirl'),
 'egg_sauce': ('#D8642F', 'egg_bits'), 'palm': ('#D9481C', 'sheen'), 'garden_sauce': ('#9C8A3A', 'crumbs'), 'pepper_blend': ('#D2432C', 'sheen'),
 'egusi_paste': ('#EFE0B4', 'crumbs'), 'egusi': ('#E2A84A', 'lumps'), 'egusi_green': ('#C4A040', 'leaves'), 'efo': ('#3E7A2E', 'leaves'),
 'ogbono_paste': ('#9C7A3A', 'swirl'), 'ogbono': ('#8E6E36', 'sheen'), 'ogbono_green': ('#7A7A36', 'leaves'), 'palm_broth': ('#D9682C', 'sheen'),
 'okra': ('#5E9E3E', 'okra'), 'green': ('#3F7F30', 'leaves'), 'green_dark': ('#2E5E25', 'leaves'), 'banga': ('#B8401C', 'sheen'),
 'beans': ('#A0623A', 'beans'), 'gbegiri': ('#D8A44A', 'swirl'), 'ewedu': ('#3E6E2A', 'swirl'), 'kuka': ('#4A5A2A', 'swirl'),
 'peanuts': ('#D2A46A', 'nuts'), 'groundnut': ('#C27A3A', 'sheen'), 'groundnut_green': ('#A0703A', 'leaves'), 'peppersoup': ('#C96A2E', 'sheen'),
 'jollof': ('#E0662C', 'grains'), 'rice_brown': ('#E2CFA6', 'grains'), 'green_sauce': ('#5C7A2A', 'sheen'), 'coconut_milk': ('#FBF7EE', 'swirl'),
 'coconut_rice': ('#F0E4C8', 'grains'), 'agoyin': ('#5A1E12', 'sheen'), 'porridge': ('#C8702E', 'beans'), 'pepper_broth': ('#E07A3A', 'sheen'),
 'asaro': ('#E49A3A', 'sheen'), 'yaji_meat': ('#8B3A22', 'crumbs'), 'zobo': ('#7A1428', 'ice'), 'kunu': ('#EEE1C6', 'ice'),
 'spaghetti': ('#E8C46A', 'spag'), 'salad_mix': ('#7DB84E', 'leaves'),
}

# swallows (see the Swallow Guide)
FILLS.update({'yam_mash': ('#F6EED8', 'swirl'), 'amala': ('#5E4436', 'swirl'), 'eba': ('#F1DFA8', 'swirl'), 'tuwo': ('#F7F2E6', 'swirl'),
              'plantain_dough': ('#9A8466', 'swirl'), 'oat_dough': ('#DCC9A0', 'swirl'), 'agoyin_mash': ('#A8724A', 'crumbs')})

LEAFY = {'ugu', 'spinach', 'bitterleaf', 'waterleaf', 'ewedu', 'scent_leaf', 'greens', 'lettuce', 'cabbage', 'herbs'}

ADD_COLOR = {'milk': '#FBF5E6', 'water': '#A8D8EE', 'stock': '#E8B65A', 'egg': '#F7D35C', 'batter': '#E9C98B', 'oil': '#F0C04A',
             'palm_oil': '#D9481C', 'coconut_milk': '#FBF7EE', 'yogurt': '#FBF8F0', 'pepper_blend': '#D2432C', 'tomato_can': '#C8392B'}


def _texture(kind, mx, my, rx, ry, color, seed=1):
    rnd = random.Random(seed)
    s = ''

    def pts(n, shrink=0.82):
        out = []
        tries = 0
        while len(out) < n and tries < 400:
            tries += 1
            x = rnd.uniform(-1, 1); y = rnd.uniform(-1, 1)
            if x * x + y * y < 1:
                out.append((mx + x * rx * shrink, my + y * ry * shrink))
        return out
    if kind == 'sheen':
        s += f'<ellipse cx="{mx - rx*0.3:.1f}" cy="{my - ry*0.25:.1f}" rx="{rx*0.32:.1f}" ry="{ry*0.22:.1f}" fill="#ffffff" opacity=".28"/>'
        for x, y in pts(5):
            s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rnd.uniform(1.5,3):.1f}" fill="#F9D26A" opacity=".55"/>'
    elif kind == 'chunks':
        for x, y in pts(10):
            c = rnd.choice(['#ffffff55', '#00000025', '#F2A07A', '#7DB84E'])
            s += f'<rect x="{x-3:.1f}" y="{y-2.5:.1f}" width="6" height="5" rx="1.5" fill="{c}" transform="rotate({rnd.randint(0,90)} {x:.1f} {y:.1f})"/>'
    elif kind == 'leaves':
        for x, y in pts(9):
            s += leaf(x, y, 12, 5, rnd.randint(0, 180), rnd.choice(['#2F6B2A', '#4E9A42', '#5AA64C']), '#ffffff40')
    elif kind == 'beans':
        for x, y in pts(12):
            s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="3.6" ry="2.4" fill="{rnd.choice(["#7A3B22", "#EADFC8", "#5E2A18"])}" transform="rotate({rnd.randint(0,180)} {x:.1f} {y:.1f})"/>'
    elif kind in ('grains', 'flakes'):
        cols = ['#ffffff', '#FBEFD6'] if kind == 'grains' else ['#CFB57E', '#F4E6C2']
        for x, y in pts(34 if kind == 'grains' else 18):
            s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{2.6 if kind=="grains" else 3.5}" ry="1.1" fill="{rnd.choice(cols)}" opacity=".85" transform="rotate({rnd.randint(0,180)} {x:.1f} {y:.1f})"/>'
    elif kind in ('crumbs', 'crumbs_light'):
        for x, y in pts(16):
            s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rnd.uniform(1.2,2.6):.1f}" fill="{"#00000030" if kind=="crumbs" else "#E6DCC5"}"/>'
    elif kind == 'lumps':
        for i, (x, y) in enumerate(pts(6, 0.7)):
            s += blob(x, y, 6, '#F1DD9A', n=7, j=0.25, seed=i + seed)
    elif kind == 'okra':
        for x, y in pts(10):
            s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.2" fill="#8CC66A" stroke="#3E7426" stroke-width="1"/><circle cx="{x:.1f}" cy="{y:.1f}" r="1" fill="#F2F2E0"/>'
    elif kind == 'nuts':
        for x, y in pts(10):
            s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="4" ry="2.8" fill="#E9C48E" stroke="#A97C44" stroke-width=".8"/>'
    elif kind == 'swirl':
        s += f'<path d="M{mx-rx*0.5:.1f},{my:.1f} q{rx*0.25:.1f},{-ry*0.5:.1f} {rx*0.5:.1f},0 q{rx*0.25:.1f},{ry*0.5:.1f} {rx*0.5:.1f},0" stroke="#ffffff" stroke-width="2" fill="none" opacity=".5"/>'
    elif kind == 'water':
        s += ''.join(f'<path d="M{mx-rx*0.5+i*8:.1f},{my-ry*0.3+i*5:.1f} q6,-3 12,0" stroke="#ffffff" stroke-width="1.6" fill="none" opacity=".8"/>' for i in range(3))
    elif kind == 'egg':
        s += f'<ellipse cx="{mx+rx*0.15:.1f}" cy="{my:.1f}" rx="{rx*0.25:.1f}" ry="{ry*0.3:.1f}" fill="#F2A92E" opacity=".6"/>'
    elif kind == 'egg_bits':
        for x, y in pts(7, 0.7):
            s += blob(x, y, 4.5, rnd.choice(['#F7D35C', '#FFFFFF']), n=6, j=0.3, seed=int(x), cls='')
    elif kind == 'spag':
        for i in range(7):
            s += f'<path d="M{mx-rx*0.7+i*4:.1f},{my+ry*0.2:.1f} q{rx*0.3:.1f},{-ry*0.9:.1f} {rx*0.7:.1f},{-ry*0.2:.1f} q{rx*0.3:.1f},{ry*0.4:.1f} {rx*0.5:.1f},{ry*0.4:.1f}" stroke="#F0D488" stroke-width="2.2" fill="none"/>'
        s += f'<ellipse cx="{mx:.1f}" cy="{my-ry*0.2:.1f}" rx="{rx*0.35:.1f}" ry="{ry*0.4:.1f}" fill="#A63A28"/>'
    elif kind == 'pancake':
        s += f'<ellipse class="o" cx="{mx:.1f}" cy="{my:.1f}" rx="{rx*0.55:.1f}" ry="{ry*0.55:.1f}" fill="#D9A35C"/>'
        for x, y in pts(5, 0.4):
            s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="1.4" fill="#B97A36"/>'
    elif kind == 'dome':
        s += f'<ellipse cx="{mx:.1f}" cy="{my-ry*0.6:.1f}" rx="{rx*0.85:.1f}" ry="{ry*1.4:.1f}" fill="{color}" stroke="{INK}" stroke-width="1.4"/>'
        for x, y in pts(6, 0.5):
            s += f'<circle cx="{x:.1f}" cy="{y-ry*0.6:.1f}" r="1.5" fill="#D7B97C"/>'
    elif kind == 'ice':
        for i in range(2):
            x = mx - rx * 0.3 + i * rx * 0.55; y = my - 2 + i
            s += f'<rect x="{x-5:.1f}" y="{y-5:.1f}" width="10" height="9" rx="2" fill="#ffffff" opacity=".75" transform="rotate({15-i*30} {x:.1f} {y:.1f})"/>'
    return s


def surface(mx, my, rx, ry, fill, seed=1, inn=()):
    """the visible top of what is in a vessel"""
    if not fill and not inn:
        return ''
    c, tex = FILLS.get(fill, ('#ddd', None)) if fill else ('#59616A', None)
    cid = uid()
    s = (f'<clipPath id="{cid}"><ellipse cx="{mx:.1f}" cy="{my:.1f}" rx="{rx:.1f}" ry="{ry:.1f}"/></clipPath>'
         f'<ellipse cx="{mx:.1f}" cy="{my:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{c}"/>'
         f'<g clip-path="url(#{cid})">{_texture(tex, mx, my, rx, ry, c, seed)}</g>')
    n = len(inn)
    for i, name in enumerate(inn):
        if n == 1:
            x = mx
        else:
            x = mx - rx * 0.55 + i * (rx * 1.1) / (n - 1)
        sz = min(34, rx * 0.9) if n == 1 else min(28, rx * 0.75)
        s += place(name, x, my - sz * 0.18, sz, rot=(i * 23) % 30 - 15)
    return s


# ─────────────────────────────── vessels ───────────────────────────────
def pot(cx, fill, inn, lid, seed):
    my, rx, ry = 82, 54, 12
    s = (f'<path class="o" d="M{cx-56},{my} L{cx-52},{my+44} Q{cx-50},{my+54} {cx-38},{my+54} L{cx+38},{my+54} Q{cx+50},{my+54} {cx+52},{my+44} L{cx+56},{my} Z" fill="#A9B4BC"/>'
         f'<path d="M{cx-46},{my+8} L{cx-43},{my+46}" stroke="#D6DDE1" stroke-width="5" stroke-linecap="round"/>'
         f'<path class="o" d="M{cx-56},{my+14} q-12,0 -12,7 q0,6 12,6" fill="none" stroke-width="4"/>'
         f'<path class="o" d="M{cx+56},{my+14} q12,0 12,7 q0,6 -12,6" fill="none" stroke-width="4"/>'
         f'<ellipse class="o" cx="{cx}" cy="{my}" rx="58" ry="14" fill="#C9D1D6"/>'
         f'<ellipse cx="{cx}" cy="{my+1}" rx="{rx}" ry="{ry}" fill="#59616A"/>')
    s += surface(cx, my + 2, rx - 2, ry - 2, fill, seed, inn)
    if lid:
        s += (f'<path class="o" d="M{cx-60},{my} Q{cx-56},{my-30} {cx},{my-32} Q{cx+56},{my-30} {cx+60},{my} Q{cx},{my+12} {cx-60},{my}Z" fill="#B8C2C9"/>'
              f'<path d="M{cx-40},{my-14} Q{cx-20},{my-26} {cx+6},{my-26}" stroke="#E3E8EB" stroke-width="4" fill="none" stroke-linecap="round"/>'
              f'<rect class="o" x="{cx-10}" y="{my-40}" width="20" height="9" rx="3" fill="#3C3F44"/>')
    return s, (cx, my + 2, rx, ry), my + 54


def pan(cx, fill, inn, lid, seed):
    cx -= 14
    my, rx, ry = 96, 62, 15
    s = (f'<path class="o" d="M{cx+58},{my+4} L{cx+108},{my-8} q6,0 6,6 q0,4 -4,5 L{cx+60},{my+14}z" fill="#8B5A2B"/>'
         f'<path class="o" d="M{cx-64},{my} L{cx-56},{my+16} Q{cx-52},{my+22} {cx-42},{my+22} L{cx+42},{my+22} Q{cx+52},{my+22} {cx+56},{my+16} L{cx+64},{my} Z" fill="#3E4247"/>'
         f'<ellipse class="o" cx="{cx}" cy="{my}" rx="65" ry="16" fill="#5A5F66"/>'
         f'<ellipse cx="{cx}" cy="{my+1}" rx="{rx-2}" ry="{ry-2}" fill="#2F3338"/>')
    s += surface(cx, my + 1, rx - 6, ry - 4, fill, seed, inn)
    if lid:
        s += (f'<path class="o" d="M{cx-64},{my} Q{cx-60},{my-26} {cx},{my-28} Q{cx+60},{my-26} {cx+64},{my} Q{cx},{my+12} {cx-64},{my}Z" fill="#DCE8EE" opacity=".5"/>'
              f'<path d="M{cx-44},{my-10} Q{cx-28},{my-22} {cx-6},{my-23}" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/>'
              f'<rect class="o" x="{cx-9}" y="{my-36}" width="18" height="8" rx="3" fill="#3C3F44"/>')
    return s, (cx, my + 1, rx - 6, ry - 4), my + 22


def bowl(cx, fill, inn, lid, seed):
    my, rx, ry = 84, 58, 15
    s = (f'<ellipse class="o" cx="{cx}" cy="{my+58}" rx="26" ry="5" fill="#E3D3B8"/>'
         f'<path class="o" d="M{cx-60},{my} Q{cx-58},{my+60} {cx},{my+60} Q{cx+58},{my+60} {cx+60},{my} Z" fill="#F1E4CC"/>'
         f'<path d="M{cx-57},{my+14} Q{cx},{my+30} {cx+57},{my+14}" stroke="#6A9A57" stroke-width="6" fill="none"/>'
         f'<path d="M{cx-44},{my+20} Q{cx-40},{my+44} {cx-22},{my+52}" stroke="#ffffff" stroke-width="4" fill="none" opacity=".7"/>'
         f'<ellipse class="o" cx="{cx}" cy="{my}" rx="60" ry="16" fill="#E8D8BC"/>')
    s += surface(cx, my + 1, rx - 3, ry - 3, fill or 'none_', seed, inn) if (fill or inn) else f'<ellipse cx="{cx}" cy="{my+1}" rx="{rx-3}" ry="{ry-3}" fill="#CDB994"/>'
    if lid:
        s += f'<path class="o" d="M{cx-62},{my+2} Q{cx},{my-14} {cx+62},{my+2} Q{cx},{my+12} {cx-62},{my+2}Z" fill="#E6F0F4" opacity=".85"/>'
    return s, (cx, my + 1, rx - 3, ry - 3), my + 60


def jar_(cx, fill, inn, lid, seed):
    x0, x1, top, bot = cx - 30, cx + 30, 52, 140
    c = FILLS.get(fill, ('#ddd', None))[0] if fill else '#EEF6F7'
    s = (f'<rect class="o" x="{x0}" y="{top}" width="60" height="{bot-top}" rx="10" fill="#EEF6F7"/>'
         f'<rect x="{x0+3}" y="{top+22}" width="54" height="{bot-top-25}" rx="7" fill="{c}"/>'
         f'<ellipse cx="{cx}" cy="{top+22}" rx="27" ry="5" fill="{c}" stroke="#00000020"/>'
         f'<path d="M{x0+9},{top+28} v52" stroke="#ffffff" stroke-width="4" opacity=".55" stroke-linecap="round"/>')
    s += _texture(FILLS.get(fill, (None, None))[1], cx, top + 50, 22, 26, c, seed) if fill in ('oats', 'dressing') else ''
    if lid:
        s += f'<rect class="o" x="{x0-3}" y="{top-12}" width="66" height="15" rx="4" fill="#C8442F"/>'
    return s, (cx, top + 22, 27, 5), bot


def blender(cx, fill, inn, lid, seed):
    c = FILLS.get(fill, ('#ddd', None))[0] if fill else '#EEF6F7'
    s = (f'<path class="o" d="M{cx-34},{142} h68 l-6,-26 h-56z" fill="#4A4F55"/>'
         f'<circle cx="{cx}" cy="131" r="5" fill="#C8442F" stroke="{INK}" stroke-width="1.2"/>'
         f'<path class="o" d="M{cx-34},42 h68 l-10,74 h-48z" fill="#E6F2F6"/>'
         f'<path d="M{cx-30},72 h60 l-6,42 h-48z" fill="{c}"/>'
         f'<path class="o" d="M{cx-34},42 h68 l-10,74 h-48z" fill="none"/>'
         f'<path class="o" d="M{cx+34},52 q16,0 16,14 v22 q0,10 -14,12" fill="none" stroke-width="4"/>'
         f'<rect class="o" x="{cx-37}" y="34" width="74" height="10" rx="3" fill="#3C3F44"/>'
         f'<path d="M{cx-24},50 l4,60" stroke="#ffffff" stroke-width="4" opacity=".6" stroke-linecap="round"/>')
    return s, (cx, 70, 30, 6), 142


def tray(cx, fill, inn, lid, seed):
    s = (f'<path class="o" d="M{cx-86},112 L{cx-74},86 H{cx+74} L{cx+86},112 Z" fill="#8E9AA3"/>'
         f'<path class="o" d="M{cx-86},112 V122 H{cx+86} V112 Z" fill="#6E7A83"/>'
         f'<path d="M{cx-76},108 L{cx-67},90 H{cx+67} L{cx+76},108 Z" fill="{FILLS.get(fill, ("#B7C1C8", None))[0] if fill else "#B7C1C8"}"/>')
    if fill:
        cid = uid()
        s += (f'<clipPath id="{cid}"><path d="M{cx-76},108 L{cx-67},90 H{cx+67} L{cx+76},108 Z"/></clipPath>'
              f'<g clip-path="url(#{cid})">{_texture(FILLS.get(fill, (None, None))[1], cx, 99, 70, 9, "", seed)}</g>')
    n = len(inn)
    for i, name in enumerate(inn):
        x = cx if n == 1 else cx - 48 + i * 96 / (n - 1)
        s += place(name, x, 92, 40 if n == 1 else 34)
    return s, (cx, 99, 66, 8), 122


def board(cx, fill, inn, lid, seed):
    s = (f'<path class="o" d="M30,116 L46,92 H206 L222,116 Z" fill="#D7A46A"/>'
         f'<path class="o" d="M30,116 V124 H222 V116 Z" fill="#B07B45"/>'
         f'<ellipse cx="196" cy="100" rx="7" ry="3.5" fill="#B07B45" stroke="{INK}" stroke-width="1.2"/>'
         f'<path d="M60,104 h40 M120,98 h50 M80,111 h60" stroke="#C48E55" stroke-width="1.5"/>')
    for i, name in enumerate(inn):
        s += place(name, 126 + (i - (len(inn) - 1) / 2) * 44, 92, 46)
    return s, (126, 104, 80, 10), 124


def oven(cx, fill, inn, lid, seed):
    s = (f'<rect class="o" x="{cx-70}" y="34" width="140" height="114" rx="10" fill="#3F4650"/>'
         f'<rect class="o" x="{cx-70}" y="34" width="140" height="22" rx="10" fill="#555D68"/>'
         + ''.join(f'<circle cx="{cx-50+i*22}" cy="45" r="5" fill="#C9D1D6" stroke="{INK}" stroke-width="1.2"/>' for i in range(3))
         + f'<rect x="{cx+26}" y="40" width="30" height="10" rx="2" fill="#1E2328"/><text x="{cx+41}" y="48" font-size="7" fill="#F2A33A" text-anchor="middle" font-family="Inter">ON</text>'
         f'<rect class="o" x="{cx-56}" y="66" width="112" height="70" rx="8" fill="#F3B562"/>'
         f'<rect x="{cx-50}" y="72" width="100" height="58" rx="5" fill="#F7C97F"/>'
         f'<path d="M{cx-50},118 h100" stroke="#8E9AA3" stroke-width="2"/>'
         f'<rect class="o" x="{cx-40}" y="58" width="80" height="6" rx="3" fill="#C9D1D6"/>')
    n = len(inn)
    for i, name in enumerate(inn):
        x = cx if n == 1 else cx - 22 + i * 44 / (n - 1)
        s += place(name, x, 104, 46 if n == 1 else 34)
    return s, (cx, 104, 40, 8), 148


def grill(cx, fill, inn, lid, seed):
    s = (f'<path class="o" d="M{cx-88},118 L{cx-80},142 H{cx+80} L{cx+88},118 Z" fill="#2F3338"/>'
         f'<path d="M{cx-80},120 H{cx+80}" stroke="#F28C28" stroke-width="6" opacity=".85"/>'
         + ''.join(f'<circle cx="{cx-70+i*14}" cy="{124+(i%2)*2}" r="5" fill="{["#F28C28", "#C8442F", "#FFD23F"][i%3]}"/>' for i in range(11))
         + ''.join(f'<path d="M{cx-86+i*12},112 L{cx-82+i*12},118" stroke="#9AA5AE" stroke-width="2.5"/>' for i in range(15))
         + f'<path class="o" d="M{cx-90},112 H{cx+90}" stroke-width="3" fill="none"/>')
    n = len(inn)
    for i, name in enumerate(inn):
        s += place(name, cx - 40 + i * 40, 96, 58, rot=10)
    return s, (cx, 108, 70, 6), 142


def plate(cx, fill, inn, lid, seed):
    my = 108
    s = (f'<ellipse cx="{cx}" cy="{my+6}" rx="84" ry="24" fill="#00000018"/>'
         f'<ellipse class="o" cx="{cx}" cy="{my}" rx="82" ry="24" fill="#FFFFFF"/>'
         f'<ellipse cx="{cx}" cy="{my}" rx="62" ry="17" fill="#F4EFE6"/>')
    if fill:
        c, tex = FILLS.get(fill, ('#ddd', None))
        s += blob(cx, my - 4, 0, c) if False else ''
        s += f'<ellipse class="o" cx="{cx}" cy="{my-4}" rx="50" ry="14" fill="{c}"/>'
        cid = uid()
        s += f'<clipPath id="{cid}"><ellipse cx="{cx}" cy="{my-4}" rx="50" ry="14"/></clipPath><g clip-path="url(#{cid})">{_texture(tex, cx, my-4, 50, 14, c, seed)}</g>'
    n = len(inn)
    for i, name in enumerate(inn):
        x = cx if n == 1 else cx - 30 + i * 60 / (n - 1)
        s += place(name, x, my - 14, 52 if n == 1 else 40, rot=(i * 17) % 20 - 10)
    return s, (cx, my - 4, 50, 14), my + 24


def mortar(cx, fill, inn, lid, seed):
    s = (f'<path class="o" d="M{cx-46},82 L{cx-28},140 H{cx+28} L{cx+46},82 Z" fill="#A8713F"/>'
         f'<path d="M{cx-36},96 Q{cx},102 {cx+36},96 M{cx-31},114 Q{cx},120 {cx+31},114" stroke="#8C5A2B" stroke-width="2" fill="none"/>'
         f'<ellipse class="o" cx="{cx}" cy="82" rx="46" ry="11" fill="#C48E55"/>'
         f'<ellipse cx="{cx}" cy="83" rx="39" ry="8" fill="{FILLS.get(fill, ("#5A3A22", None))[0] if fill else "#5A3A22"}"/>'
         f'<path class="o" d="M{cx+8},78 L{cx+52},18" stroke="#C8925A" stroke-width="9" stroke-linecap="round"/>'
         f'<path d="M{cx+8},78 L{cx+52},18" stroke="#DDB07A" stroke-width="5" stroke-linecap="round"/>')
    return s, (cx, 83, 39, 8), 140


def sieve(cx, fill, inn, lid, seed):
    c = FILLS.get(fill, ('#ddd', None))[0] if fill else None
    s = (f'<ellipse class="o" cx="{cx}" cy="140" rx="24" ry="5" fill="#E3D3B8"/>'
         f'<path class="o" d="M{cx-52},110 Q{cx-50},142 {cx},142 Q{cx+50},142 {cx+52},110 Z" fill="#F1E4CC"/>'
         f'<ellipse class="o" cx="{cx}" cy="110" rx="52" ry="12" fill="#E8D8BC"/>')
    if c:
        s += f'<ellipse cx="{cx}" cy="111" rx="47" ry="9" fill="{c}"/>'
    pid = uid('p')
    s += (f'<pattern id="{pid}" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0,0 L5,5 M5,0 L0,5" stroke="#7D8890" stroke-width=".8"/></pattern>'
          f'<path class="o" d="M{cx+44},66 L{cx+96},50" stroke-width="5"/>'
          f'<path class="o" d="M{cx-46},66 Q{cx-44},104 {cx},104 Q{cx+44},104 {cx+46},66 Z" fill="#DDE3E6"/>'
          f'<path d="M{cx-46},66 Q{cx-44},104 {cx},104 Q{cx+44},104 {cx+46},66 Z" fill="url(#{pid})"/>'
          f'<ellipse class="o" cx="{cx}" cy="66" rx="47" ry="11" fill="#C9D1D6"/>'
          f'<ellipse cx="{cx}" cy="67" rx="42" ry="8" fill="#8E9AA3"/>')
    return s, (cx, 67, 42, 8), 142


def steam_pot(cx, fill, inn, lid, seed):
    s, mouth, yb = pot(cx, None, (), False, seed)
    # cut-away window showing parcels on a rack above water
    s += (f'<rect x="{cx-40}" y="96" width="80" height="34" rx="6" fill="#EEF4F6" stroke="{INK}" stroke-width="1.4" stroke-dasharray="3 2"/>'
          f'<rect x="{cx-39}" y="120" width="78" height="9" rx="4" fill="#A8D8EE"/>'
          f'<path d="M{cx-38},118 H{cx+38}" stroke="#7D8890" stroke-width="2"/>'
          + ''.join(f'<path class="o" d="M{cx-30+i*22},116 l9,-16 l9,16z" fill="#4E9A42"/>' for i in range(3)))
    s += (f'<path class="o" d="M{cx-60},82 Q{cx-56},52 {cx},50 Q{cx+56},52 {cx+60},82 Q{cx},94 {cx-60},82Z" fill="#B8C2C9"/>'
          f'<rect class="o" x="{cx-10}" y="42" width="20" height="9" rx="3" fill="#3C3F44"/>')
    return s, mouth, yb


def glass(cx, fill, inn, lid, seed):
    c = FILLS.get(fill, ('#ddd', None))[0] if fill else '#EEF6F7'
    s = (f'<path class="o" d="M{cx-30},50 L{cx-24},140 H{cx+24} L{cx+30},50 Z" fill="#EEF6F7"/>'
         f'<path d="M{cx-27},66 L{cx-22},136 H{cx+22} L{cx+27},66 Z" fill="{c}"/>'
         f'<rect x="{cx-14}" y="72" width="11" height="10" rx="2" fill="#ffffff" opacity=".7" transform="rotate(15 {cx-8} 77)"/>'
         f'<rect x="{cx+2}" y="80" width="11" height="10" rx="2" fill="#ffffff" opacity=".7" transform="rotate(-10 {cx+7} 85)"/>'
         f'<path d="M{cx-20},70 L{cx-16},130" stroke="#ffffff" stroke-width="3" opacity=".5"/>'
         f'<path class="o" d="M{cx+10},60 L{cx+30},26" stroke="#C8442F" stroke-width="4"/>'
         f'<path class="o" d="M{cx-30},50 L{cx-24},140 H{cx+24} L{cx+30},50 Z" fill="none"/>')
    return s, (cx, 66, 26, 4), 140


def toast(cx, fill, inn, lid, seed):
    s, mouth, yb = plate(cx, None, (), False, seed)
    c, tex = FILLS.get(fill, ('#ddd', None))
    s += (f'<path class="o" d="M{cx-44},112 L{cx-40},80 Q{cx-44},64 {cx-28},64 Q{cx},56 {cx+28},64 Q{cx+44},64 {cx+40},80 L{cx+44},112 Z" fill="#A86B32"/>'
          f'<path d="M{cx-38},108 L{cx-35},82 Q{cx-38},70 {cx-26},70 Q{cx},63 {cx+26},70 Q{cx+38},70 {cx+35},82 L{cx+38},108 Z" fill="#D8A35C"/>')
    s += blob(cx, 84, 26, c, n=9, j=0.15, seed=3)
    s += _texture(tex, cx, 84, 22, 14, c, seed)
    return s, (cx, 84, 26, 14), yb


def leafwrap(cx, fill, inn, lid, seed):
    c = FILLS.get(fill, ('#E08A5A', None))[0]
    s = (f'<path class="o" d="M{cx-60},70 Q{cx},150 {cx+4},150 Q{cx+10},150 {cx+60},70 Q{cx},54 {cx-60},70Z" fill="#4E9A42"/>'
         f'<path d="M{cx+2},146 L{cx},76" stroke="#2F6B2A" stroke-width="2"/>'
         + ''.join(f'<path d="M{cx},{90+i*12} L{cx-26+i*4},{82+i*12} M{cx},{90+i*12} L{cx+26-i*4},{82+i*12}" stroke="#2F6B2A" stroke-width="1.2"/>' for i in range(4))
         + f'<ellipse class="o" cx="{cx}" cy="72" rx="50" ry="11" fill="{c}"/>')
    return s, (cx, 72, 46, 9), 150


def leafplate(cx, fill, inn, lid, seed):
    s, mouth, yb = plate(cx, None, (), False, seed)
    s += (f'<path class="o" d="M{cx-74},110 Q{cx-30},84 {cx+70},96 Q{cx+30},124 {cx-74},110Z" fill="#4E9A42"/>'
          f'<path d="M{cx-70},110 Q{cx},100 {cx+66},97" stroke="#2F6B2A" stroke-width="1.5" fill="none"/>')
    c, tex = FILLS['rice_brown']
    s += f'<ellipse class="o" cx="{cx-14}" cy="100" rx="40" ry="13" fill="{c}"/>'
    cid = uid()
    s += f'<clipPath id="{cid}"><ellipse cx="{cx-14}" cy="100" rx="40" ry="13"/></clipPath><g clip-path="url(#{cid})">{_texture(tex, cx-14, 100, 40, 13, c, seed)}</g>'
    s += (f'<path class="o" d="M{cx+30},92 q18,26 40,0z" fill="#F1E4CC"/><ellipse class="o" cx="{cx+50}" cy="92" rx="20" ry="6" fill="#5C7A2A"/>'
          + place('egg_boiled', cx + 50, 88, 18))
    return s, mouth, yb


SCENES = {'pot': pot, 'pan': pan, 'bowl': bowl, 'jar': jar_, 'blender': blender, 'tray': tray, 'board': board, 'oven': oven,
          'grill': grill, 'plate': plate, 'mortar': mortar, 'sieve': sieve, 'steam': steam_pot, 'glass': glass, 'toast': toast,
          'leaf': leafwrap, 'leafplate': leafplate}


# ─────────────────────────────── extras ───────────────────────────────
def flames(cx, y, level, width=90):
    if not level: return ''
    h = {1: 9, 2: 13, 3: 18}[level]
    s = f'<path d="M{cx-width/2-6},{y+h+3} H{cx+width/2+6}" stroke="#3C3F44" stroke-width="4" stroke-linecap="round"/>'
    for i in range(5):
        x = cx - width / 2 + 8 + i * (width - 16) / 4
        hh = h * (0.85 + 0.25 * ((i * 7) % 3) / 2)
        s += (f'<path class="o" d="M{x-6},{y+h} Q{x-7},{y+h-hh*0.6} {x},{y+h-hh} Q{x+7},{y+h-hh*0.6} {x+6},{y+h} Z" fill="#F28C28"/>'
              f'<path d="M{x-3},{y+h} Q{x-3},{y+h-hh*0.4} {x},{y+h-hh*0.6} Q{x+3},{y+h-hh*0.4} {x+3},{y+h} Z" fill="#FFD23F"/>')
    return s


def steam_lines(cx, y, n=3, big=True):
    s = ''
    for i in range(n):
        x = cx - (n - 1) * 13 + i * 26
        s += f'<path d="M{x},{y} q-8,-10 0,-20 q8,-10 0,-20" stroke="#9AA5AE" stroke-width="{3 if big else 2}" fill="none" stroke-linecap="round" opacity=".8"/>'
    return s


def arrow(x0, y0, x1, y1, bend=-30, color=INK, dashed=True):
    mxp, myp = (x0 + x1) / 2 + bend * 0.4, (y0 + y1) / 2 + bend
    ang = math.atan2(y1 - myp, x1 - mxp)
    a1 = (x1 - 9 * math.cos(ang - 0.45), y1 - 9 * math.sin(ang - 0.45))
    a2 = (x1 - 9 * math.cos(ang + 0.45), y1 - 9 * math.sin(ang + 0.45))
    return (f'<path d="M{x0:.1f},{y0:.1f} Q{mxp:.1f},{myp:.1f} {x1:.1f},{y1:.1f}" stroke="{color}" stroke-width="2.4" fill="none" '
            + ('stroke-dasharray="5 4" ' if dashed else '') + 'stroke-linecap="round"/>'
            f'<path d="M{a1[0]:.1f},{a1[1]:.1f} L{x1:.1f},{y1:.1f} L{a2[0]:.1f},{a2[1]:.1f}" stroke="{color}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')


def badge(x, y, text, kind='time'):
    w = 16 + 6.2 * len(text) + 14
    col = {'time': INK, 'temp': '#C8442F', 'chill': '#3D7FB5'}[kind]
    s = f'<rect x="{x - w:.1f}" y="{y}" width="{w:.1f}" height="20" rx="10" fill="{col}"/>'
    ix = x - w + 12
    if kind == 'time':
        s += f'<circle cx="{ix}" cy="{y+10}" r="6" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M{ix},{y+6} V{y+10} L{ix+3},{y+12}" stroke="#fff" stroke-width="1.6" fill="none"/>'
    elif kind == 'temp':
        s += f'<path d="M{ix},{y+4} V{y+12}" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="{ix}" cy="{y+14}" r="3.2" fill="#fff"/>'
    else:
        s += ''.join(f'<path d="M{ix-6*math.cos(a):.1f},{y+10-6*math.sin(a):.1f} L{ix+6*math.cos(a):.1f},{y+10+6*math.sin(a):.1f}" stroke="#fff" stroke-width="1.6"/>' for a in (0, 1.05, 2.1))
    s += f'<text x="{ix+10}" y="{y+14.2}" font-family="Inter" font-weight="700" font-size="11" fill="#fff">{text}</text>'
    return s, w


def spoon(mx, my):
    return (f'<path class="o" d="M{mx+8},{my-6} L{mx+58},{my-74}" stroke="#A8713F" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M{mx+8},{my-6} L{mx+58},{my-74}" stroke="#D7A46A" stroke-width="3.5" stroke-linecap="round"/>'
            f'<ellipse class="o" cx="{mx+4}" cy="{my-2}" rx="11" ry="6" fill="#C8925A" transform="rotate(-50 {mx+4} {my-2})"/>')


def circ_arrow(mx, my, rx, ry):
    return (f'<path d="M{mx-rx},{my} A{rx},{ry} 0 1 0 {mx},{my-ry}" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".95"/>'
            f'<path d="M{mx-6},{my-ry-5} L{mx+1},{my-ry} L{mx-6},{my-ry+5}" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/>')


def knife(x, y, ang=-20, s=1):
    return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
            f'<path class="o" d="M0,0 L70,0 Q76,6 70,12 L0,12 Z" fill="#DDE3E6"/>'
            f'<path d="M4,3 H64" stroke="#ffffff" stroke-width="2"/>'
            f'<rect class="o" x="-36" y="1" width="38" height="11" rx="4" fill="#3C3F44"/>'
            f'<circle cx="-26" cy="6.5" r="1.6" fill="#C9D1D6"/><circle cx="-12" cy="6.5" r="1.6" fill="#C9D1D6"/></g>')


def whisk(mx, my):
    s = f'<path class="o" d="M{mx+36},{my-66} L{mx+14},{my-22}" stroke="#3C3F44" stroke-width="7" stroke-linecap="round"/>'
    for k in (-9, 0, 9):
        s += f'<ellipse cx="{mx+4}" cy="{my-6}" rx="{8+abs(k)/3}" ry="22" fill="none" stroke="#9AA5AE" stroke-width="2" transform="rotate({25+k} {mx+4} {my-6})"/>'
    return s + motion(mx - 40, my - 30) + motion(mx + 52, my - 30, flip=True)


def motion(x, y, flip=False):
    d = -1 if flip else 1
    return ''.join(f'<path d="M{x},{y+i*9} q{-6*d},4 {-12*d},0" stroke="{INK}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>' for i in range(3))


def masher(mx, my):
    hx, hy = mx + 6, my + 1
    wire = (f'M{hx},{hy-44} L{hx},{hy-30} M{hx},{hy-30} L{hx-15},{hy-5} M{hx},{hy-30} L{hx+15},{hy-5} '
            f'M{hx-19},{hy-3} l6,-5 l6,5 l6,-5 l6,5 l6,-5 l7,5')
    return (f'<path d="{wire}" stroke="{INK}" stroke-width="5.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{wire}" stroke="#AEB8BF" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<rect class="o" x="{hx-6}" y="{hy-70}" width="12" height="28" rx="6" fill="#B5652E"/>'
            f'<path d="M{hx-2},{hy-66} v18" stroke="#E3A36A" stroke-width="2" stroke-linecap="round"/>'
            + ''.join(f'<path d="M{x},{hy-44} v14 M{x-4},{hy-34} L{x},{hy-29} L{x+4},{hy-34}" stroke="{INK}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
                      for x in (hx - 34, hx + 34)))


def spatula(x, y):
    return (f'<path class="o" d="M{x},{y} L{x+44},{y-40}" stroke="#3C3F44" stroke-width="6" stroke-linecap="round"/>'
            f'<rect class="o" x="{x-20}" y="{y-6}" width="26" height="16" rx="3" fill="#9AA5AE" transform="rotate(-42 {x} {y})"/>')


def faucet(x, y, c='#8EC9E8'):
    return (f'<path class="o" d="M{x-34},{y-30} H{x+4} Q{x+14},{y-30} {x+14},{y-20} V{y-14}" fill="none" stroke="#9AA5AE" stroke-width="8" stroke-linecap="round"/>'
            f'<path d="M{x+14},{y-10} Q{x+16},{y+20} {x+12},{y+44}" stroke="{c}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>'
            + ''.join(f'<circle cx="{x+4+i*10}" cy="{y+50+(i%2)*4}" r="2.2" fill="{c}"/>' for i in range(3)))


def drips(x, y, c, n=3):
    return ''.join(f'<path d="M{x-12+i*12},{y+i%2*4} q-3,6 0,8 q3,-2 0,-8z" fill="{c}" stroke="{INK}" stroke-width=".8"/>' for i in range(n))


def sparkle(x, y, s=6):
    return f'<path d="M{x},{y-s} L{x+s*0.3},{y-s*0.3} L{x+s},{y} L{x+s*0.3},{y+s*0.3} L{x},{y+s} L{x-s*0.3},{y+s*0.3} L{x-s},{y} L{x-s*0.3},{y-s*0.3}Z" fill="#E7B53C"/>'


def fork(x, y):
    return (f'<g transform="translate({x},{y}) rotate(18)"><rect class="o" x="-3" y="0" width="6" height="44" rx="3" fill="#C9D1D6"/>'
            f'<path class="o" d="M-9,-22 v14 q0,8 9,8 q9,0 9,-8 v-14 M-3,-22 v14 M3,-22 v14" fill="none"/></g>')


def rolling_pin(x, y):
    return (f'<rect class="o" x="{x-40}" y="{y-8}" width="80" height="16" rx="7" fill="#D7A46A"/>'
            f'<rect class="o" x="{x-56}" y="{y-4}" width="18" height="8" rx="4" fill="#B07B45"/><rect class="o" x="{x+38}" y="{y-4}" width="18" height="8" rx="4" fill="#B07B45"/>')


def snowflake(x, y, s=8):
    return ''.join(f'<path d="M{x-s*math.cos(a):.1f},{y-s*math.sin(a):.1f} L{x+s*math.cos(a):.1f},{y+s*math.sin(a):.1f}" stroke="#3D7FB5" stroke-width="2.4" stroke-linecap="round"/>' for a in (0, 1.05, 2.1))


def pieces(name, x, y, n=5, seed=1):
    """small diced pieces of an ingredient on a board"""
    rnd = random.Random(seed)
    s = ''
    for i in range(n):
        px, py = x + rnd.uniform(-16, 16), y + rnd.uniform(-4, 6)
        s += place(name, px, py, 13, rot=rnd.randint(0, 90))
    return s


# ─────────────────────────────── compose ───────────────────────────────
def panel(v, seed=1):
    _uid[0] += 0
    sc = v['s']
    add = v.get('add') or []
    act = v.get('act')
    on_board = sc == 'board'
    cx = 120 if (on_board or not add) else 134
    if sc in ('oven', 'grill', 'tray', 'plate', 'toast', 'leafplate'):
        cx = 128 if add else 120
    inn = list(v.get('inn') or [])
    if on_board and add and act in ('chop', 'slice', 'peel', 'grate'):
        inn = []
    body, (mx, my, rx, ry), yb = SCENES[sc](cx, v.get('fill'), inn, v.get('lid'), seed)
    out = [f'<rect x="1" y="1" width="{W-2}" height="{H-2}" rx="14" fill="#FBF3E4" stroke="#E9DCC3" stroke-width="2"/>']

    # board scenes: ingredients lie on the board, cut pieces beside them
    if on_board:
        out.append(body)
        n = len(add)
        if act in ('chop', 'slice', 'peel', 'grate') and n:
            for i, name in enumerate(add):
                x = 76 + i * (100 / max(1, n - 1) if n > 1 else 0) if n > 1 else 104
                out.append(place(name, x, 88, 40 if n > 2 else 48, rot=-8 + i * 6))
                out.append(pieces(name, x + 18, 108, 3, seed + i))
            if act == 'peel':
                out.append('<path d="M150,70 q20,-10 30,6 q6,14 -10,16 q-14,0 -10,-10" stroke="#7A5135" stroke-width="5" fill="none" stroke-linecap="round"/>')
            out.append(knife(150 if n < 3 else 162, 58, -28, 0.95))
        elif act == 'shred':
            out.append(place('chicken', 104, 92, 46))
            out.append(blob(150, 102, 18, '#E0B07A', n=10, j=0.25, seed=4))
            out.append(fork(132, 50) + fork(166, 52))
        elif act in ('knead', 'fold'):
            out.append(arrow(70, 70, 104, 86, bend=-18, dashed=False) + arrow(186, 70, 152, 86, bend=-18, dashed=False))
        elif act == 'skewer':
            pass
        elif act == 'slice':
            out.append(knife(150, 58, -28, 0.95))
        if act == 'rest':
            out.append(steam_lines(126, 70, 3, big=False))
    else:
        # add-icons at top-left with an arrow into the vessel
        if add and sc not in ('plate',) or (sc == 'plate' and add):
            n = len(add)
            sz = 30 if n <= 3 else 26
            gap = 32 if n <= 3 else 27
            x0 = 22
            for i, name in enumerate(add):
                out.append(place(name, x0 + i * gap, 26, sz))
            ax0 = x0 + (n - 1) * gap * 0.5
            if act != 'pour':
                out.append(arrow(ax0 + 4, 44, mx - rx * 0.35, my - ry - 4, bend=-6 if sc != 'blender' else -10))
        out.append(body)

    # heat under the vessel
    if v.get('heat') and sc in ('pot', 'pan', 'steam'):
        out.append(flames(mx if sc != 'pan' else mx, yb + 1, v['heat'], width=96 if sc != 'pan' else 104))

    # action overlays
    if act in ('stir', 'mix') and sc in ('pot', 'pan', 'bowl'):
        out.append(circ_arrow(mx, my, rx * 0.5, ry * 0.55) + spoon(mx, my))
    elif act == 'whisk' and sc in ('pot', 'pan', 'bowl'):
        out.append(whisk(mx, my))
    elif act == 'mash' and sc in ('pot', 'bowl', 'pan'):
        out.append(masher(mx, my))
    elif act == 'boil':
        out.append(''.join(f'<circle cx="{mx - rx*0.5 + i*rx*0.33:.1f}" cy="{my - 1 + (i%2)*3:.1f}" r="{3.5+(i%3)}" fill="#ffffff" opacity=".75"/>' for i in range(4)))
        if sc in ('pot', 'pan') and not v.get('lid'):
            out.append(steam_lines(mx, my - ry - 4, 3))
    elif act == 'simmer':
        out.append(''.join(f'<circle cx="{mx - rx*0.4 + i*rx*0.4:.1f}" cy="{my + (i%2)*2:.1f}" r="2.2" fill="#ffffff" opacity=".7"/>' for i in range(3)))
        if not v.get('lid'):
            out.append(steam_lines(mx, my - ry - 4, 2, big=False))
        else:
            out.append(steam_lines(mx + 46, my - 30, 1, big=False))
    elif act == 'fry':
        out.append(''.join(f'<path d="M{mx - rx*0.8 + i*rx*0.4:.1f},{my - ry - 2:.1f} l{3 if i%2 else -3},-8" stroke="{INK}" stroke-width="2" stroke-linecap="round"/>' for i in range(5)))
        out.append(''.join(f'<circle cx="{mx - rx*0.6 + i*rx*0.3:.1f}" cy="{my - ry - 12 - (i%2)*5:.1f}" r="1.8" fill="#F0C04A" stroke="{INK}" stroke-width=".8"/>' for i in range(5)))
    elif act == 'pour':
        c = ADD_COLOR.get(add[0] if add else '', FILLS.get(v.get('fill'), ('#F0C04A',))[0])
        px, py = mx - rx * 0.4, max(34, my - 58)
        tx, ty = px - 16.4, py - 11.5
        out.append(f'<path d="M{px:.1f},{py:.1f} Q{px+3:.1f},{(py+my)/2:.1f} {mx-rx*0.1:.1f},{my-2:.1f}" stroke="{c}" stroke-width="6" fill="none" stroke-linecap="round"/>'
                   f'<path d="M{px+2.5:.1f},{py+2:.1f} Q{px+5.5:.1f},{(py+my)/2:.1f} {mx-rx*0.1+2:.1f},{my-3:.1f}" stroke="{INK}" stroke-width="1" fill="none" opacity=".35"/>'
                   f'<g transform="translate({tx:.1f},{ty:.1f}) rotate(35)">'
                   f'<path class="o" d="M-20,0 Q-19,22 0,22 Q19,22 20,0 Z" fill="#F1E4CC"/>'
                   f'<path d="M-18,7 Q0,15 18,7" stroke="#6A9A57" stroke-width="3" fill="none"/>'
                   f'<ellipse class="o" cx="0" cy="0" rx="20" ry="6" fill="{c}"/></g>')
    elif act == 'blend':
        out.append(f'<path d="M{mx-18},{100} q18,-14 36,0 M{mx-14},{88} q14,-10 28,0" stroke="#ffffff" stroke-width="2.4" fill="none" opacity=".85"/>'
                   + motion(mx - 46, 70) + motion(mx + 64, 70, flip=True))
    elif act == 'flip':
        out.append(spatula(mx + 6, my - 24) + f'<ellipse class="o" cx="{mx-18}" cy="{my-34}" rx="22" ry="8" fill="#D9A35C" transform="rotate(-18 {mx-18} {my-34})"/>'
                   + f'<path d="M{mx-46},{my-14} Q{mx-46},{my-58} {mx-12},{my-60}" stroke="{INK}" stroke-width="2.2" fill="none" stroke-dasharray="4 3"/>'
                   f'<path d="M{mx-18},{my-64} L{mx-11},{my-60} L{mx-17},{my-54}" stroke="{INK}" stroke-width="2.2" fill="none"/>')
    elif act == 'rinse':
        out.append(faucet(mx - 6, my - 52))
    elif act == 'soak':
        out.append(''.join(f'<path d="M{mx-30+i*20},{my-2} q5,-3 10,0" stroke="#ffffff" stroke-width="2" fill="none"/>' for i in range(3)))
    elif act in ('bake', 'grill') and sc in ('oven',):
        out.append(''.join(f'<path d="M{mx-30+i*30},{80} q-4,-4 0,-8 q4,-4 0,-8" stroke="#E07A2E" stroke-width="2" fill="none" opacity=".8"/>' for i in range(3)))
    elif act == 'grill':
        out.append(''.join(f'<path class="o" d="M{mx-60+i*30},116 q-6,-14 2,-22 q2,10 8,6 q4,10 -2,16z" fill="#F28C28"/>' for i in range(5)))
        out.append(steam_lines(mx, 70, 3, big=False))
    elif act == 'pound':
        out.append(motion(mx + 64, 26, flip=True) + f'<path d="M{mx-24},74 l-8,-6 M{mx+24},74 l8,-6 M{mx},70 v-8" stroke="{INK}" stroke-width="2" stroke-linecap="round"/>')
    elif act == 'strain':
        out.append(drips(mx, 108, FILLS.get(v.get('fill'), ('#ddd',))[0]))
    elif act == 'squeeze':
        c = FILLS.get(v.get('fill'), ('#ddd',))[0]
        leafy = any(a in LEAFY for a in add)
        ball = '#3F7F30' if leafy else '#F4EFE4'
        out.append(f'<path class="o" d="M{mx-30},70 Q{mx-34},44 {mx-10},40 Q{mx+20},34 {mx+28},54 Q{mx+30},70 {mx},78 Q{mx-22},80 {mx-30},70Z" fill="{ball}"/>'
                   + (''.join(leaf(mx - 16 + i * 14, 58 + (i % 2) * 6, 14, 6, 20 + i * 50, '#5AA64C') for i in range(3)) if leafy else '')
                   + f'<path d="M{mx-6},40 q4,-14 16,-18 M{mx+4},38 q10,-8 18,-6" stroke="{INK}" stroke-width="2" fill="none"/>'
                   + drips(mx, 88, '#A8D8EE' if leafy else (c if v.get('fill') else '#3F8A3A')))
    elif act == 'sift':
        out.append(''.join(f'<circle cx="{mx-20+i*8}" cy="{112+(i%3)*6}" r="1.6" fill="#6E8B3D"/>' for i in range(6)))
    elif act == 'steam':
        out.append(steam_lines(mx, 36, 3))
    elif act == 'wrap':
        out.append(arrow(mx + 56, 120, mx + 30, 80, bend=20, dashed=False))
    elif act == 'shake':
        out.append(motion(mx - 44, my + 20) + motion(mx + 56, my + 20, flip=True))
    elif act == 'toss':
        out.append(f'<path d="M{mx-40},{my-30} q40,-30 80,0" stroke="{INK}" stroke-width="2" fill="none" stroke-dasharray="4 3"/>'
                   f'<path d="M{mx+34},{my-36} l6,6 l-8,2" stroke="{INK}" stroke-width="2" fill="none"/>')
    elif act == 'toast' and sc == 'pan':
        out.append(''.join(f'<path d="M{mx-24+i*24},{my-22} q-4,-5 0,-10 q4,-5 0,-10" stroke="#C8862E" stroke-width="2" fill="none"/>' for i in range(3)))
    elif act == 'spread':
        out.append(f'<path class="o" d="M{mx+30},{my-30} L{mx+70},{my-60}" stroke="#3C3F44" stroke-width="5" stroke-linecap="round"/>'
                   f'<rect class="o" x="{mx+6}" y="{my-36}" width="30" height="12" rx="3" fill="#9AA5AE" transform="rotate(-36 {mx+20} {my-30})"/>')
    elif act == 'stuff':
        out.append(spoon(mx - 10, my - 2))
    elif act == 'roll':
        out.append(rolling_pin(mx, my - 22))
    elif act == 'shape':
        out.append(arrow(mx - 64, 60, mx - 40, 84, bend=-10, dashed=False))
    elif act == 'fold' and sc == 'plate':
        out.append(f'<path d="M{mx-40},{my-20} Q{mx},{my-56} {mx+36},{my-22}" stroke="{INK}" stroke-width="2.2" fill="none" stroke-dasharray="4 3"/>'
                   f'<path d="M{mx+28},{my-28} L{mx+36},{my-22} L{mx+28},{my-16}" stroke="{INK}" stroke-width="2.2" fill="none"/>')
    elif act == 'fold':
        out.append(f'<path d="M{mx-30},{my-24} Q{mx},{my-50} {mx+30},{my-24}" stroke="{INK}" stroke-width="2.2" fill="none" stroke-dasharray="4 3"/>')
    elif act == 'serve':
        if sc in ('plate', 'bowl', 'toast', 'leafplate'):
            out.append(fork(mx + rx + 26, my - 8) + sparkle(mx - rx - 6, my - 34) + sparkle(mx + rx - 4, my - 40, 4))
        else:
            out.append(sparkle(mx - rx - 4, my - 30) + sparkle(mx + rx + 2, my - 36, 4))
        if sc in ('pot',):
            out.append(steam_lines(mx, my - ry - 4, 3, big=False))
    elif act == 'chill':
        pass
    elif act == 'rest' and sc in ('bowl', 'jar', 'pan', 'pot'):
        pass
    if act == 'skewer':
        out.append(place('skewer', 96, 96, 64, rot=20) + place('beef', 160, 98, 40))

    # badges (top-right)
    bx, by = W - 8, 8
    if v.get('t'):
        b, w = badge(bx, by, v['t'], 'time'); out.append(b); by += 24
    if v.get('temp'):
        b, w = badge(bx, by, v['temp'], 'temp'); out.append(b); by += 24
    if act == 'chill':
        b, w = badge(bx, by, 'chill', 'chill'); out.append(b)

    return f'<svg class="ill" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">{"".join(out)}</svg>'
