"""Extra drawings in the step-panel style: fireless cooker, sack garden, cover cutlery."""
from icons import INK, leaf, blob
from illus import place, badge, steam_lines, arrow, W, H

BG = f'<rect x="1" y="1" width="{W-2}" height="{H-2}" rx="14" fill="#FBF3E4" stroke="#E9DCC3" stroke-width="2"/>'


def svg(body):
    return f'<svg class="ill" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">{BG}{body}</svg>'


def _box(inner=''):
    s = (f'<path class="o" d="M60,72 L82,52 H202 L180,72 Z" fill="#7E5128"/>'
         f'{inner}'
         f'<path class="o" d="M180,72 L202,52 V120 L180,142 Z" fill="#9A6A3A"/>'
         f'<rect class="o" x="60" y="72" width="120" height="70" fill="#B9844C"/>'
         + ''.join(f'<path d="M62,{88+i*18} H178" stroke="#94612F" stroke-width="2"/>' for i in range(3))
         + '<path d="M90,74 V140 M150,74 V140" stroke="#A97440" stroke-width="1.5"/>')
    return s


def _blanket_lining():
    # a red-and-cream checked blanket hanging over the front rim
    return (f'<path class="o" d="M58,72 Q70,66 84,72 Q100,80 116,72 Q132,66 148,73 Q164,80 182,72 L184,92 Q170,100 158,92 Q146,84 134,94 '
            f'Q120,104 106,93 Q92,84 80,95 Q68,102 58,92 Z" fill="#C8442F"/>'
            + ''.join(f'<path d="M{70+i*16},70 L{68+i*16},98" stroke="#F4D9C6" stroke-width="2.4" opacity=".8"/>' for i in range(7))
            + '<path d="M60,80 Q120,90 182,80" stroke="#F4D9C6" stroke-width="2.4" fill="none" opacity=".8"/>')


def fireless(step):
    if step == 2:
        hay = ''.join(f'<path d="M{24+i*5},140 q{(-1)**i*4},-18 {(-1)**i*2},-34" stroke="#D9B45A" stroke-width="2.2" fill="none" stroke-linecap="round"/>' for i in range(8))
        paper = (f'<path class="o" d="M196,140 l18,-6 l10,8 l-6,10 l-18,2z" fill="#EDEDE6"/>'
                 f'<path d="M202,140 l12,-2 M204,146 l10,-1" stroke="#9AA5AE" stroke-width="1.4"/>')
        return svg(_box(f'<path d="M66,70 L84,56 H196 L178,70Z" fill="#F4D9C6" opacity=".55"/>') + _blanket_lining() + hay + paper)
    if step == 3:
        lid = (f'<ellipse class="o" cx="131" cy="64" rx="38" ry="9" fill="#B8C2C9"/>'
               f'<rect class="o" x="123" y="54" width="16" height="7" rx="3" fill="#3C3F44"/>')
        cover = (f'<path class="o" d="M70,66 Q96,38 132,44 Q170,40 194,60 Q180,76 150,72 Q120,82 92,74 Q78,74 70,66Z" fill="#E9A23B"/>'
                 + ''.join(f'<path d="M{92+i*18},{48-(i%2)*3} q4,12 0,24" stroke="#C47F22" stroke-width="2.2" fill="none"/>' for i in range(5)))
        heat = ''.join(f'<path d="M{100+i*30},104 q-5,-6 0,-12 q5,-6 0,-12" stroke="#E07A2E" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9"/>' for i in range(3))
        return svg(_box(lid) + _blanket_lining() + cover + heat
                   + arrow(40, 30, 92, 52, bend=-18, dashed=False)
                   + f'<text x="18" y="24" font-family="Inter" font-size="11" font-weight="700" fill="{INK}">lid on tight</text>')
    raise ValueError(step)


def _sack(cut=False, holes=False, lush=False):
    body = (f'<path class="o" d="M78,42 Q70,90 74,132 Q76,144 92,146 H148 Q164,144 166,132 Q170,90 162,42 Z" fill="#CFAE7A"/>'
            + ''.join(f'<path d="M{80+i*8},48 Q{78+i*8},96 {82+i*8},142" stroke="#B8955E" stroke-width="1.2" fill="none"/>' for i in range(11))
            + f'<path class="o" d="M74,44 Q120,30 166,44 Q170,52 166,54 Q120,42 74,54 Q70,50 74,44Z" fill="#B8955E"/>')
    if cut:
        body += (f'<path class="o" d="M90,64 H150 V136 H90 Z" fill="#5A3A22"/>'
                 + ''.join(f'<circle cx="{120 + (i % 2) * 6 - 3}" cy="{70 + i * 8}" r="5" fill="#9AA5AE" stroke="{INK}" stroke-width="1"/>' for i in range(8))
                 + ''.join(f'<circle cx="{x}" cy="{y}" r="1.4" fill="#8A6A4A"/>' for x, y in ((98, 80), (106, 100), (140, 90), (134, 118), (100, 124), (144, 70)))
                 + f'<path d="M90,64 H150 V136 H90 Z" fill="none" stroke="{INK}" stroke-width="1.4" stroke-dasharray="4 3"/>')
    if holes:
        for x, y, a in ((80, 76, -150), (82, 108, -160), (160, 84, -20), (158, 116, -15), (120, 98, -90)):
            body += f'<circle cx="{x}" cy="{y}" r="4.5" fill="#3B2615"/>'
            n = 4 if lush else 2
            for k in range(n):
                body += leaf(x + (8 if a > -90 else -8) * (0.6 + k * 0.4) * (1 if a > -90 else 1), y - 4 - k * 3, 16 if lush else 12, 7 if lush else 5, a + k * 25, '#4E9A42')
    return body


def _top_plants(lush=False):
    s = f'<path d="M120,40 V14" stroke="#4E8A3A" stroke-width="3"/>'
    for i, (dx, dy, a) in enumerate(((-12, 26, -40), (12, 22, 40), (-10, 16, -60), (10, 12, 60))):
        s += leaf(120 + dx, dy, 18 if lush else 13, 8 if lush else 6, a, '#5AA64C')
    if lush:
        s += place('tomato', 104, 30, 16) + place('tomato', 138, 24, 14)
    return s


def sack(step):
    if step == 1:
        soil = ''.join(f'<circle cx="{30+i*7}" cy="{138-(i%3)*4}" r="5" fill="#9AA5AE" stroke="{INK}" stroke-width="1"/>' for i in range(5))
        return svg(_sack(cut=True) + soil + f'<text x="178" y="80" font-family="Inter" font-size="10" font-weight="700" fill="{INK}">stones</text>'
                   + arrow(176, 84, 132, 96, bend=10, dashed=False)
                   + f'<text x="176" y="128" font-family="Inter" font-size="10" font-weight="700" fill="{INK}">soil +</text>'
                   + f'<text x="176" y="140" font-family="Inter" font-size="10" font-weight="700" fill="{INK}">compost</text>')
    if step == 2:
        return svg(_sack(holes=True) + _top_plants())
    if step == 3:
        can = (f'<path class="o" d="M176,30 h36 v30 q0,6 -6,6 h-24 q-6,0 -6,-6z" fill="#3D7FB5"/>'
               f'<path class="o" d="M176,40 L140,26 l-3,6 l36,16z" fill="#3D7FB5"/>'
               f'<path class="o" d="M212,36 q12,4 6,18" fill="none" stroke-width="3"/>')
        water = ''.join(f'<path d="M{136-i*3},{34+i*4} q-6,10 -10,{18+i*2}" stroke="#7EC3E8" stroke-width="2.2" fill="none" stroke-linecap="round"/>' for i in range(3))
        return svg(_sack(holes=True) + _top_plants() + can + water + badge(78, 8, 'daily', 'time')[0])
    if step == 4:
        basket = (f'<path class="o" d="M176,118 h50 l-6,26 h-38z" fill="#C48E55"/>'
                  + ''.join(f'<path d="M{180+i*8},118 l2,26" stroke="#9A6A3A" stroke-width="1.4"/>' for i in range(6))
                  + ''.join(leaf(184 + i * 9, 112 - (i % 2) * 4, 18, 8, -60 + i * 25, '#3F7F30') for i in range(5)))
        return svg(_sack(holes=True, lush=True) + _top_plants(lush=True) + basket)
    raise ValueError(step)


def fork_svg():
    return ('<svg viewBox="0 0 40 220" xmlns="http://www.w3.org/2000/svg">'
            '<rect x="16" y="78" width="8" height="136" rx="4" fill="#E4E8EB" stroke="#2B2118" stroke-width="1.6"/>'
            '<path d="M6,6 v44 q0,22 14,26 q14,-4 14,-26 v-44" fill="#E4E8EB" stroke="#2B2118" stroke-width="1.6"/>'
            '<path d="M14,6 v40 M20,6 v42 M26,6 v40" stroke="#2B2118" stroke-width="1.4"/>'
            '<path d="M19,86 v120" stroke="#ffffff" stroke-width="2" opacity=".8"/></svg>')


def spoon_svg():
    return ('<svg viewBox="0 0 48 220" xmlns="http://www.w3.org/2000/svg">'
            '<rect x="19" y="70" width="10" height="146" rx="5" fill="#C8925A" stroke="#2B2118" stroke-width="1.6"/>'
            '<ellipse cx="24" cy="38" rx="20" ry="34" fill="#C8925A" stroke="#2B2118" stroke-width="1.6"/>'
            '<ellipse cx="24" cy="38" rx="13" ry="25" fill="#B07B45"/>'
            '<path d="M22,80 v128" stroke="#E3B27E" stroke-width="2.4"/></svg>')
