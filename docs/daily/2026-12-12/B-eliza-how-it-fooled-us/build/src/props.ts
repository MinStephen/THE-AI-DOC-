// "Please Go On" — THE AI DOC, slot B (Vox Short, 9:16), 2026-12-12.
// World: 3240×3840 = six 1080×1920 cells. Reading order:
//   C00 title/stakes → C10 facts → (whip) C01 question → C11 context → (whip) C20 answer strips
//   → C21 the 1965 printout → (whip) back to C00 for the button, so the film loops.
// Piece times come from words.json / vo_timeline.json (narration).
import {VoxDocProps} from './VoxDoc';

const A = 'archive/';
const ELIZA_INK = '#2F55B8';

export const episodeProps: VoxDocProps = {
  palette: 'paper',
  aspect: '9:16',
  world: {w: 3240, h: 3840},
  light: 0.8,
  duration: 44.5,
  camera: [{t: 0, x: 540, y: 760, zoom: 1.2}, {t: 44.5, x: 540, y: 760, zoom: 1.2}],
  cameraVertical: [
    // C00 STAKES
    {t: 0, x: 540, y: 760, zoom: 1.2},
    {t: 5.45, x: 540, y: 980, zoom: 1.12, ease: 'linear'},
    // C10 FACTS
    {t: 6.15, x: 1620, y: 880, zoom: 1.05},
    {t: 10.7, x: 1620, y: 940, zoom: 1.06, ease: 'linear'},
    {t: 11.35, x: 1620, y: 1080, zoom: 1.0},
    {t: 13.45, x: 1620, y: 1100, zoom: 1.03, ease: 'linear'},
    // C01 QUESTION (whip)
    {t: 13.95, x: 540, y: 2720, zoom: 1.04, ease: 'whip'},
    {t: 16.3, x: 540, y: 2750, zoom: 1.08, ease: 'linear'},
    {t: 17.2, x: 560, y: 2930, zoom: 1.0},
    {t: 18.2, x: 560, y: 2940, zoom: 1.02, ease: 'linear'},
    // C11 CONTEXT
    {t: 18.95, x: 1620, y: 2800, zoom: 1.08},
    {t: 22.4, x: 1620, y: 2820, zoom: 1.14, ease: 'linear'},
    // C20 ANSWER, part 1 (whip)
    {t: 22.85, x: 2700, y: 800, zoom: 1.1, ease: 'whip'},
    {t: 25.5, x: 2700, y: 850, zoom: 1.1, ease: 'linear'},
    {t: 26.3, x: 2700, y: 1150, zoom: 1.0},
    {t: 30.5, x: 2700, y: 1190, zoom: 1.02, ease: 'linear'},
    // C21 the printout
    {t: 31.3, x: 2520, y: 2330, zoom: 1.45},
    {t: 33.9, x: 2480, y: 2300, zoom: 1.6, ease: 'linear'},
    {t: 34.7, x: 2540, y: 2220, zoom: 1.55},
    {t: 38.85, x: 2540, y: 2240, zoom: 1.62, ease: 'linear'},
    // BUTTON: back to the first strip (whip), push to the human's line
    {t: 39.35, x: 540, y: 1080, zoom: 1.08, ease: 'whip'},
    {t: 44.5, x: 540, y: 1110, zoom: 1.32, ease: 'linear'},
  ],
  pieces: [
    // ---- C00 STAKES 0.15–5.18
    {kind: 'title', text: 'Please go on', x: 540, y: 470, size: 128, at: 0},
    {kind: 'label', text: '1966', x: 860, y: 760, size: 46, rot: 8, at: 0.3},
    {kind: 'strip', x: 540, y: 1130, w: 860, h: 460, rot: -1.5, at: 0.55, seed: 'r1', fill: '#F1EFEA'},
    {kind: 'text', text: 'Men are all alike.', font: 'typewriter', x: 540, y: 1060, size: 64, at: 1.0, type: true, rate: 18},
    {kind: 'text', text: 'IN WHAT WAY', font: 'typewriter', x: 540, y: 1180, size: 64, at: 2.2, type: true, rate: 14, color: ELIZA_INK},
    {kind: 'highlight', text: 'understood nothing', x: 540, y: 1500, size: 76, at: 3.85},
    // ---- C10 FACTS 5.78–13.12
    {kind: 'highlight', text: 'ELIZA', x: 1620, y: 330, size: 120, at: 6.3},
    {kind: 'polaroid', src: `${A}b_portrait.jpg`, x: 1620, y: 830, w: 560, rot: -3, at: 7.25, caption: 'JOSEPH WEIZENBAUM', captionAt: 7.9, seed: 'jw'},
    {kind: 'text', text: '[ MIT ]', font: 'typewriter', x: 1620, y: 1320, size: 58, at: 9.0, type: true, rate: 14},
    {kind: 'highlight', text: 'January', x: 1620, y: 1480, size: 84, at: 11.0},
    {kind: 'numerals', text: '1966', x: 1620, y: 1700, size: 270, at: 11.4, dur: 0.6},
    // ---- C01 QUESTION 13.72–17.93
    {kind: 'strip', x: 540, y: 2700, w: 960, h: 600, rot: 1.2, at: 13.85, seed: 'r3', fill: '#F1EFEA'},
    {kind: 'text', text: "He says I'm depressed", font: 'typewriter', x: 540, y: 2550, size: 62, at: 14.0, type: true, rate: 26},
    {kind: 'text', text: 'much of the time.', font: 'typewriter', x: 540, y: 2635, size: 62, at: 14.75, type: true, rate: 26},
    {kind: 'text', text: 'I AM SORRY TO HEAR', font: 'typewriter', x: 540, y: 2775, size: 62, at: 15.2, type: true, rate: 26, color: ELIZA_INK},
    {kind: 'text', text: 'YOU ARE DEPRESSED', font: 'typewriter', x: 540, y: 2860, size: 62, at: 15.75, type: true, rate: 26, color: ELIZA_INK},
    {kind: 'marker', shape: 'circle', x: 714, y: 2552, w: 365, h: 96, at: 15.3, dur: 0.5},
    {kind: 'marker', shape: 'circle', x: 670, y: 2862, w: 395, h: 96, at: 16.35, dur: 0.5},
    {kind: 'stamp', icon: 'question', x: 830, y: 3200, size: 420, rot: 10, at: 17.5},
    // ---- C11 CONTEXT 18.53–22.37
    {kind: 'image', src: `${A}b_folder_tab.jpg`, x: 1620, y: 2650, w: 900, rot: 2, at: 19.35, from: 'right'},
    {kind: 'tape', x: 1215, y: 2410, w: 170, rot: -24, at: 19.75, seed: 't1'},
    {kind: 'tape', x: 2030, y: 2425, w: 170, rot: 20, at: 19.85, seed: 't2'},
    {kind: 'text', text: '[ WEIZENBAUM PAPERS · 1965 ]', font: 'typewriter', x: 1620, y: 3060, size: 52, at: 20.6, type: true, rate: 24},
    {kind: 'label', text: 'MIT LIBRARIES', x: 1860, y: 3220, size: 44, rot: -7, at: 21.55},
    // ---- C20 ANSWER part 1 22.97–30.48
    {kind: 'strip', x: 2700, y: 530, w: 960, h: 340, rot: -1, at: 22.9, seed: 'r5a', fill: '#F1EFEA'},
    {kind: 'text', text: 'Well, my boyfriend', font: 'typewriter', x: 2700, y: 480, size: 62, at: 23.1, type: true, rate: 28},
    {kind: 'text', text: 'made me come here.', font: 'typewriter', x: 2700, y: 570, size: 62, at: 23.75, type: true, rate: 28},
    {kind: 'marker', shape: 'circle', x: 2621, y: 482, w: 135, h: 92, at: 24.55, dur: 0.45},
    {kind: 'route', points: [[2700, 720], [2720, 800], [2700, 880]], at: 25.6, dur: 0.6},
    {kind: 'strip', x: 2700, y: 1010, w: 960, h: 300, rot: 1, at: 25.9, seed: 'r5b', fill: '#F1EFEA'},
    {kind: 'text', text: 'YOUR BOYFRIEND', font: 'typewriter', x: 2700, y: 965, size: 64, at: 26.4, type: true, rate: 26, color: ELIZA_INK},
    {kind: 'text', text: 'MADE YOU COME HERE', font: 'typewriter', x: 2700, y: 1055, size: 64, at: 26.95, type: true, rate: 26, color: ELIZA_INK},
    {kind: 'label', text: 'MY → YOUR', x: 2560, y: 1360, size: 54, rot: -5, at: 28.3},
    {kind: 'marker', shape: 'circle', x: 2519, y: 967, w: 210, h: 100, at: 28.55, dur: 0.45},
    {kind: 'label', text: 'ME → YOU', x: 2850, y: 1530, size: 54, rot: 5, at: 29.5},
    {kind: 'marker', shape: 'circle', x: 2610, y: 572, w: 130, h: 92, at: 29.75, dur: 0.45},
    // ---- C21 the 1965 printout 30.73–38.70
    {kind: 'image', src: `${A}b_printout.jpg`, x: 2700, y: 2880, w: 1000, rot: 0, at: 30.4, from: 'bottom'},
    {kind: 'label', text: 'THE DOCTOR SCRIPT', x: 2480, y: 1945, size: 40, rot: -3, at: 31.0},
    {kind: 'marker', shape: 'underline', x: 2270, y: 2280, w: 95, h: 26, at: 31.05, dur: 0.4},
    {kind: 'marker', shape: 'circle', x: 2352, y: 2284, w: 300, h: 62, at: 32.95, dur: 0.55},
    {kind: 'marker', shape: 'underline', x: 2630, y: 2036, w: 265, h: 26, at: 34.65, dur: 0.45},
    {kind: 'marker', shape: 'underline', x: 2504, y: 2338, w: 565, h: 26, at: 36.4, dur: 0.6},
    // ---- BUTTON 39.30–43.42 (back on the first strip)
    {kind: 'marker', shape: 'cross', x: 540, y: 1180, w: 420, h: 80, at: 40.95, dur: 0.4},
    {kind: 'marker', shape: 'circle', x: 540, y: 1062, w: 690, h: 120, at: 42.05, dur: 0.6},
  ],
  vo: 'vo/narration.wav',
  music: 'sfx/bed.wav',
  musicVolume: 0.1,
  sfx: [
    {src: 'sfx/slide.wav', at: 0.5, volume: 0.35},
    {src: 'sfx/tape.wav', at: 0.3, volume: 0.35},
    {src: 'sfx/type_short.wav', at: 1.0, volume: 0.32},
    {src: 'sfx/type_short.wav', at: 2.2, volume: 0.32},
    {src: 'sfx/marker_u.wav', at: 3.85, volume: 0.35},
    {src: 'sfx/slide.wav', at: 5.5, volume: 0.25},
    {src: 'sfx/marker_u.wav', at: 6.3, volume: 0.35},
    {src: 'sfx/drop.wav', at: 7.25, volume: 0.45},
    {src: 'sfx/type_short.wav', at: 9.0, volume: 0.3},
    {src: 'sfx/marker_u.wav', at: 11.0, volume: 0.35},
    {src: 'sfx/stamp.wav', at: 11.4, volume: 0.4},
    {src: 'sfx/whip.wav', at: 13.5, volume: 0.4},
    {src: 'sfx/slide.wav', at: 13.85, volume: 0.3},
    {src: 'sfx/type_line.wav', at: 14.0, volume: 0.28},
    {src: 'sfx/type_line.wav', at: 15.2, volume: 0.28},
    {src: 'sfx/marker_c.wav', at: 15.3, volume: 0.35},
    {src: 'sfx/marker_c.wav', at: 16.35, volume: 0.35},
    {src: 'sfx/stamp.wav', at: 17.5, volume: 0.5},
    {src: 'sfx/slide.wav', at: 18.4, volume: 0.25},
    {src: 'sfx/drop.wav', at: 19.35, volume: 0.45},
    {src: 'sfx/tape.wav', at: 19.75, volume: 0.3},
    {src: 'sfx/tape.wav', at: 19.85, volume: 0.3},
    {src: 'sfx/type_line.wav', at: 20.6, volume: 0.28},
    {src: 'sfx/tape.wav', at: 21.55, volume: 0.3},
    {src: 'sfx/whip.wav', at: 22.4, volume: 0.4},
    {src: 'sfx/slide.wav', at: 22.9, volume: 0.3},
    {src: 'sfx/type_line.wav', at: 23.1, volume: 0.28},
    {src: 'sfx/marker_c.wav', at: 24.55, volume: 0.35},
    {src: 'sfx/marker_u.wav', at: 25.6, volume: 0.3},
    {src: 'sfx/type_line.wav', at: 26.4, volume: 0.28},
    {src: 'sfx/tape.wav', at: 28.3, volume: 0.3},
    {src: 'sfx/marker_c.wav', at: 28.55, volume: 0.35},
    {src: 'sfx/tape.wav', at: 29.5, volume: 0.3},
    {src: 'sfx/marker_c.wav', at: 29.75, volume: 0.35},
    {src: 'sfx/sheet.wav', at: 30.4, volume: 0.35},
    {src: 'sfx/marker_u.wav', at: 31.05, volume: 0.35},
    {src: 'sfx/marker_c.wav', at: 32.95, volume: 0.4},
    {src: 'sfx/marker_u.wav', at: 34.65, volume: 0.35},
    {src: 'sfx/marker_u.wav', at: 36.4, volume: 0.35},
    {src: 'sfx/whip.wav', at: 38.9, volume: 0.4},
    {src: 'sfx/marker_u.wav', at: 40.95, volume: 0.35},
    {src: 'sfx/marker_c.wav', at: 42.05, volume: 0.4},
  ],
};
