"""Storyboard for "The Statues That Walked": paper cut-out sketches, one per scene.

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

DEFS = '''<defs>
<marker id="ah" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#D7362B"/></marker>
<linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B2D6E"/><stop offset=".45" stop-color="#C8507A"/><stop offset=".75" stop-color="#F59A4A"/><stop offset="1" stop-color="#FFD27A"/></linearGradient>
<linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FB6EA"/><stop offset="1" stop-color="#CFEFFF"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1530"/><stop offset="1" stop-color="#2E3B6A"/></linearGradient>
<linearGradient id="tuff" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B9A189"/><stop offset=".55" stop-color="#8E7660"/><stop offset="1" stop-color="#5E4C3D"/></linearGradient>
<linearGradient id="tuffwarm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E2B98A"/><stop offset=".55" stop-color="#A97E5A"/><stop offset="1" stop-color="#6A4A33"/></linearGradient>
<linearGradient id="concrete" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D9D6CF"/><stop offset="1" stop-color="#8F8C86"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
<radialGradient id="fire" cx=".5" cy=".6" r=".5"><stop offset="0" stop-color="#FFB347" stop-opacity=".9"/><stop offset="1" stop-color="#FF7A1A" stop-opacity="0"/></radialGradient>
</defs>'''


def moai(x, y, s=1.0, rot=0, fill="url(#tuff)", sil=False):
    """A stylised paper moai, base centre at (x, y), about 60 units tall at s=1. rot = lean in degrees."""
    f = INK if sil else fill
    g = f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
    g += '<ellipse cx="0" cy="1" rx="17" ry="2.4" fill="#000" opacity=".25"/>'
    g += f'<path d="M-14 0 Q-15 -14 -12 -27 L12 -27 Q15 -14 14 0 Z" fill="{f}"/>'          # torso, D base
    g += f'<path d="M-10 -26 L-11 -50 Q-11 -59 -2 -60 L4 -60 Q11 -59 10 -50 L9 -26 Z" fill="{f}"/>'  # head
    if not sil:
        g += '<path d="M-13 -24 Q-12 -32 -11 -46 l-2.6 1 q-1 10 0 20 Z" fill="#6E5A47"/>'  # ear
        g += '<rect x="-10.5" y="-49" width="20" height="3.2" rx="1" fill="#4C3C30"/>'      # brow
        g += '<path d="M-1 -46 L-3.5 -36 Q0 -34 3 -36 L1 -46 Z" fill="#6A5442"/>'          # nose
        g += '<path d="M-5 -31 Q0 -29.5 5 -31" stroke="#3A2E24" stroke-width="1" fill="none"/>'  # lips
        g += '<path d="M-6 -27 Q-4 -12 1 -6" stroke="#5A4838" stroke-width="1.1" fill="none"/><path d="M7 -27 Q6 -13 2 -6" stroke="#4A3A2E" stroke-width="1.1" fill="none"/>'
        g += '<path d="M14 0 Q15 -14 12 -27 L9 -27 L9 -50 Q11 -59 4 -60 L6 -60 Q12 -56 12 -48 L12 -27 Q16 -14 15 0 Z" fill="#000" opacity=".22"/>'
    return g + '</g>'


def person(x, y, s=1.0, shirt="#2F55B8", skin="#B97A4E", arms=None):
    g = f'<g transform="translate({x} {y}) scale({s})"><circle cx="0" cy="-17" r="3.4" fill="{skin}"/>'
    g += f'<path d="M-4 -13 H4 L5 -3 H-5Z" fill="{shirt}"/><rect x="-3.5" y="-3" width="2.6" height="7" fill="#3A3A48"/><rect x="0.9" y="-3" width="2.6" height="7" fill="#3A3A48"/>'
    g += '<path d="M-3.4 -20 Q0 -23 3.4 -20 Z" fill="#2A1C12"/>'
    if arms:
        g += f'<path d="M3 -11 L{arms[0]} {arms[1]}" stroke="{skin}" stroke-width="1.6" stroke-linecap="round"/>'
    return g + '</g>'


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
    # the caption band sits low (captions at y 1500 of 1920 = 125 of 160); key labels stay above it
    return '<rect x="0" y="128" width="90" height="14" fill="#000" opacity=".28"/>' + big(txt, 45, 138, min(6.4, 84 / (len(txt) * 0.72)), "#FFFFFF")


def arrow(d, col=RED, w=1.4, dash=False):
    da = 'stroke-dasharray="2.5 2"' if dash else ""
    return f'<path d="{d}" stroke="{col}" stroke-width="{w}" fill="none" {da} marker-end="url(#ah)"/>'


def board():
    return f'<rect width="90" height="160" fill="{CORK}"/>' + ''.join(f'<circle cx="{(i*37)%90}" cy="{(i*53)%160}" r=".7" fill="#9C7244"/>' for i in range(40)) + '<rect x="3" y="3" width="84" height="154" fill="none" stroke="#7A5530" stroke-width="2"/>'


def hills(y, col=GRASS, col2=GRASS2):
    return (f'<path d="M0 {y} Q22 {y-10} 45 {y-3} T90 {y-6} V160 H0Z" fill="{col2}"/>'
            f'<path d="M0 {y+6} Q30 {y-2} 60 {y+5} T90 {y+2} V160 H0Z" fill="{col}"/>')


def sea(y, col=SEA):
    return f'<rect x="0" y="{y}" width="90" height="{160-y}" fill="{col}"/>' + ''.join(f'<path d="M{x} {y+4+k*5} q2 -1.2 4 0" stroke="#BFE6F7" stroke-width=".5" fill="none" opacity=".8"/>' for k in range(3) for x in range(4 + k * 3, 90, 14))


def island_map(x, y, s=1.0):
    """Rapa Nui as a rough triangle with Rano Raraku (quarry) at the east."""
    g = f'<g transform="translate({x} {y}) scale({s})"><path d="M-30 14 L-22 -18 L30 -6 L24 16 Z" fill="#8FC46A" stroke="#F4EFE3" stroke-width="1.4" stroke-linejoin="round"/>'
    g += '<circle cx="16" cy="-2" r="4" fill="#7A6450"/>'
    return g + '</g>'


def rope(d, col, w=1.3):
    return f'<path d="{d}" stroke="{col}" stroke-width="{w}" fill="none" stroke-linecap="round"/>'


def ufo(x, y):
    return (f'<polygon points="{x-6},{y+3} {x+6},{y+3} {x+16},{y+40} {x-16},{y+40}" fill="#C9FF7A" opacity=".35"/>'
            f'<ellipse cx="{x}" cy="{y}" rx="16" ry="4.5" fill="#9AA3B5"/><ellipse cx="{x}" cy="{y-3}" rx="7" ry="4.5" fill="#BFE6F7"/>')


P = [
 dict(t="0:00–0:06", beat="HOOK", dev="orbit dive · living diorama", vo="Nearly a thousand stone giants stand on a tiny Pacific island. And the islanders say they walked there.",
      pic="A paper globe spins to the empty Pacific; crash-zoom onto one tiny island, then down onto a green hillside at sunset where a row of moai stands in silhouette against a glowing sky. On 'walked there' the nearest statue rocks left, right, and takes one step towards us; a puff of dust.",
      snd="warm wonder theme from frame 1 · one soft whoosh on the zoom",
      svg='<rect width="90" height="160" fill="url(#sunset)"/><circle cx="62" cy="84" r="26" fill="url(#glow)"/><circle cx="62" cy="84" r="9" fill="#FFE9A8"/>' + sea(88, "#2B5E8C") + hills(100, "#3F6B34", "#2F5428") + moai(14, 104, .42, 0, sil=True) + moai(28, 103, .46, 0, sil=True) + moai(43, 103, .5, 0, sil=True) + moai(56, 126, 1.05, -8) + '<ellipse cx="44" cy="127" rx="9" ry="2.5" fill="#E9D3A0" opacity=".7"/>' + arrow("M70 120 q8 -6 4 -16") + cap("THE STATUES THAT WALKED")),
 dict(t="0:06–0:16", beat="PROBLEM", dev="scale check · route race", vo="This is Rapa Nui, or Easter Island. Its statues, the moai, average four metres tall and about twelve tonnes. The tallest ever raised stood almost ten metres.",
      pic="A map card pins RAPA NUI in the middle of a huge blue Pacific (route line from the nearest coast: long). Then a scale check in bright daylight: a paper person beside an average moai (4 M · ~12 TONNES on a tape), then the tallest one (ALMOST 10 M) rises behind them and the camera tilts up its full height.",
      snd="wonder theme continues",
      svg='<rect width="90" height="160" fill="url(#day)"/>' + hills(112) + moai(58, 122, 1.45, 0) + moai(28, 122, .62, 0, "url(#tuffwarm)") + person(14, 118, .55) + '<path d="M80 122 V36" stroke="' + INK + '" stroke-width=".7"/><path d="M78 36 h4 M78 122 h4" stroke="' + INK + '" stroke-width=".7"/>' + tape("~10 M", 80, 30, 4.2) + tape("4 M · ~12 T", 26, 76, 3.8) + '<rect x="4" y="6" width="34" height="22" fill="' + CREAM + '"/><rect x="6" y="8" width="30" height="18" fill="' + SEA2 + '"/>' + island_map(21, 17, .18) + '<circle cx="21" cy="17" r="2.2" fill="none" stroke="' + RED + '" stroke-width=".8"/>' + '<text x="21" y="33" font-size="3.6" font-family="Archivo" text-anchor="middle">RAPA NUI</text>' + cap("MOAI · RAPA NUI")),
 dict(t="0:16–0:26", beat="QUESTION", dev="orbit dive · route race · theory board", vo="But almost all of them were carved at one quarry, Rano Raraku. Nearly half never left it. So how did the rest cross the island?",
      pic="Top-down paper map of the island, bright and simple: the quarry RANO RARAKU glows at the east end; little statue tokens crowd it (counter: NEARLY HALF STAY). Dotted roads race outward to platforms on the coast, tokens sliding along them. A manila file slaps over the corner: CASE FILE: RAPA NUI, and a big red '?' lands on the roads.",
      snd="the mystery theme begins · one soft whoosh into the case file",
      svg=f'<rect width="90" height="160" fill="{SEA2}"/>' + sea(0, SEA2) + island_map(45, 62, 1.25) + '<circle cx="65" cy="60" r="9" fill="url(#glow)"/>' + ''.join(f'<path d="M65 60 Q{mx} {my} {ex} {ey}" stroke="{CREAM}" stroke-width="1.1" stroke-dasharray="2 1.6" fill="none"/>' for mx, my, ex, ey in [(45, 50, 20, 42), (40, 72, 12, 78), (55, 80, 46, 82)]) + ''.join(f'<rect x="{x}" y="{y}" width="2" height="3.4" fill="#5E4C3D"/>' for x, y in [(62, 56), (65, 55), (68, 57), (63, 61), (67, 62), (60, 59)]) + tape("RANO RARAKU", 66, 46, 4) + tape("NEARLY HALF STAY", 60, 92, 3.8, RED) + big("?", 28, 70, 20, RED, CREAM) + '<rect x="6" y="104" width="50" height="16" fill="#E9D3A0" transform="rotate(-4 31 112)"/><text x="31" y="114" font-size="4.6" font-family="Archivo" text-anchor="middle" transform="rotate(-4 31 112)">CASE FILE: RAPA NUI</text>' + cap("HOW DID THEY MOVE?")),
 dict(t="0:26–0:33", beat="THEORY 1", dev="theory board · stamp", vo="Theory one: aliens. But hundreds of half-carved statues still lie in the quarry. People made them. Busted.",
      pic="THEORY 1 card. A tin-toy paper UFO beams a moai up into a starry sky (played for a laugh). Hard cut to the quarry wall in daylight: unfinished statues lying in the rock face, half-cut, with chisel marks. A huge red BUSTED stamp slams across the UFO card.",
      snd="stamp (the first of three verdicts)",
      svg='<rect width="90" height="70" fill="url(#night)"/>' + ''.join(f'<circle cx="{(i*29)%90}" cy="{(i*17)%60}" r=".5" fill="#fff"/>' for i in range(22)) + ufo(45, 14) + moai(45, 58, .45, 12, "url(#tuffwarm)") + '<rect y="70" width="90" height="90" fill="#9C8468"/>' + '<path d="M0 76 L90 70 V96 L0 100Z" fill="#B59B7C"/>' + moai(30, 118, .55, -78) + moai(62, 116, .5, -78) + '<path d="M10 106 l6 -2 M70 104 l6 3" stroke="#5E4C3D" stroke-width=".7"/>' + tape("HALF-CARVED · IN THE QUARRY", 45, 92, 3.4) + stamp("BUSTED", 45, 46, RED, 10, -12) + card("THEORY 1", 18, 10, 26, 10, -5, 4.6, RED) + cap("BUSTED")),
 dict(t="0:33–0:44", beat="THEORY 2", dev="living diorama · stamp · counter", vo="Theory two: wooden sledges and log rollers, hauled by crews of up to a hundred and fifty people. Possible. But it doesn't explain the clues the island left behind.",
      pic="THEORY 2 card. A moai lies on its back on a wooden sledge riding over log rollers; a long line of paper haulers leans into a rope, a counter ticking up to 150. The logs roll, the sledge creeps. An amber POSSIBLE stamp lands, then an envelope marked CLUES slides in with a '?'.",
      snd="stamp (soft) · the mystery theme carries on",
      svg='<rect width="90" height="160" fill="url(#day)"/>' + hills(96) + '<rect x="40" y="104" width="44" height="4" fill="#8A5A2E"/>' + ''.join(f'<circle cx="{x}" cy="111" r="2.6" fill="#A0703F" stroke="#5E3A1A" stroke-width=".5"/>' for x in (44, 52, 60, 68, 76, 82)) + moai(62, 104, .62, -90) + rope("M40 102 L4 96", "#C9A35A", 1) + ''.join(person(8 + i * 6.5, 104, .42, ["#2F55B8", "#D7362B", "#E39A1E", "#3E9A4F"][i % 4]) for i in range(5)) + tape("UP TO 150 PEOPLE", 30, 80, 3.8) + stamp("POSSIBLE", 45, 58, AMBER, 9, -8) + card("THEORY 2", 18, 12, 26, 10, -5, 4.6, RED) + card("CLUES ?", 70, 122, 26, 11, 6, 4.8) + cap("POSSIBLE")),
 dict(t="0:44–0:51", beat="CLUE 1", dev="route race · clue card · scale check", vo="Clue one. Along the ancient roads lie sixty-two moai, abandoned where they fell. Statues that never arrived.",
      pic="CLUE 1 slams in. Aerial view of one ancient road snaking from the quarry towards the sea; red pins pop along it one by one while a counter rolls to 62. The camera drops to the roadside: one big statue lying face-down in the grass where it fell, its base pointing back towards the quarry.",
      snd="one whoosh on the CLUE card",
      svg=f'<rect width="90" height="160" fill="{GRASS}"/>' + '<path d="M80 0 Q40 30 60 60 T20 110 T40 160" stroke="#C9B48A" stroke-width="9" fill="none"/>' + ''.join(f'<g><circle cx="{x}" cy="{y}" r="2" fill="{RED}"/><path d="M{x} {y+2} v3" stroke="{INK}" stroke-width=".6"/></g>' for x, y in [(66, 14), (52, 34), (58, 54), (44, 76), (28, 96), (24, 118)]) + moai(64, 106, .7, 96) + tape("FELL HERE", 66, 92, 3.8) + big("62", 22, 40, 18, "#FFFFFF") + card("CLUE 1", 70, 22, 28, 12, 6, 6, RED) + cap("CLUE 1: 62 ROAD MOAI")),
 dict(t="0:51–0:58", beat="CLUE 2", dev="scan reveal · cutaway", vo="Clue two. Those road statues have wide, D-shaped bases. And they lean forward, like someone in mid-step.",
      pic="CLUE 2. One road moai, very big, in clean side light on a plain paper backdrop. A blue scan line sweeps down it: the base turns see-through and its footprint draws as a fat 'D'. A protractor swings out from the base and marks the forward lean; a ghostly paper walker in mid-stride fades in beside it, leaning the same way.",
      snd="tension rises in the music · no extra effects",
      svg='<rect width="90" height="160" fill="#E9DFC8"/><circle cx="40" cy="60" r="40" fill="url(#glow)"/>' + moai(42, 112, 1.35, 10) + '<rect x="4" y="80" width="82" height="2" fill="#2FB7E8" opacity=".85"/>' + '<path d="M42 112 L42 50" stroke="' + INK + '" stroke-width=".6" stroke-dasharray="2 1.5"/><path d="M42 112 L53 52" stroke="' + RED + '" stroke-width=".9"/><path d="M42 98 A14 14 0 0 1 45 98.3" stroke="' + RED + '" stroke-width="1.1" fill="none"/>' + tape("LEANS FORWARD", 66, 40, 3.8) + '<path d="M12 118 h12 a8 8 0 0 1 0 16 h-12 Z" fill="#2FB7E8" opacity=".85"/><text x="21" y="128" font-size="6" font-family="Archivo" text-anchor="middle" fill="#fff">D</text>' + card("CLUE 2", 70, 120, 28, 12, 6, 6, RED) + cap("CLUE 2: D-SHAPED BASES")),
 dict(t="0:58–1:05", beat="CLUE 3", dev="cutaway · scale check · dip", vo="Clue three. The roads themselves. Four and a half metres wide, and curved in the middle, like a shallow bowl.",
      pic="CLUE 3. A cutaway slice through the road, like a cake: a shallow curved dip in the earth with a measuring tape stretched across the top reading 4.5 M. A statue's base sits in the dip and rocks gently, the curve cradling it. The music dips here, then lifts on the next beat.",
      snd="music dips about 8 dB on 'like a shallow bowl' (never silent)",
      svg='<rect width="90" height="160" fill="url(#day)"/>' + '<path d="M0 92 H10 Q45 118 80 92 H90 V160 H0Z" fill="#8C6A48"/><path d="M0 92 H10 Q45 118 80 92 H90 V98 H80 Q45 124 10 98 H0Z" fill="#C9B48A"/>' + ''.join(f'<path d="M0 {y} H90" stroke="#6E5236" stroke-width=".5" opacity=".6"/>' for y in (120, 132, 144)) + moai(45, 106, .72, -6) + '<path d="M10 82 H80" stroke="#F5D531" stroke-width="2.4"/>' + ''.join(f'<path d="M{x} 81 v2.4" stroke="{INK}" stroke-width=".4"/>' for x in range(10, 81, 5)) + tape("4.5 M WIDE", 45, 76, 4.2) + '<path d="M20 112 q25 14 50 0" stroke="' + RED + '" stroke-width="1" fill="none" stroke-dasharray="2 1.5"/>' + card("CLUE 3", 22, 20, 28, 12, -5, 6, RED) + cap("CLUE 3: CURVED ROADS")),
 dict(t="1:05–1:16", beat="THE TEST", dev="guide character · living diorama · scale check", vo="That's when, in 2012, a team built a concrete copy, three metres tall and over four tonnes. Eighteen people. Three ropes: one behind, one on each side.",
      pic="Bright field, 2012. A grey concrete copy of a moai stands upright; tags pop on: 3 M · 4+ TONNES. A role-labelled RESEARCH TEAM · 2012 (generic cartoons) takes up three colour-coded ropes: red behind, blue left, yellow right; a counter fills to 18 people. A small top-down inset shows the three ropes as a 'Y'.",
      snd="the tension theme starts · one whoosh into the test",
      svg='<rect width="90" height="160" fill="url(#day)"/>' + hills(104) + moai(45, 114, .95, 0, "url(#concrete)") + rope("M38 62 L6 92", "#2F7FE0") + rope("M52 62 L84 92", "#F5C518") + rope("M45 80 L45 150", RED) + person(6, 104, .5, "#2F7FE0") + person(13, 106, .5, "#2F7FE0") + person(84, 104, .5, "#F5C518") + person(77, 106, .5, "#F5C518") + person(40, 152, .5, RED) + person(50, 152, .5, RED) + tape("3 M · 4+ TONNES", 45, 44, 4) + tape("18 PEOPLE · 3 ROPES", 45, 24, 4, RED) + cap("THE TEST")),
 dict(t="1:16–1:24", beat="REVEAL", dev="living diorama (pendulum) · time-lapse · counter", vo="They pulled left, then right. The statue rocked, and stepped forward. A hundred metres in under an hour. It walked.",
      pic="The hero shot, held long. Front view, big and centred: the statue tips onto one edge of its base (left rope tight), swings like a pendulum, pivots a step forward, tips the other way. Footprints stamp a zig-zag trail behind it. A distance meter runs 0 → 100 M while a clock face sweeps less than one full turn. On 'It walked' everything freezes on the stride.",
      snd="the music swells on 'It walked' · one soft hit",
      svg='<rect width="90" height="160" fill="url(#sunset)"/><circle cx="45" cy="70" r="40" fill="url(#glow)"/>' + hills(108, "#4E8C38", "#3F6B34") + ''.join(moai(x, 122, .9, r, "url(#concrete)", sil=(i < 2)) for i, (x, r) in enumerate([(30, -9), (60, 9)])) + moai(45, 126, 1.05, -9, "url(#concrete)") + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="3" ry="1.2" fill="#2F5428"/>' for x, y in [(38, 150), (52, 146), (40, 140), (50, 136)]) + '<path d="M18 30 a8 8 0 1 0 0.1 0" fill="' + CREAM + '" stroke="' + INK + '" stroke-width=".6"/><path d="M18 30 V38 L23 41" stroke="' + INK + '" stroke-width=".8" fill="none"/>' + tape("< 1 HOUR", 18, 50, 3.8) + big("100 M", 66, 40, 10, "#FFFFFF") + cap("IT WALKED")),
 dict(t="1:24–1:36", beat="ANSWER", dev="document unroll · living diorama · stamp", vo="For centuries, Rapa Nui's oral traditions said exactly that: the statues walked from the quarry. In 2025, the same team's study of nine hundred and sixty-two moai said the evidence fits.",
      pic="Night, warm firelight. A role-labelled ISLAND STORYTELLER (generic, respectful paper figure) speaks; the smoke rising from the fire forms a little statue walking down from the quarry. Then a 2025 study file unrolls on the cork board: 962 MOAI · 62 ROAD MOAI, and a big green EVIDENCE stamp slams down.",
      snd="the revelation swell (choir) · one hit · stamp",
      svg='<rect width="90" height="160" fill="url(#night)"/>' + ''.join(f'<circle cx="{(i*31)%90}" cy="{(i*13)%70}" r=".5" fill="#fff"/>' for i in range(20)) + '<circle cx="45" cy="108" r="34" fill="url(#fire)"/>' + '<path d="M45 104 q-6 -14 2 -26 q6 -10 -2 -22" stroke="#E6D8C8" stroke-width="4" fill="none" opacity=".35"/>' + moai(46, 58, .32, -8, sil=False) + '<path d="M40 112 l5 -12 l5 12Z" fill="#FFB347"/><path d="M36 114 h18" stroke="#5E3A1A" stroke-width="2"/>' + person(22, 114, .8, "#7A3A2A") + tape("ISLAND STORYTELLER", 30, 122, 3.4) + '<rect x="54" y="72" width="32" height="24" fill="#E9D3A0" transform="rotate(4 70 84)"/><text x="70" y="82" font-size="4" font-family="Archivo" text-anchor="middle" transform="rotate(4 70 84)">2025 STUDY</text><text x="70" y="89" font-size="3.6" font-family="Courier" text-anchor="middle" transform="rotate(4 70 84)">962 MOAI</text>' + stamp("EVIDENCE", 45, 30, GREEN, 9, -8) + cap("EVIDENCE")),
 dict(t="1:36–1:47", beat="COMPLICATION", dev="theory board · cutaway", vo="But not everyone agrees. One leading moai expert called the 2012 test a stunt, not an experiment. The copy's shape, the expert said, wasn't accurate. The debate goes on.",
      pic="Back to the cork board. A role-labelled MOAI EXPERT (generic cartoon) holds up a quote card with the exact words: 'A STUNT AND NOT AN EXPERIMENT'. Beside it the concrete copy's outline is laid over a real moai's outline: the two don't match (red gaps). A yellow STILL DEBATED tape goes across both.",
      snd="the swell settles · no tape sound",
      svg=board() + person(20, 66, 1.3, "#4A4A6A") + tape("MOAI EXPERT", 20, 76, 3.8) + card("\u201cA STUNT AND NOT AN EXPERIMENT\u201d", 45, 28, 76, 14, -2, 4.2) + moai(62, 112, .72, 0, "url(#tuff)") + '<g opacity=".8">' + moai(64, 112, .66, 0, sil=True).replace(f'fill="{INK}"', 'fill="none" stroke="#2FB7E8" stroke-width="1.4"') + '</g>' + tape("SHAPE?", 66, 62, 4, RED) + '<rect x="4" y="116" width="82" height="9" fill="#F5D531" transform="rotate(-4 45 120)"/><text x="45" y="122.6" font-size="6" font-family="Archivo" text-anchor="middle" transform="rotate(-4 45 120)">STILL DEBATED</text>' + cap("STILL DEBATED")),
 dict(t="1:47–1:52", beat="ECHO", dev="orbit dive (loop) · living diorama", vo="Maybe the answer was never lost. The islanders told us all along. The stone giants walked.",
      pic="Back on the sunset hillside from the opening. The row of moai stands still; the last one finishes its step and settles. The camera rises up and away, the island shrinking to a speck in the Pacific, back to the paper globe: the same frame as the start, so the Short loops.",
      snd="the opening wonder theme returns, warm and slow",
      svg='<rect width="90" height="160" fill="url(#sunset)"/><circle cx="45" cy="80" r="30" fill="url(#glow)"/>' + sea(86, "#2B5E8C") + hills(98, "#3F6B34", "#2F5428") + ''.join(moai(x, 112, .5, 0, sil=True) for x in (14, 31, 48, 65)) + moai(80, 114, .5, -6, sil=True) + '<circle cx="45" cy="40" r="14" fill="' + SEA + '" stroke="' + CREAM + '" stroke-width=".8"/><path d="M38 34 q6 -4 10 2 q4 6 -2 9" fill="#8FC46A"/><circle cx="50" cy="44" r="1" fill="' + RED + '"/>' + arrow("M45 70 V58") + cap("THE STONE GIANTS WALKED")),
 dict(t="1:52–1:56", beat="END CARD", dev="subscribe + bell (visual only)", vo="(no narration)",
      pic="The frame dims; a torn paper card drops in: 'NEW CASE EVERY DAY'. A paper hand taps SUBSCRIBE (it turns to SUBSCRIBED ✓ with confetti), then taps the bell, which rings: 'ALL NOTIFICATIONS ON'.",
      snd="music keeps playing under it · two soft taps",
      svg='<rect width="90" height="160" fill="#3A2A1E"/><rect x="10" y="52" width="70" height="50" fill="#F4EFE3"/><text x="45" y="64" font-size="5" font-family="Archivo" text-anchor="middle">NEW CASE EVERY DAY</text><rect x="16" y="74" width="40" height="12" rx="6" fill="#E1251B"/><text x="36" y="82" font-size="4.6" font-family="Archivo" text-anchor="middle" fill="#fff">SUBSCRIBE</text><circle cx="66" cy="80" r="7" fill="#fff" stroke="#ddd"/><path d="M62.5 83 Q63 76 66 75.5 Q69 76 69.5 83Z" fill="#F5C518"/><text x="45" y="96" font-size="3.6" font-family="Archivo" text-anchor="middle" fill="#C9161D">ALL NOTIFICATIONS ON</text>'),
]

LOOK = [
    "**One big subject per frame.** Each scene centres one thing (a statue, the map, the road slice) at least half the frame tall. Side props are cut, not shrunk.",
    "**Big, short labels.** On-screen words are 1–4 words, at least twice the Antikythera label size, on solid tape so they read at phone size. Key labels sit above y ≈ 1380.",
    "**Lit paper, not flat paper.** Gradient skies (sunset, day, night), a glow behind the hero object, a soft cast shadow under every statue, and a lit side and a shadow side on each moai.",
    "**Depth layers.** Far hills, near hills, sea and sky move at different speeds (parallax) in every outdoor shot.",
    "**Brighter colour.** Warm sunset oranges and pinks for wonder, clean blue daylight for the tests, firelight for the oral tradition. The cork board only returns twice (case file, debate).",
    "**Longer holds on the key images.** The walking statue (scene 10) holds about 8 s on one big front view; the clue images hold until the narration moves on, with no extra cutaways.",
    "**Colour-coded ropes and pins.** Red, blue and yellow ropes in the test, red pins on the road map, so a viewer can follow the idea without reading.",
    "**One stamp style.** BUSTED red, POSSIBLE amber, EVIDENCE green, always the same size and place, so the verdicts read instantly.",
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
.grid{{display:grid;grid-template-columns:repeat(7,1fr);gap:20px}}
.panel{{background:#2A2018;border-radius:10px;padding:40px 12px 12px;position:relative}}
.num{{position:absolute;top:6px;left:12px;font:28px Bebas;color:#F5D531}}
.frame{{width:100%;aspect-ratio:9/16;border-radius:6px;display:block;background:#000}}
.meta{{margin-top:10px;font:20px Bebas;letter-spacing:1px;color:#F5D531}} .meta b{{color:#fff}}
.dev{{font:12px Courier;color:#7FE0FF;margin:2px 0 4px}}
.vo{{font-style:italic;color:#fff;margin:4px 0 6px}} .pic{{color:#cdbfa6;font-size:13px}} .snd{{color:#ffb86b;font-size:12.5px;margin-top:6px}}
.box{{margin-top:24px;background:#2A2018;border-radius:10px;padding:18px 22px;font-size:16px}} .box h2{{font:34px Bebas;margin:0 0 8px;color:#fff}}
.box li{{margin:3px 0}}
</style></head><body><h1>The Statues That Walked · Storyboard</h1>
<div class="sub">History's secrets, investigated · hybrid Short · 9:16 · ~1:56 with end card · paper cut-out world, lit and layered · THEORY 1 &amp; 2 at 0:26 and 0:33 · CLUE cards at 0:44, 0:51, 0:58 · BUSTED, POSSIBLE, EVIDENCE stamps · STILL DEBATED · burned-in karaoke captions</div>
<div class="grid">{"".join(cards)}</div>
<div class="box"><h2>Clearer and more attractive (the owner's note on Antikythera)</h2><ul>{look_html}</ul></div>
<div class="box"><h2>Music: emotional, all the way through (CC0 or CC BY only; every track credited)</h2>
<b>Wonder</b> 0:00–0:16 warm, open strings under the sunset and the scale check →
<b>Mystery</b> 0:16–0:58 the case file, the theories and the first two clues →
<b>dip</b> on "like a shallow bowl" (never silent) → <b>hit</b> into THE TEST →
<b>Tension</b> 1:05–1:24 the test and the walk, swelling on "It walked" →
<b>Revelation swell</b> 1:24–1:47 the oral tradition and EVIDENCE, settling for the debate →
<b>Warm resolve</b> 1:47–1:56 the echo and the end card, to the last frame.<br>
Tracks are picked from Freesound at build time, licence pages checked, and credited in youtube.md. Effects: 3 verdict stamps, 3 act-join whooshes, 1 reveal hit, 2 end-card taps (about 5 a minute). No paper, tape or typing noise under the voice.</div>
</body></html>'''
open(OUT_HTML, "w").write(doc)
md = ["# Storyboard: The Statues That Walked", "",
      "Hybrid Short, 9:16, about 1:52 of narration plus a 3.6 s end card. Timings come from `script_timing.py` and will move slightly once the narration is recorded. Visual board: `storyboard.png`. Script: `script.md`. Sources: `dossier.md`.", "",
      "**Status: approved 2026-12-18; built 2026-12-18 (see youtube.md and build/).**", "",
      "| # | Time | Beat | Motion devices | Narration | Picture | Sound |", "|---|---|---|---|---|---|---|"]
for i, p in enumerate(P, 1):
    md.append(f'| {i} | {p["t"]} | {p["beat"]} | {p["dev"]} | {p["vo"]} | {p["pic"]} | {p["snd"]} |')
md += ["", "## Clearer and more attractive (the owner's note after Antikythera)", ""] + [f"- {x}" for x in LOOK]
md += ["", "## Music plan (CC0 or CC BY only; every track credited; licence pages checked at build)",
       "| Act | Time | Mood | Notes |", "|---|---|---|---|",
       "| Hook, scale check | 0:00–0:16 | wonder | warm, open strings from the first frame |",
       "| Case file, theories, clues 1–2 | 0:16–0:58 | mystery | under the map, the BUSTED and POSSIBLE stamps |",
       "| Clue 3 | 0:58–1:05 | suspense | dip about 8 dB on \"like a shallow bowl\" (never silent); hit into THE TEST |",
       "| The test, the walk | 1:05–1:24 | tension | builds to a swell on \"It walked\" |",
       "| Oral tradition, evidence, debate | 1:24–1:47 | revelation swell | settles under the critic |",
       "| Echo, end card | 1:47–1:56 | warm resolve | plays to the last frame |",
       "", "## Sound",
       "- Effects only on the three verdict stamps, the reveal hit, the act joins and the end-card taps: 9 in about 2 minutes, at half level. No paper, tape or typing noise under the narration.",
       "- Smooth ducking (fit_music defaults), polished narration, gentle master limiter. `remix_audio.py --report` and `check_bed.py` must pass before the render.",
       "", "## People and pictures",
       "- The 2012 research team, the island storyteller and the moai expert are generic paper cartoons labelled by role. No likeness of a real person. The storyteller is drawn with respect: no costume clichés.",
       "- The moai are stylised paper statues drawn in code, not traced from photos. The concrete copy is grey so it never looks like a real moai.",
       "- On screen: aliens are BUSTED (the half-carved statues in the quarry), sledges and rollers stay POSSIBLE, and the debate beat quotes the critic's words and says the debate goes on.",
       "- The walking study and the 2012 test come from the same team (Lipo and Hunt): the script says \"the same team's study\"."]
open(OUT_MD, "w").write("\n".join(md) + "\n")
