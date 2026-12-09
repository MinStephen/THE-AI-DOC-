# brand.json reference

`scripts/render.js` reads one JSON file. Paths (`mark`, `construction`) are relative to it.
Only `name`, `mark` and `colors` are required; everything else has a sensible default.

```jsonc
{
  "name": "Kora Springs",                 // full brand name (labels, card, page title)
  "tagline": "Water from the source",     // short line: reveal slide, social bio, defaults
  "industry": "Natural spring water",     // flyer kicker default
  "about": "One or two sentences…",       // typography sample + flyer body default
  "website": "korasprings.com",
  "email": "hello@korasprings.com",
  "handle": "@korasprings",               // social profile slide
  "mark": "mark.svg",                     // one-colour SVG, fill="currentColor"
  "construction": "construction.svg",     // optional: guide lines drawn in the SAME viewBox as the mark
  "lockup": "horizontal",                 // default lockup: "horizontal" | "stacked" | "mark" | "word"
  "wordmark": { "text": "kora", "case": "lower", "letterSpacing": "0.01em", "sub": "" }, // case: none|upper|lower; sub: small spaced line under it, e.g. "Dairy"
  "colors": { "primary": "#0F5A66", "secondary": "#BFE3DA", "accent": "#F2A541", "dark": "#0C2026", "light": "#F4F1EA" },
  "colorNames": { "primary": "Spring Teal", "secondary": "Mist", "accent": "Sunrise", "dark": "Deep Pool", "light": "Limestone" },
  "fonts": { "display": "Outfit:700", "body": "Inter:400" },  // Google Fonts "Family:weight"
  "story": "The idea behind the logo…",   // shown on index.html
  "flyer":  { "kicker": "Now in stores", "headline": "Taste the mountain.", "body": "…", "cta": "korasprings.com", "details": ["500 ml", "750 ml"] },
  "poster": { "headline": "Straight from the source.", "sub": "korasprings.com" },
  "card":   { "person": "Amara Obi", "role": "Founder", "phone": "+234 …", "email": "amara@…" },
  "labels": true,                         // small corner labels on slides
  "scenes": [],                           // optional subset/order, e.g. ["reveal","bottle","car"]
  "products": {                           // optional per-slide overrides (palette keys or hex)
    "bottle": { "bg": "light", "body": "primary", "cap": "dark", "logo": "light", "layout": "stacked" },
    "tote":   { "bg": "primary", "body": "#ECE6D9", "logo": "primary", "layout": "horizontal" },
    "cap":    { "bg": "secondary", "body": "dark", "logo": "light", "layout": "mark" },
    "tee":    { "bg": "light", "body": "dark", "logo": "secondary" },
    "cards":  { "bg": "secondary", "back": "primary", "front": "#FFFFFF", "backLayout": "mark" },
    "flyer":  { "bg": "dark", "top": "primary", "paper": "light" },
    "poster": { "bg": "#E9E7E2", "paper": "primary" },
    "car":    { "bg": "light", "body": "primary", "logo": "light", "stripe": "secondary", "layout": "horizontal" },
    "helmet": { "bg": "dark", "body": "primary", "logo": "light", "stripe": "secondary", "layout": "mark" },
    "cup":    { "bg": "secondary", "body": "#FFFFFF", "sleeve": "primary", "logo": "light", "lid": "dark" },
    "phone":  { "bg": "secondary" },
    "reveal": { "bg": "primary", "logo": "light" },
    "reveal_light": { "bg": "light", "logo": "primary", "word": "dark" },
    "construction": { "bg": "#F4F4F2", "line": "primary", "logo": "dark" },
    "palette": { "bg": "#FAFAF8" },
    "type": { "bg": "dark" }
  }
}
```

Scene keys: `reveal, reveal_light, construction, palette, type, bottle, tote, cap, tee, cards,
flyer, poster, car, helmet, cup, phone`. Without `scenes`, all 16 render in that order.

## Product brands (drinks, food, anything sold in a pack)
Add a `product` block and the default slide set switches to the product reveal (21 slides):
`reveal, reveal_light, construction, palette, type, pet, label, lineup, carton, cooler, truck,
billboard, flyer, poster, tote, apron, cap, tee, helmet, cards, phone`.

```jsonc
"product": {
  "name": "Fresh Vanilla Drinking Yoghurt", "kicker": "Fresh", "flavor": "Vanilla", "type": "Drinking Yoghurt",
  "size": "35 cl", "sizes": ["35 cl", "50 cl", "1 L"],      // sizes: small -> large; the largest stands in the middle
  "price": "₦1,000", "prices": { "1 L": "₦2,500" },          // price shows only on sizes that have one
  "maker": "A product of …", "icon": "vanilla.svg",          // icon: flavour illustration for the label (may be multi-colour)
  "liquid": "#F3E9D2"                                        // colour of the drink seen through the bottle
},
"label": { "backTitle": "…", "backText": "…", "notes": ["Shake well", "Keep refrigerated"], "maker": "…", "contacts": ["@handle"], "reg": "NAFDAC REG. NO: ____" },
"truck": { "headline": "…", "line1": "Delivery anywhere in …", "line2": "Order: @handle" },
"billboard": { "headline": "…", "cta": "…" }
```
Product scene overrides in `products`: `pet {bg, cap, liquid}`, `label {bg, band, flavor, logo}`,
`label_flat {bg}`, `lineup {bg}`, `carton {bg, body, band, tape, count, sideText}`,
`cooler {bg, body, lid, logo, layout}`, `truck {bg, cab, box, wave}`, `billboard {bg, board}`,
`apron {bg, body, logo, stitch, layout}`.
Never invent regulatory numbers, ingredients or health claims: leave blanks such as `____` for the client to fill.
Worked example: `brands/shakira-dairy/` in the repo this skill was built in.

Outputs in `outDir`:
- `NN-<scene>.png`: the slides, 1080×1350 (or ×2 with `--scale 2`)
- `board.png`: all slides on one sheet
- `index.html`: the brand page (story, slides, logo files, board), ready for `publish_files`
- `logo/`: `mark-{primary,dark,white,black}.svg`, transparent PNGs of the mark, lockups and wordmark

Multi-colour marks: if the SVG has fixed fills instead of `currentColor`, it renders as drawn
everywhere and is never recoloured. Prefer one colour; add a second only if the idea needs it.
