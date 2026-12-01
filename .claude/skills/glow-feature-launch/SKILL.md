---
name: glow-feature-launch
description: Make a premium "glow horizon" feature-launch video for an app, fintech or crypto product in the style of fomo's "Perps referral rewards" launch (x.com/fomo/status/2125265927335985197) — dark navy space, a curved blue light horizon, lowercase blur-in type, a real app screen in a phone, a branded cursor token that taps things, live counters, UI cards that morph into each other, and a flat-blue logo end card. 16:9 1920x1080 (plus a 9:16 cut). Also covers analysing any reference video frame by frame (contact sheets, cuts, colours, tempo, onsets). Use when the user says "analyse this video frame by frame", "make it like the fomo video", "Apple-style feature launch", "product launch video for a new feature", "glow / gradient horizon", "smooth morph UI animation", or sends an X video link as a style reference.
---

# Glow feature launch (fomo-style) + frame-by-frame study

Reference studied: fomo, "Perps referral rewards are live on fomo" (24 Nov 2026, ~70K views, 381 likes). 20.05 s, 1920x1080, 30 fps, 600 frames, H.264 + AAC, -13.4 LUFS.
Full frame-by-frame notes: `reference/fomo-breakdown.md`. Analysis tool: `scripts/analyse.sh`.

## 0. Studying any reference video (do this first, every time)
`bash ~/.claude/skills/glow-feature-launch/scripts/analyse.sh <x.com status URL | file.mp4> <scratchpad>/ref`
- X links: fetched through `api.fxtwitter.com` (x.com itself won't render); the video comes from `video.twimg.com`. If either host is blocked, add it with update_environment first.
- Outputs: meta (size/fps/frames), scene cuts, contact sheets (every 4th frame, 30 per sheet, timestamp burned in), BPM, audio onsets, loudness.
- Read EVERY sheet, then pull full-res frames at the key moments (`ffmpeg -ss T -i v.mp4 -frames:v 1`) to read type, UI and colours; sample hex colours with PIL.
- Write the breakdown as a timeline table: time, what's on screen, the move, the transition into the next shot, the sound hit.
- You cannot hear the audio: report the measured tempo/onsets and say so.

## 1. The look
| Token | Value (sampled) |
|---|---|
| Space (bg) | `#0A0812` / `#05030F` near-black navy |
| Horizon blue | `#5D61A7` mid, `#444FBF` → `#6F79EE` → `#7F86ED` end-card gradient |
| Glow core | `#F4F4FC` near-white |
| Profit / loss | `#22D35E` green, `#F0402A` red tags |
| Type | lowercase geometric grotesk (General Sans / Satoshi / Inter Display), white, medium weight, ~64-72 px at 1080p, one line, centred |
| Wordmark | brand logo, white, centred, ~110 px tall |

**The glow horizon** (the signature): an ellipse of light, much wider than the frame (≈ 2.2x width), soft-blurred, sitting with its edge across the frame. Layers: white core → brand blue → transparent into the navy. It flips between "light from above" (white top, arc bulging down, the line of text sitting on the blue band, dark bottom) and "light from below" (dark top, blue rising from the bottom edge) between shots. In Remotion: two stacked `radial-gradient(ellipse 120% 60% at 50% Y%, #F4F4FC 0%, #6F79EE 35%, #2A2C7A 55%, transparent 75%)` layers over `#0A0812`, animate Y% and the ellipse size; add `filter: blur(40px)` on a bigger div for extra softness.

## 2. Structure (20 s, ~9 shots, one idea each)
| # | Time | Shot | Move |
|---|---|---|---|
| 1 | 0.00-1.40 | Light sweep → "perps referral rewards" | horizon sweeps up through a white-out (0.13 s), settles; title blurs in left→right per letter (0.4 s), holds |
| 2 | 1.47-2.33 | "now on" | words blur in separately (word gap closes), hold |
| 3 | 2.40-3.40 | "fomo" wordmark | white flash, horizon flips to below, logo holds with slow push-in, then blur-out |
| 4 | 3.47-4.70 | Phone: rewards screen | phone rises from bottom out of blur (0.25 s) → sharp; branded cursor token flies in from the left with a motion trail |
| 5 | 4.80-6.70 | Referral link pill "fomo.family/fomo ⇪" | cut to bright blue field; token glides to the share icon, taps (icon becomes a dot), pill squashes horizontally into a blue blur and dissolves |
| 6 | 6.80-8.45 | "refer users" + 8 avatars | avatars orbit on a tilted 3D ring around the word; near avatars bigger + defocused (depth of field) |
| 7 | 8.53-10.40 | Counter "203 referred" → "234 referred" | dark; number counts ~20/s with motion-blur zoom; avatars stack in to its right one by one |
| 8 | 10.40-13.40 | Live trade card → candlestick chart | last avatar stretches into a gradient pill that becomes the card "mark · Opened · 4x Long · BTC $65.7K"; chart grows from the left, price tag ticks green/red |
| 9 | 13.47-14.80 | "earn a portion of their fees" | horizon from below, words blur in one by one, hold |
| 10 | 14.93-18.25 | Phone: claim | phone rises again; token taps "Claim rewards"; total counts $1,623.45 → $4,925.70 while claimable counts down; new +$3,302.21 row slides into History |
| 11 | 18.40-20.05 | End card | flat blue gradient, white wordmark, slow push-in, hold 1.6 s |

Rules it follows: every shot holds still for ≥ 0.6 s after its entrance; entrances are blur + rise/scale (never a hard pop); there is no voiceover — 4 short lowercase lines carry the story; real UI only, with numbers that move.

## 3. Motion vocabulary (Remotion recipes)
- **Blur-in type**: per letter or per word, `opacity 0→1`, `filter: blur(18px)→0`, `translateY(12px)→0`, 0.35 s, stagger 0.015 s/letter or 0.12 s/word, ease `bezier(0.16,1,0.3,1)`. Exit: blur to 14 px + fade in 0.2 s.
- **Phone rise**: `translateY(260px)→0`, `scale(0.92)→1`, `blur(16px)→0` over 0.3 s; phone shown at ≤ native screenshot size (never upscale).
- **Cursor token**: the brand's app icon in a 56 px circle with a white rim; moves on a bezier path; trail = 4 copies behind it at 0.04 s delays with falling opacity; tap = scale 1→0.85→1 plus a ring pulse; the tapped button gets a 0.1 s brightness flash.
- **Morph**: element A squashes `scaleX→1.4, scaleY→0.3` + blur while element B grows from the same centre with the same colour; sell it with a shared gradient (`linear-gradient(90deg, #6F79EE, transparent)`).
- **3D avatar ring**: `angle = i/8*2π + t*0.6`; `x = cx + cos(a)*R`, `y = cy + sin(a)*R*0.45`; `scale = 0.7 + 0.5*(sin(a)+1)/2`; `blur = max(0, sin(a)-0.4)*8 px`.
- **Counters**: interpolate the value and render with tabular numerals (`font-variant-numeric: tabular-nums`) so digits don't jitter; add 4 px vertical motion blur while counting.
- **Candles**: generated OHLC (seeded random walk), drawn as SVG, revealed by a growing clip-rect from the left; dotted price line + a coloured tag that flips green/red with the last candle.
- **Cuts**: almost every shot change is a cut on a beat, softened by the blur entrance of the next shot. Two white-outs only (0.13 s and 2.40 s).

## 4. Sound
Measured: ~92 BPM groove, onsets about every 0.65 s, hits at the shot changes (2.41, 4.32/4.8, 6.55, 8.94, 10.38, 11.45, 13.56, 14.19, 16.74, 17.88, 19.3), -13.4 LUFS. Build it with a licensed CC0 lo-fi/house track at 90-95 BPM (Freesound CC0 search, see brand-motion-ad), put every cut on its beat grid, and add soft UI sounds: airy whoosh on light sweeps, a glassy click on each tap, a soft tick per counter step (thinned to ≤ 12/s), a riser into the end card. Duck nothing — there is no voice.

## 5. Build checklist
1. Research the brand (site, X via fxtwitter, app screens). Get the logo as SVG, the app font, and real screenshots (capture at 3x with Playwright if it's a web app).
2. Write the 4-line script (lowercase, ≤ 5 words each) + the shot table above with this brand's numbers.
3. Remotion 1920x1080 30 fps (and a 1080x1920 composition reusing the same scenes with a taller layout). Local fonts via FontFace. Browser executable + swangle as in brand-motion-ad.
4. Stills contact sheet → fix → render `--crf 14 --jpeg-quality 100` → trim container to exact duration → QA (frames, cuts, flashes ≤ 3/s, sync) → deliver.
5. End with the STEPHEN WISDOM / Full Stack Digital Creative credit card if the user wants it (house rule for his portfolio pieces).
6. Do not copy fomo's logo, UI or copy for another brand — reuse the grammar, not the assets.
