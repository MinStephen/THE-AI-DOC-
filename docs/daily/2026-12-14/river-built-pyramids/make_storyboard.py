"""Storyboard for "The River That Built the Pyramids": paper cut-out sketches, one per scene.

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

# Each scene: time, beat, devices, narration, picture, sound, svg
P = [
 dict(t="0:00–0:05", beat="HOOK", dev="orbit dive · scale check", vo="Two point three million stone blocks. Standing in the desert, far from the Nile.",
      pic="Opens in orbit on a paper Earth; the camera dives through cut-paper clouds onto Egypt, the Nile a blue ribbon, then down onto the three Giza pyramids. A counter races 0 → 2,300,000 as tiny paper blocks stack into the Great Pyramid. On 'far from the Nile' the river slides away to the edge of frame.",
      snd="choir swell on the dive · block clacks on the count", svg=sky("#3B5B8C", "#F2B880") + '<circle cx="74" cy="22" r="7" fill="#FFE08A"/>' + sand(96) + pyr(30, 96, 34) + pyr(55, 96, 26, "#E8BE73") + pyr(72, 96, 14) + river("M86 60 Q80 100 88 160", 5) + big("2,300,000", 45, 40, 11, "#F5D531") + cap("2,300,000 BLOCKS")),
 dict(t="0:05–0:10", beat="PROBLEM", dev="scale check · living diorama", vo="The Great Pyramid weighs about six million tonnes. Its blocks average more than two tonnes each.",
      pic="Side-on cut-away of the Great Pyramid as a paper diorama: a single block slides out toward the camera with a tag '2+ TONNES', next to a role-labelled worker for scale. A scale beam drops '6,000,000 t' on one side.",
      snd="heavy paper thud · scale creak", svg=sky(h=111) + sand(110) + pyr(45, 110, 70) + '<rect x="56" y="100" width="12" height="9" fill="#F0D9A6" stroke="#B9853F" stroke-width=".5"/>' + person(75, 110, 0.7, label="WORKER") + tape("2+ TONNES", 62, 94) + big("6,000,000 t", 45, 30, 9, "#F5D531") + cap("6,000,000 TONNES")),
 dict(t="0:10–0:15", beat="PROBLEM", dev="time-lapse", vo="For nearly four thousand years, it was the tallest thing humans had ever built.",
      pic="Time-lapse: the sun whips across the sky, a calendar strip of years flips past the pyramid. Generic paper skylines rise and fall beside it and never reach its tip, until the strip reaches ~3,800 years.",
      snd="ticking clock layered into the music", svg=sky("#2D3E66", "#F2B880", 106) + '<path d="M10 40 Q45 5 80 40" stroke="#FFE08A" stroke-width="1" fill="none" stroke-dasharray="2 2"/><circle cx="62" cy="16" r="5" fill="#FFE08A"/>'  + sand(105) + pyr(30, 105, 40) + '<rect x="56" y="80" width="6" height="25" fill="#8C7A64"/><rect x="65" y="88" width="8" height="17" fill="#A08B70"/>' + tape("YEAR 1 … 3,800", 45, 120, 4.6) + cap("TALLEST FOR ~3,800 YEARS")),
 dict(t="0:15–0:18", beat="QUESTION", dev="theory board · clue cards", vo="So how did the stone get there?",
      pic="Whip to home base: a cork case board. A manila case file 'CASE FILE: GIZA' slaps down; a red '?' stamp lands over a pinned photo-drawing of the pyramids.",
      snd="whoosh · file slap · stamp", svg=board() + '<rect x="14" y="30" width="62" height="72" fill="#E9D3A0"/><rect x="14" y="26" width="24" height="6" fill="#E9D3A0"/>' + card("CASE FILE: GIZA", 45, 45, 50, 12, -2, 5.2) + pyr(45, 90, 30) + big("?", 62, 85, 26, RED, CREAM) + cap("HOW DID THE STONE GET THERE?")),
 dict(t="0:18–0:30", beat="EVIDENCE", dev="theory board · living diorama · stamps", vo="For centuries, people guessed. Ramps. Sledges. Even aliens. Ramps and sledges? Possible, for the last stretch. But dragging every block across the desert? It doesn't add up.",
      pic="Three theory cards pin up one per word: RAMPS, SLEDGES, ALIENS? Each flips into a tiny moving diorama (workers haul a sledge up a ramp; a cartoon UFO wobbles). Stamps: POSSIBLE, POSSIBLE, BUSTED. Then a map strip: a dotted line drags a block across kilometres of desert and stalls with a red X: DOESN'T ADD UP.",
      snd="pin taps · three stamps · sledge scrape", svg=board() + card("RAMPS", 22, 30, 28, 14, -4) + card("SLEDGES", 62, 32, 30, 14, 3) + card("ALIENS?", 45, 62, 30, 14, -2) + stamp("POSSIBLE", 22, 36, GREEN, 4) + stamp("POSSIBLE", 62, 38, GREEN, 4) + stamp("BUSTED", 45, 68, RED, 5) + '<rect x="10" y="84" width="70" height="30" fill="#E9C27A"/>' + arrow("M14 100 H70", RED, 1, True) + big("X", 74, 104, 10, RED, CREAM) + cap("RAMPS · SLEDGES · ALIENS?")),
 dict(t="0:30–0:35", beat="INVESTIGATION", dev="route race · scan reveal · clue card", vo="Clue one turned up in 2013, in a cave by the Red Sea.",
      pic="A paper map of Egypt unfolds; the camera races from Giza east to the Red Sea coast and a pin drops: WADI AL-JARF · 2013. Cut to a cave mouth in cut-paper rock; a torch beam (scan reveal) sweeps the dark and finds a crumpled scroll. CLUE 1 card slams in.",
      snd="map unfold · route whoosh · torch click", svg=f'<rect width="90" height="160" fill="#E8DCC0"/>' + '<path d="M10 20 L60 18 L62 70 L48 120 L12 118Z" fill="#E9C27A"/>' + river("M30 118 Q28 70 34 20", 4) + '<path d="M62 20 L80 60 L70 120 L60 118 L66 70Z" fill="#56B4D6"/>' + '<circle cx="64" cy="62" r="2.2" fill="#D7362B"/>' + tape("WADI AL-JARF · 2013", 52, 80) + arrow("M34 60 Q48 50 62 61", RED, 1, True) + card("CLUE 1", 26, 140, 30, 12, -6, 6, RED) + cap("CLUE 1: THE LOGBOOK")),
 dict(t="0:35–0:40", beat="INVESTIGATION", dev="document unroll · guide character", vo="Papyrus. The oldest written papyri ever found. A logbook, kept by an inspector named Merer.",
      pic="The papyrus unrolls across the frame (drawn script, not a copy of the real text) with a tape label 'OLDEST WRITTEN PAPYRI'. Inspector Merer, a generic cartoon in a white kilt with a role tape 'INSPECTOR MERER', steps in from the edge with a reed pen and tips his head to us: he becomes the guide.",
      snd="papyrus crinkle · pen scratch", svg=sky("#F6E3BC", "#F4EFE3", 160) + scroll(45, 52, 60, 34) + tape("OLDEST WRITTEN PAPYRI", 45, 78) + person(45, 108, 1.25, "#F4EFE3", "INSPECTOR MERER") + cap("MERER'S LOGBOOK")),
 dict(t="0:40–0:47", beat="WITNESS", dev="living diorama · guide character", vo="For months, Merer and about forty boatmen hauled white limestone from the quarries at Tura to the Great Pyramid.",
      pic="A living diorama of the Tura quarry: white cliffs in layered paper, workers lever bright blocks onto a wooden boat at the river's edge; Merer ticks entries in his log. Day and night flip on a loop (time-lapse) to show 'for months'.",
      snd="chisel taps · rope creak · water lap", svg=sky() + '<path d="M0 60 H40 L46 100 H0Z" fill="#F7F3EA"/><path d="M0 75 H42" stroke="#DDD5C4" stroke-width=".6"/><path d="M0 88 H44" stroke="#DDD5C4" stroke-width=".6"/>' + '<rect x="0" y="100" width="90" height="60" fill="#56B4D6"/>' + boat(62, 104, 1.3) + person(30, 100, 0.7, "#F4EFE3") + person(40, 100, 0.7, "#F4EFE3") + tape("TURA QUARRY", 22, 55) + tape("~40 BOATMEN", 62, 82) + cap("WHITE LIMESTONE")),
 dict(t="0:47–0:51", beat="WITNESS", dev="route race · counter", vo="Not by road. By boat. Around two hundred blocks a month.",
      pic="Split beat: a road sign 'BY ROAD' gets a red X; then a top-down paper map where the boat races along the blue ribbon from TURA to GIZA, leaving a dotted wake; a counter ticks to ≈200 BLOCKS / MONTH as little white blocks stack on the Giza bank.",
      snd="X marker squeak · sail flap · counter ticks", svg=f'<rect width="90" height="160" fill="{SAND}"/>' + river("M20 160 Q40 100 30 60 T45 0", 14) + boat(36, 92, 0.8) + '<circle cx="34" cy="138" r="2" fill="#D7362B"/>' + tape("TURA", 52, 140) + pyr(70, 40, 18) + tape("GIZA", 70, 50) + arrow("M38 84 Q34 60 60 42", RED, 1, True) + big("≈200 / MONTH", 45, 118, 7, "#F5D531") + cap("NOT BY ROAD. BY BOAT.")),
 dict(t="0:51–0:57", beat="TURN", dev="cutaway · dip", vo="But a boat needs water. And Giza is desert. Unless the desert wasn't always dry.",
      pic="The boat sails toward today's Giza and the water shrinks under it until it grinds onto sand. Music dips. A torn-paper 'UNLESS…' card flutters onto the dunes; the sand begins to darken at the edges, a hint of water underneath.",
      snd="music dips · hull scrape on sand · wind", svg=sky("#F2B880", "#F6D9A8") + sand(84) + pyr(66, 84, 30) + boat(30, 100, 1.1) + '<path d="M10 108 Q30 104 50 108" stroke="#2F8FB8" stroke-width="1.2" fill="none" opacity=".6"/>' + card("UNLESS…", 45, 60, 40, 14, -4, 7) + cap("UNLESS…")),
 dict(t="0:57–1:10", beat="MECHANISM", dev="cutaway · scan reveal · time-lapse · clue card", vo="Clue two. In 2022, scientists drilled into the plain below Giza. The mud was full of pollen from papyrus and river plants. A lost arm of the Nile once reached the pyramids.",
      pic="CLUE 2 card. A paper drilling rig (generic scientists, role-labelled) drives a core tube into the floodplain; cut-away of the ground in strata. We zoom into the mud: big paper pollen grains spin in a magnifier. Papyrus reeds sprout up the screen, and in time-lapse the blue water floods back along the foot of the plateau to the pyramids.",
      snd="drill whirr · magnifier ping · water rush", svg=sky() + pyr(68, 62, 30) + '<rect x="0" y="62" width="90" height="98" fill="#8A6A45"/><rect x="0" y="80" width="90" height="16" fill="#6E5236"/><rect x="0" y="110" width="90" height="20" fill="#5B432B"/>' + river("M0 64 Q40 66 90 63", 4) + '<rect x="22" y="40" width="3" height="80" fill="#C9CED6"/><path d="M16 40 H32 L24 26Z" fill="#D7362B"/>' + '<circle cx="58" cy="108" r="14" fill="#F4EFE3" stroke="#1E1E1E" stroke-width="1.4"/><circle cx="54" cy="105" r="3" fill="#E8B440"/><circle cx="62" cy="110" r="2.4" fill="#9DBF5A"/><circle cx="57" cy="113" r="2" fill="#E8B440"/>' + reeds(40, 62) + card("CLUE 2", 22, 140, 30, 12, -6, 6, RED) + cap("CLUE 2: THE MUD")),
 dict(t="1:10–1:15", beat="REVEAL", dev="orbit · scan reveal", vo="Clue three. In 2024, a team read radar images from space.",
      pic="CLUE 3. Pull up to orbit: a paper radar satellite glides over the desert; a translucent scan beam sweeps the sand in stripes.",
      snd="radar pings · rising strings", svg=f'<rect width="90" height="160" fill="{NIGHT}"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r=".5" fill="#fff"/>' for x, y in [(10, 10), (30, 20), (70, 8), (80, 30), (50, 15)]) + sat(45, 36, 1.3) + '<polygon points="45,42 15,118 75,118" fill="#7FE0FF" opacity=".25"/>' + f'<rect y="110" width="90" height="50" fill="{SAND}"/>' + card("CLUE 3", 22, 140, 30, 12, -6, 6, RED) + cap("CLUE 3: A BURIED RIVER")),
 dict(t="1:15–1:24", beat="REVEAL", dev="scan reveal · counter · route race", vo="Under the sand, a buried river channel, sixty-four kilometres long. Along its banks, thirty-one pyramids. Their causeways run right to its edge.",
      pic="Where the beam passes, the sand turns see-through and a glowing blue channel draws itself down a long map strip, a scale bar reading 64 KM. Pyramid cut-outs pop up along its bank one by one, counter 1 → 31, and red causeway lines draw from each pyramid straight to the water's edge.",
      snd="31 soft pops on the count · scan hum", svg=f'<rect width="90" height="160" fill="{SAND}"/>' + river("M40 0 Q30 40 44 80 T38 160", 8, "#7FE0FF") + ''.join(pyr(58 + (i % 2) * 8, 14 + i * 17, 10) + f'<path d="M{56 + (i % 2) * 8} {14 + i * 17} L{45} {14 + i * 17}" stroke="#D7362B" stroke-width=".8"/>' for i in range(8)) + '<path d="M8 150 H30" stroke="#1E1E1E" stroke-width="1.2"/>' + tape("64 KM", 19, 144) + big("31", 18, 60, 16, "#F5D531") + cap("31 PYRAMIDS ON ITS BANKS")),
 dict(t="1:24–1:32", beat="ANSWER", dev="time-lapse · stamp", vo="The pyramids weren't built far from the river. The river left them. It drifted east, and the desert swallowed it.",
      pic="Time-lapse in paper layers: the full blue river runs beside the pyramids with palms and boats, then slides east frame by frame while dunes roll over its old bed. A big EVIDENCE stamp slams onto the case file.",
      snd="the revelation swell (choir) · stamp boom", svg=sky() + sand(70) + pyr(26, 70, 28) + pyr(44, 70, 18) + river("M62 70 Q58 110 66 160", 10, "#56B4D6") + river("M44 70 Q40 110 48 160", 9, "#56B4D6") + '<path d="M44 70 Q40 110 48 160" stroke="#E9C27A" stroke-width="9" stroke-dasharray="6 3" fill="none" opacity=".8"/>' + arrow("M48 120 H62", RED, 1.2) + stamp("EVIDENCE", 45, 40, GREEN, 7) + cap("THE RIVER LEFT THEM")),
 dict(t="1:32–1:43", beat="COMPLICATION", dev="theory board · route race", vo="Scholars still argue about how deep it ran. Most core blocks were cut right on the plateau. But the fine stone and the granite came by water.",
      pic="Back on the cork board, a yellow 'STILL DEBATED' tape goes across a card 'HOW DEEP?'. A split diorama: workers cut core blocks from the plateau right beside the pyramid (short arrow), while two boats bring white Tura casing and red Aswan granite down the river (long arrows).",
      snd="tape rip · chisel taps · water", svg=board() + card("HOW DEEP?", 30, 28, 34, 13, -3) + '<rect x="10" y="35" width="40" height="5" fill="#F5D531" transform="rotate(-6 30 37)"/>' + '<rect x="8" y="50" width="74" height="70" fill="#E9C27A"/>' + pyr(28, 100, 24) + river("M66 50 Q60 85 68 120", 6) + boat(66, 72, 0.6) + boat(64, 100, 0.6) + tape("CORE: ON SITE", 28, 112, 3.6) + tape("CASING + GRANITE: BY WATER", 45, 128, 3.4) + cap("STILL DEBATED")),
 dict(t="1:43–1:49", beat="ECHO", dev="orbit pull-out · cutaway", vo="Two point three million blocks. And the road that carried them is buried under the sand.",
      pic="Sunset over Giza, the counter '2,300,000' fades in again (echoing the hook). The camera tilts down through the dunes in a cut-away: under the sand the old blue channel glows. The frame matches the first shot so the Short loops.",
      snd="warm resolve of the opening theme", svg=sky("#5A3D6E", "#F2905A", 92) + '<circle cx="45" cy="88" r="10" fill="#FFB25A"/>' + sand(92, "#D9A85A") + pyr(30, 92, 30, "#C98F4A", "#8F5E2A") + pyr(56, 92, 22, "#C98F4A", "#8F5E2A") + '<rect y="120" width="90" height="40" fill="#B9853F"/>' + river("M0 138 Q45 130 90 140", 6, "#7FE0FF") + big("2,300,000", 45, 40, 11, "#F5D531") + cap("BURIED UNDER THE SAND")),
 dict(t="1:49–1:53", beat="END CARD", dev="subscribe + bell (visual only)", vo="(no narration)",
      pic="The frame dims; a torn paper card drops in: 'NEW CASE EVERY DAY'. A paper hand taps SUBSCRIBE (it turns to SUBSCRIBED ✓ with confetti), then taps the bell, which rings: 'ALL NOTIFICATIONS ON'.",
      snd="music keeps playing under it · two taps", svg=f'<rect width="90" height="160" fill="#3A2A1E"/>' + '<rect x="10" y="52" width="70" height="50" fill="#F4EFE3"/>' + '<text x="45" y="64" font-size="5" font-family="Archivo" text-anchor="middle">NEW CASE EVERY DAY</text>' + '<rect x="16" y="74" width="40" height="12" rx="6" fill="#E1251B"/><text x="36" y="82" font-size="4.6" font-family="Archivo" text-anchor="middle" fill="#fff">SUBSCRIBE</text>' + '<circle cx="66" cy="80" r="7" fill="#fff" stroke="#ddd"/><path d="M62.5 83 Q63 76 66 75.5 Q69 76 69.5 83Z" fill="#F5C518"/>' + '<text x="45" y="96" font-size="3.6" font-family="Archivo" text-anchor="middle" fill="#C9161D">ALL NOTIFICATIONS ON</text>'),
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
</style></head><body><h1>The River That Built the Pyramids · Storyboard</h1>
<div class="sub">History's secrets, investigated · hybrid Short · 9:16 · ~1:53 with end card · paper cut-out world · CLUE cards at 0:30, 0:57, 1:10 · theories stamped BUSTED / POSSIBLE / EVIDENCE · burned-in karaoke captions</div>
<div class="grid">{"".join(cards)}</div>
<div class="music"><h2>Music: emotional, all the way through (CC0, Freesound)</h2>
<b>Wonder</b> 0:00–0:18 "Dark Sahara Egypt" (szegvari): choir and strings under the orbit dive →
<b>Mystery</b> 0:18–0:51 "Egypt Detective Flute Orchestra Piano" (szegvari) under the theories and Merer's log →
<b>dip</b> on "Unless…" (0:54–0:57, never silent) → <b>hit</b> on CLUE 2 →
<b>Tension</b> 0:57–1:24 "Egypt action, cinematic" (szegvari) under the drilling and the radar scan →
<b>hit + revelation swell</b> 1:24 "Epic Dark Fantasy" (Daniel Prellball, choir) on "The river left them" →
<b>Warm resolve</b> 1:43–1:53 back to the opening theme, playing under the end card to the last frame.
Ducked about 6–7 LU under the voice; it swells in every pause. <code>check_bed.py</code> must pass.</div>
</body></html>'''
open(OUT_HTML, "w").write(doc)
md = ["# Storyboard: The River That Built the Pyramids", "",
      "Hybrid Short, 9:16, about 1:49 of narration plus a 3.6 s end card. Timings come from `script_timing.py` and will move slightly once the narration is recorded. Visual board: `storyboard.png`. Script: `script.md`. Sources: `dossier.md`.", "",
      "**Status: waiting for the owner's OK.**", "",
      "| # | Time | Beat | Motion devices | Narration | Picture | Sound |", "|---|---|---|---|---|---|---|"]
for i, p in enumerate(P, 1):
    md.append(f'| {i} | {p["t"]} | {p["beat"]} | {p["dev"]} | {p["vo"]} | {p["pic"]} | {p["snd"]} |')
md += ["", "## Music plan (CC0, Freesound; every track credited)",
       "| Act | Time | Track | Mood |", "|---|---|---|---|",
       "| Hook, problem | 0:00–0:18 | \"Dark Sahara Egypt\" by szegvari (557552) | wonder |",
       "| Theories, the logbook | 0:18–0:51 | \"Egypt Detective Flute Orchestra Piano…\" by szegvari (609748) | mystery |",
       "| Turn | 0:54–0:57 | dip about 9 dB on \"Unless…\", hit on CLUE 2 | suspense |",
       "| Mud and radar | 0:57–1:24 | \"Egypt action - Cinematic soundtrack\" by szegvari (593911) | tension |",
       "| Answer | 1:24–1:43 | \"Epic Dark Fantasy\" by Daniel Prellball (701688), hit on \"The river left them\" | revelation swell |",
       "| Echo, end card | 1:43–1:53 | return to \"Dark Sahara Egypt\" | warm resolve |",
       "", "## People and pictures",
       "- Inspector Merer, the boatmen, workers and scientists are generic paper cartoons labelled by role. No likeness of a real person.",
       "- The papyrus is drawn script, not a copy of the real papyri. No photos are needed: everything is drawn in code.",
       "- On screen, the caveat beat says plainly that the depth of the branch and the details of transport are still debated."]
open(OUT_MD, "w").write("\n".join(md) + "\n")
