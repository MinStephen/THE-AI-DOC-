# Critique log: InterLink — The Human Network

Scored on contact sheets (one frame per beat), phone pages and motion strips, for 16x9 and 9x16.

## Round 0 (first full build, before any fixes)

| hook | read | motion | variety | brand | sync | min |
|  7   |  6   |   5    |    7    |   9   |  7   |  5  |

Worst three:
1. Beats 8, 16, 24, 32, 40, 48, 56, 64, 72–88 (every 4), 96, 104–116 (every 4), 120, both formats.
   - Problem: every section change opens on an empty frame. Entrances started on the downbeat and the old content had already left.
   - Why it hurts: the cut lands on nothing, so about 18 dead frames break the rhythm.
   - Fix: lead every entrance by 0.3–0.45 beats:
     - strip panels;
     - sector text and cards, with `tb = sb - 0.3`;
     - facts;
     - the end card at 119.7;
     - the squircle at 7.6;
     - the $ITLG burst at 95.7;
     - the globe growing from 63.55;
     - the strip drawn from 15.8, inside the purple of the push-through.
2. Beats 0–7, 16x9.
   - Problem: the counter labels sit on the clip edge of the rolling digits, so the spinning digits brush the label baseline.
   - Fix: place each label at `ny - size - 30`.
3. Beats 68–92, 9x16.
   - Problem: the node→card arc runs straight down through the sector name and its line.
   - Fix: in portrait, put the card between the globe and the text (`cardY 960`, text from 1250). Bend the arc out to the right.

Also fixed in this round:
- The `rise()` exit left descender tips hanging at the top of the mask (beat 63).
- Mono subs went from 32 to 36/38 px.
- The 9x16 tagline breaks as "Human Network / in the Age of AI", with no orphaned "of AI".
- The landscape $ITLG label no longer slides through the word while the word shrinks.

## Round 1

| hook | read | motion | variety | brand | sync | min |
|  7   |  7   |   8    |    7    |   9   |  8   |  7  |

Evidence:
- **Hook:** frame 0 already has digits spinning and the network drawing. But the right 55% of the 16x9 frame is faint dots for 3.7 s.
- **Read:** headlines and subs read on the phone pages. These do not:
  - "BLOCK 0X" (22 px);
  - "INTERLINK DAPP" (22 px);
  - the thread counter "0X / 06" (22 px);
  - the NIST caption (28 px);
  - the disclaimer (22 px).
- **Motion:** springs, overshoot and masked rises throughout. The whips show both panels with blur (t_whip). Every cut now opens on the new image.
- **Variety:** Verify, Mine and Wallet (beats 16–40) are three consecutive "headline left, phone right" panels with a static camera.
- **Brand:** InterDisplay and Geist Mono from the site, #6962F1 on #0E121B / #F6F6F5. Every screen is a real interlinklabs.ai render.
- **Sync:** 59/81 hits within 20 ms, median 3.9 ms. The outliers are soft-attack whooshes and coins (token card +67 ms), not misplaced hits. Master is -14.0 LUFS, -1.3 dBTP.

Worst three (most damaging first):
1. **Beats 32–40, both formats: the Wallet panel repeats the Verify/Mine layout with a locked-off card.**
   - Why it hurts: the third identical composition in a row reads as a template and slows the middle of the strip.
   - Fix: in `pWallet`, from beat 36.2 to 38.6, push the camera in log space toward the InterLink Genesis Token row, using the image→canvas mapper. Scale about 2.1× in 16x9 and 1.8× in 9x16. The ITLG ring and pill land at full size, so the shot evolves and plants $ITLG large.
2. **Beats 0–8, 16x9: the right half of the hook is dead.**
   - Why it hurts: the first 2 s must stop a thumb, and the counters alone leave most of the frame empty.
   - Fix: in `hook()`, each landing (beats 2, 5 and 6.5) sends a wavefront through the dot network from the number's right edge, at about 2200 px per beat. Dots inside the front grow ×2.2 and turn white; links inside it brighten to 0.8.
3. **Beats 16–64 and 68–92, phone pages: the small mono is unreadable.**
   - Why it hurts: half the labels vanish at phone size.
   - Fix:
     - "BLOCK 0X" goes to 26 px.
     - App-card names go to 44/34 px and their "INTERLINK DAPP" tag to 26/24 px.
     - The NIST caption goes to 30/32 px.
     - The disclaimer goes to 26 px.
     - Drop the "0X / 06" thread text: the panel label already numbers each panel, and the text was a de facto corner label.

Checks failed: none hard. "Corner labels" is borderline because of the thread counter; it is removed in round 2.
Verdict: ANOTHER ROUND

## Round 2

| hook | read | motion | variety | brand | sync | min |
|  8   |  8   |   8    |    7    |   9   |  8   |  7  |

Evidence:
- **Hook:** each landing (beats 2, 5, 6.5) now sends a wavefront of lit people and links across the frame, so the right half is alive from about 0.95 s (r2_hook).
- **Read:** BLOCK labels, DApp names and tags, the NIST caption and the disclaimer are all up a size and read on the phone pages. The thread counter is gone.
- **Motion:** the Genesis Token row lifts out of the real wallet screen, overshoots, then gets ringed (r2_wallet). The scale runs in log space.
- **Variety:** the wallet panel now has its own move. But beats 58.6–62 (16x9 and 9x16) hold a finished icon grid for 3.3 s with only a 6 px bob, the longest gap in the film.
- **Brand:** unchanged; real UI only.
- **Sync:** 58/82 hits within 20 ms, median 4.6 ms. The misses are whooshes (which by design peak on the hit) and coin scatters.

Worst three (most damaging first):
1. **Beats 58.6–62, both formats: the DApp grid sits finished for 3.3 s before collapsing.**
   - Fix: in `pEco`, on beat 60 the icons link into a network. Grid edges draw one by one (15 edges, 0.06 beat stagger, `outCubic`), then a pulse runs the middle row. The links fade at 61.9 as the collapse starts. Add a 'type' tick hit on beat 60.
2. **Beat 108–110, 9x16: "N CHARACTERS" under the address is 24 px.**
   - Fix: 28 px.
3. **Beats 68–92 (both formats): six sectors in one template.**
   - Accepted. The repetition is the rhythm of the act. Each beat changes the globe's view, the node and the card type: screen, app card or map. So the template carries the "many sectors, one network" idea rather than fighting it.

Checks failed: none. Longest gap was beats 58.6–62 (3.3 s); fixed in round 3.
Verdict: ANOTHER ROUND

## Round 3

| hook | read | motion | variety | brand | sync | min |
|  8   |  8   |   8    |    8    |   9   |  9   |  8  |

Evidence:
- **Hook:** frame 0 opens with spinning digits and the network drawing. Waves on beats 2, 5 and 6.5 light the whole frame.
- **Read:** every word reads on phone_p1–4 and phone_9x16_p1–4, and everything sits inside the safe areas. Two changes this round:
  - "N CHARACTERS" is now 28 px.
  - The 9x16 $ITLG facts moved down (`headY` 560→700, visual at 960, burn number at 900), so the act fills the portrait frame instead of its top third.
- **Motion:** every cut opens on its new image. The whips pan with both panels on screen. Zooms and the row lift scale in log space. The DApp grid now links up on beat 60, edge by edge, then collapses into the globe.
- **Variety:** about 2 s per beat block. Act colours run ink → purple → paper/ink alternation → globe → purple-ink gradient → paper. Shot types: counters, logo build, push-through, whip strip, row lift, globe with arcs, slot number, address→name morph, chips, logo tiles, end card.
- **Brand:** brand.json colours, the site's own InterDisplay and Geist Mono, the brand's own copy, and real interlinklabs.ai renders only.
- **Sync:**
  - 75/83 hits are within 20 ms of an onset, median 3.3 ms. The off-grid accents (icon waves, chips, sector cards, lift, recap) moved onto sixteenths.
  - The remaining misses are a whoosh under the $ITLG riser and onset-merging near kicks.
  - Master is -14.0 LUFS / -1.3 dBTP. The 92–96 break drops to -22.6 dB mean before the $ITLG impact.

Worst three (most damaging first; none blocking):
1. **Beats 68–92: the sector template repeats six times.**
   - Accepted as the act's rhythm. Next step if there is budget: give one sector, such as Capital markets, a different move, for example the trade screen pushing to full frame for one beat.
2. **Beat 96.75: the token-card whoosh is buried under the riser.**
   - Fix if revisited: give it 0.3 gain, or drop it. The impact already carries the beat.
3. **Beats 120–128: the end card is static after 123.**
   - 2.3 s is enough to read the URL twice. A slow 2% push on the lockup would keep it alive.

Checks: all pass. No banned defaults, and no corner labels now that the thread counter is gone. The longest gap without a new event is now under 3 s, at beats 53–55.5 (chain hold). No blank cuts; the one full-colour frame is the push-through at beat 16, which is structural. One accent colour. 9x16 is laid out for its shape. The end card holds for 2.3 s after the URL types. The film follows the shot list; the deviations are improvements:
- the row lift;
- the DApp network;
- app cards instead of bare icons.

Verdict: READY
