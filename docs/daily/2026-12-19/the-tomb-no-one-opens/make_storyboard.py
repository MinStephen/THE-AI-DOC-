"""Storyboard for "The Tomb No One Opens": paper cut-out sketches, one per scene.

Usage: python3 make_storyboard.py storyboard.md storyboard.html <fonts_dir>
Then screenshot storyboard.html to storyboard.png (Playwright).
Each sketch is an SVG in a 90 x 160 frame (9:16). This board tries out the owner's note of
2026-12-18 ("clearer, more attractive"): one big subject per frame, big labels, lit paper with
gradients and depth layers, and brighter colour.
"""
import html
import sys

OUT_MD, OUT_HTML, FONTS = sys.argv[1], sys.argv[2], sys.argv[3]

INK, RED, CREAM, CORK, GREEN, AMBER = "#1E1E1E", "#D7362B", "#F4EFE3", "#B98A55", "#3E9A4F", "#E39A1E"
GRASS, GRASS2, SEA, SEA2 = "#6FAE4B", "#4E8C38", "#1F7FB0", "#3FA6D6"

INK, RED, CREAM, CORK, GREEN, AMBER = "#1E1E1E", "#D7362B", "#F4EFE3", "#B98A55", "#3E9A4F", "#E39A1E"
CLAY, CLAY2, EARTH, EARTH2, GRASS = "#B9774A", "#8A5434", "#9C7A4E", "#6E5236", "#5E9440"

DEFS = '''<defs>
<marker id="ah" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#D7362B"/></marker>
<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B1F4A"/><stop offset=".5" stop-color="#7A3E7A"/><stop offset=".8" stop-color="#E5764A"/><stop offset="1" stop-color="#FFC772"/></linearGradient>
<linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FB6EA"/><stop offset="1" stop-color="#D6F0FF"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1230"/><stop offset="1" stop-color="#2A3766"/></linearGradient>
<linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2A1C"/><stop offset="1" stop-color="#15100B"/></linearGradient>
<linearGradient id="hg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A949E"/><stop offset=".5" stop-color="#F4F8FB"/><stop offset="1" stop-color="#9FAAB4"/></linearGradient>
<linearGradient id="earth" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7FA85A"/><stop offset=".6" stop-color="#5E8A3E"/><stop offset="1" stop-color="#3E6528"/></linearGradient>
<linearGradient id="clay" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D79566"/><stop offset=".6" stop-color="#B0704A"/><stop offset="1" stop-color="#7A4A2E"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#E8F4FF" stop-opacity=".95"/><stop offset="1" stop-color="#BFE0FF" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFC36A" stop-opacity=".9"/><stop offset="1" stop-color="#FF8A2A" stop-opacity="0"/></radialGradient>
<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
</defs>'''


def card(txt, x, y, w=26, h=13, rot=-3, size=4, col=INK, fill=CREAM):
    return (f'<g transform="rotate({rot} {x} {y})"><rect x="{x-w/2}" y="{y-h/2}" width="{w}" height="{h}" fill="{fill}" '
            f'style="filter:drop-shadow(1px 1.5px 0 rgba(0,0,0,.3))"/><text x="{x}" y="{y+size*0.35}" font-size="{size}" '
            f'font-family="Archivo" text-anchor="middle" fill="{col}">{html.escape(txt)}</text>'
            f'<circle cx="{x}" cy="{y-h/2+1.6}" r="1.2" fill="{RED}"/></g>')


def stamp(txt, x, y, col=RED, size=8, rot=-9):
    w = len(txt) * size * 0.66 + 5
    return (f'<g transform="rotate({rot} {x} {y})" opacity=".95"><rect x="{x-w/2}" y="{y-size*0.8}" width="{w}" height="{size*1.6}" rx="1.5" '
            f'fill="rgba(255,255,255,.15)" stroke="{col}" stroke-width="1.6"/><text x="{x}" y="{y+size*0.36}" font-size="{size}" font-family="Archivo" '
            f'text-anchor="middle" fill="{col}">{html.escape(txt)}</text></g>')


def tape(txt, x, y, size=4.6, fill=INK, col=CREAM):
    w = len(txt) * size * 0.62 + 4
    return (f'<rect x="{x-w/2}" y="{y-size*0.85}" width="{w}" height="{size*1.5}" fill="{fill}"/>'
            f'<text x="{x}" y="{y+size*0.32}" font-size="{size}" font-family="Courier" font-weight="700" text-anchor="middle" fill="{col}">{html.escape(txt)}</text>')


def big(txt, x, y, size=11, col="#FFFFFF", stroke=INK):
    return (f'<text x="{x}" y="{y}" font-size="{size}" font-family="Archivo" text-anchor="middle" fill="{col}" '
            f'stroke="{stroke}" stroke-width="{size*0.13}" paint-order="stroke">{html.escape(txt)}</text>')


def cap(txt):
    # captions sit at y 1500 of 1920 (= 125 of 160); key labels stay above y 115
    return '<rect x="0" y="128" width="90" height="14" fill="#000" opacity=".28"/>' + big(txt, 45, 138, min(6.4, 84 / (len(txt) * 0.72)), "#FFFFFF")


def arrow(d, col=RED, w=1.4, dash=False):
    da = 'stroke-dasharray="2.5 2"' if dash else ""
    return f'<path d="{d}" stroke="{col}" stroke-width="{w}" fill="none" {da} marker-end="url(#ah)"/>'


def board():
    return f'<rect width="90" height="160" fill="{CORK}"/>' + ''.join(f'<circle cx="{(i*37)%90}" cy="{(i*53)%160}" r=".7" fill="#9C7244"/>' for i in range(40)) + '<rect x="3" y="3" width="84" height="154" fill="none" stroke="#7A5530" stroke-width="2"/>'


def stars(n=18, ymax=60, seed=3):
    return ''.join(f'<circle cx="{(i*29+seed*7)%88+1}" cy="{(i*17+seed*11)%ymax+2}" r="{.35+(i%3)*.2}" fill="#FFF6D0"/>' for i in range(n))


def mound(x, y, w=70, h=34, crack=False):
    """The tomb mound: a truncated earth pyramid with grass and trees, base centre at (x, y)."""
    g = f'<ellipse cx="{x}" cy="{y+1}" rx="{w*0.6}" ry="3" fill="#000" opacity=".25"/>'
    g += f'<path d="M{x-w/2} {y} L{x-w*0.18} {y-h} L{x+w*0.18} {y-h} L{x+w/2} {y} Z" fill="url(#earth)"/>'
    g += f'<path d="M{x+w*0.18} {y-h} L{x+w/2} {y} L{x+w*0.3} {y} Z" fill="#000" opacity=".18"/>'
    g += ''.join(f'<circle cx="{x-w*0.3+i*w*0.12}" cy="{y-h*0.25-(i%2)*4}" r="2" fill="#2F5A22"/>' for i in range(6))
    if crack:
        g += f'<path d="M{x-4} {y-h} l2 6 l-3 5 l3 6" stroke="#2A1C10" stroke-width=".7" fill="none"/><path d="M{x+7} {y-h} l-1 5 l2 4" stroke="#2A1C10" stroke-width=".7" fill="none"/>'
    return g


def soldier(x, y, s=1.0, paint=False):
    """A stylised paper terracotta soldier, feet at (x, y), about 30 units tall at s=1."""
    body = "#C2352B" if paint else "url(#clay)"
    arm = "#3E8A4A" if paint else CLAY2
    face = "#F0C9A0" if paint else "#C88A5C"
    g = f'<g transform="translate({x} {y}) scale({s})"><ellipse cx="0" cy="0.6" rx="7" ry="1.4" fill="#000" opacity=".25"/>'
    g += f'<rect x="-4.5" y="-9" width="3.4" height="9" fill="{CLAY2}"/><rect x="1.1" y="-9" width="3.4" height="9" fill="{CLAY2}"/>'
    g += f'<path d="M-6.5 -22 H6.5 L7.5 -8 H-7.5 Z" fill="{body}"/>'
    g += ''.join(f'<path d="M-6.8 {-20+k*3} H6.8" stroke="#5A3420" stroke-width=".5" opacity=".6"/>' for k in range(4))
    g += f'<rect x="-9" y="-21" width="2.6" height="10" rx="1.2" fill="{arm}"/><rect x="6.4" y="-21" width="2.6" height="10" rx="1.2" fill="{arm}"/>'
    g += f'<circle cx="0" cy="-26" r="4" fill="{face}"/><circle cx="1.6" cy="-30.2" r="1.8" fill="#4A2E1E"/>'
    g += '<path d="M-1.6 -26 h.8 M1 -26 h.8" stroke="#3A2416" stroke-width=".6"/>'
    return g + '</g>'


def emperor(x, y, s=1.0):
    """A generic paper emperor in silhouette with a flat crown board (no likeness)."""
    g = f'<g transform="translate({x} {y}) scale({s})">'
    g += f'<path d="M-16 0 Q-14 -26 -8 -30 H8 Q14 -26 16 0 Z" fill="{INK}"/>'
    g += f'<circle cx="0" cy="-37" r="7" fill="{INK}"/><rect x="-12" y="-47" width="24" height="3" fill="{INK}"/>'
    g += ''.join(f'<path d="M{-11+i*2.2} -44 v5" stroke="#F5C451" stroke-width=".6"/>' for i in range(11))
    return g + '</g>'


def person(x, y, s=1.0, shirt="#2F55B8", skin="#C98B5E", hat=None):
    g = f'<g transform="translate({x} {y}) scale({s})"><circle cx="0" cy="-17" r="3.4" fill="{skin}"/>'
    g += f'<path d="M-4 -13 H4 L5 -3 H-5Z" fill="{shirt}"/><rect x="-3.5" y="-3" width="2.6" height="7" fill="#3A3A48"/><rect x="0.9" y="-3" width="2.6" height="7" fill="#3A3A48"/>'
    g += f'<path d="M-3.4 -20 Q0 -23 3.4 -20 Z" fill="{hat or "#2A1C12"}"/>'
    return g + '</g>'


def rivers(x, y, w, h):
    return ''.join(f'<path d="M{x} {y+h*k/4+4} q{w/4} -5 {w/2} 0 t{w/2} 0" stroke="url(#hg)" stroke-width="2.2" fill="none" stroke-linecap="round"/>' for k in range(4))


def crossbow(x, y, rot=0):
    return (f'<g transform="translate({x} {y}) rotate({rot})"><rect x="-1" y="-6" width="2" height="12" fill="#5A3A22"/>'
            f'<path d="M-7 -3 Q0 -8 7 -3" stroke="#3A2416" stroke-width="1.2" fill="none"/><path d="M0 -6 V-11" stroke="{RED}" stroke-width=".8" marker-end="url(#ah)"/></g>')


def wisps(x, y):
    return ''.join(f'<path d="M{x+i*6} {y} q-3 -6 0 -12 t0 -12" stroke="#DCE8F2" stroke-width="1.4" fill="none" opacity="{.75-i*.12}"/>' for i in range(4))


P = [
 dict(t="0:00–0:07", beat="HOOK", dev="orbit dive · cutaway · living diorama", vo="There's a tomb in China that no one has ever opened. And the ground above it is full of mercury.",
      pic="A paper globe turns to China; crash-zoom down to a wide plain at dusk and one huge green hill. The ground slices open like a cake: deep under the hill, a dark chamber, and a silver glow rippling inside it. A hazard badge 'Hg' pops on the hill. A tape: NEVER OPENED.",
      snd="dark wonder theme from frame 1 · one soft whoosh on the zoom",
      svg='<rect width="90" height="160" fill="url(#dusk)"/>' + stars(10, 40) + '<circle cx="70" cy="70" r="20" fill="url(#sun)"/>' + '<rect x="0" y="80" width="90" height="48" fill="url(#under)"/>' + mound(45, 80, 76, 30) + '<rect x="22" y="94" width="46" height="22" rx="2" fill="#0E0A07" stroke="#6E5236" stroke-width="1"/><ellipse cx="45" cy="105" rx="30" ry="14" fill="url(#glow)" opacity=".55"/>' + rivers(25, 96, 40, 14) + '<polygon points="64,40 72,54 56,54" fill="#F5C518" stroke="' + INK + '" stroke-width=".8"/><text x="64" y="52.5" font-size="5" font-family="Archivo" text-anchor="middle">Hg</text>' + tape("NEVER OPENED", 30, 30, 4.8, RED) + cap("THE TOMB NO ONE OPENS")),
 dict(t="0:07–0:18", beat="PROBLEM", dev="guide character · time-lapse", vo="It belongs to Qin Shi Huang, the first emperor of China. He died in 210 BC. Work on his tomb took nearly forty years. Today it hides under a man-made hill.",
      pic="A big paper emperor in silhouette (generic, flat crown board, no likeness) rises in front of a gold sunrise; tape FIRST EMPEROR. Giant numerals 210 BC slam in. Then a time-lapse: tiny workers pile earth, the hill grows layer by layer while a counter runs 246 → 208 BC: ~40 YEARS.",
      snd="dark wonder theme continues",
      svg='<rect width="90" height="160" fill="#F2B24A"/><circle cx="45" cy="70" r="40" fill="url(#sun)"/>' + emperor(45, 96, 1.5) + tape("FIRST EMPEROR", 45, 104, 5) + big("210 BC", 45, 124, 13, "#FFFFFF") + '<rect x="58" y="6" width="28" height="16" fill="' + CREAM + '"/>' + mound(72, 15, 20, 7) + '<text x="72" y="20.5" font-size="2.8" font-family="Courier" text-anchor="middle">~40 YEARS</text>' + cap("QIN SHI HUANG · 210 BC")),
 dict(t="0:18–0:26", beat="QUESTION (a)", dev="guide character · document unroll", vo="But about a century later, the historian Sima Qian wrote down what was inside.",
      pic="Night, warm lamplight. A generic paper scribe labelled HISTORIAN · SIMA QIAN kneels at a low desk; a bamboo scroll unrolls across the frame as his brush moves. Tape: ~100 YEARS LATER.",
      snd="the mystery theme begins",
      svg='<rect width="90" height="160" fill="url(#night)"/><circle cx="30" cy="80" r="30" fill="url(#lamp)"/>' + person(26, 100, 1.9, "#6A3A8A", hat="#1A1410") + '<rect x="34" y="88" width="46" height="5" fill="#5A3A22"/>' + ''.join(f'<rect x="{38+i*4}" y="66" width="3.2" height="22" fill="#E8D49A" stroke="#B89A58" stroke-width=".3"/>' for i in range(10)) + ''.join(f'<path d="M{39.6+i*4} 69 v{8+(i%3)*4}" stroke="{INK}" stroke-width=".6"/>' for i in range(10)) + tape("~100 YEARS LATER", 45, 30, 4.6, AMBER, INK) + tape("HISTORIAN · SIMA QIAN", 45, 116, 3.6) + cap("SIMA QIAN · HISTORIAN")),
 dict(t="0:26–0:34", beat="QUESTION (b)", dev="cutaway · scan reveal · theory board", vo="Stars on the ceiling. Crossbows set to fire at intruders. And rivers of mercury, flowing across a map of the empire. Legend, or a real description?",
      pic="Inside a scroll frame marked SIMA QIAN'S ACCOUNT, the words build a cross-section of the underground palace, one item per phrase: gold stars twinkle on the ceiling; crossbows swing to aim at the door; silver rivers pour across a floor map and shimmer. On the last line a manila file slaps over the corner: CASE FILE: THE FIRST EMPEROR, and a big red '?' lands.",
      snd="mystery theme · one soft whoosh into the case file",
      svg='<rect width="90" height="160" fill="#E8D49A"/><rect x="6" y="14" width="78" height="104" fill="url(#under)" stroke="#8A6A3A" stroke-width="2"/>' + '<rect x="8" y="16" width="74" height="26" fill="#14183A"/>' + ''.join(f'<circle cx="{12+(i*23)%66}" cy="{19+(i*7)%20}" r=".6" fill="#FFE27A"/>' for i in range(16)) + '<rect x="12" y="74" width="66" height="38" fill="#6E8A5A" opacity=".55"/>' + rivers(14, 76, 62, 30) + crossbow(14, 60, 60) + crossbow(76, 60, -60) + '<rect x="40" y="46" width="10" height="16" fill="#0A0705" stroke="#A88A50" stroke-width=".6"/>' + tape("SIMA QIAN'S ACCOUNT", 45, 10, 3.8) + '<g transform="rotate(-8 66 104)"><rect x="50" y="94" width="36" height="22" fill="#E7C27A"/><text x="68" y="103" font-size="3.4" font-family="Archivo" text-anchor="middle">CASE FILE</text><text x="68" y="109" font-size="2.6" font-family="Courier" text-anchor="middle">THE FIRST EMPEROR</text></g>' + big("?", 22, 112, 22, RED, CREAM) + cap("CASE FILE: THE FIRST EMPEROR")),
 dict(t="0:34–0:47", beat="CLUE 1", dev="clue card · living diorama · counter", vo="Clue one. In 1974, farmers digging a well hit clay. They'd found an army. More than eight thousand life-size soldiers, guarding the tomb. Sima Qian never mentioned them. So what else is down there?",
      pic="CLUE 1 slams in. Bright day, a dusty field; two role-labelled FARMERS · 1974 dig a well, a spade clinks on a clay head. The ground drops away: row after row of clay soldiers rise up, front rank huge, the rest stretching to the horizon, a counter rolling to 8,000+. A torn note pins on: NOT IN SIMA QIAN'S ACCOUNT, with an arrow towards the distant hill.",
      snd="one whoosh on the CLUE card · mystery theme builds",
      svg='<rect width="90" height="160" fill="url(#day)"/><rect x="0" y="40" width="90" height="12" fill="#D9C08E"/>' + person(14, 48, .7, "#4E7A3A") + person(24, 48, .7, "#A8562E") + '<path d="M28 34 l4 12" stroke="#5A3A22" stroke-width=".9"/>' + '<rect x="0" y="52" width="90" height="76" fill="#B8915E"/>' + ''.join(soldier(10 + i * 17, 74, .55) for i in range(5)) + ''.join(soldier(6 + i * 13, 96, .75) for i in range(7)) + soldier(45, 126, 1.4) + tape("1974", 72, 22, 5.4, RED) + big("8,000+", 68, 46, 9, "#FFFFFF") + card("NOT IN SIMA QIAN", 22, 18, 34, 10, -4, 3.4) + cap("CLUE 1: THE CLAY ARMY")),
 dict(t="0:47–0:55", beat="CLUE 2", dev="cutaway · scan reveal · counter", vo="Clue two. In the nineteen-eighties, scientists tested the soil on the mound. They found unusually high levels of mercury, right above the tomb.",
      pic="CLUE 2. The hill sliced open, clean side light. Soil-sample tubes plunge in one by one (red pins mark 53 spots); each core lifts out and a meter needle jumps. A tape on the gauge: UP TO 1,440 ppb. The pins over the tomb glow silver.",
      snd="tension rises in the music · no extra effects",
      svg='<rect width="90" height="160" fill="url(#day)"/>' + '<rect x="0" y="92" width="90" height="36" fill="url(#under)"/>' + mound(45, 92, 84, 40) + ''.join(f'<rect x="{22+i*9}" y="{60-(i%2)*4}" width="2" height="22" fill="#D8D2C4" stroke="{INK}" stroke-width=".3"/><circle cx="{23+i*9}" cy="{58-(i%2)*4}" r="1.4" fill="{RED}"/>' for i in range(6)) + '<ellipse cx="45" cy="78" rx="22" ry="7" fill="url(#glow)" opacity=".6"/>' + '<rect x="8" y="10" width="40" height="28" rx="3" fill="' + CREAM + '" stroke="' + INK + '" stroke-width=".8"/><path d="M14 32 A14 14 0 0 1 42 32" stroke="' + INK + '" stroke-width="1" fill="none"/><path d="M28 32 L39 21" stroke="' + RED + '" stroke-width="1.4"/>' + tape("UP TO 1,440 ppb", 28, 44, 4) + tape("1980s", 72, 18, 5.4, RED) + cap("CLUE 2: THE SOIL")),
 dict(t="0:55–1:08", beat="CLUE 3", dev="scan reveal · living diorama · scale check", vo="That's when, in 2016, a team pointed a laser at the hill to measure the air. Above the mound, mercury reached several times the level around it. They think it may be leaking through cracks.",
      pic="CLUE 3. Night. A role-labelled LASER TEAM · 2016 truck parks by the hill; a green laser beam sweeps over the mound like a lighthouse. Where it crosses the top, silver wisps rise from thin cracks. A bar chart pops up big: AIR NEARBY 5–10 · ABOVE THE MOUND 27 (ng/m³), the tall bar climbing last. Tape: LEAKING THROUGH CRACKS?",
      snd="tension theme · one whoosh into the scene",
      svg='<rect width="90" height="160" fill="url(#night)"/>' + stars(14, 50, 2) + mound(52, 118, 78, 38, crack=True) + wisps(44, 78) + '<rect x="2" y="108" width="20" height="10" fill="#E8E8E8"/><rect x="18" y="104" width="6" height="14" fill="#C8C8C8"/><circle cx="7" cy="119" r="2" fill="' + INK + '"/><circle cx="19" cy="119" r="2" fill="' + INK + '"/>' + '<path d="M14 104 L60 70" stroke="#5CFF7A" stroke-width="1.3" opacity=".9"/><path d="M14 104 L60 70" stroke="#5CFF7A" stroke-width="4" opacity=".25"/>' + '<rect x="6" y="8" width="44" height="44" fill="' + CREAM + '"/><rect x="12" y="38" width="10" height="9" fill="#8FA3B5"/><rect x="30" y="16" width="10" height="31" fill="url(#hg)" stroke="' + INK + '" stroke-width=".4"/><text x="17" y="36" font-size="4" font-family="Archivo" text-anchor="middle">5–10</text><text x="35" y="14" font-size="4.6" font-family="Archivo" text-anchor="middle" fill="' + RED + '">27</text><text x="28" y="51" font-size="2.4" font-family="Courier" text-anchor="middle">NEARBY · ABOVE MOUND (ng/m³)</text>' + tape("2016", 72, 18, 5.4, RED) + cap("CLUE 3: THE AIR")),
 dict(t="1:08–1:19", beat="REVEAL", dev="theory board · stamp · document unroll", vo="So their conclusion: that much mercury in the air can only be explained by the mound itself. The two-thousand-year-old story suddenly looks a lot more believable.",
      pic="The cork board. A 2020 STUDY card pins up beside the scroll SIMA QIAN · ~100 YEARS AFTER; red yarn ties them together and runs to a photo of the hill. Their quote card drops in: 'ONLY EXPLAINED BY THE MOUND'. A big green EVIDENCE stamp slams across.",
      snd="the revelation swell · one hit · stamp",
      svg=board() + card("2020 STUDY", 24, 36, 30, 16, -5, 4.4) + card("SIMA QIAN", 66, 40, 30, 16, 4, 4.4) + '<rect x="30" y="62" width="30" height="24" fill="#fff"/><rect x="32" y="64" width="26" height="18" fill="url(#dusk)"/>' + mound(45, 82, 22, 9) + '<path d="M24 40 L45 66 L66 44" stroke="' + RED + '" stroke-width=".8" fill="none"/>' + card("ONLY EXPLAINED BY THE MOUND", 45, 100, 72, 12, -2, 3.6) + stamp("EVIDENCE", 45, 118, GREEN, 8.5, -8) + cap("EVIDENCE")),
 dict(t="1:19–1:29", beat="COMPLICATION", dev="theory board · cutaway", vo="But no one has seen the rivers. A newer study found soil levels that weren't clearly raised, and some blame local pollution. Without opening it, nobody can prove what's inside.",
      pic="Still on the board. Three counter-cards pin up one by one: RIVERS: NEVER SEEN (an empty silver outline); NEWER STUDY: NOT CLEARLY RAISED; LOCAL POLLUTION? (a little paper factory chimney puffing grey). A yellow STILL DEBATED tape runs across the whole board.",
      snd="the swell settles · no tape sound",
      svg=board() + card("RIVERS: NEVER SEEN", 45, 26, 52, 12, -3, 4) + card("NEWER STUDY: NOT CLEARLY RAISED", 45, 50, 80, 12, 2, 3.0) + card("LOCAL POLLUTION?", 34, 74, 46, 12, -2, 3.8) + '<rect x="66" y="72" width="12" height="14" fill="#8A8A8A"/><rect x="71" y="64" width="3" height="10" fill="#6A6A6A"/><circle cx="73" cy="61" r="2.6" fill="#B8B8B8"/><circle cx="77" cy="58" r="3.2" fill="#CCCCCC"/>' + '<g transform="rotate(-10 45 100)"><rect x="-5" y="94" width="100" height="11" fill="#F5D531"/><text x="45" y="102" font-size="6" font-family="Archivo" text-anchor="middle">STILL DEBATED</text></g>' + cap("STILL DEBATED")),
 dict(t="1:29–1:40", beat="WHY IT STAYS SHUT", dev="scale check · time-lapse · counter", vo="And opening it could destroy it. When the clay soldiers were dug up, their painted colours met the dry air. They could curl in fifteen seconds, and flake off in four minutes.",
      pic="The hero shot, held long. One clay soldier, very big and centred, in its original paint (red tunic, green sleeves, pale face) on a plain backdrop with a glow. A stopwatch races: 0:15, the paint curls at the edges; 4:00, it flakes away in drifting chips, leaving bare clay. On '4:00' everything freezes.",
      snd="music dips about 8 dB on 'flake off' (never silent)",
      svg='<rect width="90" height="160" fill="#2A2238"/><circle cx="45" cy="70" r="40" fill="url(#lamp)" opacity=".6"/>' + soldier(45, 118, 2.8, paint=True) + ''.join(f'<rect x="{58+(i*7)%22}" y="{50+(i*13)%50}" width="2.4" height="1.6" fill="{["#C2352B","#3E8A4A","#F0C9A0"][i%3]}" transform="rotate({i*37} {59+(i*7)%22} {51+(i*13)%50})"/>' for i in range(10)) + '<circle cx="18" cy="24" r="11" fill="' + CREAM + '" stroke="' + INK + '" stroke-width="1"/><path d="M18 24 L18 15 M18 24 L24 27" stroke="' + RED + '" stroke-width="1.2"/>' + big("0:15 → 4:00", 58, 26, 6.4, "#FFFFFF") + cap("15 SECONDS")),
 dict(t="1:40–1:47", beat="ECHO", dev="orbit dive (loop) · cutaway", vo="So the tomb stays closed. No one has opened it. And somewhere under all that mercury, the first emperor is still waiting.",
      pic="Back to the opening frame: the hill at dusk, the cutaway still open. Deep inside, the silver rivers shimmer once and the emperor's silhouette is a faint shape beyond them. The ground closes over, the camera rises, and the plain shrinks back to the paper globe, the same frame as the start, so the Short loops.",
      snd="the opening theme returns, slow and dark",
      svg='<rect width="90" height="160" fill="url(#dusk)"/>' + stars(14, 50, 7) + '<rect x="0" y="80" width="90" height="48" fill="url(#under)"/>' + mound(45, 80, 76, 30) + '<rect x="22" y="94" width="46" height="22" rx="2" fill="#0E0A07" stroke="#6E5236" stroke-width="1"/><ellipse cx="45" cy="105" rx="30" ry="14" fill="url(#glow)" opacity=".45"/>' + rivers(25, 96, 40, 14) + '<g opacity=".55">' + emperor(45, 114, .45) + '</g>' + arrow("M78 70 V44") + cap("STILL WAITING")),
 dict(t="1:47–1:51", beat="END CARD", dev="subscribe + bell (visual only)", vo="(no narration)",
      pic="The frame dims; a torn paper card drops in: 'NEW CASE EVERY DAY'. A paper hand taps SUBSCRIBE (it turns to SUBSCRIBED ✓ with confetti), then taps the bell, which rings: 'ALL NOTIFICATIONS ON'.",
      snd="music keeps playing under it · two soft taps",
      svg='<rect width="90" height="160" fill="#3A2A1E"/><rect x="10" y="52" width="70" height="50" fill="#F4EFE3"/><text x="45" y="64" font-size="5" font-family="Archivo" text-anchor="middle">NEW CASE EVERY DAY</text><rect x="16" y="74" width="40" height="12" rx="6" fill="#E1251B"/><text x="36" y="82" font-size="4.6" font-family="Archivo" text-anchor="middle" fill="#fff">SUBSCRIBE</text><circle cx="66" cy="80" r="7" fill="#fff" stroke="#ddd"/><path d="M62.5 83 Q63 76 66 75.5 Q69 76 69.5 83Z" fill="#F5C518"/><text x="45" y="96" font-size="3.6" font-family="Archivo" text-anchor="middle" fill="#C9161D">ALL NOTIFICATIONS ON</text>'),
]

LOOK = [
    "**One big subject per frame.** Each scene centres one thing (the hill, the emperor, the army, the bar chart, the painted soldier) at least half the frame tall. Side props are cut, not shrunk.",
    "**Big, short labels.** On-screen words are 1–4 words on solid tape, at the Moai size or bigger, so they read at phone size. Key labels sit above y ≈ 1380.",
    "**Lit paper, not flat paper.** Dusk and night gradients, a silver glow under the hill, lamplight for the historian, a soft shadow under every figure and a lit side and shadow side on the hill and soldiers.",
    "**Depth layers.** Sky, plain, hill and the underground cutaway move at different speeds (parallax) in every outdoor shot.",
    "**Brighter colour.** Dusk purple and orange for the mystery, gold for the emperor, clean daylight for the army, green laser on night blue for the test, and full original paint on the hero soldier. The cork board returns only twice (evidence, debate).",
    "**Longer holds on the key images.** The army reveal and the painted soldier (scene 10) hold about 8–10 s each on one big view, with no extra cutaways.",
    "**One colour means mercury.** Silver is only ever mercury (rivers, glow, wisps, the tall bar), so a viewer can follow the clue trail without reading.",
    "**One stamp style.** EVIDENCE green and STILL DEBATED yellow tape, the same size and place as in the Moai film, so the verdicts read instantly.",
]


def frame(p):
    return f'<svg viewBox="0 0 90 160" class="frame">{DEFS}{p["svg"]}</svg>'


cards = []
for i, p in enumerate(P, 1):
    cards.append(f'''<div class="panel"><div class="num">{i:02d}</div>{frame(p)}
<div class="meta"><b>{p["t"]}</b> · {p["beat"]}</div><div class="dev">{html.escape(p["dev"])}</div><div class="vo">“{html.escape(p["vo"])}”</div>
<div class="pic">{html.escape(p["pic"])}</div><div class="snd">♪ {html.escape(p["snd"])}</div></div>''')
F = FONTS
look_html = "".join(f"<li>{html.escape(x).replace('**', '')}</li>" for x in LOOK)
doc = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:Bebas;src:url({F}/bebas-neue-latin-400-normal.woff2)}}
@font-face{{font-family:Archivo;src:url({F}/archivo-black-latin-400-normal.woff2)}}
@font-face{{font-family:Courier;src:url({F}/courier-prime-latin-700-normal.woff2)}}
body{{margin:0;background:#1A140F;color:#efe6d6;font:15px/1.35 Georgia,serif;width:2000px;padding:40px;box-sizing:border-box}}
h1{{font:68px Bebas;letter-spacing:2px;margin:0;color:#F5D531}} .sub{{color:#d8c7a8;margin:4px 0 26px;font-size:18px}}
.grid{{display:grid;grid-template-columns:repeat(6,1fr);gap:20px}}
.panel{{background:#2A2018;border-radius:10px;padding:40px 12px 12px;position:relative}}
.num{{position:absolute;top:6px;left:12px;font:28px Bebas;color:#F5D531}}
.frame{{width:100%;aspect-ratio:9/16;border-radius:6px;display:block;background:#000}}
.meta{{margin-top:10px;font:20px Bebas;letter-spacing:1px;color:#F5D531}} .meta b{{color:#fff}}
.dev{{font:12px Courier;color:#7FE0FF;margin:2px 0 4px}}
.vo{{font-style:italic;color:#fff;margin:4px 0 6px}} .pic{{color:#cdbfa6;font-size:13px}} .snd{{color:#ffb86b;font-size:12.5px;margin-top:6px}}
.box{{margin-top:24px;background:#2A2018;border-radius:10px;padding:18px 22px;font-size:16px}} .box h2{{font:34px Bebas;margin:0 0 8px;color:#fff}}
.box li{{margin:3px 0}}
</style></head><body><h1>The Tomb No One Opens · Storyboard</h1>
<div class="sub">History's secrets, investigated · hybrid Short · 9:16 · ~1:51 with end card · paper cut-out world, lit and layered · CASE FILE at 0:26 · CLUE cards at 0:34, 0:47, 0:55 · EVIDENCE stamp · STILL DEBATED · burned-in karaoke captions</div>
<div class="grid">{"".join(cards)}</div>
<div class="box"><h2>Clearer and more attractive (the owner's note on Antikythera)</h2><ul>{look_html}</ul></div>
<div class="box"><h2>Music: emotional, all the way through (CC0 or CC BY only; every track credited)</h2>
<b>Dark wonder</b> 0:00–0:18 low strings and a slow drum under the dusk hill and the emperor →
<b>Mystery</b> 0:18–0:55 the historian, the account, the case file, clues 1–2 →
<b>Tension</b> 0:55–1:08 the laser test, building →
<b>Revelation swell</b> 1:08–1:19 EVIDENCE, settling for the debate →
<b>dip</b> on "flake off in four minutes" (never silent) →
<b>Dark resolve</b> 1:40–1:51 the echo and the end card, to the last frame.<br>
Tracks are picked from Freesound at build time, licence pages checked, and credited in youtube.md. Effects: 1 stamp, 3 clue-card whooshes, 1 reveal hit, 1 spade clink, 2 end-card taps (8 in about 2 minutes). No paper, tape or typing noise under the voice.</div>
</body></html>'''
open(OUT_HTML, "w").write(doc)
