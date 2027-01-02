---
name: frontenddesign
description: Design and build websites, landing pages, portfolios, web apps and app screens that look like a skilled human designer made them, not AI slop. Built from studying Thedezignking (Divine Ukanwa) and other praised designers and award winners. Use whenever the owner asks to design, build, redesign, restyle or improve any website, landing page, portfolio, dashboard, app screen or UI component, says a page looks generic, AI-made or boring, or mentions Thedezignking, "frontenddesign" or "frontend design skill".
---

# frontenddesign

Most AI pages fail the same way: a neat template that could belong to any company. The praised work studied for this skill does the opposite. Its page could only belong to that one product, and everything around the one special idea stays calm.

Use this as the only design skill for the job. Stacked design skills give conflicting orders.

| Read | When |
|---|---|
| `references/creators.md` | Step 2, when choosing a direction. Who to learn from, what each does well, measured values |
| `references/build-process.md` | Before step 3, for any app or site with accounts, bookings, payments or saved data. Thedezignking's order of work |
| `references/craft-values.md` | Step 4 onward. Exact numbers for type, spacing, shadows, motion, forms |
| `references/sources.md` | Only if asked where a rule came from |

## What the praised sites share

1. **The real product is the picture.** Billora's hero holds a real invoice being filled in. Ciyne puts its eight tools on the first screen. Linear shows its app. No blobs, no stock people.
2. **One signature idea, repeated.** Billora uses one flower-field landscape behind the hero, the steps and the pricing. MindMarket has one cast of characters. Lando Norris has his helmet. One idea carried through beats six effects.
3. **Headlines rely on size and tight spacing, not heavy weight.** Most sit at weight 400-600 with slightly tightened letters.
4. **Few colours, used for a reason.** One strong colour for actions, and soft blacks tinted toward the brand.
5. **Small details that reward a closer look.** Billora's price plans have a sprout, a seedling and a small plant. That tells you the plans grow without a word.
6. **Plain words.** "Get paid without the back-and-forth." The button says "Create an invoice" everywhere it appears.

## Steps

### 1. Pin down the brief
Write four lines: what it is, who it is for, the one thing a visitor should do, and what real material exists (logo, photos, screenshots, prices, reviews). Look in the project for these before asking. Ask only if the subject or the goal is missing.

Never invent reviews, customer logos, user counts or awards. If proof does not exist, leave that section out. Mark sample data as sample data when a visitor could take it as real.

### 2. Choose a direction on purpose
Write down the page you would make without thinking. That is the slop version, so move away from it.

Then pick ONE family from `references/creators.md` (calm product, playful illustrated, editorial, bold colour block, cinematic photo, quiet text-only). Pick by subject, not by habit. Open two or three of the listed sites and screenshot them if the network allows. Borrow the *reason* something works, such as pacing, contrast or how the product is shown. Do not copy a layout, artwork, logo or wording.

Name the **signature**: one sentence on the thing people will remember, taken from the subject's own world (its objects, paperwork, place, materials, sounds). A barber shop has a booking chair and a price board. A dairy has a bottle, a lid and a delivery round.

Swap test: put a competitor's name on the plan. If it still fits, the plan is too generic. Go again.

### 3. Write DESIGN.md before any code
One short file in the project that every page is built from. This stops page two from drifting away from page one.

```markdown
# DESIGN.md - <name>
Signature: <one sentence>
Feels like: <3 words>   Never: <3 words>
Colour: background / surface / text / muted text / action / accent, with hex and the job of each
Type: headline font, body font, sizes, weight, letter-spacing, line-height
Space: base unit, section gap, page width
Shape: radius for buttons, cards, images (they differ on purpose)
Depth: where a shadow is allowed, and its value
Motion: the one big moment, the small responses, the reduced-motion version
Voice: sample headline, sample button, banned words
```
For a multi-page site or an app, show this plan to the owner in a few plain lines. For one page, carry on and mention the direction in the final reply.

### 4. Build the first screen first
For an app, get the main path working from start to finish before polishing, using the DESIGN.md look from the start. See `references/build-process.md`.

Get it right before building anything below it. In three seconds a stranger should know what it is, who it is for and what to press.

- The signature or real product is visible without scrolling, on a phone too.
- Headline of 3-8 words that says the result for the visitor. Break the lines yourself.
- One main button that names the action. A second one only for a real second path.
- No image? Build the product itself in HTML and CSS: the ticket, invoice, menu, booking card. It loads fast and looks made for them. Otherwise use a real photo, or ask for one. Paid image generation needs the owner's yes first.

Screenshot it, compare it with the references, and fix it before continuing.

### 5. Build the rest with changing rhythm
Each section does one job and earns its place. Change the shape of neighbouring sections: wide, then split, then dense, then quiet. Identical card rows all the way down are the clearest template sign.

- Use real, specific content: real service names, local currency, believable dates.
- Numbered steps only when order matters.
- **Project galleries sit side by side and swipe horizontally, on phone and computer. Never stack projects vertically.** This is the owner's rule. Show the edge of the next one so people know to swipe, and add buttons and keyboard support.
- Design the states people actually meet: empty, loading, error, success, long names.
- Use semantic HTML, visible keyboard focus, labels on inputs, and alt text.

### 6. Add motion last
One well-made moment, plus quick responses to what the person does. Everything must be readable with motion off, and nothing may depend on an animation to become visible. Values are in `references/craft-values.md`.

### 7. Look at it, then fix it
Do not hand over a page you have not seen.

```bash
node <this skill's folder>/scripts/check_page.js <file-or-url> <output-folder>
```
It saves computer and phone screenshots and lists likely problems. It needs Playwright with Chromium. Flags are prompts to think, not orders: if a flagged thing is there for a reason, keep it. A clean list does not mean a beautiful page, so open the screenshots and ask:

1. Could this belong to another company? What gives it away as theirs?
2. Blur your eyes. What is seen first, second and third? Is that the right order?
3. Which section is weakest? Redo it instead of polishing it.
4. What can be removed?
5. Does the phone version look designed, or only squeezed?

Fix at least the three weakest things, then run it again. Compare it with the earlier version, but remember that better than before is not the finish line. Thedezignking improved his own demo in one pass and still called it slop.

Use it as a real customer would, all the way through, and note every small annoyance. A button that claims something happened must really do it.

### 8. Hand over
Show the screenshots. In plain words say the direction chosen, the signature, what is sample content, and what is still needed from the owner. Publish only when asked.

## Slop signs

Any one can be fine with a reason. Thedezignking himself uses a small pill above a headline and 01/02/03 steps, because the pill names the audience and the steps are a real order. Three or more without a reason means start the look again.

- **Look:** purple-blue gradients, gradient text, glowing blobs, glass everywhere, emoji as icons, an icon in a tinted square on every card, one radius and one shadow on everything.
- **Second-wave look:** cream background with a serif and terracotta, near-black with one acid colour, slanted serif on one headline word, tiny monospace labels. These were the cure for slop and became the new slop.
- **Layout:** centred headline, two buttons, three icon cards, stats, reviews, price table, big call to action, in that order, for every client.
- **Words:** seamless, elevate, unlock, empower, effortless, next-level, "Get started", "Trusted by 10,000+ teams".
- **Motion:** every section fading up, every card lifting, counting numbers, typing headlines.
- **Fake:** invented reviews, made-up figures, dead buttons.
