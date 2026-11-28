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

// 12 cuts, 600 frames = 20.00 s at 120 BPM (one beat = 15 frames)
export const CUTS: [number, number][] = [
  [0, 45], [45, 75], [75, 150], [150, 195], [195, 240], [240, 270],
  [270, 300], [300, 375], [375, 420], [420, 450], [450, 510], [510, 600],
];
