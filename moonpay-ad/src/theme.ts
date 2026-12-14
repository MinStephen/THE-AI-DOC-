import {continueRender, delayRender, staticFile} from 'remotion';

// Fonts: Plus Jakarta Sans (OFL) for the brand half;
// Libre Baskerville + Special Elite (OFL) for the documentary half.
export const SANS = 'Plus Jakarta Sans';
export const SERIF = 'Libre Baskerville';
export const TYPE = 'Special Elite';
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const faces = [
    new FontFace(SANS, `url(${staticFile('fonts/jakarta-500.ttf')})`, {weight: '500'}),
    new FontFace(SANS, `url(${staticFile('fonts/jakarta-600.ttf')})`, {weight: '600'}),
    new FontFace(SANS, `url(${staticFile('fonts/jakarta-800.ttf')})`, {weight: '800'}),
    new FontFace(SERIF, `url(${staticFile('fonts/baskerville-400.woff2')})`, {weight: '400'}),
    new FontFace(SERIF, `url(${staticFile('fonts/baskerville-400i.woff2')})`, {weight: '400', style: 'italic'}),
    new FontFace(SERIF, `url(${staticFile('fonts/baskerville-700.woff2')})`, {weight: '700'}),
    new FontFace(TYPE, `url(${staticFile('fonts/typewriter.woff2')})`, {weight: '400'}),
  ];
  Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h));
}

// MoonPay purple sampled from the @moonpay avatar (#7715F4)
export const C = {
  purple: '#7715F4', deep: '#2A0A63', night: '#0E0620', lilac: '#EDE3FF', lilac2: '#D7C2FF',
  pink: '#F39BFF', magenta: '#C552F5', white: '#FFFFFF',
  btc: '#F7931A', eth: '#627EEA', solA: '#9945FF', solB: '#14F195',
  // documentary palette
  paper: '#ECE3CF', ink: '#1C1A16', red: '#D33A2C', hi: '#FFD84A',
  amber: '#F39BFF', // used by fx kit
};
export const W = 1080, H = 1920, FPS = 30, DUR = 57;
export const sec = (s: number) => Math.round(s * FPS);
// all times in seconds on the ad timeline; voice lines are placed at these times by scripts/audio.py
export const SCENES = {
  vox: [0, 38.9],
  burst: [38.3, 41.0],
  cats: [41.0, 45.6],
  app: [45.6, 48.2],
  steps: [48.2, 51.0],
  end: [51.0, 54.8],
  credit: [54.8, 57.0],
} as const;
