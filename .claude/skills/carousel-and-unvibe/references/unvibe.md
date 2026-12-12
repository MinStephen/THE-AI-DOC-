# Unvibe: full rules

Ask any AI for a website and you get the same one: a purple gradient, a small capital label over a big claim, three cards with emoji and "Unlock seamless experiences". People have learned to spot it in a second, and they trust it less. Unvibe gives you house rules, the design principles behind them and a finish checklist. Design with them from the start, or audit a finished page and fix it.

Your job: make the site look like **its own brand**, finished to a high standard, with every sign that it came out of an AI template removed. Follow the house rules unless the person's brief explicitly overrides one. For example, "use a gradient here" overrides rule 8 for that place only.

**Order of authority:** the person's brief > the 11 house rules > the design principles > the finish defaults.

---

## Before you design anything
1. **Write one line that defines quality** for this project, and use it to settle trade-offs. Examples: "reads like a printed festival programme and works one-handed in a crowd"; "a host in Ojodu or Lekki can see what things cost, count what they need and send the list on WhatsApp in one minute, one-handed."
2. **List what the site must do and who visits.** Cut, merge and rename until every section has one job. A pretty draft can hide a broken structure.
3. **Pick the look from the subject, not from habit:** the faces, colours, density, corner radii, grid and motion personality. A bakery, a law firm and a protest movement should not share a layout.

---

## The 11 house rules
1. **No pills with middots.** No `Label · Label · Label` chips or badge rows joined with · or •. Metadata goes in the running text, a caption, a table row or a margin note.
2. **No eyebrow text.** No small, uppercase, letter-spaced label above a heading ("OUR MISSION", "FEATURES", "— ABOUT"). The heading stands on its own; any context goes into the heading or the first sentence.
3. **Creative in-text highlighting.** Not just bold, a coloured word, a yellow marker, a plain underline or gradient text. Tie the highlight to the project's idea: a proofreader's mark, a change of typeface, a hand-drawn circle, an annotation, a slab of ink swiped behind a phrase. Use one idea per site, sparingly.
4. **No thick vertical borders on random things.** No 3–6 px left border on cards, quotes, alerts or list items. Quotes get typographic treatment instead: size, face and hanging quotation marks.
5. **Avoid unnecessary horizontal lines.** No `<hr>` or border between every section or list item. Separate with space, type size and background changes. Keep a line only where it does a job: a table, a form field, a ledger.
6. **No common or grotesque fonts.** Avoid Inter, Roboto, Poppins, Open Sans, Lato, Archivo, DM Sans, Manrope, Plus Jakarta Sans, Space Grotesk, any "Grotesk", Geist, Funnel, and the overused serif trio Instrument Serif, Playfair Display and Fraunces. Choose faces with character that suit the subject, and say in one line why you chose them. Self-host the fonts, use `font-display: swap` and preload the display face. (One example of a sans with a voice: Radio Canada Big.)
7. **Cool palettes that pass WCAG.** Avoid warm grounds and accents (beige, cream, sand, amber, terracotta, orange-brown). Every text/background pair meets WCAG 2.2 AA: 4.5:1 for body text, 3:1 for large text (24 px and up, or 18.66 px and up in bold), and 3:1 for UI parts and focus rings. Calculate the ratios with `scripts/contrast.py`; never eyeball them.
8. **No gradients.** No gradient backgrounds, text, borders or glowing blobs. Flat colour, photography, texture and type do the work. Text over a photo gets a flat scrim, a solid panel or a calmer crop.
9. **Subtle animation.** 150–400 ms, eased, moving 16 px or less, opacity and transform only. No bouncing, no parallax circus, no endlessly pulsing dots. With `prefers-reduced-motion: reduce`, remove the movement.
10. **No numbering for decoration.** No `01 / 02 / 03` on sections, cards or features; let the layout set the order. Real sequences (legal clauses, recipe steps) may keep their numbers.
11. **Restrained primary colour.** The brand colour marks the one action or idea that matters on the screen. Headings, icons, borders and links are not all in the brand colour; most of the page is neutral.

## Other tells to remove
- **The template page:** a centred hero, two buttons, a "trusted by" logo row, three icon cards, a testimonial carousel, and a pricing table with a "Most popular" badge. Rethink the layout from the content.
- Emoji used as icons, sparkle ✨ icons for "AI", glassmorphism cards, big soft shadows on everything, rounded-2xl on every box.
- Every card the same size in a 3-up grid. Vary the rhythm and scale.
- Decoration with no job: floating blobs, random shapes, stock illustrations unrelated to the subject. Expressive elements must carry the brand idea.
- Purple-to-blue anything. A dark mode with neon accents by default.
- **Copy tells:** "Unlock", "Empower", "Seamless", "Elevate", "Supercharge", "Revolutionise", "In today's fast-paced world", "Whether you're X or Y", three-part slogans ("Fast. Simple. Secure."), sentences stitched together with em dashes, and self-praise ("premium", "world-class", "cutting-edge"). Show quality; never claim it.
- A fake "trusted by industry leaders" row and "— Happy Customer" testimonials. Use a real name with a real detail ("They set up 40 tables before the rain stopped." Bisi A., wedding in Ikeja), or nothing.

## Spot a vibe-coded site in ten seconds (audit table)
| You see | Why it reads as AI | Do this instead |
|---|---|---|
| A small uppercase label over every heading | Every template does it | Delete it; make the heading say it |
| `Fast · Secure · Simple` in pill chips | Filler metadata | One sentence that says something specific |
| A purple/blue gradient hero with a glow blob | The default AI palette | One flat colour from the brand, or a photo |
| Inter or Poppins everywhere | The default font | A face picked for the subject |
| Three identical icon cards | Template grid | Group by meaning, vary the size, use real images and real numbers |
| A thick coloured left border on cards | Decorative noise | Let space and type do the separating |
| `01 02 03` on sections | Fake structure | Let the layout order things |
| Everything fades up on scroll | Animation as padding | Animate only what shows a change |
| Sparkle icons for AI features | Cliché | Show what the feature does |
| "Unlock the power of…" | Machine copy | Say what it does, with a number |
| A line between every section | Scaffolding left in | Space and background changes |
| Light grey text on white | Fails contrast | Check for 4.5:1 |
| An emoji in a button ("Get Started 🚀") | Template tell | A verb naming the result: "Check dates", "Book a canopy" |

---

## Design principles (any style)
These describe *why*, not *what it should look like*, so they fit a loud magazine, a kids' brand or a dense dashboard alike.
- **Purpose.** People need to feel safe, understand what they see and get their task done, and only then enjoy the beauty. A distinctive look must never cost the first three.
- **Wayfinding.** Every page answers: Where am I? What can I do? Where can I go? What will I find there? How do I get back? Page titles name the place, the current nav item is marked (`aria-current`), and the way back is always visible.
- **Navigation.** Nav goes to places; actions get their own buttons. Every extra item is one more decision. Labels say where they lead. Use familiar icons for familiar ideas.
- **Content.** Separate content types into titled sections. Show the useful 20% first and keep the rest one step away, but never hide what people would pick if they knew it existed. Choose a list, grid or table by the content, and test it with the longest title, with two items and with two hundred.
- **Hierarchy.** Decide what matters most and make it the visual anchor. Squint at a screenshot: the eye should land there first.
- **Feedback.** Show status, confirm completion, warn before loss, prevent errors, and explain errors next to the problem with how to fix them.
- **Consistency.** The same thing gets the same look, the same word and the same place. Be bold in art direction, type, layout and motion; stay conventional in controls, icons, labels and navigation.
- **Affordance.** Things that are clickable look clickable, and things that aren't, don't. No cards that look like links and go nowhere.
- **Craft.** Nothing random: every value is a decision you could defend. The 404 page, empty states, footer and social share image get the same care as the hero.

## The finish standard
Define each of these once as tokens (CSS custom properties) and use them everywhere. The numbers are defaults for when the brand has no system of its own.
- **Type.** One scale in `rem`. Body at least 16 px (17–18 px is better); nothing people must read is under 12 px. Line height tightens as size grows: body 1.45–1.5, headings 1.05–1.2, display 1.0. Tight letter-spacing on big sizes, neutral on small. Body measure 45–75 characters (`max-width: 65ch`). `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs. Two weights per screen and two families at most. `font-variant-numeric: tabular-nums` where digits line up. Use real quotes and apostrophes (“ ” ’), not straight ones.
- **Spacing and layout.** One spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160. Space inside a group is clearly smaller than the space between groups. Content width up to 1440 px for the page, with body text kept to its measure inside it. At least a 16 px side gutter on phones. Everything aligns to a shared edge, a deliberate centre or a grid.
- **Colour.** Name colours by job, not by hue: `--text`, `--text-muted`, `--bg`, `--surface`, `--line`, `--accent`, `--danger`. No raw hex inside components. Never carry meaning with colour alone. Dark mode is designed, not inverted: raised surfaces are lighter than the base.
- **Shape.** About three radius sizes (for example 8, 12 and 20 px, plus a full pill), or square corners everywhere. Nested corners are concentric: inner radius = outer radius − padding.
- **Motion.** Purposeful only: show where something came from, confirm an action, hint at more. Hover and press 150–250 ms; reveals 250–400 ms; no overshoot. Never block input with an animation.
- **Controls and forms.** Every tap target at least 44×44 px. `cursor: pointer` on everything clickable. Every control has default, hover, pressed, focus-visible, disabled and loading states; the focus ring is visible on every background. Labels sit above fields and stay visible; placeholders show format only. Use the correct `type`, `inputmode` and `autocomplete`. Validate on blur, keep what was typed, and put the error next to the field. A submitting button shows progress ("Sending…"), keeps its width and can't be pressed twice.
- **Copy.** Short, concrete, in the brand's voice. Buttons are verbs that name the result ("Book a table", not "Submit"). No "Oops", no "Click here", no exclamation marks outside a real celebration, one capitalisation style per element type (sentence case by default).
- **Images.** One treatment for all images (palette, crop, style). Width and height (or `aspect-ratio`) on every image so nothing jumps. Modern formats (WebP/AVIF). One icon family, with the stroke weight matched to the text next to it.
- **Finishing touches.** Favicon, `theme-color`, social share image, a `::selection` colour, a styled `:focus-visible` ring, a designed 404 page, `prefers-reduced-motion` respected, and no horizontal scroll on a 390 px wide phone.

---

## Audit mode
When asked to audit, do this in order and report each finding as **`where — rule — what to change`**:
1. Search the code for: `linear-gradient|radial-gradient|background-clip: text`, `border-left: [3-9]px`, `<hr` and `border-bottom` (judge each one), `text-transform: uppercase` on small text (eyebrows), `·` or `•` in markup, font names from rule 6, `01`–`09` in headings, `animation: … infinite`, a missing `prefers-reduced-motion`, `transition: all`, `outline: none` without a `:focus-visible` replacement, and `<img>` without width/height. A starting regex:
   ```
   grep -nEi 'linear-gradient|radial-gradient|background-clip: *text|border-left: *[3-9]px|<hr|text-transform: *uppercase|·|•|Inter|Roboto|Poppins|Open Sans|Lato|Archivo|DM Sans|Manrope|Plus Jakarta|Grotesk|Geist|Funnel|Instrument Serif|Playfair|Fraunces|infinite|transition: *all|outline: *none' <files>
   ```
2. List every text/background colour pair and compute the contrast ratios (`python3 scripts/contrast.py FG BG …`).
3. Count where the primary colour is used. Flag anything beyond the main action and the one highlight idea.
4. Look at the page at 390 px and 1440 px wide (render it with Playwright, or ask for screenshots). Run the squint test. Ask: does this look like *this brand*, or like a template?
5. Fix everything, then check again.

Things a person would miss, which the audit must catch: low-contrast logo rows (for example 2.4:1), no focus styles, no reduced motion, every link going to `#`, and missing prices or real facts.

## Finish checklist (run before calling the work done)
- [ ] One clear visual anchor per screen; the squint test passes.
- [ ] Every text size and space comes from the scale.
- [ ] Every text pair passes WCAG AA (calculated).
- [ ] No gradients, eyebrows, middot pills, thick side borders, decorative numbers or stray lines.
- [ ] Fonts are not on the banned list, and the choice is explained in one line.
- [ ] Every button and link has hover, pressed and visible focus states and a pointer cursor.
- [ ] Every tap target is at least 44×44 px on a phone.
- [ ] Forms: visible labels, correct keyboards, inline errors, loading state, success message.
- [ ] No layout shift while images and fonts load.
- [ ] No horizontal scroll at 390 px; readable at 200% zoom.
- [ ] Reduced motion removes movement.
- [ ] Copy has no hype words, no "we/Oops/Submit/Click here", no three-part slogans.
- [ ] The 404 page, empty states and footer got the same care.
- [ ] It looks like its own brand, not a template, and meets the one-line definition of quality.

**When you finish, tell the person:** the one-line definition of quality, the fonts and why, the colour tokens with their contrast ratios, and what you removed or fixed.
