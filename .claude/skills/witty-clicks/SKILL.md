---
name: witty-clicks
description: Witty Clicks brand identity studio. Turns a brand idea (a name and what the business does) into a complete, clean brand reveal - the concept and story behind the logo, a hand-built SVG logo mark, wordmark and lockups, colour palette, typography, and finished mockups on a water bottle, tote bag, cap, t-shirt, business cards, flyer, poster, car wrap, helmet, coffee cup and an Instagram profile, plus a brand board, logo files and the Instagram caption or reel voiceover. Use whenever the user says "Witty Clicks", or gives a brand name or business idea and asks for a logo, branding, brand identity, brand kit, mockups or "do the brand for ...".
compatibility: Rendering needs a shell with Node and Playwright (Chromium), which Claude Code cloud sessions already have. Without a shell, do steps 1-5 and 8 and hand over the SVG and brand.json.
---

# Witty Clicks: from brand idea to finished brand reveal

The user gives an idea ("a spring-water brand called Kora", "my barbershop, Fade Lab, in Abuja").
You return a finished identity in the **Witty Clicks reveal style**: one sharp logo idea, a
short story that explains it, and the logo shown working everywhere, from the bottle to the car.
The quality bar is **clean**: one idea, few colours, lots of space, nothing decorative that
the idea doesn't need.

The user wants to say the idea and get the result. **Don't interrogate them.** Ask a question
only if there's no brand name *and* no way to propose one. Otherwise state your assumptions in one line and go.

## What you deliver

| # | Output | Where |
|---|---|---|
| 1 | **The idea behind the logo**: a 3–5 sentence story | chat + `brand.json` `story` |
| 2 | Logo mark (SVG, one colour) + wordmark + lockups | `brands/<slug>/mark.svg`, `out/logo/` |
| 3 | 16 reveal slides, 1080×1350 (Instagram 4:5) | `out/01-reveal.png` … `out/16-phone.png` |
| 4 | Brand board (all slides on one sheet) | `out/board.png` |
| 5 | Brand page (story + slides + logo files) | `out/index.html`, published as an artifact |
| 6 | Instagram caption + reel voiceover | chat (and `out/caption.md`) |

Slide order follows the reveal arc: **logo → lockup → construction → colour → type → bottle →
tote → cap → tee → business cards → flyer → poster → car → helmet → cup → social profile.**

For a **product brand** (drink, food, anything in a pack; also a **rebrand** from photos of the
current pack) add a `product` block to `brand.json` and you get 21 slides instead: the real
product bottle with its new wrap label, the flat label, the size range, a carton, a delivery
cooler, the **delivery truck**, a billboard, flyer, poster, tote, staff apron, cap, tee, rider
helmet, cards and social (see `references/brand-json.md`).

**Rebrands:** study the photos first. Note what the brand already owns (colours, flavour cues,
any symbol customers recognise) and what's broken (several logos, too many colours, effects,
clutter). Keep the equity and fix the mess, and say both in the story.

## Workflow

Paths below are relative to this skill's folder (`.claude/skills/witty-clicks/`). Work in
`brands/<slug>/` in the user's working directory (create it). `examples/kora/` is a complete
worked example: copy its `brand.json` as your starting point.

### 1. Brief (from what the user said)
Pull out: **name**, what it sells or does, who it's for, where (city or culture), the vibe
(premium, playful, bold, earthy, techy…), and any must-haves (a colour, a symbol, a meaning
of the name). Find out what the name *means* or suggests: the best concepts come from it.
If the user gave no name, propose three, pick the best and carry on.

### 2. Concept: one idea, said in one sentence
Read `references/logo-concepts.md`. Brainstorm at least **6 raw ideas** across the concept
engines (symbol fusion, negative space, initial-as-object, monogram, geometric story, emblem),
then score them with its five tests. Pick **one**. Write it as one sentence:
*"A water drop with the mountain it came from cut into it."*
If it takes two sentences to explain, it isn't the idea yet. Keep the two runners-up to mention at the end.

### 3. Draw the mark (SVG, by hand)
Follow the drawing rules and recipes in `references/logo-concepts.md`:
- `viewBox` around 100 units on the long side; geometry on a grid (whole or half units).
- **Filled shapes only, one colour, `fill="currentColor"`.** Negative space is a subpath with
  `fill-rule="evenodd"`. No strokes, no text, no gradients, no shadows inside the mark.
- Then **look at it**:
  `node scripts/preview_mark.js brands/<slug>/mark.svg /tmp/preview.png "#primary" "#dark" "#light"`
  and Read the PNG. It must read at 16 px, the cut-outs must stay open at 24 px, and it must sit
  optically centred. Redraw until it does: usually 2–4 rounds. **This step decides the quality of
  everything after it.**

### 4. Palette and type
Follow `references/style.md`: five roles (primary, secondary, accent, dark, light), each with a
meaning tied to the story, and one Google display font plus one body font chosen from the
pairings by vibe. Name the colours (e.g. "Spring Teal", "Limestone").

### 5. Write `brand.json`
All fields are in `references/brand-json.md`. Fill in the copy for the flyer, poster and card
so the mockups say real things for *this* brand, never lorem ipsum.

### 6. Render
```bash
node scripts/render.js brands/<slug>/brand.json brands/<slug>/out
# re-render only some slides while fixing:  --only cap,flyer      sharper:  --scale 2
```
Playwright and Chromium are already installed in cloud sessions (elsewhere:
`npm i -g playwright && npx playwright install chromium`). Google Fonts load at render
time; if the display font fails to load, the script warns and falls back to Inter.

### 7. Review like an art director
Read `out/board.png`, then open any slide that looks off at full size. Check with the list in
`references/style.md` ("Review checklist"). Typical fixes go in `brand.json` → `products`
(per-slide colours and lockup), e.g. `"cap": {"body": "primary", "logo": "light", "bg": "secondary"}`.
Never deliver a slide with weak contrast, cramped text or a logo touching an edge.

### 8. Write the narrative
Use `references/narrative.md`: the story (also saved in `brand.json` `story` so it appears on
the brand page), the Instagram caption, and a 20–30 second reel voiceover that follows the slide order.
Save them to `out/caption.md`.

### 9. Optional: photoreal mockups
Only if the user asks for "real-looking" photos and an image-generation tool is connected:
`references/photoreal-prompts.md` has a prompt for every product. Always give the tool the
logo PNG as a reference image, and say first that it spends the user's credits.

### 10. Deliver
1. Send `out/board.png` and 3–4 hero slides (reveal, bottle, car, flyer) with SendUserFile.
2. Publish `out/` (index.html, PNGs, `logo/`) as one artifact with `publish_files`, titled
   "<Brand> — Brand identity", and share the link.
3. In chat: the one-sentence idea, the story, the palette with HEX codes, the fonts, the
   caption, and the two runner-up concepts in one line each ("say the word and I'll do these").
4. If working in a git repo, commit `brands/<slug>/` (sources and `out/`) on the session branch.

## Rules that keep it clean
- One idea per logo. If you're adding a second symbol "for meaning", stop.
- The mark works in **one flat colour** before it gets any palette.
- Max 3 colours on any one surface: background, product and logo.
- Display font only for the wordmark and headlines, body font for everything else.
- Real copy only: write it from the brief.
- Every product shows the logo the way a manufacturer would print it: embroidered small on the
  cap front, centred on the tote, big and calm on the car door, never stretched, rotated or outlined.
- Originality: never copy or imitate an existing brand's logo, name or trade dress. If the user's
  idea is close to a famous mark, say so and move the concept away from it.

## Calibrating to the Witty Clicks reference account
This skill's house style is written in `references/style.md` → "House notes". When the user
shares screenshots or screen recordings of the reference account's posts, study them (logo
construction, colour habits, type, mockup choice, captions) and update "House notes" and the
default scene settings in `brand.json` / `scripts/render.js`, so every later brand follows the
account more closely.
