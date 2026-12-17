"""Storyboard for "The Computer From the Shipwreck": paper cut-out sketches, one per scene.

Usage: python3 make_storyboard.py storyboard.md storyboard.html <fonts_dir>
Then screenshot storyboard.html to storyboard.png (Playwright).
Each sketch is an SVG in a 90 x 160 frame (9:16), drawn with the film's paper palette.
"""
import html
import sys

OUT_MD, OUT_HTML, FONTS = sys.argv[1], sys.argv[2], sys.argv[3]

SAND, SAND2, SKY, SKY2, NILE, NILE2 = "#E9C27A", "#D9A85A", "#F6D9A8", "#F2B880", "#2F8FB8", "#56B4D6"
INK, RED, CREAM, CORK, GREEN, NIGHT = "#1E1E1E", "#D7362B", "#F4EFE3", "#B98A55", "#4F9A57", "#22304A"


def sky(top=SKY2, bot=SKY, h=95):
    return (f'<defs><linearGradient id="g{top[1:]}{h}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/>'
            f'<stop offset="1" stop-color="{bot}"/></linearGradient></defs><rect width="90" height="{h}" fill="url(#g{top[1:]}{h})"/>')


def sand(y=95, col=SAND):
    return f'<path d="M0 {y} Q22 {y-4} 45 {y} T90 {y} V160 H0Z" fill="{col}"/><path d="M0 {y+14} Q30 {y+9} 60 {y+14} T90 {y+12} V160 H0Z" fill="{SAND2}" opacity=".7"/>'


def pyr(x, y, w, col="#E3B567", shade="#B9853F"):
    h = w * 0.64
    return (f'<polygon points="{x-w/2},{y} {x},{y-h} {x+w/2},{y}" fill="{col}"/>'
            f'<polygon points="{x},{y-h} {x+w/2},{y} {x+w*0.12},{y}" fill="{shade}"/>')


def river(d, w=7, col=NILE):
    return f'<path d="{d}" stroke="{col}" stroke-width="{w}" fill="none" stroke-linecap="round"/>'


def boat(x, y, s=1.0, load=True):
    g = f'<g transform="translate({x} {y}) scale({s})">'
    g += '<path d="M-14 0 Q0 7 14 0 L11 -2 L-11 -2Z" fill="#8A5A2B"/><rect x="-0.6" y="-16" width="1.2" height="14" fill="#5A3A1A"/>'
    g += '<path d="M0.8 -15 Q8 -9 0.8 -4Z" fill="#F4EFE3"/>'
    if load:
        g += '<rect x="-9" y="-6" width="5" height="4" fill="#F7F3EA" stroke="#CFC6B4" stroke-width=".3"/><rect x="-3.5" y="-6" width="5" height="4" fill="#F7F3EA" stroke="#CFC6B4" stroke-width=".3"/>'
    for i in range(4):
        g += f'<circle cx="{-10 + i * 6.5}" cy="-8.5" r="1.3" fill="#6B4226"/>'
    return g + '</g>'


def person(x, y, s=1.0, shirt="#2F55B8", label=None):
    g = f'<g transform="translate({x} {y}) scale({s})"><circle cx="0" cy="-17" r="3.4" fill="#B97A4E"/>'
    g += f'<path d="M-4 -13 H4 L5 -3 H-5Z" fill="{shirt}"/><rect x="-3.5" y="-3" width="2.6" height="7" fill="#F4EFE3"/><rect x="0.9" y="-3" width="2.6" height="7" fill="#F4EFE3"/>'
    g += '<path d="M-3.4 -20 Q0 -23 3.4 -20 Z" fill="#2A1C12"/></g>'
    if label:
        g += tape(label, x, y + 10, 4)
    return g


def card(txt, x, y, w=26, h=13, rot=-3, size=4, col=INK, fill=CREAM):
    return (f'<g transform="rotate({rot} {x} {y})"><rect x="{x-w/2}" y="{y-h/2}" width="{w}" height="{h}" fill="{fill}" '
            f'style="filter:drop-shadow(1px 1.5px 0 rgba(0,0,0,.25))"/><text x="{x}" y="{y+size*0.35}" font-size="{size}" '
            f'font-family="Archivo" text-anchor="middle" fill="{col}">{html.escape(txt)}</text>'
            f'<circle cx="{x}" cy="{y-h/2+1.6}" r="1.2" fill="{RED}"/></g>')


def stamp(txt, x, y, col=RED, size=6, rot=-9):
    w = len(txt) * size * 0.62 + 4
    return (f'<g transform="rotate({rot} {x} {y})" opacity=".92"><rect x="{x-w/2}" y="{y-size*0.75}" width="{w}" height="{size*1.5}" '
            f'fill="none" stroke="{col}" stroke-width="1.1"/><text x="{x}" y="{y+size*0.36}" font-size="{size}" font-family="Archivo" '
            f'text-anchor="middle" fill="{col}">{html.escape(txt)}</text></g>')


def tape(txt, x, y, size=4.2):
    w = len(txt) * size * 0.6 + 3
    return (f'<rect x="{x-w/2}" y="{y-size*0.8}" width="{w}" height="{size*1.4}" fill="{INK}"/>'
            f'<text x="{x}" y="{y+size*0.3}" font-size="{size}" font-family="Courier" text-anchor="middle" fill="#F4EFE3">{html.escape(txt)}</text>')


def big(txt, x, y, size=11, col="#FFFFFF", stroke=INK):
    return (f'<text x="{x}" y="{y}" font-size="{size}" font-family="Archivo" text-anchor="middle" fill="{col}" '
            f'stroke="{stroke}" stroke-width="{size*0.12}" paint-order="stroke">{html.escape(txt)}</text>')


def cap(txt):
    return big(txt, 45, 136, min(6.2, 84 / (len(txt) * 0.72)), "#FFFFFF")


def arrow(d, col=RED, w=1.3, dash=False):
    da = 'stroke-dasharray="2.5 2"' if dash else ""
    return f'<path d="{d}" stroke="{col}" stroke-width="{w}" fill="none" {da} marker-end="url(#ah)"/>'


def board():
    return f'<rect width="90" height="160" fill="{CORK}"/><rect x="3" y="3" width="84" height="154" fill="none" stroke="#7A5530" stroke-width="2"/>'


def scroll(x, y, w=44, h=30):
    g = f'<rect x="{x-w/2}" y="{y-h/2}" width="{w}" height="{h}" fill="#E8D7A6"/>'
    g += f'<rect x="{x-w/2-2}" y="{y-h/2-1}" width="3" height="{h+2}" rx="1.5" fill="#C9AE6E"/><rect x="{x+w/2-1}" y="{y-h/2-1}" width="3" height="{h+2}" rx="1.5" fill="#C9AE6E"/>'
    for i in range(6):
        yy = y - h / 2 + 5 + i * 4.2
        g += f'<path d="M{x-w/2+4} {yy} q3 -1.5 6 0 t6 0 t6 0 t6 0 t6 0 t6 0" stroke="#5A3A1A" stroke-width=".7" fill="none" opacity=".75"/>'
    return g


def sat(x, y, s=1):
    return (f'<g transform="translate({x} {y}) scale({s}) rotate(-20)"><rect x="-4" y="-3" width="8" height="6" fill="#C9CED6"/>'
            f'<rect x="-16" y="-2" width="11" height="4" fill="#2F55B8"/><rect x="5" y="-2" width="11" height="4" fill="#2F55B8"/>'
            f'<circle cx="0" cy="4" r="2" fill="#E1E4EA"/></g>')


def reeds(x, y, n=5):
    g = ""
    for i in range(n):
        xx = x + i * 3
        g += f'<path d="M{xx} {y} Q{xx-1} {y-8} {xx+1} {y-14}" stroke="{GREEN}" stroke-width="1" fill="none"/><circle cx="{xx+1}" cy="{y-15}" r="1.8" fill="#9DBF5A"/>'
    return g


DEFS = '<defs><marker id="ah" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#D7362B"/></marker></defs>'


SEA, SEA2, DEEP, BRONZE, BRONZE2, VERD = "#2F8FB8", "#56B4D6", "#123A5A", "#C98A3A", "#8F5A22", "#5FA58A"


def sea(top=SEA2, bot=DEEP, y=0):
    return (f'<defs><linearGradient id="s{y}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bot}"/></linearGradient></defs>'
            f'<rect y="{y}" width="90" height="{160-y}" fill="url(#s{y})"/>')


def waves(y, col=SEA2, amp=4):
    return f'<path d="M0 {y} q7.5 -{amp} 15 0 t15 0 t15 0 t15 0 t15 0 t15 0 V160 H0Z" fill="{col}"/>'


def gear(x, y, r, col=BRONZE, teeth=12, spin=0):
    g = f'<g transform="rotate({spin} {x} {y})">'
    for i in range(teeth):
        g += f'<rect x="{x-r*0.13}" y="{y-r-r*0.22}" width="{r*0.26}" height="{r*0.3}" fill="{col}" transform="rotate({i*360/teeth} {x} {y})"/>'
    g += f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}"/><circle cx="{x}" cy="{y}" r="{r*0.62}" fill="none" stroke="{BRONZE2}" stroke-width=".6"/>'
    for i in range(4):
        g += f'<rect x="{x-r*0.07}" y="{y-r*0.6}" width="{r*0.14}" height="{r*1.2}" fill="{BRONZE2}" transform="rotate({i*45} {x} {y})"/>'
    return g + f'<circle cx="{x}" cy="{y}" r="{r*0.14}" fill="{INK}"/></g>'


def lump(x, y, s=1, xray=False):
    g = f'<g transform="translate({x} {y}) scale({s})">'
    g += '<path d="M-16 -8 Q-12 -16 -2 -14 Q8 -17 15 -9 Q19 0 14 9 Q4 15 -6 12 Q-17 9 -18 0Z" fill="#4E7A62"/>'
    g += '<path d="M-12 -6 Q-4 -10 6 -8" stroke="#7FA88C" stroke-width="1.2" fill="none"/><circle cx="8" cy="4" r="2" fill="#3C5F4C"/>'
    if xray:
        g += '<path d="M-16 -8 Q-12 -16 -2 -14 Q8 -17 15 -9 Q19 0 14 9 Q4 15 -6 12 Q-17 9 -18 0Z" fill="#7FE0FF" opacity=".55"/>'
        g += gear(-5, -1, 8, "#F5D531", 14) + gear(8, 4, 5, "#F5D531", 10)
    return g + '</g>'


def diver(x, y, s=1):
    g = f'<g transform="translate({x} {y}) scale({s})"><circle cx="0" cy="-14" r="5" fill="#C9A35A" stroke="#8F6A2A" stroke-width=".8"/><circle cx="0" cy="-14" r="2.6" fill="#7FE0FF"/>'
    g += '<rect x="-4" y="-9" width="8" height="11" rx="2" fill="#8C7A64"/><rect x="-3.5" y="2" width="3" height="7" fill="#6F604E"/><rect x="0.5" y="2" width="3" height="7" fill="#6F604E"/>'
    return g + '<path d="M0 -19 Q4 -40 2 -60" stroke="#E8DCC0" stroke-width=".7" fill="none"/></g>'


def caique(x, y, s=1, rock=0):
    g = f'<g transform="translate({x} {y}) scale({s}) rotate({rock})"><path d="M-16 0 Q0 8 16 0 L13 -3 L-13 -3Z" fill="#B5462E"/><path d="M-13 -3 H13" stroke="#F4EFE3" stroke-width="1"/>'
    return g + '<rect x="-0.6" y="-22" width="1.2" height="19" fill="#5A3A1A"/><path d="M1 -21 L12 -6 H1Z" fill="#F4EFE3"/></g>'


def spiral(x, y, turns=4, r0=4, r1=26, col=INK, cells=True):
    import math
    pts, g = [], ""
    for i in range(0, turns * 60 + 1):
        a = i / 60 * 2 * math.pi
        r = r0 + (r1 - r0) * i / (turns * 60)
        pts.append(f"{x + r*math.cos(a):.1f},{y + r*math.sin(a):.1f}")
        if cells and i % 7 == 0:
            g += f'<path d="M{x + (r-1.6)*math.cos(a):.1f} {y + (r-1.6)*math.sin(a):.1f} L{x + (r+1.6)*math.cos(a):.1f} {y + (r+1.6)*math.sin(a):.1f}" stroke="{col}" stroke-width=".35"/>'
    return f'<polyline points="{" ".join(pts)}" fill="none" stroke="{col}" stroke-width=".7"/>' + g


def orbitbody(x, y, r, col):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}" stroke="{INK}" stroke-width=".4"/>'


P = [
 dict(t="0:00–0:06", beat="HOOK", dev="orbit dive · scan reveal", vo="Pulled from a two-thousand-year-old shipwreck: a lump of bronze. And inside it, gears.",
      pic="Opens on a paper globe; crash-zoom onto Greece and a speck of an island; the camera plunges through the paper waves to the seabed, where a green crusted lump rests among broken jars. On 'inside it, gears' an X-ray beam sweeps the lump: the crust turns see-through and glowing gears spin inside.",
      snd="ocean swell into the storm theme · underwater whoosh on the plunge · soft hit on the gears", svg=sea(SEA2, DEEP) + waves(18, "#7FC6E0", 3) + '<path d="M0 140 Q45 128 90 142 V160 H0Z" fill="#C9B48A"/><path d="M20 138 l6 -9 l4 9Z" fill="#B5462E"/><path d="M66 140 l5 -7 l3 7Z" fill="#B5462E"/>' + lump(45, 118, 1.3, True) + '<rect x="0" y="96" width="90" height="3" fill="#7FE0FF" opacity=".8"/>' + cap("2,000-YEAR-OLD GEARS")),
 dict(t="0:06–0:12", beat="PROBLEM", dev="living diorama · route race", vo="Around Easter 1900, sponge divers sheltered from a storm at the Greek island of Antikythera.",
      pic="A storm in cut paper: grey waves rise and fall in layers, rain streaks, lightning flashes; a little sponge-diving boat rocks and runs for the lee of a rocky island. A map inset draws its route to a pin: ANTIKYTHERA · 1900.",
      snd="the storm theme: low strings, thunder rolled into the music (no separate effects)", svg=f'<rect width="90" height="160" fill="#4A5566"/>' + ''.join(f'<path d="M{x} {y} l-3 9" stroke="#C9D3E0" stroke-width=".5"/>' for x, y in [(10,10),(30,22),(52,8),(70,26),(84,12),(20,40),(62,44)]) + '<path d="M58 0 l-6 18 h5 l-7 18" stroke="#F5D531" stroke-width="1.2" fill="none"/>' + '<path d="M50 96 L70 70 L90 82 V100 H50Z" fill="#6B5A48"/>' + waves(96, "#5E7A92", 6) + caique(36, 100, 1.2, -8) + waves(112, "#3E5A72", 5) + tape("ANTIKYTHERA · 1900", 45, 128) + cap("ANTIKYTHERA · 1900")),
 dict(t="0:12–0:17", beat="PROBLEM", dev="scale check · cutaway", vo="One dived forty-five metres down. He found a wreck full of bronze and marble statues.",
      pic="Cut-away of the sea in depth bands: a role-labelled SPONGE DIVER (generic cartoon, old copper helmet) sinks on his air line while a depth gauge on the side counts 0 → 45 M. Below him the wreck: a bronze arm reaching out of the sand, marble heads, amphorae.",
      snd="the music sinks with him: filtered, heartbeat pulse", svg=sea("#56B4D6", "#0E2E48") + ''.join(f'<path d="M80 {y} h6" stroke="#E8DCC0" stroke-width=".5"/><text x="78" y="{y+1.2}" font-size="3" font-family="Courier" text-anchor="end" fill="#E8DCC0">{m}</text>' for y, m in [(20,"0"),(60,"15"),(100,"30"),(140,"45 M")]) + diver(36, 76, 1.2) + '<path d="M0 142 Q45 132 90 144 V160 H0Z" fill="#C9B48A"/>' + '<path d="M18 140 Q22 128 30 126 L32 129 Q26 131 24 140Z" fill="' + "#B07A3A" + '"/>' + '<circle cx="56" cy="136" r="4" fill="#EDE7DA"/><path d="M62 140 l5 -8 l3 8Z" fill="#B5462E"/>' + tape("SPONGE DIVER", 36, 92) + cap("45 METRES DOWN")),
 dict(t="0:17–0:24", beat="QUESTION", dev="theory board · scale check · clue cards", vo="But among the treasure lay a crusted lump, the size of a phone book. So what was it?",
      pic="Whip to home base: the cork case board. A manila file 'CASE FILE: ANTIKYTHERA' slaps down; the green lump is pinned beside a paper phone book for scale. A red '?' stamp lands over it.",
      snd="one soft whoosh into the board · stamp", svg=board() + '<rect x="12" y="28" width="66" height="80" fill="#E9D3A0"/>' + card("CASE FILE: ANTIKYTHERA", 45, 40, 60, 11, -2, 4.2) + lump(32, 76, 1.2) + '<rect x="54" y="62" width="18" height="26" fill="#F2D44E" stroke="#B89A20" stroke-width=".6"/><text x="63" y="76" font-size="3" font-family="Archivo" text-anchor="middle">PHONE BOOK</text>' + big("?", 46, 100, 22, RED, CREAM) + cap("WHAT WAS IT?")),
 dict(t="0:24–0:37", beat="EVIDENCE", dev="time-lapse · scale check · theory board", vo="In 1902, an archaeologist spotted a gear wheel inside. A gear, from ancient Greece. In 1974, a scholar mapped twenty-seven gears. But the crust still hid most of its secrets.",
      pic="A role-labelled ARCHAEOLOGIST · 1902 leans in with a magnifier; under the lens one bronze tooth-wheel glints out of the crust. A calendar strip flips 1902 → 1974; a SCHOLAR · 1974 cartoon pins a hand-drawn gear chart: '27 GEARS'. A grey 'MOSTLY HIDDEN' tape crosses the chart.",
      snd="magnifier glint (soft) · the mystery theme starts", svg=board() + person(26, 70, 1.1, "#7A5A3A") + tape("ARCHAEOLOGIST · 1902", 45, 88, 3.6) + lump(56, 54, 1.1) + '<circle cx="56" cy="54" r="11" fill="#F4EFE3" fill-opacity=".35" stroke="#1E1E1E" stroke-width="1.4"/>' + gear(56, 54, 4, "#F5D531", 10) + card("27 GEARS", 50, 108, 40, 22, 3, 5.5) + '<rect x="28" y="112" width="46" height="5" fill="#9A9A9A" transform="rotate(-4 50 114)"/>' + tape("1902 → 1974", 45, 20) + cap("27 GEARS")),
 dict(t="0:37–0:45", beat="INVESTIGATION", dev="scan reveal · clue card", vo="Clue one. In 2005, a team scanned every fragment with 3D X-rays. They looked straight through the rock.",
      pic="CLUE 1 slams in. A paper CT scanner (a big ring, generic role-labelled SCIENTISTS) turns around a fragment; a blue X-ray line sweeps down it and everything it passes turns transparent: layers of gears, one behind another, slide apart in 3D.",
      snd="tension rises · scan hum woven into the music", svg=f'<rect width="90" height="160" fill="{NIGHT}"/>' + '<circle cx="45" cy="64" r="32" fill="none" stroke="#C9CED6" stroke-width="7"/>' + lump(45, 64, 1.4, True) + '<rect x="10" y="58" width="70" height="2.4" fill="#7FE0FF"/>' + person(20, 118, 0.9, "#F4EFE3") + tape("SCIENTISTS · 2005", 30, 108, 3.4) + card("CLUE 1", 64, 120, 30, 12, -6, 6, RED) + cap("CLUE 1: X-RAYS")),
 dict(t="0:45–0:53", beat="WITNESS", dev="document unroll · counter", vo="Hidden deep inside were more than two thousand letters, unread for two thousand years. Part of it was a user's manual, written in Greek.",
      pic="Tiny Greek-style letters (decorative, not a copy of the real text) float up out of the fragment like sparks and settle into lines on an unrolling bronze plate; a counter rolls 0 → 2,000+. A tape label: 'USER'S MANUAL'.",
      snd="glassy shimmer on the letters (inside the music)", svg=f'<rect width="90" height="160" fill="#1E2A3A"/>' + lump(45, 120, 1.1) + ''.join(f'<text x="{x}" y="{y}" font-size="4" font-family="Georgia" fill="#F5D531" opacity=".85">{c}</text>' for x, y, c in [(30,100,"Σ"),(52,94,"Ω"),(40,86,"Λ"),(60,80,"Φ"),(26,78,"Δ"),(48,72,"Ψ")]) + '<rect x="14" y="26" width="62" height="34" fill="' + BRONZE + '"/>' + ''.join(f'<path d="M18 {y} h54" stroke="#5A3A1A" stroke-width=".6" stroke-dasharray="1.5 1"/>' for y in (32,38,44,50,56)) + tape("USER'S MANUAL", 45, 66) + big("2,000+", 45, 20, 10, "#F5D531") + cap("2,000+ HIDDEN LETTERS")),
 dict(t="0:53–0:59", beat="TURN", dev="scan reveal · dip", vo="But one spiral dial was split into two hundred and twenty-three months. Why that number?",
      pic="A spiral dial draws itself from the centre outward, four turns, while tick marks pop into cells and a counter runs to 223. The music dips; the number '223' hangs in the middle with a hand-written 'WHY?'.",
      snd="music dips about 9 dB on 'Why that number?' (never silent)", svg=f'<rect width="90" height="160" fill="#E9DFC8"/>' + '<circle cx="45" cy="70" r="34" fill="' + BRONZE + '"/>' + spiral(45, 70, 4, 5, 30) + big("223", 45, 76, 14, "#F5D531") + card("WHY?", 66, 118, 26, 12, 6, 6, RED) + cap("223")),
 dict(t="0:59–1:09", beat="MECHANISM", dev="living diorama · clue card · time-lapse", vo="Clue two. Every two hundred and twenty-three lunar months, the pattern of eclipses repeats. So the dial marked the months when an eclipse was coming.",
      pic="CLUE 2. A paper orrery: the Moon circles the Earth while the Earth circles the Sun; months tick by in a time-lapse until all three line up and the Moon's shadow falls on Earth: ECLIPSE. Cut to the spiral dial: a pointer runs around it and little eclipse glyphs light up in their cells.",
      snd="the tension theme · a deep pulse on the eclipse", svg=f'<rect width="90" height="160" fill="{NIGHT}"/>' + orbitbody(14, 50, 9, "#FFC94A") + '<circle cx="55" cy="50" r="22" fill="none" stroke="#56B4D6" stroke-width=".4" stroke-dasharray="1.5 1.5"/>' + orbitbody(55, 50, 5, "#2F8FB8") + orbitbody(38, 50, 2.4, "#E1E4EA") + '<polygon points="40,48 52,46 52,54 40,52" fill="#000" opacity=".5"/>' + tape("ECLIPSE", 55, 66) + '<circle cx="45" cy="112" r="20" fill="' + BRONZE + '"/>' + spiral(45, 112, 4, 3, 17, INK, False) + '<path d="M45 112 L60 103" stroke="' + RED + '" stroke-width="1.2"/>' + card("CLUE 2", 72, 86, 26, 11, -6, 5.5, RED) + cap("CLUE 2: ECLIPSES")),
 dict(t="1:09–1:22", beat="REVEAL", dev="living diorama · scan reveal · clue card", vo="Clue three. The front showed the Sun, the Moon, and all five planets the Greeks knew. A little ball turned to show the Moon's phase. Another dial counted down to the Olympic Games.",
      pic="CLUE 3. The front dial lights up as a cosmos: concentric bronze rings with pointer-planets (Mercury, Venus, Mars, Jupiter, Saturn) gliding around the Sun and the Moon. A half-black, half-white ball spins through the phases. On the back, a small dial ticks round to a laurel-wreath label: OLYMPIA.",
      snd="strings climb toward the reveal", svg=f'<rect width="90" height="160" fill="#2A2018"/>' + '<circle cx="45" cy="62" r="36" fill="' + BRONZE + '"/>' + ''.join(f'<circle cx="45" cy="62" r="{r}" fill="none" stroke="{BRONZE2}" stroke-width=".7"/>' for r in (8,13,18,23,28,33)) + orbitbody(45, 62, 4, "#FFC94A") + ''.join(orbitbody(45 + r*c, 62 + r*s, 1.8, col) for r, c, s, col in [(8,.9,-.4,"#BDBDBD"),(13,-.7,-.7,"#F4E3B0"),(18,.2,.98,"#D7362B"),(23,-.95,.3,"#E8B98A"),(28,.6,.8,"#E8D7A6")]) + '<circle cx="74" cy="34" r="6" fill="#F4EFE3" stroke="#1E1E1E" stroke-width=".5"/><path d="M74 28 A6 6 0 0 1 74 40Z" fill="#1E1E1E"/>' + '<circle cx="24" cy="118" r="12" fill="' + BRONZE + '"/><path d="M24 118 L31 112" stroke="' + RED + '" stroke-width="1"/>' + tape("OLYMPIA", 24, 106) + card("CLUE 3", 66, 112, 28, 12, 6, 6, RED) + cap("CLUE 3: THE COSMOS")),
 dict(t="1:22–1:29", beat="ANSWER", dev="living diorama · stamp", vo="So it was a calculator for the heavens. A mechanical computer made of bronze gears, more than two thousand years ago.",
      pic="The exploded view collapses: gears fly in and stack into a bronze box with dials front and back; a hand-crank turns and every gear, pointer and planet moves at once. A big green EVIDENCE stamp slams down: '~2,000 YEARS OLD'.",
      snd="the revelation swell (choir) · one hit · stamp", svg=f'<rect width="90" height="160" fill="#E9DFC8"/>' + '<rect x="16" y="36" width="58" height="76" rx="2" fill="#8A6A45"/>' + gear(34, 58, 11, BRONZE, 16, 8) + gear(54, 64, 8, "#D9A04A", 12) + gear(40, 86, 7, BRONZE, 12, 20) + gear(58, 92, 9, "#D9A04A", 14) + '<path d="M74 74 h8 v10" stroke="#5A3A1A" stroke-width="2" fill="none"/>' + stamp("EVIDENCE", 45, 128, GREEN, 7) + cap("A 2,000-YEAR-OLD COMPUTER")),
 dict(t="1:29–1:40", beat="COMPLICATION", dev="theory board · cutaway", vo="But only a third of it survives. The planet gears are lost, so the 2021 model fills the gaps with theory. And scholars still argue about exactly when it was made.",
      pic="Back on the cork board: the machine's outline, one third solid bronze, two thirds drawn in dashed pencil labelled 'THEORY (2021 MODEL)'. Three date cards pin up: '~205 BC?', '~100 BC?', '~87 BC?', and a yellow 'STILL DEBATED' tape goes across them.",
      snd="the swell settles · tape (soft)", svg=board() + '<rect x="14" y="22" width="62" height="56" fill="none" stroke="#1E1E1E" stroke-width="1" stroke-dasharray="3 2"/><rect x="14" y="22" width="21" height="56" fill="' + BRONZE + '"/>' + tape("1/3 SURVIVES", 26, 84, 3.6) + tape("THEORY", 58, 50, 3.8) + card("~205 BC?", 20, 104, 22, 11, -5, 4) + card("~100 BC?", 45, 108, 22, 11, 3, 4) + card("~87 BC?", 70, 104, 22, 11, -3, 4) + '<rect x="8" y="114" width="74" height="6" fill="#F5D531" transform="rotate(-4 45 117)"/><text x="45" y="118.5" font-size="4" font-family="Archivo" text-anchor="middle" transform="rotate(-4 45 117)">STILL DEBATED</text>' + cap("STILL DEBATED")),
 dict(t="1:40–1:48", beat="ECHO", dev="time-lapse · orbit dive (loop)", vo="Nothing that advanced appears again for at least a thousand years. And for almost two thousand years, it lay on the seabed.",
      pic="A timeline strip races forward from the wreck: '+500 YEARS', '+1,000 YEARS', and the shelf beside it stays empty, no other machine like it. Then the camera sinks back through the waves to the lump on the seabed: the same frame as the opening, so the Short loops.",
      snd="the opening theme returns, warm and slow", svg=sea(SEA2, DEEP, 50) + f'<rect width="90" height="50" fill="#E9DFC8"/><path d="M6 28 H84" stroke="#1E1E1E" stroke-width="1"/>' + ''.join(f'<path d="M{x} 24 v8" stroke="#1E1E1E" stroke-width=".8"/>' for x in (8, 46, 84)) + '<text x="8" y="20" font-size="3.4" font-family="Courier" text-anchor="middle">WRECK</text><text x="46" y="20" font-size="3.4" font-family="Courier" text-anchor="middle">+500</text><text x="80" y="20" font-size="3.4" font-family="Courier" text-anchor="middle">+1,000 YRS</text>' + waves(52, "#7FC6E0", 3) + '<path d="M0 140 Q45 128 90 142 V160 H0Z" fill="#C9B48A"/>' + lump(45, 120, 1.3) + cap("1,000+ YEARS AHEAD")),
 dict(t="1:48–1:52", beat="END CARD", dev="subscribe + bell (visual only)", vo="(no narration)",
      pic="The frame dims; a torn paper card drops in: 'NEW CASE EVERY DAY'. A paper hand taps SUBSCRIBE (it turns to SUBSCRIBED ✓ with confetti), then taps the bell, which rings: 'ALL NOTIFICATIONS ON'.",
      snd="music keeps playing under it · two soft taps", svg=f'<rect width="90" height="160" fill="#3A2A1E"/>' + '<rect x="10" y="52" width="70" height="50" fill="#F4EFE3"/>' + '<text x="45" y="64" font-size="5" font-family="Archivo" text-anchor="middle">NEW CASE EVERY DAY</text>' + '<rect x="16" y="74" width="40" height="12" rx="6" fill="#E1251B"/><text x="36" y="82" font-size="4.6" font-family="Archivo" text-anchor="middle" fill="#fff">SUBSCRIBE</text>' + '<circle cx="66" cy="80" r="7" fill="#fff" stroke="#ddd"/><path d="M62.5 83 Q63 76 66 75.5 Q69 76 69.5 83Z" fill="#F5C518"/>' + '<text x="45" y="96" font-size="3.6" font-family="Archivo" text-anchor="middle" fill="#C9161D">ALL NOTIFICATIONS ON</text>'),
]

def frame(p):
    return f'<svg viewBox="0 0 90 160" class="frame">{DEFS}{p["svg"]}</svg>'


cards = []
for i, p in enumerate(P, 1):
    cards.append(f'''<div class="panel"><div class="num">{i:02d}</div>{frame(p)}
<div class="meta"><b>{p["t"]}</b> · {p["beat"]}</div><div class="dev">{html.escape(p["dev"])}</div><div class="vo">“{html.escape(p["vo"])}”</div>
<div class="pic">{html.escape(p["pic"])}</div><div class="snd">♪ {html.escape(p["snd"])}</div></div>''')
F = FONTS
doc = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:Bebas;src:url({F}/bebas-neue-latin-400-normal.woff2)}}
@font-face{{font-family:Archivo;src:url({F}/archivo-black-latin-400-normal.woff2)}}
@font-face{{font-family:Courier;src:url({F}/courier-prime-latin-400-normal.woff2)}}
body{{margin:0;background:#1A140F;color:#efe6d6;font:15px/1.35 Georgia,serif;width:2000px;padding:40px;box-sizing:border-box}}
h1{{font:68px Bebas;letter-spacing:2px;margin:0;color:#F5D531}} .sub{{color:#d8c7a8;margin:4px 0 26px;font-size:18px}}
.grid{{display:grid;grid-template-columns:repeat(6,1fr);gap:22px}}
.panel{{background:#2A2018;border-radius:10px;padding:40px 12px 12px;position:relative}}
.num{{position:absolute;top:6px;left:12px;font:28px Bebas;color:#F5D531}}
.frame{{width:100%;aspect-ratio:9/16;border-radius:6px;display:block;background:#000}}
.meta{{margin-top:10px;font:20px Bebas;letter-spacing:1px;color:#F5D531}} .meta b{{color:#fff}}
.dev{{font:12px Courier;color:#7FE0FF;margin:2px 0 4px}}
.vo{{font-style:italic;color:#fff;margin:4px 0 6px}} .pic{{color:#cdbfa6;font-size:13px}} .snd{{color:#ffb86b;font-size:12.5px;margin-top:6px}}
.music{{margin-top:28px;background:#2A2018;border-radius:10px;padding:18px 22px;font-size:16px}} .music h2{{font:34px Bebas;margin:0 0 8px;color:#fff}}
</style></head><body><h1>The Computer From the Shipwreck · Storyboard</h1>
<div class="sub">History's secrets, investigated · hybrid Short · 9:16 · ~1:52 with end card · paper cut-out world · CLUE cards at 0:37, 0:59, 1:09 · EVIDENCE and STILL DEBATED stamps · burned-in karaoke captions</div>
<div class="grid">{"".join(cards)}</div>
<div class="music"><h2>Music: emotional, all the way through (CC0, Freesound: re-check each licence)</h2>
<b>Storm and wonder</b> 0:00–0:17 "Suspense Orchestral Soundtrack - Hurricane" (MusicByMisterbates, 608813) under the plunge and the storm →
<b>Mystery</b> 0:17–0:53 "Emotional Spiritual Soundtrack - Respect" (MusicByMisterbates, 603711) under the case file, the gear and the hidden letters →
<b>dip</b> on "Why that number?" (0:57–0:59, never silent) → <b>hit</b> on CLUE 2 →
<b>Tension</b> 0:59–1:22 "Uplifting Dramatic Soundtrack - War Around Us" (MusicByMisterbates, 608811) under the eclipse and the cosmos →
<b>hit + revelation swell</b> 1:22 "Epic Dark Fantasy" (Daniel Prellball, 701688, choir) on "a calculator for the heavens" →
<b>Warm resolve</b> 1:40–1:52 "Emotional Uplifting Soundtrack - For Her" (MusicByMisterbates, 596510), under the end card to the last frame.<br>
<b>New sound rules (after the Giza comment):</b> effects only on the verdict stamps, the reveal hit, the act joins and the end-card taps (about 8 a minute at most, half level); no paper/tape/typing noise under the voice; smooth ducking; polished narration. <code>remix_audio.py --report</code> and <code>check_bed.py</code> must pass.</div>
</body></html>'''
open(OUT_HTML, "w").write(doc)
md = ["# Storyboard: The Computer From the Shipwreck", "",
      "Hybrid Short, 9:16, about 1:48 of narration plus a 3.6 s end card. Timings come from `script_timing.py` and will move slightly once the narration is recorded. Visual board: `storyboard.png`. Script: `script.md`. Sources: `dossier.md`.", "",
      "**Status: waiting for the owner's OK.**", "",
      "| # | Time | Beat | Motion devices | Narration | Picture | Sound |", "|---|---|---|---|---|---|---|"]
for i, p in enumerate(P, 1):
    md.append(f'| {i} | {p["t"]} | {p["beat"]} | {p["dev"]} | {p["vo"]} | {p["pic"]} | {p["snd"]} |')
md += ["", "## Music plan (CC0, Freesound; every track credited; re-check each licence page before use)",
       "| Act | Time | Track | Mood |", "|---|---|---|---|",
       "| Hook, storm, dive | 0:00–0:17 | \"Suspense Orchestral Soundtrack - Hurricane\" by MusicByMisterbates (608813) | storm, wonder |",
       "| Case file, gear, letters | 0:17–0:53 | \"Emotional Spiritual Soundtrack - Respect\" by MusicByMisterbates (603711) | mystery |",
       "| Turn | 0:57–0:59 | dip about 9 dB on \"Why that number?\", hit on CLUE 2 | suspense |",
       "| Eclipses, cosmos | 0:59–1:22 | \"Uplifting Dramatic Soundtrack - War Around Us\" by MusicByMisterbates (608811) | tension |",
       "| Answer, caveat | 1:22–1:40 | \"Epic Dark Fantasy\" by Daniel Prellball (701688), hit on \"a calculator for the heavens\" | revelation swell |",
       "| Echo, end card | 1:40–1:52 | \"Emotional Uplifting Soundtrack - For Her\" by MusicByMisterbates (596510) | warm resolve |",
       "", "## Sound (new rules after the Giza comment)",
       "- Effects only on the verdict stamp, the reveal hit, the act joins and the end-card taps: about 8 a minute at most, at half level. No paper, tape or typing noise under the narration. The storm and the water are in the music, not separate effects.",
       "- Smooth ducking (fit_music defaults), polished narration, gentle master limiter. `remix_audio.py --report` and `check_bed.py` must pass before the render.",
       "", "## People and pictures",
       "- The sponge divers, the archaeologist (1902), the scholar (1974) and the 2005 scientists are generic paper cartoons labelled by role. No likeness of a real person.",
       "- The mechanism, its dials and the fragments are drawn in code in a bronze palette, not copied from photos. The Greek letters are decorative, not the real inscriptions.",
       "- On screen, the caveat beat says plainly that only a third survives, that the planet gearing is a 2021 reconstruction, and that the date is still debated.",
       "- The film names no maker (Archimedes, Hipparchus and others are speculation)."]
open(OUT_MD, "w").write("\n".join(md) + "\n")
