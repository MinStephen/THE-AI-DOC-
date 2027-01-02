# Toolkit: building film.js

`scripts/new_film.py` makes a film folder:

```
film/  film.js  stage.js  index.html   fonts/fonts.css   photos/   audio/src/
       beats.json (beat_grid.py)   voice.json   sound.json   CREDITS.md   out/
```

Edit only `film.js`. It sets `window.FILM = { duration, fps: 60, init(S), draw(S, t), fonts: ['400 40px "Name"'], images: { p1: 'photos/p1.jpg' } }`.

`draw` must depend only on `t`. No `Math.random`, no saved state between frames: frames are rendered out of order by several
workers, so anything else will flicker. Use `S.rnd(i)` for fixed "random" numbers.

## Space

The origin is the centre and y goes down. Keep what matters inside ±460 across and ±600 down, which is safe in every shape. `S.hw` and `S.hh` are the
real half-width and half-height, for full-screen things. `S.fmt` is `'4x5'`, `'9x16'`, `'1x1'` or `'16x9'`. Keep text at least
60 from an edge.

## Time

- `S.b(n)` seconds at beat n. A bar is `S.b(4)`. `S.P` is one beat, `S.dur` the film's length.
- `S.p(t, from, to, ease)` gives 0 to 1. Eases: `lin in out io expo snap back spring`.
  Use `snap` for changes of shape, `back` for things landing, `expo` for pushes, and `out` for things arriving.
- `S.mix(a, b, x)`, `S.blend(hex, hex, x)`, `S.rgb(hex, alpha)`, `S.clamp`, `S.rnd(i)`.

## Shapes

| Call | Does |
|---|---|
| `S.shape(d, {w, h, x, y})` | SVG path → a shape, fitted and centred. Make these once, in `init` |
| `S.poly([[[x,y],…]])` | Shape from points, for shapes worked out with maths |
| `S.morph(A, B, x)` | Any shape into any other. Holes pair with holes |
| `S.fill(sh, col)`, `S.stroke(sh, col, w)` | Draw it |
| `S.trace(sh, x, col, w, dotCol)` | The line draws itself |
| `S.construct(sh.box, x, lineCol, markCol)` | Designer's guide lines and handles |
| `S.anchor(col, size)` | The square dot that starts and ends the film |
| `S.with({x, y, rot, s, a}, fn)` | Move, turn, scale or fade a group |
| `S.photo(name, x, y, w, h, {zoom, px, py})` | Picture, cropped to fill |
| `S.inside(sh, fn)` | Draw only inside a shape: photos in the logo |

A good morph has similar outlines and about the same size on both sides. If it twists or folds over itself in a strip, turn one shape first,
go through a simpler shape (circle, slab), or use a cut instead.

## Scene changes (each takes two draw functions)

`S.push(x, 'left', A, B)`, `S.iris(x, cx, cy, A, B)`, `S.liquid(x, t, A, B)`, `S.slats(x, n, A, B)`. Choose for meaning: liquid for
drinks, an iris from the accent dot, a push for the next item in a range. Use each for a reason, and don't show them all off.

## Type and brand pieces

- `S.word(text, {size, font, weight, color, align, x, y, prog: i => 0..1})`: letters rise one by one. `measure: true` gives the width.
- `S.fit(text, width, maxSize, font, weight)`: the biggest size that fits. Use it for every name on a pack.
- `S.caption(t, {font, size, color, plate, skip})`: the voice line, lighting up as it is spoken. `color` and `plate` can be functions of
  `t`; **change the colour when the background behind the words changes, not when the scene starts.** Put ids in `skip` when those
  words are already on screen.
- `S.tiles`, `S.rays`, `S.grid`: pattern, sunburst, and cells arriving on the beat.

If the logo's lettering is custom, use its traced paths, not a font that looks similar.

## voice.json

```json
{"voice":"bf_emma","speed":1.0,"lines":[{"id":"l1","say":"So we cut it in half.","at":3.9},
 {"id":"l2","say":"This is oh-LEH-koo.","show":"This is Oleku.","at":9.2}]}
```

`voice.py` adds `dur` to each line. Keep 0.3s or more between lines.

## sound.json

```json
{"music_gain":-7,"music_keys":[[0,-7],[1.9,0]],
 "sfx":[{"name":"slice","at":3.6,"gain":-7},{"name":"pour","at":4.5,"gain":-13,"align":"start","len":1.6},{"name":"pop","at":6,"gain":-9,"pan":0.2}]}
```

`at` is when the loudest moment lands, so it sits exactly on the frame. Use `"align":"start"` for long sounds such as a pour. `name` is a kit sound or
a file in `audio/src`.

## Checking

- `--sheet` shows the whole film, `--strip a:b` one transition, `--at 3.5,9` full-size stills, `--loop` the join.
- `MISSING FONT` or `MISSING IMAGE` in the output means the film is wrong. Fix it before going on.
- Judge small: if a sheet thumbnail is hard to read, so is a phone at arm's length.
- A 26-second film renders in about half a minute.

## Fonts for Yoruba, Igbo and Hausa words

Many popular fonts are missing letters such as ẹ́ ọ̀ ṣ ń ɓ, and a browser quietly swaps in another font for just those letters. Tested here
by drawing "Ọlẹ́kù ṣọ̀ Ńjẹ̀ ɓɗ" in 21 fonts:

| Result | Fonts |
|---|---|
| All letters right | Inter, Noto Sans, Noto Serif, Montserrat, Nunito, Unbounded |
| Right for Yoruba and Igbo, but no Hausa ɓ ɗ | Plus Jakarta Sans, Baloo 2, Lora, Playfair Display, Archivo |
| Letters missing or accents misplaced | DM Sans, Outfit, Poppins, Rubik, Syne, Gabarito, Space Grotesk, Bricolage Grotesque, Fraunces, Be Vietnam Pro |

With any other font, draw the actual words and look closely before building on it.
