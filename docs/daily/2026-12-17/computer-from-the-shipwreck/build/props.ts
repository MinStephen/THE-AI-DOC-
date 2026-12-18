// The Computer From the Shipwreck, 9:16 Short, about 113 s. History's secrets, investigated.
// Every diver, boat, statue, fragment, gear and dial is a paper cut-out drawn in code (vox/illo.tsx,
// vox/ancient.tsx, vox/antikythera.tsx). People are generic cartoons labelled by role. Facts: dossier.md.
// Film time everywhere (from the narration's word times). Each scene is laid out in frame coordinates
// (1080 x 1920) and placed on a grid of regions in one world; the camera whips between regions.
import {HybridProps} from './Hybrid';
import {Piece} from './vox/VoxDoc';
import {CamKey} from './vox/world';
import './vox/ancient';
import './vox/antikythera';
import {WORDS} from './words';

const COLW = 1280;
const ROWH = 2120;
const GREEN = '#1F7A45';

type Any = Record<string, any>;
const shiftPiece = (p: Any, ox: number, oy: number, until?: number): Piece => {
  const q: Any = {...p};
  if (typeof q.x === 'number') q.x += ox;
  if (typeof q.y === 'number') q.y += oy;
  if (q.points) q.points = q.points.map(([a, b]: [number, number]) => [a + ox, b + oy]);
  if (q.path) q.path = q.path.map((k: Any) => ({...k, x: k.x + ox, y: k.y + oy}));
  if (until != null && ['fig', 'panel', 'board', 'chat'].includes(q.kind) && q.until == null) q.until = until;
  return q as Piece;
};
const scene = (c: number, r: number, until: number | undefined, pieces: Any[]): Piece[] => pieces.map((p) => shiftPiece(p, c * COLW, r * ROWH, until));
const cx = (c: number) => 540 + c * COLW;
const cy = (r: number) => 960 + r * ROWH;
const cam = (t: number, c: number, r: number, zoom = 1, ease: CamKey['ease'] = 'smooth', dx = 0, dy = 0): CamKey => ({t, x: cx(c) + dx, y: cy(r) + dy, zoom, ease});
const shot = (t: number, c: number, r: number, end: number, z0 = 1, z1 = 1.05, dx = 0, dy = 0, move = 0.45): CamKey[] => [
  cam(t, c, r, z0, 'whip', dx, dy),
  cam(end - move, c, r, z1, 'linear', dx, dy),
];

const full = (at: number, seed: string, gradient: string, fill = '#134766') => ({kind: 'panel', x: 540, y: 960, w: 1240, h: 2060, fill, gradient, at, seed, torn: false});
const card = (title: string, sub: string | undefined, x: number, y: number, w: number, rot: number, at: number, size = 58) =>
  ({kind: 'fig', fig: 'card', x, y, w, rot, at, enter: 'drop', sway: 0.6, z: 6, opts: {title, sub, size}});
const fig = (f: string, x: number, y: number, w: number, at: number, extra: Any = {}) => ({kind: 'fig', fig: f, x, y, w, at, ...extra});

const SPACE = 'radial-gradient(circle at 50% 40%, #23365E, #0B1222 80%)';
const SEABED = 'radial-gradient(circle at 50% 0%, #3C8DB8, #134766 55%, #0B2A40)';
const STORM = 'linear-gradient(#232B36, #3E4A5A 45%, #2C5878)';
const DIVE = 'linear-gradient(#6CC3E6, #2B7FB0 26%, #134766 62%, #0A2438)';
const WARM = 'radial-gradient(circle at 50% 40%, #F4E6C4, #D8C08C)';
const LAB = 'radial-gradient(circle at 50% 40%, #EEF2F6, #C2CDD9)';
const INK = 'radial-gradient(circle at 50% 40%, #2A3A4E, #0E1826)';
const BRONZEBG = 'radial-gradient(circle at 50% 40%, #4A3420, #120C06)';
const SAND = '#B9A06A';

const seabed = (at: number, seed: string) => [
  full(at, seed, SEABED, '#134766'),
  {kind: 'panel', x: 540, y: 1560, w: 1240, h: 1000, fill: SAND, at, seed: seed + '-sand', torn: true},
  fig('island', 170, 1110, 420, at, {enter: 'none', sway: 0, edge: false, opts: {}}),
  fig('amphora', 190, 1150, 150, at, {enter: 'none', sway: 0, opts: {broken: true}}),
  fig('amphora', 900, 1100, 120, at, {enter: 'none', sway: 0, rot: -12, opts: {color: '#A8573A'}}),
  fig('marblehead', 860, 1215, 130, at, {enter: 'none', sway: 0, rot: 18}),
];

const scientist = (x: number, y: number, at: number, seed: number, flip = false) =>
  fig('person', x, y, 150, at, {enter: 'left', flip, opts: {role: 'passenger', suit: '#F4F1EA', pants: '#34557F', skin: ['#D9A07A', '#B57A52', '#F1C7A5'][seed % 3], hair: seed % 2 ? 'bun' : 'short', seed}});

const pieces: Piece[] = [
  // S1 0-1.3: ORBIT DIVE onto Greece (0,0)
  ...scene(0, 0, 1.6, [
    full(-1, 'space', SPACE, '#0E1528'),
    fig('earth', 540, 860, 880, -1, {enter: 'none', sway: 0}),
  ]),

  // S1b 1.3-6.2: THE SEABED, the lump, and the X-ray: gears inside (1,0)
  ...scene(1, 0, 6.7, [
    ...seabed(-1, 'bed1'),
    fig('lump', 540, 1040, 640, -1, {enter: 'none', sway: 0, opts: {xray: [4.35, 5.25], spin: 40}}),
    {kind: 'numerals', text: '2,000', x: 540, y: 300, size: 170, at: 1.35, dur: 0.7, mode: 'count', color: '#FFFFFF'},
    {kind: 'label', text: 'YEAR-OLD SHIPWRECK', x: 540, y: 450, rot: -3, size: 50, at: 1.9},
    {kind: 'label', text: 'A LUMP OF BRONZE', x: 540, y: 1330, rot: 3, size: 46, at: 3.1},
    {kind: 'label', text: 'GEARS!', x: 820, y: 700, rot: 6, size: 70, at: 5.0},
  ]),

  // S2 6.2-13.1: THE STORM, a sponge boat runs for the island (2,0)
  ...scene(2, 0, 13.6, [
    full(5.8, 'storm', STORM, '#2C3644'),
    fig('island', 820, 1010, 620, 5.8, {enter: 'none', sway: 0, edge: false}),
    fig('caique', 330, 960, 380, 5.8, {enter: 'none', sway: 4, z: 3,
      path: [{t: 6.3, x: 260, y: 965, rot: -4}, {t: 9.0, x: 420, y: 950, rot: 5}, {t: 12.8, x: 600, y: 960, rot: -3}]}),
    fig('waves', 540, 1210, 1400, 5.8, {enter: 'none', sway: 0, edge: false, z: 4, opts: {amp: 46, speed: 1.4}}),
    fig('rain', 540, 960, 1080, 5.8, {enter: 'none', sway: 0, edge: false, z: 7, opts: {flash: [7.0, 10.35]}}),
    {kind: 'label', text: 'EASTER 1900', x: 300, y: 300, rot: -4, size: 56, at: 7.0},
    {kind: 'label', text: 'SPONGE DIVERS', x: 330, y: 700, rot: 3, size: 42, at: 8.8},
    fig('greecemap', 830, 420, 360, 10.7, {enter: 'drop', sway: 0.5, z: 8, opts: {pinAt: 11.9}}),
    {kind: 'label', text: 'ANTIKYTHERA', x: 800, y: 690, rot: -4, size: 44, at: 12.0},
  ]),

  // S3 13.1-18.8: DIVE CUTAWAY, 45 metres down to the wreck (3,0)
  ...scene(3, 0, 19.3, [
    full(12.7, 'dive', DIVE, '#134766'),
    fig('caique', 540, 120, 300, 12.7, {enter: 'none', sway: 3}),
    fig('waves', 540, 250, 1400, 12.7, {enter: 'none', sway: 0, edge: false, opts: {amp: 18, speed: 0.8, colors: ['#4FA6D1', '#5DB7DE', '#6CC3E6']}}),
    fig('diver', 540, 820, 200, 12.7, {enter: 'none', sway: 1.5, z: 5, path: [{t: 13.2, x: 540, y: 330}, {t: 15.3, x: 540, y: 800}]}),
    {kind: 'numerals', text: '45', x: 860, y: 520, size: 190, at: 13.7, dur: 1.2, mode: 'count', color: '#FFFFFF'},
    {kind: 'label', text: 'METRES DOWN', x: 860, y: 680, rot: -4, size: 42, at: 14.4},
    {kind: 'panel', x: 540, y: 1460, w: 1240, h: 760, fill: SAND, at: 12.7, seed: 'dive-sand', torn: true},
    fig('amphora', 600, 1170, 100, 16.0, {sway: 0, opts: {broken: true}}),
    fig('bronzearm', 290, 1080, 180, 16.6, {enter: 'bottom', sway: 0}),
    fig('marblehead', 800, 1130, 200, 17.3, {enter: 'bottom', sway: 0, rot: 8}),
    {kind: 'label', text: 'BRONZE', x: 290, y: 860, rot: -5, size: 44, at: 16.7},
    {kind: 'label', text: 'MARBLE', x: 800, y: 930, rot: 4, size: 44, at: 17.4},
  ]),

  // S4 18.8-24.6: CASE FILE: ANTIKYTHERA, the lump beside a phone book (0,1)
  ...scene(0, 1, 25.1, [
    {kind: 'board', x: 540, y: 860, w: 1010, h: 1260, at: 18.4},
    card('CASE FILE: ANTIKYTHERA', 'What was it?', 540, 390, 820, -3, 18.9, 38),
    fig('lump', 360, 830, 420, 20.3, {sway: 0.4}),
    {kind: 'pin', x: 360, y: 710, at: 20.4, size: 40},
    fig('book', 790, 850, 250, 21.4, {sway: 0.4, rot: 4, opts: {lines: ['PHONE', 'BOOK'], sub: ' ', color: '#2F55B8'}}),
    {kind: 'label', text: 'SAME SIZE', x: 580, y: 1110, rot: -4, size: 50, at: 22.1},
    {kind: 'stamp', icon: 'question', x: 720, y: 760, size: 300, rot: 8, at: 23.4},
  ]),

  // S5 24.6-31.2: 1902, AN ARCHAEOLOGIST spots a gear wheel (1,1)
  ...scene(1, 1, 31.7, [
    full(24.2, 'ar1902', WARM, '#E8D7A6'),
    {kind: 'numerals', text: '1902', x: 540, y: 260, size: 150, at: 24.7, dur: 0.5, mode: 'type'},
    fig('person', 230, 1000, 250, 25.9, {enter: 'left', opts: {role: 'passenger', suit: '#8C7A55', pants: '#5A4A32', hairColor: '#6B6B6B', hold: 'magnifier', armR: [[26.2, -8], [26.8, 70]], skin: '#F1C7A5', seed: 1}}),
    {kind: 'label', text: 'ARCHAEOLOGIST', x: 260, y: 620, rot: -4, size: 40, at: 26.2},
    fig('lump', 720, 960, 480, 24.2, {enter: 'none', sway: 0, opts: {peek: 27.5}}),
    fig('lens', 740, 930, 400, 27.0, {sway: 0.5, z: 5}),
    {kind: 'label', text: 'A GEAR WHEEL', x: 740, y: 600, rot: 5, size: 52, at: 27.8},
    {kind: 'label', text: 'FROM ANCIENT GREECE', x: 540, y: 1330, rot: -3, size: 50, at: 29.3},
  ]),

  // S6 31.2-38.4: 1974, A SCHOLAR maps 27 gears (2,1)
  ...scene(2, 1, 38.9, [
    full(30.8, 'sc1974', WARM, '#E8D7A6'),
    {kind: 'numerals', text: '1974', x: 540, y: 250, size: 150, at: 31.3, dur: 0.5, mode: 'type'},
    fig('gearchart', 660, 860, 500, 31.6, {sway: 0.3, rot: 2, opts: {draw: [33.2, 35.0]}}),
    fig('person', 190, 1030, 230, 32.9, {enter: 'left', opts: {suit: '#5A4A3A', tie: '#2F55B8', hold: 'papers', hairColor: '#3A2A1A', skin: '#D9A07A', seed: 2}}),
    {kind: 'label', text: 'SCHOLAR', x: 200, y: 680, rot: -4, size: 40, at: 33.1},
    {kind: 'numerals', text: '27', x: 900, y: 1310, size: 150, at: 33.8, dur: 0.6, mode: 'count'},
    {kind: 'label', text: 'GEARS', x: 700, y: 1330, rot: -4, size: 46, at: 34.4},
    {kind: 'label', text: 'MOSTLY HIDDEN', x: 660, y: 860, rot: -14, size: 74, at: 35.6},
  ]),

  // S7 38.4-46.4: CLUE 1, the 3D X-ray scan (3,1)
  ...scene(3, 1, 46.9, [
    full(38.0, 'ct', LAB, '#DDE3EA'),
    card('CLUE 1', 'X-rays', 280, 240, 380, -6, 38.4, 64),
    {kind: 'numerals', text: '2005', x: 790, y: 240, size: 120, at: 39.2, dur: 0.5, mode: 'type'},
    fig('ctscanner', 540, 820, 720, 39.3, {sway: 0, outAt: 44.25, opts: {on: [42.0, 43.8]}}),
    scientist(120, 1190, 40.9, 0),
    scientist(960, 1190, 41.1, 1, true),
    {kind: 'label', text: 'SCIENTISTS', x: 540, y: 1300, rot: -3, size: 40, at: 41.3},
    fig('layers', 540, 800, 680, 44.3, {sway: 0, opts: {split: [44.4, 45.9]}}),
    {kind: 'label', text: '3D X-RAYS', x: 800, y: 470, rot: 5, size: 50, at: 42.7},
  ]),

  // S8 46.4-54.5: HIDDEN LETTERS, a user's manual (0,2)
  ...scene(0, 2, 55.0, [
    full(46.0, 'plate', INK, '#14202E'),
    {kind: 'label', text: "USER'S MANUAL", x: 540, y: 330, rot: -4, size: 66, at: 52.5},
    fig('plate', 540, 760, 920, 46.0, {enter: 'none', sway: 0.3, opts: {write: [46.6, 51.2]}}),
    {kind: 'numerals', text: '2,000', x: 400, y: 1190, size: 150, at: 47.7, dur: 1.0, mode: 'count', color: '#FFFFFF'},
    {kind: 'label', text: '+ LETTERS', x: 870, y: 1210, rot: -4, size: 46, at: 48.8},
  ]),

  // S9 54.5-61.3: THE TURN, a spiral of 223 months. Why that number? (1,2)
  ...scene(1, 2, 61.8, [
    full(54.1, 'spiral', BRONZEBG, '#20160C'),
    fig('spiral', 540, 820, 880, 54.6, {sway: 0, opts: {draw: [55.3, 57.6]}}),
    {kind: 'numerals', text: '223', x: 540, y: 820, size: 230, at: 57.3, dur: 1.0, mode: 'count', color: '#FFFFFF'},
    card('WHY?', undefined, 540, 1330, 420, -4, 59.6, 96),
  ]),

  // S10 61.3-67.2: CLUE 2, every 223 lunar months the eclipses repeat (2,2)
  ...scene(2, 2, 67.7, [
    full(60.9, 'orrery', SPACE, '#0B1222'),
    card('CLUE 2', 'Eclipses', 280, 240, 380, -6, 61.3, 64),
    {kind: 'label', text: '223 MONTHS', x: 790, y: 250, rot: 4, size: 48, at: 62.3},
    fig('orrery', 540, 860, 920, 61.0, {enter: 'none', sway: 0, edge: false, opts: {lapse: [62.0, 65.6], shadow: 65.7}}),
    {kind: 'label', text: 'ECLIPSE', x: 540, y: 1340, rot: -4, size: 76, at: 65.8},
  ]),

  // S11 67.2-70.6: the pointer runs the spiral and the eclipse months light up (3,2)
  ...scene(3, 2, 71.1, [
    full(66.8, 'spiral2', BRONZEBG, '#20160C'),
    fig('spiral', 540, 840, 900, 66.8, {enter: 'none', sway: 0, opts: {run: [67.4, 69.9], glyphs: true}}),
    {kind: 'label', text: 'ECLIPSE MONTHS', x: 540, y: 260, rot: -3, size: 56, at: 67.9},
  ]),

  // S12 70.6-75.8: CLUE 3, the cosmos on the front dial (0,3)
  ...scene(0, 3, 76.3, [
    full(70.2, 'cosmos', INK, '#14202E'),
    card('CLUE 3', 'The cosmos', 280, 240, 380, -6, 70.6, 64),
    fig('cosmos', 540, 880, 920, 70.6, {sway: 0, opts: {lit: [71.6, 74.6], go: 71.6, speed: 1.2}}),
    {kind: 'label', text: 'SUN · MOON · 5 PLANETS', x: 540, y: 1370, rot: -3, size: 46, at: 73.9},
  ]),

  // S13 75.8-78.4: the Moon-phase ball (1,3)
  ...scene(1, 3, 78.9, [
    full(75.4, 'moon', INK, '#14202E'),
    {kind: 'label', text: "THE MOON'S PHASE", x: 540, y: 320, rot: -4, size: 56, at: 76.2},
    fig('moonball', 540, 820, 620, 75.7, {sway: 0.5, opts: {speed: 2.2}}),
  ]),

  // S14 78.4-81.9: a dial counts down to the Olympic Games (2,3)
  ...scene(2, 3, 82.4, [
    full(78.0, 'games', WARM, '#E8D7A6'),
    {kind: 'label', text: 'COUNTDOWN TO THE GAMES', x: 540, y: 300, rot: -3, size: 50, at: 79.2},
    fig('games', 540, 840, 720, 78.4, {sway: 0, opts: {tick: [78.8, 80.4], wreath: 80.45}}),
  ]),

  // S15 81.9-89.6: THE ANSWER, the machine assembles and runs (3,3)
  ...scene(3, 3, 90.1, [
    full(81.5, 'answer', BRONZEBG, '#20160C'),
    fig('mechanism', 540, 860, 640, 81.9, {enter: 'none', sway: 0, opts: {assemble: [81.95, 83.4], crank: [84.6, 89.4]}}),
    {kind: 'stamp', text: 'EVIDENCE', x: 540, y: 250, size: 160, rot: -8, at: 82.4, color: GREEN},
    {kind: 'label', text: 'A COMPUTER OF BRONZE GEARS', x: 540, y: 1360, rot: -3, size: 42, at: 85.3},
    {kind: 'label', text: '2,000+ YEARS AGO', x: 820, y: 430, rot: 5, size: 46, at: 88.0},
  ]),

  // S16 89.6-100.9: THE CAVEAT, one third survives; theory; dates still debated (0,4)
  ...scene(0, 4, 101.4, [
    {kind: 'board', x: 540, y: 860, w: 1010, h: 1260, at: 89.2},
    {kind: 'label', text: 'ONLY 1/3 SURVIVES', x: 540, y: 270, rot: -3, size: 58, at: 90.3},
    fig('blueprint', 540, 760, 540, 89.6, {sway: 0.3, opts: {draw: [89.8, 90.9]}}),
    {kind: 'label', text: 'THEORY (2021 MODEL)', x: 730, y: 560, rot: 6, size: 36, at: 94.0},
    card('~205 BC?', undefined, 230, 1190, 280, -5, 97.4, 52),
    card('~100 BC?', undefined, 540, 1210, 280, 2, 97.9, 52),
    card('~87 BC?', undefined, 850, 1190, 280, 5, 98.4, 52),
    {kind: 'label', text: 'STILL DEBATED', x: 540, y: 1200, rot: -8, size: 66, at: 99.0},
  ]),

  // S17 100.9-105.1: THE ECHO, nothing that advanced for 1,000 years (1,4)
  ...scene(1, 4, 105.6, [
    full(100.5, 'timeline', WARM, '#E8D7A6'),
    {kind: 'label', text: 'NOTHING THAT ADVANCED', x: 540, y: 420, rot: -3, size: 52, at: 101.2},
    fig('timeline', 540, 860, 1000, 100.9, {enter: 'none', sway: 0, opts: {run: [101.1, 104.4], labels: [{at: 0.1, text: 'WRECK'}, {at: 0.5, text: '+500 YEARS'}, {at: 0.9, text: '+1,000 YEARS'}]}}),
    {kind: 'label', text: 'FOR AT LEAST 1,000 YEARS', x: 540, y: 1250, rot: 3, size: 46, at: 103.9},
  ]),

  // S18 105.1-112.9: back on the seabed (the opening frame), then the end card (2,4)
  ...scene(2, 4, undefined, [
    ...seabed(104.7, 'bed2'),
    fig('lump', 540, 1040, 640, 104.7, {enter: 'none', sway: 0}),
    {kind: 'label', text: 'ALMOST 2,000 YEARS', x: 540, y: 330, rot: -3, size: 58, at: 105.6},
    {kind: 'label', text: 'ON THE SEABED', x: 540, y: 460, rot: 3, size: 50, at: 107.6},
  ]),
];

// ---------------------------------------------------------------- camera
// The Mediterranean on the paper globe sits just above its centre: the dive aims there.
const cameraVertical: CamKey[] = [
  cam(0, 0, 0, 1.0, 'smooth', 0, -100),
  cam(1.25, 0, 0, 3.4, 'smooth', 18, -276),
  cam(1.3, 1, 0, 1.6, 'cut', 0, 80),
  cam(2.7, 1, 0, 1.0, 'smooth'),
  cam(6.1, 1, 0, 1.06, 'linear'),
  ...shot(6.2, 2, 0, 13.1, 1.0, 1.05),
  cam(13.1, 3, 0, 1.0, 'whip', 0, -60),
  cam(15.0, 3, 0, 1.04, 'smooth', 0, 40),
  cam(18.4, 3, 0, 1.06, 'linear', 0, 80),
  ...shot(18.8, 0, 1, 24.6, 1.0, 1.05),
  ...shot(24.6, 1, 1, 31.2, 1.0, 1.05),
  ...shot(31.2, 2, 1, 38.4, 1.0, 1.04),
  ...shot(38.4, 3, 1, 46.4, 1.0, 1.05),
  ...shot(46.4, 0, 2, 54.5, 1.0, 1.06),
  cam(54.5, 1, 2, 1.0, 'whip'),
  cam(57.3, 1, 2, 1.0, 'linear'),
  cam(61.0, 1, 2, 1.12, 'smooth'),
  ...shot(61.3, 2, 2, 67.2, 1.0, 1.05),
  ...shot(67.2, 3, 2, 70.6, 1.0, 1.06),
  ...shot(70.6, 0, 3, 75.8, 1.0, 1.05),
  ...shot(75.8, 1, 3, 78.4, 1.0, 1.08),
  ...shot(78.4, 2, 3, 81.9, 1.0, 1.05),
  ...shot(81.9, 3, 3, 89.6, 1.0, 1.05),
  ...shot(89.6, 0, 4, 100.9, 1.0, 1.04),
  ...shot(100.9, 1, 4, 105.1, 1.0, 1.04),
  cam(105.1, 2, 4, 1.25, 'whip', 0, -420),
  cam(107.4, 2, 4, 1.0, 'smooth'),
  cam(112.9, 2, 4, 1.06, 'linear', 0, 40),
];

// ---------------------------------------------------------------- sound effects (punctuation only)
const S = (src: string, at: number, volume: number) => ({src: `sfx/${src}.wav`, at, volume});
export const SFX = [
  S('whip', 18.7, 0.12), S('whip', 38.3, 0.12), S('whip', 89.5, 0.12), S('whip', 100.8, 0.12),
  S('stamp', 23.4, 0.18), S('stamp', 82.4, 0.22),
  S('tick', 110.25, 0.1), S('tick', 111.15, 0.1),
];

export const DURATION = 112.9;
export const filmProps: HybridProps = {
  duration: DURATION,
  vo: 'vo/vo_polished.wav',
  music: 'music/bed.wav',
  captions: {words: WORDS, y: 1500, size: 80},
  endCard: {at: 109.1, dur: 3.6, line: 'NEW CASE EVERY DAY'},
  segments: [
    {style: 'vox', from: 0, to: DURATION, props: {
      palette: 'paper', world: {w: 1080 + COLW * 3, h: 1920 + ROWH * 4}, light: 0.45, grain: 0.04,
      cameraVertical, pieces,
    }},
  ],
  sfx: SFX,
};
