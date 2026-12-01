import {continueRender, delayRender, staticFile} from 'remotion';

// Fonts: Poppins (ibomair.com's own font), IBM Plex Mono for the departures board, Libre Baskerville for the documentary captions.
export const SANS = 'Poppins';
export const MONO = 'IBM Plex Mono';
export const SERIF = 'Libre Baskerville';
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const faces = [
    ...[400, 500, 600, 700, 800].map((w) => new FontFace(SANS, `url(${staticFile(`fonts/poppins-latin-${w}-normal.woff2`)})`, {weight: String(w)})),
    ...[500, 600].map((w) => new FontFace(MONO, `url(${staticFile(`fonts/ibm-plex-mono-latin-${w}-normal.woff2`)})`, {weight: String(w)})),
    new FontFace(SERIF, `url(${staticFile('fonts/baskerville-400.woff2')})`, {weight: '400'}),
    new FontFace(SERIF, `url(${staticFile('fonts/baskerville-400i.woff2')})`, {weight: '400', style: 'italic'}),
  ];
  Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h));
}

// Ibom Air colours measured from ibomair.com (logo orange rgb(241,112,18), logo green rgb(0,83,55))
export const C = {
  orange: '#F17012', orange2: '#D95F08', green: '#005337', green2: '#003826', night: '#03140E',
  cream: '#FFF6EC', white: '#FFFFFF', ink: '#121212', board: '#0B0B0C', flap: '#1A1A1C', amber: '#FFB000',
  deep: '#005337', // fx kit
};
export const W = 1080, H = 1920, FPS = 30, DUR = 60;
export const sec = (s: number) => Math.round(s * FPS);
// music beat grid: 110 BPM, downbeat at 18.92 s (the takeoff)
export const B = 0.5455, T0 = 18.92;
export const beat = (n: number) => +(T0 + n * B).toFixed(2);
export const SCENES = {
  board: [0, 10.6],
  flight: [10.5, beat(0)],
  proof: [beat(0), beat(16)],
  scale: [beat(16), beat(46)],
  exp: [beat(46), beat(62)],
  end: [beat(62), beat(71)],
  credit: [beat(71), 60],
} as const;
// Uyo on the same projection as NG_CITIES (lon 7.93 E, lat 5.04 N)
export const UYO: [number, number] = [440.8, 742.5];
