import {continueRender, delayRender, staticFile} from 'remotion';

export const HEAD = 'Tomato Grotesk';
export const BODY = 'DM Sans';

// load the brand's own fonts (served from swapwithbread.com) before any frame is captured
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const faces: [string, string, string][] = [
    [HEAD, '400', 'fonts/TomatoGrotesk-Regular-b6824892.otf'],
    [HEAD, '600', 'fonts/TomatoGrotesk-SemiBold-ee76755f.otf'],
    [HEAD, '800', 'fonts/TomatoGrotesk-Bold-7bfe7fb6.otf'],
    [BODY, '400', 'fonts/DMSans-Regular-8ffde09e.ttf'],
    [BODY, '500', 'fonts/DMSans-Medium-a2f8e60c.ttf'],
  ];
  Promise.all(
    faces.map(([fam, w, src]) => new FontFace(fam, `url(${staticFile(src)})`, {weight: w}).load().then((f) => document.fonts.add(f))),
  ).then(() => continueRender(h));
}

// colours measured from swapwithbread.com CSS and SVGs
export const C = {
  purple: '#7336FF', // primary (buttons, panels)
  violet: '#645DFF', // coin discs
  deep: '#1D0036', // ink / dark
  ink: '#1A0134', // wordmark
  mint: '#1DD195', // naira coin
  amber: '#FCB34A', // bitcoin coin
  white: '#FBFBFB',
  lilac: '#F1ECFF',
  grey: '#818181',
};

export const W = 1080, H = 1920, FPS = 30;
export const SAFE = {top: 250, bottom: 1580, left: 90, right: 960};

// Readable cut: every cut on the music's beat grid (104 BPM, 1 beat = 17.31 frames).
// Beats per cut: hook 6, tabs 4, founder 8, chapter 5, 3 products x 5, phone 12, benefits 8,
// payment 3, hero 5, end card 6, credit 5  -> 77 beats = 44.4 s.
export const BEAT = 30 * 60 / 104;
export const CUT_BEATS = [6, 4, 8, 5, 5, 5, 5, 12, 8, 3, 5, 6, 5];
const edges = CUT_BEATS.reduce<number[]>((a, b) => [...a, a[a.length - 1] + b], [0]).map((b) => Math.round(b * BEAT));
export const CUTS: [number, number][] = CUT_BEATS.map((_, i) => [edges[i], edges[i + 1]]);
export const TOTAL = edges[edges.length - 1];
// Scenes animate on an effective clock (frame / SPEED): entrances ~1.4x slower and smoother,
// and the longer cut durations become still, readable holds.
export const SPEED = 1.4;
