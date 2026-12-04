# Stephen Wisdom — portfolio site

Hand-built static site: HTML, CSS and JS, no build step. GSAP 3.15 + ScrollTrigger and Lenis 1.3 are self-hosted in `assets/js/vendor`, and the fonts are self-hosted in `assets/fonts`.

## Deploy on Vercel
1. Push this repo to GitHub, then go to vercel.com → **Add New → Project** and import the repo.
2. Set **Root Directory** to `portfolio-site`. Framework preset: **Other**. Leave the build command empty and the output directory as `.`.
3. Deploy. `vercel.json` adds long-term caching for `/assets` and security headers.
4. Optional: add your custom domain under Project → Settings → Domains.

Or use the CLI from this folder: `npx vercel` (first time), then `npx vercel --prod`.

## Editing content
- **Projects:** the `PROJECTS` array at the top of `assets/js/main.js` (brand, title, length, colour, idea, what you made). Each project needs `assets/video/<id>.mp4` and `assets/img/posters/<id>.jpg`.
- **Intro grid frames:** `assets/img/frames/f1.jpg` … `f9.jpg` (720×1280 stills from the ads).
- **Contact:** WhatsApp number, email and X id live in `main.js` (`WA`, `MAIL`, `X_ID`) and in `index.html`.
- **Text:** everything else is plain HTML in `index.html`.

## How things work
- **Intro:** a padlock and key. Tap the lock (or drag the key in on desktop), the key turns, the shackle pops, then a 3×3 grid flashes nine frames from the ads tile by tile and cuts away to the homepage. It shows on the first visit only (localStorage `sw-gate-v1`), has a skip button and a sound toggle, and the sound is synthesised with WebAudio, so there are no audio files. "Replay intro" in the footer, or `?intro=1`, shows it again.
- **Themes:** Noir (default) and Ivory, switched with a circular View Transition from the toggle. The choice is remembered. All neutrals are tinted warm, so black, white and gold read as one family.
- **Nav:** a full-width bar that condenses into a floating glass pill after 60px of scroll. It hides when scrolling down quickly and returns on scroll up.
- **Work:** on desktop, a sticky phone screen plays the project whose row is in the middle of the viewport, and the row title shifts on hover. On mobile, each row has its own muted preview that plays only while visible. Clicking a project opens a full-screen case view with the full video and sound.
- **Start a project:** four short steps (what you need, when plus an optional budget, who you are, then send). The message is pre-written and opens in WhatsApp, email or an X DM.
- **Accessibility:** keyboard focus styles, Escape closes overlays, and `prefers-reduced-motion` turns off the motion.

## Videos
Web versions encoded from the master renders: H.264 High, full 1080×1920, CRF 23 (`-tune grain` for the paper-texture ads), AAC 160k, `+faststart`. They are visually identical to the masters at 12–15 MB each. If Vercel ever complains about deployment size, move `assets/video` to a CDN (Cloudflare R2, Bunny) and change the paths in `main.js`.

## Credits
Fonts: Instrument Serif, Instrument Sans, JetBrains Mono (SIL OFL). The ads are concept work; the brand names and marks belong to their owners (stated in the footer).
