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

// 13 cuts, 690 frames = 23.00 s, locked to the music's beat grid (104 BPM, beat = 17.31 frames;
// track starts 2.8 s in, so its first big build lands on the 6.5 s product drop)
export const CUTS: [number, number][] = [
  [0, 39], [39, 74], [74, 160], [160, 195], [195, 247], [247, 282], [282, 316],
  [316, 385], [385, 455], [455, 489], [489, 558], [558, 628], [628, 690],
];
export const BEAT = 30 * 60 / 104;
