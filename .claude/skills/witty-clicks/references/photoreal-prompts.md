# Photoreal mockups (optional)

The renderer gives clean, consistent studio-style mockups with no credits spent. When the user
wants **photo-real** shots (people, streets, real materials), use a connected image tool
(for example ElevenLabs `creative_generate_image` / `creative_edit_image`, or another image
model the session has). Rules:

- Say it spends the user's credits before the first call, and do one image per product (no batches "just to see").
- Always attach the **logo PNG** (`out/logo/mark-*.png` or `lockup-*.png`) as a reference or
  ingredient image, and tell the model to reproduce it exactly. Models redraw logos badly from
  text alone. If the logo comes out altered, use the clean renderer slide instead; never ship a
  distorted logo.
- Keep the palette by quoting HEX codes in the prompt.
- 4:5 portrait for Instagram (1080×1350), studio light, one product, plain background in a brand colour.

## Prompt template
```
Studio product photograph of <PRODUCT> in <COLOUR NAME> (<HEX>), the attached logo printed
<PLACEMENT> in <LOGO COLOUR> (<HEX>), reproduced exactly as the reference with no changes to its
shape. Plain seamless <BACKGROUND COLOUR> (<HEX>) background, soft diffused key light from the
upper left, gentle contact shadow, centred composition, generous empty space around the product,
minimalist premium brand presentation, sharp focus, 4:5 portrait.
```

## Per product: <PRODUCT> and <PLACEMENT>
| Product | PRODUCT | PLACEMENT |
|---|---|---|
| Water bottle | a matte stainless-steel water bottle with a loop cap | centred on the body, screen-printed |
| Plastic water | a 750 ml clear PET water bottle with a wraparound label | on the label, centred |
| Tote bag | a natural cotton canvas tote bag hanging flat | centred, screen-printed |
| Cap | a six-panel baseball cap, front three-quarter view | embroidered on the front panel |
| T-shirt | a heavyweight cotton t-shirt laid flat | at chest height, screen-printed |
| Hoodie | an oversized hoodie on an invisible mannequin | small on the left chest, embroidered |
| Business cards | two business cards, one face up and one face down, at a slight angle | front: horizontal logo top left; back: mark centred |
| Flyer | an A5 flyer lying on a desk at a slight angle | as designed (attach the flyer slide instead of the logo) |
| Poster | an A2 poster on a clean concrete wall | as designed (attach the poster slide) |
| Billboard | a roadside billboard at golden hour | large, left-aligned with the headline |
| Car | a white compact hatchback, side view, wrapped in <COLOUR> | large on the front door, stripe along the sill |
| Delivery van | a panel van, three-quarter view, in a clean street | large on the side panel |
| Motorbike helmet | a glossy full-face motorcycle helmet, side view | on the side of the shell, racing stripe over the top |
| Coffee cup | a takeaway paper cup with a cardboard sleeve and a dark lid | on the sleeve |
| Shop sign | a storefront with a round projecting sign | on the sign and window vinyl |
| Packaging box | a kraft shipping box, three-quarter view | printed on the lid |
| Phone | a smartphone held in a hand showing the brand's Instagram profile | the profile picture (attach the phone slide) |

For flyers, posters and the phone, give the image tool the renderer's finished slide as the
reference, so the layout and copy stay right, and ask only for the real-world setting around it.
