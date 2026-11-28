import './theme.fonts';
import {continueRender, delayRender} from 'remotion';

export const POPPINS = 'Poppins';
export const INTER = 'Inter';
export const SERIF = 'Cinzel';

// make sure every weight is loaded before any frame is captured
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const specs = ['600 10px Poppins', '700 10px Poppins', '800 10px Poppins', '900 10px Poppins', '400 10px Inter', '500 10px Inter', '600 10px Inter', '500 10px Cinzel', '600 10px Cinzel', '700 10px Cinzel'];
  Promise.all(specs.map((s) => document.fonts.load(s))).then(() => continueRender(h));
}

export const C = {
  green: '#04413F',
  gold: '#D8AA31',
  plum: '#5A264A',
  cream: '#F3EAD5',
  mint: '#E9F3F1',
  white: '#FDFDFD',
  ink: '#022B2A',
};

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// Social safe area (Reels / TikTok / Shorts UI): keep key content inside this box.
export const SAFE = {top: 250, bottom: 1580, left: 90, right: 960};

// Cut table in frames (30 fps). 13 cuts, 450 frames = 15.00 s.
export const CUTS: [number, number][] = [
  [0, 30], [30, 60], [60, 93], [93, 120], [120, 153], [153, 180], [180, 210],
  [210, 240], [240, 270], [270, 303], [303, 333], [333, 390], [390, 450],
];

// Logo: official mark extracted 1:1 from the app (aspect W/H)
export const LOGO_AR = 2816 / 2288;
