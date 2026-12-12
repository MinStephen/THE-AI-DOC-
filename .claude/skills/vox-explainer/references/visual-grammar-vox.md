# Visual Grammar: the paper world

The Vox look decoded from the reference. Everything is paper on a lit surface, filmed by one
continuous camera.

## Contents
1. The world and the camera
2. Palette
3. Light
4. Shot regions (the nine families)
5. Type system
6. Annotation kit
7. Transitions without cuts
8. Layout of a film on the world canvas
9. Sourcing and making the pieces

---

## 1. The world and the camera
- Build **one large canvas** (the "world"), for example 6000×4000 px for a 16:9 cold open.
  Each beat is a **region** of it: a wall area, a desk area, a board area.
- The camera is a sequence of keyframes (time → x, y, zoom, rotation) eased between regions.
  **Never hard-cut.** Moving from beat to beat *is* the edit.
- Within a region, keep moving: a push of 2–6% or a slow drift. During fast moves between
  regions, add motion blur proportional to speed.
- Place items on the world at slight random rotations (±1–4°) with soft drop shadows. Nothing
  sits perfectly straight.

## 2. Palette (reference)

| Role | Hex | Use |
|---|---|---|
| Paper | `#D9D8D4` → `#BEBDB9` | World background, lightly textured |
| Ink | `#1E1E1E` | Numerals, body type |
| Title blue | `#4E72D6` | Title ink, links between ideas |
| Sea / subject blue | `#1F5F8F` | The subject's color field (sea, map water) |
| Highlighter | `#D6CC34` at 85%, multiply | Behind key dates and phrases |
| Evidence red | `#C9161D` | Marker circles, stamps, splatter: "look here", death, danger |
| String red | `#B03A4A` | Yarn between pins |
| Tape | `#E9DFC7` at 80% | Masking tape on prints |

The rule is the same as in the cinematic style, but softer. The world is grey, and color marks
meaning. Archival photos stay black and white (or desaturated), with color only in collage
elements and annotation. For THE AI DOC, swap title blue for **cyan `#4FE8E2`** and keep evidence
red for annotation.

## 3. Light
- **Window-light gobo**: soft diagonal bars of light (2–3 broad stripes, blurred 40–80 px)
  falling across the paper, drifting slowly. They are in every scene of the reference. In the
  night scene, the same beam stands in for moonlight.
- A vignette darkens the corners by 15–25%.
- Elements cast soft shadows (8–20 px blur, 25–35% black, offset down-right) consistent with the
  light direction.

## 4. Shot regions (the nine families)

| ID | Region | What it is | Beat | Reference |
|---|---|---|---|---|
| **V1** | Ink title | Serif title on bare paper. Letters resolve from smeared to sharp, left to right | TITLE | 0:00 |
| **V2** | Torn-paper collage strip | A rectangle of the subject's world (sea, city, field) with **torn deckled edges**. Cut-out sprites move across it (ship, birds, clouds). A ghost image can be faintly overlaid as foreshadowing | STAKES | 0:01–0:05 |
| **V3** | Side-view diorama | A flat layered scene: background paper, a color band (sea or ground), cut-out objects moving on it, a beam of light | FACTS (the event) | 0:06–0:14 |
| **V4** | Fact typography | **Highlighter phrase** (`April 15th`) over **giant numerals** (`1912`) that type on digit by digit, plus an **icon + number** for scale (skull + `1500`) | FACTS | 0:07–0:14 |
| **V5** | Document desk | Top-down real documents (newspapers, letters, reports) with an object (typewriter, glasses). The documents slide in and settle | RECORD / EVIDENCE | 0:15–0:18 |
| **V6** | Evidence board | Polaroid-style prints with tape, push pins and red yarn. The central subject carries a typewriter name and a label-maker role tag | QUESTION / EVIDENCE / ANSWER | 0:19–0:30 |
| **V7** | Map + route | A paper map with an animated route line (dashed, drawing on), a moving icon, place labels on tape, distance or time callouts | CONTEXT | (a Vox staple; a map appears pinned on the reference board) |
| **V8** | Paper chart | A bar, line or comparison chart drawn as cut paper or marker on paper. Values count up | MECHANISM / EVIDENCE | (Vox staple) |
| **V9** | Annotation pass | Red marker circle, underline, arrow, cross-out or stamp drawn *onto* an existing region | QUESTION / COMPLICATION / ANSWER | 0:23–0:29 |

V7 and V8 aren't in the 30-s reference. They are the core of full-length Vox explainers, and
the reference's workflow page was about map animation. Use them for CONTEXT and MECHANISM.

## 5. Type system

| Voice | Style | Example |
|---|---|---|
| **Title** | High-contrast serif display, title blue, about 7–9% of frame height | *The Sinking* |
| **Highlighter phrase** | Bold old-style serif, ink black on a highlighter box that wipes on left to right in 6–10 frames | `April 15th` |
| **Numerals** | Giant Didone serif (Playfair Display / Bodoni Moda), ink black, typed digit by digit | `1912` |
| **Scale number** | Same serif, translucent tint (`#9CC3E6` at 80%) with an icon, rising out of its context | ☠ `1500` |
| **Typewriter name** | Typewriter face (Special Elite / Courier Prime), ink on a print border | `EDWARD SMITH` |
| **Label tape** | White embossed caps on black tape, tilted 8–15° | `CAPTAIN` |
| **Map labels** | Small caps on masking tape, or mono in brackets | `[ HALIFAX ]` |

Captions are sparse in this style. The board and the typography carry the facts. Never use
full subtitles burned in. Upload an SRT to YouTube instead (it helps search and accessibility).

## 6. Annotation kit
These are drawn *onto* the world, always animated as if made by hand:
- **Marker circle**: 1.5–2 rough loops around the subject, drawn on over 18–24 frames.
- **Underline / arrow**: one stroke, with a slight overshoot.
- **Cross-out**: two strokes, for a debunked claim (COMPLICATION).
- **Stamp**: skull, X, "?", "DENIED" or a date. Pops on with a 10–15% overshoot plus a rubber-stamp
  sound.
- **Splatter / ink blot**: tragedy accents (use them sparingly, since they set the tone).
- **Pins and yarn**: a pin tap, then yarn drawing from pin to pin with a slight sag.

## 7. Transitions without cuts

| Transition | How | Reference |
|---|---|---|
| **Paper-sheet wipe** | A blank sheet (with shadow) slides across and covers or uncovers the next region. Often it *becomes* the next background | 0:01, 0:05 |
| **Camera pan / tilt** | Ease from one region to the next across the world | 0:14 (tilt down to the desk) |
| **Whip pan** | Fast pan + 2–4° rotation + motion blur, 8–12 frames | 0:18.5 (desk → board) |
| **Push through** | Zoom into a pinned photo until it fills the frame and becomes the next region | (staple) |
| **Pull back** | Zoom out to reveal that the scene was one item on a bigger board | Use it for the BUTTON |

## 8. Layout of a film on the world canvas
Plan the world before animating. Sketch the regions in reading order, so camera moves are
short and logical. For example, for the cold open:

```
+------------------------------------------------------------+
|  V1 title        V2 torn strip (ocean)                     |
|                                                            |
|  V3 side-view scene + V4 date/numbers                      |
|                                                            |
|  V5 document desk (newspapers)        V6 evidence board -> |
+------------------------------------------------------------+
```
The camera path for this layout is:
- title
- → right to the strip
- → down to the scene
- → down to the desk
- → whip right to the board
- → along the strings

## 9. Sourcing and making the pieces
- **Documents and photos**: genuine and licensed (see `archives-and-ethics.md`). Pre-1931 US
  newspapers are generally public domain. The Library of Congress's *Chronicling America* is a
  rich source.
- **Cut-out sprites** (ship, iceberg, birds, clouds): illustrate or generate them as **objects
  on transparent or flat backgrounds**, then cut them out. Generated *objects and sets* are fine
  but labelled in `assets.md`. Don't generate real people. Use their archival photos on the
  board.
- **Paper textures, torn edges, tape, pins**: the Remotion template draws these procedurally
  (no asset needed). Real scans look richer if you have them.
- **Maps**: use public-domain historical maps (Library of Congress, David Rumsey Map Collection,
  where licensed) or OpenStreetMap-derived maps, with the required © OpenStreetMap contributors
  credit.
