import {continueRender, delayRender, staticFile} from 'remotion';
import TL from './timeline.json';

// Take Lead Africa colours, taken from the logo: navy Africa, blue Madagascar, and the three figures
// (sky = Discover, orange = Grow, yellow = Lead). The board world adds cork, manila and red string.
export const C = {
  navy: '#1c3f66', navyDeep: '#0b1a2e', night: '#07111f', mada: '#2f7fc1', africaLit: '#1f4f86',
  yellow: '#eec21c', orange: '#e07b26', sky: '#48a9c0', cream: '#f5efe2', mute: 'rgba(245,239,226,.74)',
  ink: '#1d1a16', red: '#b8222a', manila: '#d9bf86', gold: '#f2c14e',
};
export const SANS = 'Montserrat', TYPE = 'Special Elite', HAND = 'Permanent Marker';
export const W = 1080, H = 1920, FPS = 30;
export const DUR = TL.dur;
export type SceneKey = keyof typeof TL.scenes;
export const SC = TL.scenes as Record<SceneKey, [number, number]>;
export const VO = TL.vo as Record<string, number>;
export const CUE = TL.cue;
export const BEAT = TL.beat;
export const HITS = TL.logoHits as number[];

if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const faces = [
    ...[500, 600, 700, 800, 900].map((w) => new FontFace(SANS, `url(${staticFile(`fonts/montserrat-latin-${w}-normal.woff2`)})`, {weight: String(w)})),
    new FontFace(TYPE, `url(${staticFile('fonts/special-elite-latin-400-normal.woff2')})`),
    new FontFace(HAND, `url(${staticFile('fonts/permanent-marker-latin-400-normal.woff2')})`),
  ];
  Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h));
}
import WORDS from './vo_words.json';
// film time of word i of a voiceover line (start of the word)
export const wt = (line: string, i: number) => VO[line] + (WORDS as unknown as Record<string, [string, number, number][]>)[line][i][1];
