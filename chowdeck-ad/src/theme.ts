import {continueRender, delayRender, staticFile} from 'remotion';

// Fonts: Chowdeck's own Plus Jakarta Sans (from chowdeck.com) for the brand half;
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

// Chowdeck colours measured from chowdeck.com
export const C = {
  green: '#0C503C', green2: '#004C30', mint: '#02C27F', yellow: '#FFC501', cream: '#FFF4D4',
  lavender: '#DCD6F9', mintLight: '#CCF3E5', pink: '#FFB3CE', orange: '#FF884D', sky: '#99C8FF',
  white: '#FFFFFF',
  // documentary palette
  paper: '#ECE3CF', ink: '#1C1A16', red: '#D33A2C', hi: '#FFD84A',
  amber: '#FFC501', deep: '#0C503C', // used by fx kit
};
export const W = 1080, H = 1920, FPS = 30, DUR = 55;
export const sec = (s: number) => Math.round(s * FPS);
// narrator words land at src + 0.5 s; brand voice at src + 35.76 s (see scripts/audio.py)
export const SCENES = {
  vox: [0, 35.8],
  burst: [35.6, 37.4],
  cats: [37.4, 43.3],
  app: [43.3, 45.0],
  steps: [45.0, 49.0],
  end: [49.0, 53.0],
  credit: [53.0, 55.0],
} as const;
