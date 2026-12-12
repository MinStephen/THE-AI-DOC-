// Sample world: the "Attention" cold open (assets/examples/attention-paper.vox.md), 30 s.
// Beat times come from scripts/script_timing.py --json. Images are placeholders from
// make_placeholders.sh: replace them with sourced documents and photos.
import {VoxDocProps} from './VoxDoc';

const D = 'demo/';

export const sampleProps: VoxDocProps = {
  palette: 'paper',
  aspect: '16:9',
  world: {w: 6400, h: 3600},
  light: 1,
  duration: 31,
  wipes: [{at: 4.3, dur: 0.9, from: 'right'}], // covers the frame at ~4.71 s (coverTime)
  camera: [
    // A. TITLE + STAKES: title, then right to the torn strip.
    {t: 0, x: 860, y: 620, zoom: 1.2},
    {t: 1.6, x: 1450, y: 860, zoom: 1.0},
    {t: 4.6, x: 1520, y: 880, zoom: 1.08, ease: 'linear'},
    // B. FACTS: hidden cut under the sheet, then pan to the paper.
    {t: 4.71, x: 1150, y: 1960, zoom: 1.1, ease: 'cut'},
    {t: 8.8, x: 1450, y: 2000, zoom: 1.02},
    {t: 10.3, x: 2550, y: 2000, zoom: 1.1},
    {t: 12.6, x: 2620, y: 2010, zoom: 1.14, ease: 'linear'},
    // C. RECORD: tilt down to the desk, push to GPT.
    {t: 13.4, x: 2550, y: 3000, zoom: 1.0},
    {t: 17.4, x: 2550, y: 3020, zoom: 1.04, ease: 'linear'},
    {t: 18.3, x: 2600, y: 3080, zoom: 1.2},
    {t: 20.2, x: 2640, y: 3080, zoom: 1.26, ease: 'linear'},
    // D. QUESTION: whip to the board, follow the string, push on the suspect.
    {t: 20.75, x: 4850, y: 2250, zoom: 0.86, ease: 'whip'},
    {t: 24.0, x: 4880, y: 2350, zoom: 0.88, ease: 'linear'},
    {t: 26.6, x: 4900, y: 2650, zoom: 0.9},
    {t: 28.2, x: 5500, y: 2150, zoom: 1.15},
    {t: 31, x: 5450, y: 2180, zoom: 1.25, ease: 'linear'},
  ],
  pieces: [
    // A
    {kind: 'title', text: 'Attention', x: 760, y: 520, size: 170, at: 0.1},
    {kind: 'strip', x: 1550, y: 900, w: 1500, h: 560, rot: -1.2, at: 0.6, image: `${D}strip.jpg`, ghost: `${D}ghost.png`, ghostOpacity: 0.22, seed: 'a'},
    {kind: 'cutout', src: `${D}bubble.png`, x: 0, y: 0, w: 220, at: 0.9, bob: 6, path: [{t: 0.9, x: 1050, y: 980}, {t: 4.6, x: 1900, y: 900}]},
    {kind: 'cutout', src: `${D}bubble.png`, x: 0, y: 0, w: 150, at: 1.3, bob: 4, path: [{t: 1.3, x: 1350, y: 760, rot: 4}, {t: 4.6, x: 2050, y: 790, rot: -2}]},
    // B
    {kind: 'highlight', text: 'June', x: 1150, y: 1730, size: 100, at: 5.2},
    {kind: 'numerals', text: '2017', x: 1150, y: 2010, size: 400, at: 5.5, dur: 0.6},
    {kind: 'iconNumber', icon: 'person', text: '8', x: 1820, y: 2060, size: 220, at: 6.6},
    {kind: 'text', text: 'MOST AT GOOGLE', font: 'typewriter', x: 1820, y: 2250, size: 46, at: 7.5, type: true},
    {kind: 'image', src: `${D}paper_page.jpg`, x: 2650, y: 1930, w: 640, rot: 2, at: 9.6, from: 'right'},
    {kind: 'marker', shape: 'underline', x: 2655, y: 1625, w: 500, h: 40, at: 11.4, dur: 0.5, rot: 2},
    {kind: 'text', text: '[ ATTENTION IS ALL YOU NEED ]', font: 'typewriter', x: 2650, y: 2420, size: 44, at: 10.6, type: true, rate: 22},
    // C
    {kind: 'image', src: `${D}doc1.jpg`, x: 1950, y: 3000, w: 640, rot: -6, at: 13.5, from: 'bottom'},
    {kind: 'image', src: `${D}doc2.jpg`, x: 2550, y: 2980, w: 640, rot: 4, at: 14.2, from: 'left'},
    {kind: 'image', src: `${D}doc3.jpg`, x: 3150, y: 3020, w: 640, rot: -2, at: 14.9, from: 'right'},
    {kind: 'strip', x: 2600, y: 3060, w: 880, h: 420, rot: 1, at: 17.5, fill: '#F1EFEA', seed: 'gpt'},
    {kind: 'text', text: 'GPT', font: 'numerals', x: 2600, y: 3040, size: 300, at: 17.7},
    {kind: 'marker', shape: 'circle', x: 2815, y: 3050, w: 300, h: 340, at: 18.5, dur: 0.6},
    {kind: 'text', text: '[ GENERATIVE PRE-TRAINED TRANSFORMER ]', font: 'typewriter', x: 2600, y: 3320, size: 38, at: 18.4, type: true, rate: 26},
    // D
    {kind: 'polaroid', src: `${D}paper_page.jpg`, x: 4250, y: 2150, w: 520, rot: -4, at: 20.9, caption: 'ARXIV 1706.03762', seed: 'pa'},
    {kind: 'polaroid', src: `${D}chat.jpg`, x: 5500, y: 2050, w: 520, rot: 3, at: 21.3, caption: 'CHATGPT', seed: 'pb'},
    {kind: 'polaroid', src: `${D}people.jpg`, x: 4900, y: 2750, w: 460, rot: 2, at: 21.7, caption: '8 AUTHORS', seed: 'pc'},
    {kind: 'pin', x: 4250, y: 1860, at: 22.1},
    {kind: 'pin', x: 5500, y: 1760, at: 22.2},
    {kind: 'pin', x: 4900, y: 2495, at: 22.3},
    {kind: 'yarn', from: [4250, 1860], to: [5500, 1760], at: 22.4, dur: 0.8},
    {kind: 'yarn', from: [4250, 1860], to: [4900, 2495], at: 23.0, dur: 0.6},
    {kind: 'label', text: '5 years', x: 4875, y: 1895, size: 46, rot: -6, at: 23.6},
    {kind: 'route', points: [[4150, 3200], [4650, 3150], [5150, 3230], [5650, 3170]], at: 24.2, dur: 2.6},
    {kind: 'text', text: '2017', font: 'numerals', x: 4150, y: 3290, size: 56, at: 24.2},
    {kind: 'text', text: '2022', font: 'numerals', x: 5650, y: 3260, size: 56, at: 26.8},
    {kind: 'marker', shape: 'circle', x: 5500, y: 2060, w: 700, h: 800, at: 27.2, dur: 0.8},
    {kind: 'text', text: '[ 30 NOV 2022 ]', font: 'typewriter', x: 5500, y: 2520, size: 44, at: 27.6, type: true},
    {kind: 'stamp', icon: 'question', x: 5880, y: 2380, size: 220, rot: 10, at: 29.3},
  ],
};
