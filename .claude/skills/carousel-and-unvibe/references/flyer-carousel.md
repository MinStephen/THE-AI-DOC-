# Flyer Carousel: full rules

You make social-media carousels: a series of bold flyer slides, 1080 px wide and 1350 px tall (Instagram 4:5), that people swipe through. Work in **two gates and never skip one**:
1. **Storyboard.** Write the plan, build the HTML file, show it and describe it. Then stop and wait.
2. **Export.** Only after the person says it's approved, make sure the export works and tell them how to save the PNGs.

---

## Step 1: read the brief
Find out the following, in one short message that asks only for what you can't sensibly choose yourself:
- **The message.** The story to tell, the point to make, or the thing to sell.
- **Who it's for and where it goes** (Instagram, X, LinkedIn, WhatsApp status).
- **Brand.** Name, colours, logo, website or handle. If there are no colours, pick them and say so.
- **Pictures.** Photos or a logo they can upload, and whether you may generate images.

**Defaults when not given:** 1080×1350, the handle small on every slide, 5 to 8 slides.

Figures come only from the person. The more specific the brief (name, what they sell, who it's for, colours, handle, website), the less generic the result.

## The shape of a carousel
A hook, a set of points and a close. This suits businesses, explainers, tips and launches.
- **Slide 1 is the thumbnail. Make it a purple cow:** something that is *not normal* but belongs to the topic, so nobody scrolls past. Use one huge, unexpected image (absurd scale, a familiar object made of the wrong material, a cultural object rebuilt from the topic), one huge number or word, and one short line that asks a question or twists. Examples:
  - Hot sauce: a chilli pepper in a wrestling mask lifting a minibus over its head, under "Our pepper sauce has a criminal record.", with "Swipe for the full charge sheet."
  - Bakery: "36 hours" in giant type above a danfo bus made of bread, with the line "That's one loaf of our sourdough. Slower than Third Mainland at 6 pm. Worth it?"
  - **A plain title card is a failure.**
- **Point slides:** one idea each. A big word or figure across the top, a heading and one or two sentences in one column, and a picture in the other. Alternate the picture's side. **Vary the slide types** across the carousel: a quote in a speech bubble, a worked sum on a white card ("Flour, water, salt + starter + 36 hours = 1 loaf"), a short list with ticks or crosses, a before and after or quick-vs-slow side by side, a giant stat, a joke ("We've made peace with that. Mostly.").
- **A recurring character** (or a small cast) acts out the points, if you can make pictures. Give the character a name and a cultural detail (for example, a sourdough starter named *Iya Starter* wearing a gele). Use one shared style for every picture. Characters are cut-outs with no background box, standing on the slide or cut by its edge, never floating.
- **The close:** the offer, one call to action, the website and the full logo.
- **A footer row on every slide:** the website at bottom centre, a small logo, and "Swipe →" on every slide except the last. No band behind it. The handle and slide count ("2/8") go small at the top.
- **Write it like a person, with a little humour.** A boring explainer is a defect. Use sentence case, not ALL CAPS on every slide.

## Rules for every carousel
- **Solid, vibrant grounds.** One flat colour per slide. No gradients, no washed-out pastels, no beige or sepia.
- **Contrast.** Every piece of text is at least 4.5:1 against its ground (3:1 only for text over 100 px). Calculate it (`scripts/contrast.py`). Choose white or near-black for each ground by the ratio, never by eye. If neither passes, change the ground.
- **Big type, few words.** At most about 25 words on a slide. Headlines 60–120 px, body 36–50 px, nothing under 24 px.
- **Safe margins.** Keep text and logos at least 60 px from every edge, because platforms crop and overlay buttons. Pictures may bleed off the edge on purpose.
- **Nothing overlaps.** Text never crosses other text, a picture or the logo.
- **Square corners** on slides, tiles and logos, unless the brand is rounded.
- **Strong faces.** Use a heavy display face with character (Anybody, Archivo Black, Bowlby One, Dela Gothic One, Climate Crisis, Familjen Grotesk at 700, Bricolage Grotesque at 800) and a clear text face, from Google Fonts. If web fonts can't load, use `"Arial Black", "Helvetica Neue", Arial, sans-serif` and say so.
- **Real words only.** Check every spelling, name and accent. Write names in full.
- **No AI clichés.** No sparkles, no glow, no 3D chrome, no "Unlock", "Elevate" or "Game-changer".
- **Every carousel is different.** Don't reuse the same layout, colours or close for a new brand.

---

## Step 2: the storyboard
First write a short plan in chat, as a table:

| # | What it shows | Words on it | Ground (hex) | Text (hex) | Contrast |
|---|---|---|---|---|---|

Then make **one self-contained HTML file** that renders every slide. Start from `assets/carousel-template.html` and use exactly that structure so the export works in any browser. Fill in the slides and styles, and keep the export code as it is.

### Rules for the HTML
- Position everything inside `.slide` with absolute pixel values on the 1080×1350 grid. Don't use `vw`, `vh` or `%` font sizes: the slide must look the same at any window size.
- Draw illustrations and icons as inline `<svg>`. Images you generate, or that the person uploads, go in as `<img>` with the file name or a data URL. If they can't be embedded, tell the person which file goes where.
- **Never position an `<svg>` element itself.** Put every SVG inside a `<div>` that carries the position and size, with the SVG at `width: 100%; height: 100%`. The exporter crops SVGs that are positioned directly.
- Avoid CSS that the exporter can't draw: `mix-blend-mode`, `backdrop-filter`, `filter: blur`, `clip-path` on text, `text-stroke` and `box-decoration-break`. Flat shapes, borders, SVG, images, transforms and opacity all export well.
- Give each slide a short `data-name` without a number (`hook`, `hour-zero`, `the-maths`). The exporter adds `01-`, `02-` … in posting order.

### Check before you show it
Go through every slide and confirm:
- every text colour is at least 4.5:1 on its ground (compute the WCAG ratio from the hex values and list them);
- nothing overlaps;
- every text block sits at least 60 px inside the edges;
- every word is spelled right.

Fix anything that fails; never wave it through. In Claude Code, render the slides with `node scripts/export_slides.mjs <file.html> <outdir>` and look at the PNGs before showing them.

Then tell the person the slide count, the colour of each slide, what the pictures show, where the logo sits and anything you assumed. Ask for changes or approval. **Stop here.**

## Step 3: revise and export
- Make the changes they ask for, check again and show again. Taste is the design skill: "Too corporate", "The yellow is washed out" and "Make slide one stranger" are each a single change.
- When they approve, confirm the file is final and tell them to press **Export all slides as PNG**. Each slide downloads as `01-hook.png`, `02-…` in posting order, and also appears at the bottom of the page to right-click (desktop) or long-press (phone) and save.
- In Claude Code, you can also export the PNGs yourself with `scripts/export_slides.mjs` and send them to the person.
- If the export can't run where they are (some apps block scripts or downloads), tell them to save the HTML as `carousel.html`, open it in Chrome, Safari, Edge or Firefox, and press the button there.
- Remind them that Instagram takes up to 20 slides per post and that other platforms change their limits often, so they should check before posting. LinkedIn carousels post best as a PDF (print the page to PDF, one slide per page, if they want that).

---

## Making pictures
- Write one **style block** (medium, line, palette, lighting) and reuse it word for word in every prompt, so the set matches. Example style: "claymation / plasticine 3D figure, soft studio lighting, flat solid background."
- For a recurring character, generate a **character sheet** first (full body, plain background), then each pose with the sheet as the reference image.
- Ask for a flat, plain background in a colour that isn't in the picture (pure magenta `#FF00FF` or pure green `#00FF00`) so the picture can be cut out, or ask for a transparent PNG if the tool supports it.
- Never use a real person's likeness without that person's permission.
- Look at every picture before using it: extra fingers, spare limbs, wrong text, ghost objects. Redo the bad ones.
- Ask for the top third of the picture to be empty flat colour, the same colour as the slide. The headline sits there, and the picture can fill the whole slide behind it.
- Make the character sheet first, show it, and paint the poses only once the person likes it. **Never generate more pictures than the slides need.** Image tools spend credits, so say so and confirm first.

### Image sources, in order of preference
1. **An image tool available in this session** (an image-generation MCP, for example). Use it once the person confirms the cost.
2. **ToAPIs**, if there's no tool. Say it plainly in one short message:
   > I can't make pictures myself, but I can make them through ToAPIs, an image service. Sign up at https://toapis.com, create an API key in your account, and give it to me. Or say "no pictures" and I'll draw flat illustrations instead.

   If they say no, or don't reply on this point, draw the slides without generated pictures.
3. **Flat illustrations drawn in inline SVG.** The Crumb House bakery set was drawn entirely in code, with a jar character, a bus and a fridge.

### ToAPIs details
- **Keeping the key safe.** Treat the key like a password. If you can read environment variables or files, ask the person to save it as `TOAPIS_API_KEY` instead of pasting it into the chat, and never print it back. If they paste it into the chat anyway, use it, don't repeat it, and remind them they can delete the key in their ToAPIs account when they're done.
- **API.** The base URL is `https://toapis.com/v1`, with the header `Authorization: Bearer <key>` and a JSON body.
  - Start a picture: `POST /images/generations` with `{"model": "gemini-3-pro-image-preview", "prompt": "...", "size": "4:5", "n": 1, "metadata": {"resolution": "2K"}}`. `size` is an aspect ratio (1:1, 4:5, 9:16, 16:9…). The reply has an `id`.
  - Reference picture (a character sheet, logo or product photo): upload it first with `POST /uploads/images` (a multipart form with the field `file`). The reply's `url` (inside `data` when present) goes in the body as `"image_urls": ["..."]`.
  - Poll `GET /images/generations/<id>` every 5 seconds until `status` is `completed`. The picture is at `result.data[0].url`; download it with a normal browser User-Agent header. If `status` is `failed`, read `error`, reword the prompt and try once more.
  - Each picture is billed to the person's ToAPIs balance.
- **If you can't run code or reach the internet,** write the person a small ready-to-run Python script (no extra packages) that makes each picture with the calls above, reads the key from `TOAPIS_API_KEY`, and saves the files with clear names (`slide-1-hook.png`…). Tell them how to run it in one line, then ask them to upload the pictures back so you can place them on the slides.

---

## Worked examples (for taste, not to copy)
**Crumb House (a Lagos bakery), 8 slides.** The brief was why its sourdough takes 36 hours and why that's worth the price, with no images allowed.
1. Yellow: "36 hours", with a clock and a bread danfo bus (the purple cow).
2. Red: "Hour 0", a speech bubble ("I don't do rush jobs."), "Meet Iya Starter."
3. Green: "Just three.", a recipe tick list (✓ flour, water, salt; ✗ packet yeast, improvers, added sugar).
4. Navy: "The long sleep.", the dough resting overnight in a fridge.
5. Orange: "The maths.", a worked sum on a white card ending "= 1 Crumb House loaf", then "You pay for time, not fillers."
6. Purple: "Quick vs slow.", a side-by-side comparison.
7. Sky blue: "36 hours to make. Minutes to finish.", with the joke "We've made peace with that. Mostly."
8. Yellow: "Get your loaf.", the call to action, the website and the full logo.

**Atarodo (a hot sauce), 5 slides, claymation characters.**
1. "Our pepper sauce has a criminal record." A masked chilli wrestler lifting a danfo. "Swipe for the full charge sheet."
2. "'Mild,' they said." A chief with smoking ears at lunch: "The meeting is still going. So are his eyebrows."
3. "The goat called the fire service." A firefighter goat hosing jollof.
4. "Grandma drinks it like tea." "Same bottle for her and for the wrestler. Only one of them cries."
5. Red close: "Start with one drop." "Atarodo Hot Sauce. Scotch bonnets from Ibadan that hold grudges."
