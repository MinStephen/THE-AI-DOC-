import {continueRender, delayRender, staticFile} from 'remotion';

// Font: MarkOT, itel-life.com's own brand font.
export const MARK = 'MarkOT';
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const faces = [
    new FontFace(MARK, `url(${staticFile('fonts/markot.otf')})`, {weight: '400'}),
    new FontFace(MARK, `url(${staticFile('fonts/markot-bold.otf')})`, {weight: '700'}),
  ];
  Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h));
}

// itel red from the logo (#FF073C); night navy for the blackout; warm morning from itel's own photography.
export const C = {
  red: '#FF073C', red2: '#E21D2A', white: '#FFFFFF', ink: '#14161C', night: '#060A18', night2: '#0D1530',
  warm: '#F3E2CF', warm2: '#E8CDB0', glass: 'rgba(255,255,255,0.12)', edge: 'rgba(255,255,255,0.38)',
  amber: '#FF073C', deep: '#060A18', // fx kit
};
export const W = 1080, H = 1920, FPS = 30, DUR = 57;
export const sec = (s: number) => Math.round(s * FPS);
// music: "Cosmic Glow" (Andrewkn, CC0) starts at track 31.95 s so its drum entry (40.95) lands at 9.0 s; 92.3 BPM
export const P = 0.6501, G0 = 9.0;
export const g = (n: number) => +(G0 + n * P).toFixed(3);
export const SCENES = {
  night: [0, g(0)],
  reveal: [g(0), g(8)],
  feat: [g(8), g(56)],
  morning: [g(56), g(62)],
  end: [g(62), g(70)],
  credit: [g(70), 57],
} as const;
