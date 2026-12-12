# World: Please Go On (slot B, Vox Short 9:16)

Palette `paper`. The world is 3240×3840, laid out as six 1080×1920 cells. One continuous camera, with
whips between regions. ELIZA's replies are always typed in blue ink; the human's lines are black.

```
x:   0 ──────── 1080 ──────── 2160 ──────── 3240
   ┌────────────┬────────────┬────────────┐ y 0
   │ C00 STAKES │ C10 FACTS  │ C20 ANSWER │
   │ title,     │ ELIZA,     │ my → your  │
   │ 1st strip  │ portrait,  │ strips     │
   │ (BUTTON    │ Jan 1966   │            │
   │  returns)  │            │            │
   ├────────────┼────────────┼────────────┤ y 1920
   │ C01        │ C11        │ C21 the    │
   │ QUESTION   │ CONTEXT    │ 1965       │
   │ "depressed"│ archive    │ printout   │
   │ strip, ?   │ folder     │ (DOCTOR)   │
   └────────────┴────────────┴────────────┘ y 3840
Path: C00 → C10 ⟶whip C01 → C11 ⟶whip C20 → C21 ⟶whip C00
```

## Regions (piece · `at` s)
**C00 STAKES (0.15–5.18)**
- Title "Please go on" · 0
- Label 1966 · 0.3
- Torn strip · 0.55
- Typed "Men are all alike." · 1.0
- ELIZA "IN WHAT WAY" · 2.2
- Highlight "understood nothing" · 3.85

**C10 FACTS (5.78–13.12)**
- Highlight "ELIZA" · 6.3
- Polaroid of Weizenbaum (1982) · 7.25, caption · 7.9
- `[ MIT ]` · 9.0
- Highlight "January" · 11.0
- Numerals 1966 · 11.4

**C01 QUESTION (13.72–17.93)**
- Strip · 13.85
- "He says I'm depressed / much of the time." · 14.0 / 14.75
- ELIZA "I AM SORRY TO HEAR / YOU ARE DEPRESSED" · 15.2 / 15.75
- Circles on *depressed* · 15.3 and *DEPRESSED* · 16.35
- "?" stamp · 17.5

**C11 CONTEXT (18.53–22.37)**
- Archive folder tab "COMPUTER CONVERSATIONS (1965)" with the archivist's note · 19.35
- Tape · 19.75 / 19.85
- `[ WEIZENBAUM PAPERS · 1965 ]` · 20.6
- Label MIT LIBRARIES · 21.55

**C20 ANSWER, part 1 (22.97–30.48)**
- "Well, my boyfriend / made me come here." · 23.1 / 23.75
- Circle *my* · 24.55
- Dashed route down · 25.6
- ELIZA "YOUR BOYFRIEND / MADE YOU COME HERE" · 26.4 / 26.95
- Label MY → YOUR · 28.3, circle *YOUR* · 28.55
- Label ME → YOU · 29.5, circle *me* · 29.75

**C21 ANSWER, part 2 (30.73–38.70)**
- The real 1965 DOCTOR-script page · 30.4
- Label THE DOCTOR SCRIPT · 31.0
- Underline NONE · 31.05
- Circle (PLEASE GO ON) · 32.95
- Underline "I AM THE DOCTOR." · 34.65
- Underline (WHAT DOES THAT SUGGEST TO YOU) · 36.4

**BUTTON (39.30–43.42), back on C00**
- Cross through ELIZA's "IN WHAT WAY" ("never in the machine") · 40.95
- Circle around the human's "Men are all alike." ("our side of the typewriter") · 42.05

## Camera keys (`cameraVertical`, centre x, y, zoom)
| t | x, y, zoom | ease |
|---|---|---|
| 0 → 5.45 | 540,760,1.2 → 540,980,1.12 | linear drift |
| 6.15 → 13.45 | 1620,880,1.05 → 1620,1100,1.03 | smooth, then a tilt down to 1966 |
| 13.95 → 18.2 | 540,2720,1.04 → 560,2940,1.02 | **whip** in |
| 18.95 → 22.4 | 1620,2800,1.08 → 1620,2820,1.14 | slow push |
| 22.85 → 30.5 | 2700,800,1.1 → 2700,1190,1.02 | **whip** in, tilt down to the reply |
| 31.3 → 38.85 | 2520,2330,1.45 → 2540,2240,1.62 | push into the printout lines |
| 39.35 → 44.5 | 540,1080,1.08 → 540,1110,1.32 | **whip** home, push to the human line |

The marker positions are measured from the font metrics (Special Elite) and from the printout scan.
