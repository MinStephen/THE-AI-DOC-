# Visual Grammar

The look of the reference film, written down so it can be applied to any topic.

## Contents
1. Palette and grade
2. The eight shot families
3. Type system
4. Camera language
5. Transitions
6. Motif design
7. Shot list format
8. Prompting AI for props and sets (when allowed)

---

## 1. Palette and grade

**Base**: archival sepia/cream (`#E8DCC4` highlights → `#2A221A` shadows) and desaturated
greys on near-black (`#0B0B0C`). Add a soft vignette on every shot, plus fine film grain at
about 4–6% opacity.

**One accent color, chosen from the subject:**

| Subject | Accent |
|---|---|
| Ferrari / motorsport (reference) | Rosso `#D8323C` |
| THE AI DOC series | Cyan `#4FE8E2` (secondary violet `#A78BFA`, rarely) |
| Money / banking | Banknote green `#3E8E5E` |
| Space race | Signal orange `#F26B1D` |
| Cold war / politics | Flag red or teletype amber `#F2B33D` |

Use the accent **only** on:
- the thing the sentence is about (the slipping plate, the circled part)
- numbers (years, prices)
- the antagonist's rim light
- signage that matters (the neon sign)

If everything is red, nothing is. As a rule of thumb, the accent covers less than 10% of the
frame area outside year stamps.

**Secondary warm color**: tungsten amber (`#E9A54B`) for window light and practical lamps. It
gives depth against the black.

**Living subjects or modern footage**: use natural color but desaturated about 30%, so they sit
in the same world (the witness portrait in the reference is warm color inside the iris).

## 2. The eight shot families

| ID | Family | What it is | Use it for | Reference |
|---|---|---|---|---|
| **A** | Parallax archival portrait | Subject cut out from the background. Background blurred and dimmed, foreground sharp. Slow push with differential parallax. Optional single-side rim light in accent | Introducing people, reaction beats, "as he told it" | 0:00, 0:03, 0:34, 1:06 |
| **B** | Tabletop evidence diorama | A desk or map under a pool of light, holding photo prints, price tags, coins, letters, pins and red string. Shot top-down or at a 30° angle | Reveals, comparisons, money, geography | 0:01, 0:21–0:27, 0:51 |
| **C** | 3D hero object | The story's object rendered clean and close, often **exploded** on its axis, with a glowing accent part | The problem, the technical "why" | 0:07, 0:17, 0:53, 0:56 |
| **D** | Blueprint / schematic | Line drawing on paper under a spotlight, or chalk lines on black. An accent ring circles the culprit | Escalation, specs, "how it works" | 0:13, 0:56–0:58 |
| **E** | Set-piece metaphor | A built environment that *acts out* the sentence: closed factory doors with silhouettes, a neon sign at night, an empty boardroom | Abstract lines (secrecy, waiting, power) | 0:09–0:12, 0:29–0:44 |
| **F** | Archival stage + year stamp | A real group photo or event photo, with a giant accent year slamming in and an extruded title under it | The turn and payoff: founding moments | 0:45–0:50 |
| **G** | Ground typography | Numbers painted on asphalt, floorboards or a calendar wall, ticking over | Time passing, scoreboards | 1:00–1:01 |
| **H** | Iris + witness | A portrait seen *through* a hole in the hero object, with a monospace lower third and a leader line | Witness handoffs and the final callback | 0:19, 1:04 |

How often to use each family in a 65 s film:
- **A**: 3–5 times.
- **B**: 3–4 times.
- **C**: 3–5 times.
- **D**: 1–2 times.
- **E**: 1–2 set pieces. These are the expensive, memorable shots, so spend them on the two
  most abstract lines.
- **F**: 1 time.
- **G**: 0–1 times.
- **H**: 1–2 times.

**Dialogue without actors (family A+E):** place two archival portraits at different depths
inside one set. Rack focus to whoever is "speaking", and give the antagonist the accent rim
light. Never animate mouths or fake lip-sync on real historical people.

## 3. Type system (three voices + numbers)

| Voice | Style | Size (1080×1920) | Placement | Behavior |
|---|---|---|---|---|
| **Caption** | Condensed bold sans, ALL CAPS, white `#F4F1EA`, tight leading (Bebas Neue / Oswald / League Gothic; fallback Arial Narrow Bold) | 84–110 px | Centered, lower-middle (≈ y 1250–1450), max 2 lines | Cuts in on the spoken word. Holds through the phrase. Fades to 40% grey as the next line starts ("BUT IT STILL SLIPPED" fade). Builds word by word for quotes |
| **Callout** | Monospace (Courier Prime / IBM Plex Mono), ALL CAPS, inside brackets `[ CLUTCH SLIPPING ]`, letter-spacing +8% | 34–42 px | Next to the object, joined to it by a 2 px hairline leader with a 10 px hollow dot on the object | Typewriter reveal at about 25 chars/s with a tick SFX per burst |
| **Lower third** | Same monospace, two lines: NAME, ROLE | 36–40 px | Bottom-left of the iris frame, with a vertical leader and dot | Types on after the iris settles |
| **Numbers** | Giant condensed numerals in the accent color, slight glow | 300–420 px | Top third | Slam in (scale 1.3→1.0 with a spring), camera shake 6–8 px, sub-boom. Prices appear *on objects* (tag, coin) instead |

Never more than one caption on screen at a time, and never full-sentence subtitles. If accessibility
needs burned-in subtitles, deliver them as a separate SRT or a second render.

## 4. Camera language
- **Every shot moves.** The default is a push-in of 3–8% scale over the shot, with eased
  in/out. Static frames read as slideshow.
- **Parallax**: foreground moves about 2× the background. The background is blurred 6–14 px.
- **Rack focus** for two-subject shots: 12–18 frames per pull.
- **Orbit** 10–25° around 3D hero objects.
- **Top-down** for tables, maps and schematics, with slight rotation (1–3°) during the push.
- **Motion blur** only on transitions and fast objects (car bursts, spinning wheels).
- **Gate weave / micro-shake**: about 1 px jitter on archival layers sells "projected film".

## 5. Transitions (ranked by use)
1. **Whip-blur**: a 6–10 frame directional blur and offset, matched to the SFX whoosh. This is
   the default between beats inside an act.
2. **Match cut on shape**: circle → circle (clutch → wheel → iris), or rectangle → rectangle
   (photo print → door gap). Design these deliberately in the shot list.
3. **Iris through the object**: push into a hole in the hero object to reveal the next shot
   inside it.
4. **Dip to black**: 8–15 frames, *only* at act breaks (2–3 per film). Put a riser or silence
   under it.
5. **Hard cut**: on a hit (year stamp, impact) only.

## 6. Motif design
Choose **one hero object** that physically embodies the hinge. Plan its appearances:

| Appearance | Purpose |
|---|---|
| Exploded / failing | Show the problem |
| Drawn / schematic | Escalation, analysis |
| Handled / disassembled | Investigation |
| As a frame (iris) | Witness, and the final callback |
| Duplicated / compared / priced | Reveal |
| Spinning / glowing | Echo close |

Then pick a **shape motif** from it (circle for a clutch, rectangle for a letter, grid for a
chip) and use it for match cuts.

## 7. Shot list format (`shotlist.md`)

```
| # | Time | Beat | Fam | Picture | On-screen text | Camera | Transition out | SFX |
|---|------|------|-----|---------|----------------|--------|----------------|-----|
| 1 | 0:00–0:01.5 | HOOK | A | Sepia profile of [person], window grid behind | — | push 5% | tilt-down whip | drone in |
| 2 | 0:01.5–0:03 | HOOK | B | Desk: map, prints of [A] and [B] | BOUGHT A FERRARI | top-down push | whip L | whoosh |
```

The same list encoded as JSON drives the Remotion composition (see `production-remotion.md`).
Fill **Picture** with concrete, sourceable content and name the source in `assets.md`.

## 8. Prompting AI for props and sets (when allowed)
Generated imagery is fine for **objects, sets, environments and diagrams**: clutches, maps,
desks, doors, neon signs, schematics. Generating **real people** is not fine. Use their
genuine archival photos (see `archives-and-ethics.md`).

Prop prompt template:
> "[object], photographed as a museum artifact on [surface], single pool of tungsten light from above,
> deep black falloff, shallow depth of field, 35mm, subtle film grain, muted sepia palette with one
> [accent color] element: [which part], vertical 9:16 composition, no text"

Set prompt template:
> "[place, era], night/day, cinematic wide shot, empty of people, [practical light source], volumetric
> haze, desaturated with [accent] [signage/light], vertical 9:16, no text, no logos"

Add text and logos afterwards as type layers, never inside the generated image. Generated text
is unreliable, and logos raise trademark issues. Record every generated image as
**AI-generated** in `assets.md`.
