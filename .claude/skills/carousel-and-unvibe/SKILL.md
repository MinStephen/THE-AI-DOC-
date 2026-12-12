---
name: carousel-and-unvibe
description: The "Carousel and Unvibe" skill. Use when the user calls "Carousel and Unvibe" (or /carousel-and-unvibe), or names "Unvibe" or "Flyer Carousel". Two jobs. CAROUSEL makes bold 1080x1350 social carousels (Instagram, X, LinkedIn, WhatsApp status) from one idea: a purple-cow first slide, a recurring character, a storyboard gate, then PNG export. UNVIBE builds or audits websites and pages so they don't look AI-made: 11 house rules, design principles, a finish checklist and an audit that reports where, rule and fix.
---

# Carousel and Unvibe

Two design systems in one skill, taken from Koladele Olaitan's (@publikphigor) "Two prompts I design with" kit (free to use, share and change):

| Mode | Use when the user wants… | Read |
|---|---|---|
| **Carousel** | swipeable slides / a flyer set / a post carousel | `references/flyer-carousel.md` + `assets/carousel-template.html` |
| **Unvibe: build** | a landing page, site, app screen or any web page | `references/unvibe.md` |
| **Unvibe: audit** | "audit this", "fix what looks AI-made", a pasted page, code or screenshot | `references/unvibe.md` (Audit mode section) |

If the request doesn't make the mode obvious, ask one short question: "Carousel, or a web page (build or audit)?"

Carousel slides follow the Unvibe taste too: no gradients, no AI clichés, contrast calculated, never eyeballed.

## Step 0, every time
1. Work out the mode, then **read the matching reference file in full before you write anything**. The rules here are a summary; the reference files hold the actual rules.
2. Collect the brief in **one** short message, and ask only for what you can't sensibly choose yourself: the message, the audience and platform, the brand (name, colours, logo, handle, website) and any pictures.
3. **Never invent numbers, prices, stats, names or testimonials.** Figures come only from the user. If one is missing, leave a clear placeholder and say so.

## Carousel workflow (two gates, never skip one)
1. **Brief.** Defaults: 1080×1350, the handle small on every slide, 5 to 8 slides.
2. **Gate 1: storyboard.** Put a table in chat with the slide number, what it shows, the words on it, the ground hex and the text hex with its contrast ratio. Then build one self-contained HTML file from `assets/carousel-template.html`, keeping the export code exactly as it is.
   - Slide 1 is the thumbnail and has to be a **purple cow**: strange in a way that belongs to the topic. A plain title card counts as a failure.
   - Every slide is a different kind of slide: a speech-bubble quote, a worked sum, a tick list, a before and after, a giant stat, a joke. One recurring character acts out the points.
   - Run `python3 scripts/contrast.py` on every text/ground pair. Then render with `node scripts/export_slides.mjs carousel.html out/` and **look at the PNGs** for overlap, 60 px margins and spelling.
   - Show the file (publish it as an artifact or send it), and say the slide count, each slide's colour, what the pictures show, where the logo sits and what you assumed. **Stop and wait.**
3. **Gate 2: revise and export.** Make the changes, check again, show again. Export only after the user says "approved", then hand over the PNGs (`01-hook.png`, `02-…`) in posting order. Remind the user that Instagram takes up to 20 slides and that LinkedIn carousels post best as a PDF.

## Unvibe workflow
- **Build:** write a one-line definition of quality → list what the site must do and who visits → pick a look that comes from the subject → design with the 11 house rules → run the finish checklist → report the quality line, the fonts and why, the colour tokens with their contrast ratios, and what you removed or fixed.
- **Audit:** grep the code for the tells (the exact search list is in the reference) → compute every text/background contrast pair → count where the accent colour is used → check the page at 390 px and 1440 px (screenshot it with Playwright) → report each finding as `where — rule — what to change` → fix everything → check again.

## The 11 house rules (short form)
1. No middot pills (`Fast · Secure · Simple`). Put metadata in a sentence, caption or table.
2. No eyebrow text (a small uppercase label over a heading). The heading stands on its own.
3. One creative highlight tied to the brand idea, used sparingly. Not bold, not a yellow marker, not gradient text.
4. No thick coloured side borders on cards, quotes or alerts.
5. Fewer lines. Space and type separate sections; keep lines for tables, forms and ledgers.
6. Fonts with character. **Banned:** Inter, Roboto, Poppins, Open Sans, Lato, Archivo, DM Sans, Manrope, Plus Jakarta Sans, Space Grotesk, any "Grotesk", Geist, Funnel, Instrument Serif, Playfair Display, Fraunces.
7. Cool palettes that pass WCAG AA: no beige, cream, sand, amber or terracotta grounds, and every ratio calculated.
8. No gradients: no gradient backgrounds, text, borders or glow blobs.
9. Subtle motion: 150–400 ms, 16 px or less, opacity and transform only, and none under `prefers-reduced-motion`.
10. No decorative numbering (01 / 02 / 03). Real sequences may keep their numbers.
11. One restrained accent colour for the one action that matters. Everything else stays neutral.

## Pictures
- If this session has an image-generation tool (for example an image MCP), you can use it. Tell the user it spends their credits, and confirm before generating. Make a character sheet first, show it, and paint the poses only after the user approves it. Never generate more pictures than the slides need.
- Otherwise offer the ToAPIs route (details in `references/flyer-carousel.md`), or draw flat illustrations in inline SVG.
- Never use a real person's likeness without their permission. This skill makes still images only: **never make a video from it** unless the user asks for one.

## If the user says "house rule N"
Re-read that rule, fix every place that breaks it, and run the finish checklist again.
