import {continueRender, delayRender, staticFile} from 'remotion';
import TL from './timeline.json';

// InterLink brand, from interlinklabs.ai and the app: violet #6962F1 / #4E46DD, lilac #D6B8F8, ink #0E121B; ITLG gold.
export const C = {
  violet: '#6962F1', violet2: '#8B85FF', indigo: '#4E46DD', lilac: '#D6B8F8', ink: '#0E121B', night: '#07061A', white: '#FFFFFF',
  mute: 'rgba(255,255,255,.74)', gold: '#FFC94A', gold2: '#FFE7A3', goldDeep: '#E59A1A', cyan: '#46E0FF', magenta: '#FF5BD8', blue: '#3B6BFF',
  green: '#2FD67B', red: '#FF4B5C', orange: '#FF8A3D',
  // the app's light UI
  ui: '#0E121B', ui2: '#525866', ui3: '#99A0AE', line: '#EEF0F4', bg: '#F6F6FA',
  // X dark UI
  xbg: '#000000', xtext: '#E7E9EA', xmute: '#71767B', xline: '#2F3336', xblue: '#1D9BF0', xgold: '#E2B719',
};
export const FONT = 'Inter Display';
export const W = 1080, H = 1920, FPS = 30;
export const DUR = TL.dur;
type V = {at: number; seg: number[][]};
export const SC = TL.scenes as unknown as Record<string, [number, number]>;
export const VO = TL.vo as Record<string, V>;
export const BAR = TL.bar;
export const HIT = TL.music.hits as Record<string, number>;
// start / end of sentence i of a voice-over line, in film seconds
export const S = (k: string, i = 0) => VO[k].at + VO[k].seg[i][0];
export const E = (k: string, i = 0) => VO[k].at + VO[k].seg[i][1];

let resolveFonts: () => void;
export const fontsReady = new Promise<void>((r) => (resolveFonts = r));
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const faces = [['Regular', 400], ['Medium', 500], ['SemiBold', 600], ['Bold', 700]].map(([n, w]) =>
    new FontFace(FONT, `url(${staticFile(`fonts/InterDisplay-${n}.ttf`)})`, {weight: String(w)}));
  Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff)))).then(() => { resolveFonts(); continueRender(h); });
}
