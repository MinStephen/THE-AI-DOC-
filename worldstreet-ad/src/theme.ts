import {continueRender, delayRender, staticFile} from 'remotion';
import TL from './timeline.json';

// WorldStreet brand, taken from worldstreetgold.com: logo gold #FFC21F, night #0C0A09, cream #F6F3EC, Manrope.
export const C = {
  gold: '#FFC21F', gold2: '#FFD66B', goldDeep: '#E89B0C', night: '#0C0A09', cream: '#F6F3EC', mute: 'rgba(246,243,236,.72)',
  teal: '#7BC6CE', violet: '#B79CFF', rose: '#FF5D73', green: '#5BE49B', orange: '#FF9F43', blue: '#2F6BFF', magenta: '#FF4FD8',
};
export const FONT = 'Manrope';
export const W = 1080, H = 1920, FPS = 30;
export const DUR = TL.dur;
export const sec = (s: number) => Math.round(s * FPS);
export type SceneKey = keyof typeof TL.scenes;
export const SC = TL.scenes as Record<SceneKey, [number, number]>;
export const VO = TL.vo as Record<string, number>;

let resolveFonts: () => void;
export const fontsReady = new Promise<void>((r) => (resolveFonts = r));
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const faces = [500, 600, 700, 800].map((w) => new FontFace(FONT, `url(${staticFile(`fonts/manrope-latin-${w}-normal.woff2`)})`, {weight: String(w)}));
  Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff)))).then(() => { resolveFonts(); continueRender(h); });
}
