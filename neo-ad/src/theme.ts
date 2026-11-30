import {continueRender, delayRender, staticFile} from 'remotion';

// NeoStore's own fonts (served by neostore.ng): Space Grotesk (headlines), Hanken Grotesk (body), and their naira glyph.
export const HEAD = 'Space Grotesk';
export const BODY = 'Hanken Grotesk';
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const faces = [
    new FontFace('neoNaira', `url(${staticFile('fonts/naira.woff2')})`, {weight: '300 700', unicodeRange: 'U+20A6'}),
    new FontFace(HEAD, `url(${staticFile('fonts/space-grotesk.woff2')})`, {weight: '300 700'}),
    new FontFace(BODY, `url(${staticFile('fonts/hanken-grotesk.woff2')})`, {weight: '100 900'}),
  ];
  Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h));
}

// colours measured from neostore.ng (theme-color #1a6fff, navy header) and the NEO logo (#0476FF)
export const C = {
  blue: '#1A6FFF',
  logo: '#0476FF',
  navy: '#0A1747',
  navy2: '#13246B',
  ice: '#EEF4FF',
  white: '#FFFFFF',
  ink: '#0B1230',
  red: '#FF3B4E',
  green: '#16C47F',
  amber: '#FFC83D', // accent (also used by fx particles)
  deep: '#0A1747', // used by fx
};
export const W = 1080, H = 1920, FPS = 30, DUR = 45;
export const sec = (s: number) => Math.round(s * FPS);

// scene table (seconds) — locked to the music grid (104 BPM; the build hits at 7.5 s) and to the dialogue in scripts/audio.py
export const SCENES = {
  hook: [0, 7.5],
  browse: [7.5, 15.0],
  build: [15.0, 24.23],
  pay: [24.23, 29.42],
  relax: [29.42, 37.5],
  hero: [37.5, 43.3],
  credit: [43.3, 45.0],
} as const;
