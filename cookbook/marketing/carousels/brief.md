# Carousel brief: The Non-GMO Master Cookbook

Built with the carousel-writer method. Each carousel has one idea, and each slide carries one idea: a headline plus at most one supporting line. Every carousel follows the same shape: cover (hook + promise) → body → payoff → one save CTA.

Platform: Instagram carousel at 4:5 (1080 × 1350). Goal: saves first, link clicks second. The link goes in the bio or first comment, not in the ask.

## Design system (identical on every slide)
| Element | Spec |
|---|---|
| Background | Forest #1E3A2E with faint diagonal texture; gingham band + gold rule at the bottom (from the book's cover) |
| Top bar | Wordmark left (cream 70%), kicker right in gold: where you are in the spine ("Cost 2 of 5") |
| Visual card | 936 × 640 at the same position on every body slide. Receipt stat card (Carousel A), real dish photo, or real book page |
| Headline | Playfair Display 800, 86 px, cream; ONE key phrase in gold |
| Supporting line | Inter 600, 41 px, cream 86%; at most one sentence |
| Footer | n/N bottom-left (gold), source or link centred (small caps), → bottom-right |
| Palette | Forest, deep forest, cream and gold only. No other accent colours |

No AI-generated images are used. Every photo is a CC-licensed dish photo from the book, and every page is a real book page. So no AI disclosure is needed.

## Carousel A: "The Real Cost" (listicle: 5 hidden costs)
Spine: the cover promises 5 hidden costs → one cost per slide (each a receipt line "charged to your health") → payoff: real food has no hidden receipt → where to start → save.

| # | Kicker | Visual | Headline | Supporting line | Source |
|---|---|---|---|---|---|
| 1 | 5 hidden costs | Receipt: noodles + E621, soft drink + glucose-fructose syrup, stock cubes + hydrogenated fat, TOTAL: YOUR HEALTH | Your food comes with a hidden receipt. | 5 costs nobody prints on the label | |
| 2 | Cost 1 of 5 | 55% · of daily calories | Over half of what we eat is ultra-processed. | For children and teens, it is 62%. | CDC NCHS Data Brief 536, 2025 |
| 3 | Cost 2 of 5 | +500 · calories a day | It makes you eat more without noticing. | People gained about 2 lb (0.9 kg) in just two weeks. | NIH, Hall et al., Cell Metabolism, 2019 |
| 4 | Cost 3 of 5 | 32 · harmful health effects | Linked to 32 ways of harming your health. | Including about a 50% higher risk of dying from heart disease. | The BMJ, Lane et al., 2024 |
| 5 | Cost 4 of 5 | 10.8 g · salt a day, limit 5 g | We eat double the salt we should. | Most of it hides in stock cubes, sauces and packets. | WHO, 2023 |
| 6 | Cost 5 of 5 | 1.89M · deaths a year | Too much salt is linked to 1.89 million deaths a year. | The good news is on the next slide. | WHO, 2025 |
| 7 | The fix (payoff) | Shakshuka + jollof photos | Real food comes without a hidden receipt. | Cook it yourself and you know every ingredient. | |
| 8 | Where to start | Book + real pages | 42 real-food recipes to start tonight. | Western and Nigerian. 120 pages. Instant PDF. | nestuge.com/nongmomastercookbook |
| 9 | Keep this (CTA) | Save bookmark on egusi photo | Save this for your next grocery run. | Then cook one real meal this week. | The book: link in bio |

## Carousel B: "Inside the Book" (listicle: 6 things inside)
Spine: the cover promises what's inside → one feature per slide, each shown with the real page → payoff: everything in one book → save.

| # | Kicker | Visual | Headline | Supporting line |
|---|---|---|---|---|
| 1 | 6 things inside | Book + recipe pages | 120 pages. 42 recipes. Nothing hidden. | Here's everything inside the book |
| 2 | Inside 1 of 6 | 6-dish photo grid | Two kitchens. One table. | 20 Western classics. 22 Nigerian favourites. |
| 3 | Inside 2 of 6 | Step-picture strip | A picture for every step. | If you can boil water, you can cook this. |
| 4 | Inside 3 of 6 | Nutrition panel | Know exactly what you are eating. | Calories, protein, carbs, fat and fibre for every recipe. |
| 5 | Inside 4 of 6 | Non-GMO check + budget swap | Eat well on little money. | A budget swap on every recipe. |
| 6 | Inside 5 of 6 | Shopping guide pages | Shop like you mean it. | Non-GMO guides for the supermarket and the open market. |
| 7 | Inside 6 of 6 | Meal-plan pages | Your week, sorted. | Ready-made meal plans, plus a glossary in Yoruba, Igbo and Hausa. |
| 8 | All in one (payoff) | Book + pages | Everything you need to cook real food at home. | Instant PDF. On your phone today, in your kitchen tonight. |
| 9 | Keep this (CTA) | Save bookmark on shakshuka photo | Save this for your next market run. | Then pick one recipe to cook this week. |

## Rebuild
`python3 make_carousels.py && NODE_PATH=/opt/node-tools/node_modules node shoot.cjs && python3 make_carousels.py --jpg`

## Animated version: Sibi the spoon chef
Sibi ("spoon" in Yoruba) is a gold wooden-spoon chef drawn entirely in code, in the book palette, with the same drop shadow and wood grain as the cards. Sibi appears on every slide of both carousels and touches the slide itself: taps the stats, pushes the +500, sits on the 32, salts the "g", magnifies the nutrition panel, picks food off the shopping pages, ticks the meal plan and swings off the SAVE bookmark. Each slide is a seamless 6-second loop.

| Slide | What Sibi does |
|---|---|
| A1 | Shocked by the receipt, stretches to tap YOUR HEALTH, points to Swipe |
| A2 | Taps the 55%, hands on cheeks, sweats, crosses arms |
| A3 | Pokes the +500 and it grows, then pushes it back |
| A4 | Sits on the 32 counting fingers, runs out, flops back |
| A5 | Salts the "g", hides the shaker, whistles, blows the salt away |
| A6 | Takes the hat off for 1.89M, then points to the good news on the next slide |
| A7 | Sniffs both dishes (hearts), taps each photo, double thumbs up |
| A8 | Knocks on the book, ta-da, hugs it |
| A9 | Pulls the bookmark, taps SAVE, mimes saving, waves |
| B1 | Peeks from behind the book, waves, points at "Nothing hidden.", knocks a page |
| B2 | Hops across the dishes with a mid-air flip |
| B3 | Taps "step", dives into a pot and stirs, points at the steps |
| B4 | A magnifying glass that really magnifies the nutrition panel |
| B5 | Flips a coin, taps the budget swap, the coin bonks the hat |
| B6 | Picks an egg, bread and a leaf off the guide pages into a basket |
| B7 | Sits on the corner ticking the week, celebrates, erases |
| B8 | Full spin (front, side and back), ta-da, hugs the book |
| B9 | Swings off the bookmark, lands, taps SAVE |

Files:
- `out/anim/A01.mp4` to `B09.mp4`: 1080x1350, 30 fps, 6 s loops, H.264, no audio.
- `out/anim/preview_*.mp4`: each carousel played through once, for review.
- `out/anim_stills/`: one frame per slide plus `overview.jpg`.

Posting: Instagram and TikTok carousels accept video slides. Upload the 9 MP4s of one carousel in order, the same way you would the JPGs. You can also mix them, for example animated cover and CTA with still slides in between. Choose music in the app if you want sound.

Rebuild the animation (after the slides): `NODE_PATH=/opt/node-tools/node_modules node anim/render.cjs video` (or `contact`, `stills`, `at A04 --t 1.5`). The character rig is `anim/sibi.js`, and the choreography for each slide is `anim/scenes.js`.
