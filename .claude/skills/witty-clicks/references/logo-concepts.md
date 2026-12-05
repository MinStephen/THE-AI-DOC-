# Logo concepts: finding the idea and drawing it

The Witty Clicks style is a **"wait, look again" logo**: a simple shape that carries two meanings,
usually the business and something about its name, origin or promise. The reveal works
because the viewer gets the second meaning a beat after the first.

## 1. Raw material: build a word bank first
Before drawing anything, write four short lists (5–10 words each):

1. **Name**: the letters (especially the initial), the meaning, the sound, any word hidden inside it.
2. **Product or service**: the objects of the trade (cup, drop, scissors, wheel, leaf, key, plate…).
3. **Promise or feeling**: what the customer gets (speed, care, freshness, trust, growth, home).
4. **Place or culture**: local symbols, patterns, landmarks, animals, if the brand is rooted somewhere.

Concepts come from pairing one word from one list with one from another.

## 2. Concept engines (generate at least 6 ideas across these)

| Engine | How it works | Example pairing |
|---|---|---|
| **Symbol fusion** | Two objects share one outline, or one sits inside the other. | water drop + mountain = spring water |
| **Negative space** | The second meaning is the *gap*, between or inside the shapes. | the space between two hands forms a house = home care |
| **Initial as object** | The first letter *is* the product. | a "B" whose bowls are two bread loaves = bakery |
| **Object as initial** | A product shape bent into the letter. | a hanger shaped as a "T" = tailor |
| **Monogram** | Two initials interlocked on a grid, sharing strokes. | "A" + "M" sharing a middle stroke |
| **Geometric story** | An abstract shape built from the promise: growth = rising steps, speed = slanted cuts. | three rising bars ending in a leaf = sustainable finance |
| **Emblem / badge** | Mark inside a circle or shield with a simple border, for food, heritage, clubs and schools. | round seal with a crossed fork and spoon |
| **Wordmark twist** | The name in a strong font with one letter modified. | the dot of the "i" becomes a seed |

## 3. The five tests (score each idea 0–2, pick the highest, a 9 or 10 is the goal)

1. **One sentence**: can you say it in one sentence without "and also"?
2. **Says the business**: would a stranger guess the industry in two seconds?
3. **Second read**: is there a "look again" moment (hidden letter, negative space, double meaning)?
4. **Small**: will it still read at 16 px as one silhouette?
5. **Own it**: does it look nothing like a famous logo? (If it looks familiar, drop it.)

## 4. Drawing rules (SVG)

- `viewBox="0 0 100 100"` (or 100 wide with a natural height: `0 0 100 120` for tall marks).
- Snap points to whole or half units; reuse the same radii and angles (e.g. every corner r=6,
  every cut 45°): consistency is what makes it look "designed".
- **One `<path>` with `fill="currentColor"`** wherever possible. Holes and cut-outs are extra
  subpaths in the same `d` with `fill-rule="evenodd"`.
- Strokes are not allowed: if you think in lines, draw them as thin filled rectangles or
  offset shapes (a "line" 6–10 units wide).
- Negative-space gaps are at least **6 units** wide (at 100-unit scale) or they close up at small sizes.
- Keep 2–4 units of padding inside the viewBox so nothing gets clipped.
- **Optical centre**: triangles and drops look low when they're mathematically centred, so nudge
  them up by 2–3 units. Circles look smaller than squares of the same size, so make them about 4% bigger.
- No text inside the mark. The wordmark is rendered separately from the brand font.

### Geometry recipes (100-unit space)

```
Circle (as path, cx=50 cy=50 r=40):
  M10 50 A40 40 0 1 0 90 50 A40 40 0 1 0 10 50 Z
Rounded square 80×80, r=16:
  M26 10 H74 A16 16 0 0 1 90 26 V74 A16 16 0 0 1 74 90 H26 A16 16 0 0 1 10 74 V26 A16 16 0 0 1 26 10 Z
Water drop (tall, viewBox 0 0 100 120):
  M50 4 C50 4 88 48 88 78 A38 38 0 0 1 12 78 C12 48 50 4 50 4 Z
Leaf (pointed both ends, tilted 45°):
  M20 80 C20 40 40 20 80 20 C80 60 60 80 20 80 Z
Leaf vein as a cut (add to same d, evenodd): a thin quad from the stem to the tip:
  M26 74 L74 26 L76 28 L28 76 Z
Chevron / arrow (pointing right, 12-unit weight):
  M30 20 L62 50 L30 80 L18 80 L50 50 L18 20 Z
House (roof + body):
  M50 12 L90 46 L82 46 L82 88 L18 88 L18 46 L10 46 Z
Mountain cut-out inside a shape (two peaks):
  M27 94 L44 68 L52 79 L61 64 L75 94 Z
Speech bubble:
  M18 18 H82 A8 8 0 0 1 90 26 V66 A8 8 0 0 1 82 74 H46 L30 88 L32 74 H18 A8 8 0 0 1 10 66 V26 A8 8 0 0 1 18 18 Z
Arc band (thick ring segment, outer r=40, inner r=26, top half):
  M10 50 A40 40 0 0 1 90 50 L76 50 A26 26 0 0 0 24 50 Z
```

Combine shapes by writing their subpaths into one `d`. With `evenodd`, an inner subpath punches a
hole; overlapping subpaths also cancel out, so make shapes you want **joined** touch or overlap
only where you mean a cut-out, or trace the joined outline as one subpath.

### Letters
For an initial-based mark, build the letter from rectangles and arcs on the grid instead of
font outlines: a geometric "K" is a vertical bar (x 20–34) plus two diagonals. Match its stroke
weight to the wordmark font's weight (bold font, so strokes of about 14 units).

## 5. Iterate with the preview
`node scripts/preview_mark.js mark.svg /tmp/p.png "#primary" "#dark" "#light"`, then read it.
Ask yourself:
- At **16 px**, is it still a clear silhouette? (If not: fewer parts, bigger gaps.)
- Do the cut-outs stay open at **24 px**?
- Does the second meaning show up within two seconds at 128 px?
- On dark, does it feel the same weight as on light?
- Does anything look accidental (a 1-unit sliver, a near-miss tangent, an uneven gap)? Fix it.

## 6. Industry starter bank (pairs that work; pick, never copy)
- **Water / drinks**: drop + source (mountain, leaf, sun); wave inside the initial.
- **Food / restaurant**: utensil + initial; bowl as a smile; steam forming a letter.
- **Bakery**: wheat stalk as a letter stroke; loaf as a "B" bowl.
- **Fashion / tailoring**: needle + thread forming the initial; hanger as a letter.
- **Barbershop / beauty**: comb teeth in negative space; scissors forming an "X" or a "V".
- **Logistics / delivery**: arrow hidden in the negative space; box with a speed cut.
- **Tech / fintech**: monogram on a strict grid; node/connector in the counter of a letter.
- **Real estate / home**: roof + initial; key hidden in the house's door.
- **Health / care**: hands forming a heart; leaf + cross (soft, not medical-red).
- **Education**: open book as a "V" or wings; light bulb from a pencil tip.
- **Auto / ride**: road perspective inside the initial; wheel as the "O".
- **Agriculture**: sun over field rows; sprout from the initial.
- **Events / media**: play triangle hidden in the initial; spotlight cone.
