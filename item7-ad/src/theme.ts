import {continueRender, delayRender, staticFile} from 'remotion';

// Fonts: Eras Demi ITC (item7go.com's own brand font), Poppins (site body), Libre Baskerville + Special Elite for the documentary.
export const ERAS = 'Eras Demi';
export const SANS = 'Poppins';
export const SERIF = 'Libre Baskerville';
export const TYPE = 'Special Elite';
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const faces = [
    new FontFace(ERAS, `url(${staticFile('fonts/erasdemi.ttf')})`, {weight: '400'}),
    ...[500, 600, 700].map((w) => new FontFace(SANS, `url(${staticFile(`fonts/poppins-latin-${w}-normal.woff2`)})`, {weight: String(w)})),
    new FontFace(SERIF, `url(${staticFile('fonts/baskerville-400.woff2')})`, {weight: '400'}),
    new FontFace(SERIF, `url(${staticFile('fonts/baskerville-400i.woff2')})`, {weight: '400', style: 'italic'}),
    new FontFace(SERIF, `url(${staticFile('fonts/baskerville-700.woff2')})`, {weight: '700'}),
    new FontFace(TYPE, `url(${staticFile('fonts/typewriter.woff2')})`, {weight: '400'}),
  ];
  Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h));
}

// Item7go colours from item7go.com (logo red #FF011A, the yellow 7, black site) + documentary paper palette
export const C = {
  red: '#FF011A', red2: '#C4000F', yellow: '#FFD500', black: '#0A0A0A', coal: '#141010', white: '#FFFFFF',
  paper: '#ECE3CF', ink: '#1C1A16', marker: '#D33A2C', hi: '#FFD84A',
  amber: '#FFD500', deep: '#0A0A0A', // fx kit
};
export const W = 1080, H = 1920, FPS = 30, DUR = 58.5;
export const sec = (s: number) => Math.round(s * FPS);
// brand beat grid: "Sweet On Me" 129.2 BPM, first downbeat placed at 31.62 s
export const BP = 0.4644, B0 = 31.62;
export const bb = (n: number) => +(B0 + n * BP).toFixed(3);
export const DROP = 19.19; // documentary track's trailer drop
export const SCENES = {
  vox: [0, 31.85],
  feed: [31.6, bb(4)],
  rsg: [bb(4), bb(10)],
  how: [bb(10), bb(25)],
  ready: [bb(25), bb(33)],
  menu: [bb(33), bb(42)],
  end: [bb(42), bb(52)],
  credit: [bb(52), 58.5],
} as const;
export const ILORIN: [number, number] = [156.2, 449.4];
