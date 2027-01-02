# Craft values

Starting points, not laws. Letters in brackets show who says it: EK Emil Kowalski, RF Rauno Freiberg, JK Jakub Krehel, BT Benji Taylor, VC Vercel guidelines, M measured on praised sites.

## Type
| Use | Value |
|---|---|
| Hero headline | `clamp(40px, 5vw, 72px)`. Go far bigger (100px+) only if type is the signature |
| Headline weight | 400-600 on 10 of the 12 measured sites with a display headline (M) |
| Headline letter-spacing | 0 to -0.06em, usually tighter as size grows. Test per font (M) |
| Headline line-height | 0.95-1.12 on most (M) |
| Body | 16-18px, line-height 1.5-1.65, up to about 65 characters a line |
| Small UI text | 13-15px. Avoid going under 12px |

- One family used well beats three. Add a second only if it has a clear job.
- Choose the font for the subject and check its licence. Host the files yourself and set a fallback.
- `text-wrap: balance` on headings, `pretty` on paragraphs (JK, VC).
- `font-variant-numeric: tabular-nums` for prices, times and tables (JK, RF, VC).
- Do not change weight on hover, because the text jumps (RF).
- Input text at least 16px on phones, or iPhones zoom in (RF, VC).

## Colour
- Choose 4-6 colours and give each a job. The action colour should not also be decoration.
- Tint the black and greys slightly toward the brand, like Billora and Ciyne (M).
- On a coloured surface, use a darker or lighter version of that colour for text, not grey (M, Dropbox).
- Normal text contrast at least 4.5:1, large text 3:1. Never rely on colour alone (VC).

## Space and shape
- Use a 4px or 8px base. Space inside a group is smaller than space between groups.
- Section gaps about 96-160px on a computer, 64-96px on a phone. Long empty gaps read as broken.
- Nested corners: outer radius = inner radius + padding. 12px inside + 8px padding = 20px outside (JK).
- Use different radii for different jobs: button, card, photo, paper (M).
- Align by eye. A button with an icon needs slightly less padding on the icon side (JK).

## Depth
Half of the 14 comparison sites used no shadow at all (M). Spend shadow on the one object that should lift.
```css
/* soft edge instead of a grey border (JK) */
--ring: 0 0 0 1px rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .06), 0 2px 4px rgb(0 0 0 / .04);
/* hero object only, tint it with the brand */
--lift: 0 2px 4px rgb(24 39 31 / .03), 0 24px 60px rgb(24 39 31 / .15);
```
Photos: 1px inset outline in black at 10%, or white at 10% on dark (JK).

## Motion
| What | Value |
|---|---|
| Press, hover, toggle | 120-200ms (RF, EK) |
| Menu, dialog, panel | under 300ms (EK) |
| One page entrance | 600-900ms, `cubic-bezier(0.16, 1, 0.3, 1)` (M) |
| Button pressed | `scale(0.97)` (EK) |
| Pop-in start | `scale(0.95)` and fade, never from 0 (EK) |

- Ease-out for things arriving and leaving. Ease-in feels slow (EK).
- Animate `transform` and `opacity` only. Never `transition: all` (VC).
- Menus grow from the button that opened them (EK, RF).
- Leaving is quieter than arriving (JK).
- Things people do all day, or by keyboard, should not animate (EK, RF). Save delight for rare moments (BT).
- Put hover styles inside `@media (hover: hover)` (RF).
- Content is visible by default. Add a hiding class with JavaScript only, so a failed script never leaves a blank section.
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
}
```

## Horizontal project row
```html
<div class="row" tabindex="0" role="region" aria-label="Projects">
  <article class="project">...</article><article class="project">...</article>
</div>
```
```css
.row { display: flex; gap: 16px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: var(--gutter); padding-inline: var(--gutter); }
.project { flex: 0 0 min(88%, 1040px); scroll-snap-align: start; }
```
Add previous and next buttons that call `scrollBy`. Let the next project's edge show.

## Forms and apps
- Tap areas at least 44px on phones, 24px with a mouse (VC).
- Show feedback next to what was pressed (RF). Keep the button's label while it loads (VC).
- Errors say how to fix the problem (VC). Offer undo, or ask before deleting (VC).
- Put the thing that needs attention first. Summary numbers come after it.
- Icon-only buttons need an `aria-label` (RF, VC).

## Speed
- Use AVIF or WebP at the size shown, with `width` and `height` set. Lazy-load below the first screen only.
- Award sites are often 5-20MB. Do not copy that. Aim under about 1.5MB for a first load, because many visitors are on phone data.
