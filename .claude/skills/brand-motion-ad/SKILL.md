---
name: brand-motion-ad
description: Make a premium, readable 9:16 motion-graphics ad (Reels/TikTok/Shorts) for a real brand or app in Remotion, in Stephen Wisdom's house style. Covers researching the brand's site and founder on X, taking the logo/colours/fonts/screens from the brand itself, licensed music (CC0) with every sound effect locked to the beat, a closing STEPHEN WISDOM / Full Stack Digital Creative credit card with his photo, and crisp, readable delivery (slow, held cards). Use when asked for an ad, promo, commercial, brand film or motion video for a company, app, bank, fintech or crypto product, e.g. "make an ad for <brand>", "visit <site> and make something", "create something similar for <brand>", "add the founder / research <name> on X", "make it slower / more readable", "put my photo at the end", "the sound should be in sync".
---

# Brand motion ad (Stephen Wisdom house style)

Worked examples live in this repo: `phoenix-ad/` (15 s, bank, 13 cuts) and `bread-ad/` (crypto app, founder story, CC0 track, creator credit). Copy `bread-ad/` as the starting point: it is the most complete. `templates/bread-readable/` is a frozen copy of its approved readable cut (theme, scenes, root, score) — the reference version the client signed off on. `templates/` holds the effects kit (`fx.tsx`), the stills script and the Remotion config.

## The house style
- 9:16, 1080x1920, 30 fps, H.264 + AAC, exact duration (trim the container: `-c:v copy -af atrim=0:D -t D`).
- Flat brand colour fields, fine grid, concentric rings, corner ticks, speed lines, particle bursts, hard cuts on the beat, big kinetic type.
- Story arc: hook question -> choice -> founder/credibility -> what's new -> each product (headline + the brand's own one-line description + its icon) -> the real app flow in a phone -> rapid-fire benefits -> proof moment (tick, "Payment Received") -> hero logo -> end card (logo, tagline, button, URL, handle) -> creator credit card.
- Closing credit card: user's photo in a glowing ring, NAME in caps (letters rise one by one), thin rule, ROLE TAG in spaced caps underneath, fade to black. Ask which photo; use it at native size.

## Approved reference: Swap with Bread, readable cut (44.4 s)
- 13 cuts on a 104 BPM grid. Beats per cut: hook 6, tabs 4, founder quote 8, new chapter 5, 3 products x 5, phone flow 12 (4 steps x 3), benefits 8 (4 statements x 2), payment 3, hero 5, end card 6, credit 5 = 77 beats.
- `theme.ts` builds CUTS from `CUT_BEATS`; scenes run on `frame / SPEED` (SPEED 1.4) with internal hits written as beats (`EB`).
- `score.py` builds every cue with `T(cut, beats, effFrames)` from the same table, so picture and sound can never drift. Retime by editing CUT_BEATS only, in both files.
- Music: "Kemet | Afro Instrumental" (Freesound 788623, CC0), started where its big build hits the first product card.
- The client asked for this pacing: start new ads at this pace rather than the 15 s "fast" one.

## Readability (the client asked for this explicitly)
- Pace like broadcast social ads: **one idea per card, readable twice before it leaves.** Hold time >= 0.35 s per word + 1 s; never < 1.5 s for a card with a sentence.
- Entrances 0.3-0.45 s (springs with damping ~20+), then HOLD still. Motion happens on entry and exit, not while reading.
- Stagger kinetic words ~0.12-0.15 s apart; highlight 2-4 key words in the accent colour.
- Barrage words: one per 2 beats at ~100-110 BPM (about 1.1 s each), not one per beat.
- In Remotion, slow a whole scene without rewriting it with an effective frame `f = frame / SPEED` (SPEED 1.3-1.5), then give each cut a longer duration so the extra time becomes HOLD. Retime any internal hit list to beats.
- Text never runs past x 90-990; headline sizes 110-190 px; body 40-46 px; nothing important below y 1580 (platform UI).
- End card must hold completely still >= 1.2 s; credit card >= 1.5 s.

## Crisp and clean
- Never upscale a bitmap: show photos/screens at <= native pixel size (a 400 px photo is shown at 400 px). Animate scale only below 1.
- Prefer the brand's SVGs (logo, icons) over bitmaps; extract SVG/fonts from the live site.
- Load fonts locally (`FontFace` + `staticFile`, delayRender until loaded). Chromium here can't reach Google Fonts.
- Final render: `--crf 14 --jpeg-quality 100`; verify by grabbing a frame from the encoded MP4.

## Research (before any design)
1. Probe hosts in one command (brand site, x.com, api.fxtwitter.com, pbs.twimg.com, api.openverse.org, cdn.freesound.org). If blocked, add them with update_environment (one sentence of why first).
2. SPA sites: render with Playwright (`require('playwright')`, `chromium.launch()`); dump `document.body.innerText`, click through onboarding tours (they are demo data: great real screens, no personal info), screenshot at 390x844 @2x, list image/font responses, pull CSS colours and @font-face URLs.
3. People on X: `https://api.fxtwitter.com/<handle>` (profile) and `/<handle>/status/<id>` (post text). x.com itself won't render. Use WebSearch to verify roles.
4. **Verify titles before putting them on screen.** (Sir Mapy founded SMC DAO, which acquired Bread; he is "Founder, SMC DAO", not Bread's founder.) Tell the user when the brief and the facts differ, and use the accurate wording.
5. Write `docs/copy.md`: lines used (brand's or founder's own words) with sources, assets and their origin.

## Sound
- Music: real, licensed tracks only. Freesound CC0 search works without an API key:
  `https://freesound.org/search/?q=<q>&f=license:%22Creative+Commons+0%22`, then the sound page for the `cdn.freesound.org/previews/...-hq.mp3`. Openverse (`api.openverse.org/v1/audio/?license=cc0`) throttles after ~10 calls. Never rip songs from TikTok/IG/YouTube (copyright strikes, muted ads).
- Profile the track (rms per 0.5 s + onset autocorrelation for BPM and phase). Pick the start offset so a big hit lands on the product drop, then put every cut on the track's beat grid.
- Effects: CC0 Freesound recordings (whooshes, clicks, pops, cash register, chime) placed with peak alignment; synth sub/kick impacts for slams. Every cue is computed from the same frame table as the picture so it stays in sync after retiming.
- Dip the music ~4 dB under quotes; loudnorm to -14 LUFS, TP -1.
- You cannot listen: say so.

## Environment traps (all hit)
| Trap | Fix |
|---|---|
| Remotion tries to download Chrome (remotion.media blocked) | `browserExecutable: /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` in config and in `selectComposition`/`renderStill`; GL `swangle` |
| Fonts time out | local font files + FontFace, not @remotion/google-fonts |
| WebFetch subagent says host unreachable | read it yourself with curl/Playwright |
| Logo only in a screen recording | key it out of several averaged frames, smooth edges, keep exact brand colour; ask for the SVG |
| Text overflow at slam start | fine; check the settled frame, auto-size long words |
| Container 15.019 s | re-mux with atrim + -t |
| git push 403 | user reconnects GitHub at claude.ai/connect-github; keep committing |

## Process
Plan + beat map -> stills per cut (contact sheet) -> fix the worst three -> full render -> QA (duration, frame count, cuts via `select='gt(scene,0.25)'`, luminance flashes <= 3/s, safe area, spelling, sync) -> deliver MP4 + notes.
