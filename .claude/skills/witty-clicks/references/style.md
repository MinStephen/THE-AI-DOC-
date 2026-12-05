# The clean look: palette, type, layout and review

## House notes (Witty Clicks style)
- Each post is a **reveal**: logo first, then the idea explained, then the logo living on real objects.
- Backgrounds are flat brand colours or a soft one-colour vignette. No textures, no stock photos, no clutter.
- The product sits centred with a soft shadow. One product per slide. The logo is the hero; the product is the stage.
- Small, quiet labels in the corners (brand name / item) give the series an editorial, studio feel.
- Calm, confident type: one bold display face, short headlines, lots of air.
- *(Update these notes with specifics when the user shares screenshots of the reference account,
  e.g. preferred fonts, signature colours, mockup angles, caption habits.)*

## Palette: five roles
| Role | Job | Rule of thumb |
|---|---|---|
| `primary` | The brand colour: logo, big surfaces (car, bottle, poster) | Saturated enough to own, dark enough for white text on it (contrast ≥ 4.5 with `light`) |
| `secondary` | Soft partner: backgrounds, tints, stripes | A light tint or a neighbouring hue of the primary |
| `accent` | Spark: CTA buttons, a card edge, one detail per slide | Opposite temperature to the primary; used on ≤ 10% of any slide |
| `dark` | Text and dark products (cap, tee, type slide) | Near-black tinted towards the primary, never pure #000 |
| `light` | Paper, light backgrounds, logo on dark | Warm or cool off-white, never pure #FFF |

60-30-10: about 60% light/secondary, 30% primary, 10% accent across the whole board.
Give every colour a name and a reason that comes from the story ("Sunrise: the first light on
the spring").

### Starting palettes by vibe (adjust the hue to the brand)
- **Fresh / natural**: teal #0F5A66 · mist #BFE3DA · sunrise #F2A541 · deep #0C2026 · limestone #F4F1EA
- **Premium / luxury**: ink #14161C · champagne #D8C3A5 · gold #B8893B · black #0B0B0D · ivory #F6F2EA
- **Bold / street**: electric #3D2BFF · lime #D7FF3A · hot #FF4D6D · night #0E0E14 · white #F4F4F0
- **Warm / food**: tomato #D9442B · cream #F6E7C8 · basil #2F7D4F · cocoa #2B1A14 · paper #FBF6EE
- **Trust / finance**: navy #12305C · sky #CFE3FF · mint #2BC48A · ink #0C1626 · cloud #F5F7FA
- **Playful / kids**: sun #FFC531 · sky #5BC0EB · berry #E4572E · plum #2E1F47 · milk #FFFBF2
- **Earthy / African heritage**: terracotta #B4532A · sand #E9D3B0 · indigo #2E3A87 · kola #2A1A12 · shea #F7EFE2

## Type: one display + one body (Google Fonts, `Family:weight`)
| Vibe | Display | Body |
|---|---|---|
| Friendly, modern | Outfit:700 | Inter:400 |
| Geometric, techy | Space Grotesk:700 | Inter:400 |
| Bold, street | Archivo Black:400 or Anton:400 | Inter:400 |
| Premium, editorial | Playfair Display:700 or Fraunces:600 | Inter:400 |
| Soft, rounded | Nunito:800 or Quicksand:700 | Nunito Sans:400 |
| Clean corporate | Manrope:800 | Manrope:400 |
| Warm, human | DM Serif Display:400 | DM Sans:400 |
| Strong, sporty | Bebas Neue:400 (use `case: upper`) | Barlow:400 |
| Elegant sans | Syne:700 | Inter:400 |

Wordmark: lowercase feels friendly, uppercase with letter-spacing 0.08–0.16em feels premium or
sporty, title case is neutral. Set the weight to match the mark's stroke weight.
Use a font weight the family actually has (Anton and Archivo Black only come in 400).

## Logo placement on products (what the renderer does, and what to ask of it)
- **Bottle**: stacked lockup, centred on the body's widest part. Logo colour = the bottle's best contrast.
- **Tote**: the brand's default lockup, centred, about 60% of the bag's width, on natural canvas.
- **Cap**: the mark only, "embroidered" on the front panel. Dark cap with a light logo is the classic.
- **T-shirt**: lockup at chest height, about 45% of chest width.
- **Business cards**: back = mark alone on primary; front = horizontal lockup, name, role and contacts, accent edge.
- **Flyer**: brand-colour top half with a big headline, an oversized faint mark as texture, the
  offer in pills, a CTA button.
- **Poster**: full primary colour, huge headline, oversized cropped mark at 15% opacity.
- **Car**: horizontal lockup on the doors, a secondary-colour stripe along the sill.
- **Helmet**: the mark on the shell side, a secondary racing stripe over the crown.
- **Cup**: the mark on a primary sleeve, white cup, dark lid.
- **Social**: avatar = mark on primary, the grid tiles in brand colours.

Override per slide in `brand.json` → `products` (see brand-json.md).

## Review checklist (run on board.png and every slide)
1. **Contrast**: logo and text clearly readable on every surface (≥ 3:1 for the logo, ≥ 4.5:1 for small text).
2. **Breathing room**: the logo never touches an edge or seam; clearspace at least the height of the mark's smallest part.
3. **Consistency**: same mark everywhere, never redrawn, stretched, outlined or rotated.
4. **Colour discipline**: max 3 colours per slide; accent used once.
5. **Rhythm across the board**: background colours alternate (dark, light, brand) so the grid doesn't look monotone.
   If two neighbours share a background, change one via `products.<slide>.bg`.
6. **Copy**: no lorem ipsum, no typos, headlines ≤ 6 words, the CTA is a real action.
7. **The idea survives**: you can still see the second meaning on the cap and on the cup, the smallest placements.
8. **No accidental resemblance** to a well-known brand.
