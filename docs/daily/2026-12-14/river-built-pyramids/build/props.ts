// The River That Built the Pyramids, 9:16 Short, about 112 s. History's secrets, investigated.
// Every pyramid, boat, worker, papyrus and instrument is a paper cut-out drawn in code (vox/illo.tsx,
// vox/ancient.tsx). People are generic cartoons labelled by role. Facts and sources: dossier.md.
// Film time everywhere. Each scene is laid out in frame coordinates (1080 x 1920) and placed on a grid
// of regions in one world; the camera whips between regions.
import {HybridProps} from './Hybrid';
import {Piece} from './vox/VoxDoc';
import {CamKey} from './vox/world';
import './vox/ancient';
import {WORDS} from './words';

const COLW = 1280;
const ROWH = 2120;
const GREEN = '#2E8B57';
const AMBER = '#C98A1A';

type Any = Record<string, any>;
const shiftPiece = (p: Any, ox: number, oy: number, until?: number): Piece => {
  const q: Any = {...p};
  if (typeof q.x === 'number') q.x += ox;
  if (typeof q.y === 'number') q.y += oy;
  if (q.from && Array.isArray(q.from)) q.from = [q.from[0] + ox, q.from[1] + oy];
  if (q.to && Array.isArray(q.to)) q.to = [q.to[0] + ox, q.to[1] + oy];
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

const SKY = 'linear-gradient(#9FC9E8, #F6E3BC 60%, #E9C27A 74%, #E9C27A)';
const DUSK = 'linear-gradient(#F2A65A, #F6D9A8 56%, #E9C27A 74%, #E9C27A)';
const full = (at: number, seed: string, gradient: string, fill = '#F6E3BC') => ({kind: 'panel', x: 540, y: 960, w: 1240, h: 2060, fill, gradient, at, seed, torn: false});
const card = (title: string, sub: string | undefined, x: number, y: number, w: number, rot: number, at: number, size = 58) =>
  ({kind: 'fig', fig: 'card', x, y, w, rot, at, enter: 'drop', sway: 0.6, z: 6, opts: {title, sub, size}});
const MERER = {hold: 'pen', sash: '#2F55B8', skin: '#A8693F'};
const WORKER = (seed: number) => ({skin: ['#B5764A', '#9A5E36', '#C48A5C'][seed % 3], seed});

// 31 pyramids pop along the buried branch between 81.4 and 83.4 s
const POPS = Array.from({length: 31}).map((_, i) => +(81.4 + i * (2.0 / 30)).toFixed(3));

const pieces: Piece[] = [
  // S1 0-1.3: ORBIT DIVE (0,0)
  ...scene(0, 0, 1.6, [
    full(-1, 'space', 'radial-gradient(circle at 50% 40%, #2A3F6B, #0E1528 75%)', '#0E1528'),
    {kind: 'fig', fig: 'earth', x: 540, y: 860, w: 880, at: -1, enter: 'none', sway: 0},
  ]),
  // S1b 1.3-5.3: GIZA, the counter builds the Great Pyramid (1,0)
  ...scene(1, 0, 5.8, [
    full(-1, 'giza', DUSK),
    {kind: 'fig', fig: 'sun', x: 900, y: 660, w: 200, at: -1, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'dunes', x: 540, y: 1180, w: 1320, at: -1, enter: 'none', edge: false, sway: 0},
    {kind: 'fig', fig: 'pyramid', x: 800, y: 1020, w: 300, at: -1, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'pyramid', x: 960, y: 1060, w: 170, at: -1, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'pyramid', x: 400, y: 960, w: 660, at: 1.3, enter: 'none', sway: 0, opts: {build: [1.35, 2.45]}},
    {kind: 'fig', fig: 'river', x: 1010, y: 1180, w: 900, rot: 90, at: -1, enter: 'none', sway: 0, edge: false,
      path: [{t: 3.7, x: 1010, y: 1180, rot: 90}, {t: 4.9, x: 1560, y: 1180, rot: 90}]},
    {kind: 'fig', fig: 'dunes', x: 540, y: 1430, w: 1400, at: -1, enter: 'none', edge: false, sway: 0, opts: {back: '#EBC77F', mid: '#F0D08E', front: '#F5DCA3'}},
    {kind: 'numerals', text: '2,300,000', x: 540, y: 320, size: 170, at: 1.35, dur: 1.1, mode: 'count'},
    {kind: 'label', text: 'STONE BLOCKS', x: 540, y: 470, rot: -4, size: 48, at: 1.9},
  ]),

  // S2 5.3-11.0: SCALE CHECK (2,0)
  ...scene(2, 0, 11.5, [
    full(4.9, 'scale', SKY),
    {kind: 'fig', fig: 'dunes', x: 540, y: 1340, w: 1320, at: 4.9, enter: 'none', edge: false, sway: 0},
    {kind: 'fig', fig: 'pyramid', x: 560, y: 900, w: 980, at: 4.9, enter: 'none', sway: 0},
    {kind: 'numerals', text: '6,000,000', x: 540, y: 230, size: 150, at: 5.6, dur: 1.6, mode: 'count'},
    {kind: 'label', text: 'TONNES', x: 540, y: 370, rot: -3, size: 56, at: 6.9},
    {kind: 'fig', fig: 'block', x: 800, y: 1240, w: 210, at: 8.4, enter: 'none', sway: 0, z: 5,
      path: [{t: 8.4, x: 600, y: 1080}, {t: 9.1, x: 800, y: 1240}], opts: {tag: '2+ t'}},
    {kind: 'fig', fig: 'egyptian', x: 980, y: 1180, w: 170, at: 8.9, enter: 'right', z: 5, opts: {...WORKER(1), armL: [[9.3, 10], [9.7, 75]]}},
    {kind: 'label', text: '2+ TONNES EACH', x: 760, y: 1040, rot: -6, size: 46, at: 9.4},
  ]),

  // S3 11.0-16.0: TIME-LAPSE, tallest for ~3,800 years (3,0)
  ...scene(3, 0, 16.5, [
    full(10.6, 'lapse', 'linear-gradient(#2D3E66, #F2905A 60%, #F6D9A8)'),
    {kind: 'fig', fig: 'sun', x: 540, y: 260, w: 170, at: 10.6, enter: 'none', sway: 0,
      path: [{t: 11.0, x: -80, y: 960}, {t: 13.3, x: 540, y: 560}, {t: 15.7, x: 1160, y: 960}]},
    {kind: 'fig', fig: 'dunes', x: 540, y: 1340, w: 1320, at: 10.6, enter: 'none', edge: false, sway: 0},
    {kind: 'fig', fig: 'tower', x: 660, y: 900, w: 120, at: 11.8, enter: 'none', sway: 0, opts: {grow: [11.8, 12.8], h: 0.35}},
    {kind: 'fig', fig: 'tower', x: 810, y: 900, w: 120, at: 12.6, enter: 'none', sway: 0, opts: {grow: [12.6, 13.8], h: 0.5, color: '#9A8668'}},
    {kind: 'fig', fig: 'tower', x: 960, y: 900, w: 120, at: 13.6, enter: 'none', sway: 0, opts: {grow: [13.6, 15.0], h: 0.62, color: '#7E6E5A'}},
    {kind: 'fig', fig: 'pyramid', x: 330, y: 935, w: 580, at: 10.6, enter: 'none', sway: 0},
    {kind: 'numerals', text: '3,800', x: 540, y: 250, size: 180, at: 11.3, dur: 3.8, mode: 'count', color: '#FFFFFF'},
    {kind: 'label', text: 'YEARS AS THE TALLEST', x: 540, y: 410, rot: -3, size: 46, at: 12.4},
  ]),

  // S4 16.0-18.4: CASE FILE: GIZA (0,1), home base. Back at 93.4 for the caveat.
  ...scene(0, 1, undefined, [
    {kind: 'board', x: 540, y: 860, w: 1010, h: 1260, at: -1},
    card('CASE FILE: GIZA', 'How did the stone get there?', 540, 420, 780, -3, 16.1, 40),
    {kind: 'fig', fig: 'pyramid', x: 400, y: 820, w: 420, at: 16.5, sway: 0},
    {kind: 'pin', x: 400, y: 690, at: 16.6, size: 40},
    {kind: 'stamp', icon: 'question', x: 770, y: 820, size: 300, rot: 8, at: 17.3},
    card('HOW DEEP?', 'the lost branch', 540, 1080, 520, 3, 93.7, 56),
    {kind: 'label', text: 'STILL DEBATED', x: 540, y: 1330, rot: -5, size: 58, at: 94.6},
  ]),

  // S5 18.4-26.8: THEORY BOARD (1,1)
  ...scene(1, 1, 27.3, [
    {kind: 'board', x: 540, y: 860, w: 1010, h: 1260, at: 17.9},
    {kind: 'label', text: 'THEORIES', x: 540, y: 290, rot: -3, size: 56, at: 18.6},
    card('RAMPS', undefined, 270, 470, 360, -3, 20.27, 60),
    {kind: 'fig', fig: 'ramp', x: 270, y: 730, w: 380, at: 20.35, sway: 0},
    {kind: 'fig', fig: 'sledge', x: 250, y: 690, w: 150, rot: -27, at: 20.45, enter: 'none', sway: 0,
      path: [{t: 20.45, x: 140, y: 760, rot: -27}, {t: 23.4, x: 330, y: 660, rot: -27}], opts: {}},
    card('SLEDGES', undefined, 810, 470, 360, 3, 21.05, 60),
    {kind: 'fig', fig: 'sledge', x: 770, y: 760, w: 300, at: 21.1, sway: 0},
    {kind: 'fig', fig: 'egyptian', x: 960, y: 720, w: 110, at: 21.2, opts: {...WORKER(2), armR: [[21.2, 75]], armL: [[21.2, 60]]}},
    card('ALIENS?', undefined, 540, 980, 380, -2, 21.95, 60),
    {kind: 'fig', fig: 'ufo', x: 540, y: 1210, w: 330, at: 22.0, sway: 2},
    {kind: 'stamp', text: 'BUSTED', x: 540, y: 1040, size: 130, rot: -10, at: 22.75},
    {kind: 'stamp', text: 'POSSIBLE', x: 270, y: 540, size: 96, rot: -8, at: 25.0, color: GREEN},
    {kind: 'stamp', text: 'POSSIBLE', x: 810, y: 540, size: 96, rot: 6, at: 25.35, color: GREEN},
    {kind: 'label', text: 'the last stretch only', x: 540, y: 1340, rot: -2, size: 40, at: 25.9},
  ]),

  // S6 26.8-30.7: DRAGGING ACROSS THE DESERT (2,1)
  ...scene(2, 1, 31.2, [
    full(26.4, 'drag', DUSK),
    {kind: 'fig', fig: 'sun', x: 860, y: 360, w: 190, at: 26.4, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'dunes', x: 540, y: 1260, w: 1320, at: 26.4, enter: 'none', edge: false, sway: 0},
    {kind: 'fig', fig: 'pyramid', x: 930, y: 850, w: 220, at: 26.4, enter: 'none', sway: 0},
    {kind: 'route', points: [[160, 1080], [420, 1040], [700, 990], [880, 900]], at: 27.1, dur: 1.6, color: '#D7362B', width: 9},
    {kind: 'fig', fig: 'sledge', x: 200, y: 1080, w: 260, at: 26.4, enter: 'none', sway: 0,
      path: [{t: 27.0, x: 150, y: 1085}, {t: 30.3, x: 250, y: 1075}]},
    {kind: 'fig', fig: 'egyptian', x: 360, y: 1010, w: 150, at: 26.4, enter: 'none', walk: true,
      path: [{t: 27.0, x: 330, y: 1010}, {t: 30.3, x: 430, y: 1004}], opts: {...WORKER(0), armR: [[27, 75]], armL: [[27, 65]]}},
    {kind: 'fig', fig: 'egyptian', x: 460, y: 1000, w: 150, at: 26.4, enter: 'none', walk: true,
      path: [{t: 27.0, x: 440, y: 1000}, {t: 30.3, x: 540, y: 996}], opts: {...WORKER(1), armR: [[27, 75]], armL: [[27, 65]]}},
    {kind: 'stamp', icon: 'x', x: 640, y: 640, size: 260, rot: 0, at: 29.35},
    {kind: 'label', text: "DOESN'T ADD UP", x: 540, y: 330, rot: -4, size: 62, at: 29.5},
  ]),

  // S7 30.7-34.0: CLUE 1 on the map (3,1)
  ...scene(3, 1, 34.6, [
    {kind: 'fig', fig: 'egyptmap', x: 540, y: 900, w: 1000, at: 30.3, enter: 'none', sway: 0, edge: false},
    card('CLUE 1', 'The logbook', 280, 250, 380, -6, 31.1, 64),
    {kind: 'numerals', text: '2013', x: 790, y: 250, size: 130, at: 31.9, dur: 0.5, mode: 'type'},
    {kind: 'label', text: 'GIZA', x: 380, y: 470, rot: 4, size: 40, at: 32.0},
    {kind: 'route', points: [[490, 480], [620, 560], [750, 672]], at: 32.3, dur: 0.9, color: '#D7362B', width: 9},
    {kind: 'pin', x: 750, y: 672, at: 33.2, size: 48},
    {kind: 'label', text: 'WADI AL-JARF · RED SEA', x: 580, y: 800, rot: -4, size: 36, at: 33.4},
  ]),

  // S8 34.0-36.0: THE CAVE (0,2)
  ...scene(0, 2, 36.5, [
    full(33.6, 'cave', DUSK),
    {kind: 'fig', fig: 'cave', x: 540, y: 980, w: 1080, at: 33.6, enter: 'none', sway: 0, opts: {glow: [34.3, 35.0]}},
    {kind: 'fig', fig: 'scroll', x: 540, y: 1180, w: 320, at: 35.05, sway: 0, opts: {unroll: [35.05, 35.5]}},
    {kind: 'label', text: 'PAPYRUS', x: 540, y: 560, rot: -4, size: 60, at: 35.1},
  ]),

  // S9 36.0-41.4: THE LOGBOOK and INSPECTOR MERER (1,2)
  ...scene(1, 2, 41.9, [
    full(35.6, 'log', 'radial-gradient(circle at 50% 40%, #F4E6C4, #D8C08C)', '#E8D7A6'),
    {kind: 'fig', fig: 'scroll', x: 540, y: 560, w: 1000, at: 35.6, enter: 'none', sway: 0, opts: {unroll: [36.0, 37.4], red: true}},
    {kind: 'label', text: 'OLDEST WRITTEN PAPYRI EVER FOUND', x: 540, y: 860, rot: -3, size: 31, at: 36.8},
    {kind: 'fig', fig: 'egyptian', x: 330, y: 1150, w: 220, at: 38.45, enter: 'none', walk: true,
      path: [{t: 38.45, x: -150, y: 1150}, {t: 39.4, x: 330, y: 1150}], opts: {...MERER, armR: [[39.4, -10], [39.8, 60]]}},
    {kind: 'label', text: 'INSPECTOR MERER', x: 710, y: 1080, rot: 5, size: 46, at: 39.9},
  ]),

  // S10 41.4-48.8: TURA QUARRY, living diorama (2,2)
  ...scene(2, 2, 49.3, [
    full(41.0, 'tura', SKY),
    {kind: 'fig', fig: 'sun', x: 540, y: 260, w: 150, at: 41.0, enter: 'none', sway: 0,
      path: [{t: 41.5, x: -60, y: 760}, {t: 45.0, x: 540, y: 250}, {t: 48.6, x: 1140, y: 760}]},
    {kind: 'panel', x: 230, y: 880, w: 560, h: 640, fill: '#F4EFE3', at: 41.0, seed: 'cliff'},
    {kind: 'fig', fig: 'block', x: 140, y: 1120, w: 150, at: 41.0, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'block', x: 290, y: 1130, w: 150, at: 41.0, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'river', x: 540, y: 1330, w: 1400, at: 41.0, enter: 'none', sway: 0, edge: false},
    {kind: 'fig', fig: 'boat', x: 730, y: 1150, w: 560, at: 41.0, enter: 'none', sway: 0.8,
      path: [{t: 46.2, x: 730, y: 1150}, {t: 48.7, x: 1120, y: 1150}], opts: {blocks: 3, crew: 5}},
    {kind: 'fig', fig: 'block', x: 640, y: 1080, w: 120, at: 42.6, enter: 'none', sway: 0, until: 43.45, z: 6,
      path: [{t: 42.6, x: 320, y: 1040}, {t: 43.4, x: 660, y: 1090}]},
    {kind: 'fig', fig: 'egyptian', x: 380, y: 1010, w: 150, at: 41.0, enter: 'none',
      opts: {...WORKER(0), hold: 'lever', armR: [[42, 20], [42.5, 55], [43, 20], [43.5, 55], [44, 20], [44.5, 55]]}},
    {kind: 'fig', fig: 'egyptian', x: 490, y: 1010, w: 150, at: 41.0, enter: 'none', flip: true,
      opts: {...WORKER(2), hold: 'log', armR: [[41, 70]]}},
    {kind: 'fig', fig: 'egyptian', x: 960, y: 960, w: 160, at: 41.6, enter: 'right', opts: {...MERER, armR: [[42.2, 20], [42.6, 65]]}},
    {kind: 'label', text: 'TURA QUARRY', x: 250, y: 520, rot: -4, size: 46, at: 41.8},
    {kind: 'label', text: '~40 BOATMEN', x: 740, y: 880, rot: 4, size: 44, at: 43.3},
    {kind: 'label', text: 'WHITE LIMESTONE', x: 270, y: 660, rot: 3, size: 40, at: 45.2},
  ]),

  // S11 48.8-53.2: NOT BY ROAD. BY BOAT. (3,2)
  ...scene(3, 2, 53.7, [
    full(48.4, 'route', 'linear-gradient(#E9C27A, #E9C27A)', '#E9C27A'),
    {kind: 'fig', fig: 'river', x: 560, y: 900, w: 1700, rot: 90, at: 48.4, enter: 'none', sway: 0, edge: false},
    card('BY ROAD', undefined, 270, 300, 340, -6, 48.9, 60),
    {kind: 'stamp', icon: 'x', x: 270, y: 310, size: 200, rot: 0, at: 49.5},
    {kind: 'fig', fig: 'boat', x: 560, y: 1300, w: 420, rot: 90, at: 50.0, enter: 'none', sway: 0, z: 5,
      path: [{t: 50.0, x: 570, y: 1320, rot: 90}, {t: 52.8, x: 550, y: 560, rot: 90}], opts: {blocks: 3, crew: 4, sail: false}},
    {kind: 'fig', fig: 'pyramid', x: 860, y: 320, w: 280, at: 49.9, sway: 0},
    {kind: 'label', text: 'GIZA', x: 860, y: 460, rot: 4, size: 44, at: 50.2},
    {kind: 'label', text: 'TURA', x: 840, y: 1250, rot: -4, size: 44, at: 50.2},
    {kind: 'numerals', text: '200', x: 220, y: 800, size: 190, at: 51.05, dur: 1.2, mode: 'count'},
    {kind: 'label', text: 'BLOCKS A MONTH', x: 280, y: 960, rot: -4, size: 32, at: 51.5},
  ]),

  // S12 53.2-59.3: THE TURN, the water runs dry (0,3)
  ...scene(0, 3, 59.8, [
    full(52.8, 'turn', DUSK),
    {kind: 'fig', fig: 'dunes', x: 540, y: 1060, w: 1320, at: 52.8, enter: 'none', edge: false, sway: 0},
    {kind: 'fig', fig: 'pyramid', x: 820, y: 880, w: 420, at: 52.8, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'river', x: 540, y: 1210, w: 1320, at: 52.8, enter: 'none', sway: 0, edge: false, opts: {dry: [53.6, 55.6]}},
    {kind: 'fig', fig: 'boat', x: 420, y: 1120, w: 480, at: 52.8, enter: 'none', sway: 0, shake: [55.5, 55.8, 6],
      path: [{t: 53.0, x: 300, y: 1120, rot: 0}, {t: 55.0, x: 470, y: 1125, rot: 0}, {t: 55.6, x: 480, y: 1150, rot: -6}], opts: {blocks: 2, crew: 4}},
    {kind: 'label', text: 'GIZA', x: 820, y: 640, rot: 4, size: 44, at: 55.2},
    card('UNLESS…', undefined, 540, 420, 600, -5, 56.75, 84),
  ]),

  // S13 59.3-64.9: CLUE 2, the drill (1,3)
  ...scene(1, 3, 65.4, [
    full(59.0, 'drill', 'linear-gradient(#9FC9E8, #F6E3BC 34%, #F6E3BC)'),
    {kind: 'fig', fig: 'pyramid', x: 930, y: 700, w: 230, at: 59.0, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'drillsite', x: 540, y: 900, w: 760, at: 59.0, enter: 'none', sway: 0, edge: false, opts: {drill: [60.6, 63.4], core: [63.2, 64.6]}},
    card('CLUE 2', 'The mud', 270, 230, 380, -6, 59.56, 64),
    {kind: 'numerals', text: '2022', x: 790, y: 230, size: 120, at: 60.5, dur: 0.5, mode: 'type'},
    {kind: 'fig', fig: 'person', x: 170, y: 640, w: 150, at: 61.2, enter: 'left', opts: {role: 'passenger', suit: '#F4F1EA', pants: '#34557F', hair: 'bun', skin: '#D9A07A'}},
    {kind: 'label', text: 'SCIENTISTS', x: 190, y: 420, rot: -4, size: 36, at: 61.8},
  ]),

  // S14 64.9-68.4: POLLEN under the magnifier (2,3)
  ...scene(2, 3, 68.9, [
    full(64.5, 'pollen', 'radial-gradient(circle at 50% 40%, #F7F0DE, #E2D3AE)', '#EFE6D2'),
    {kind: 'fig', fig: 'reeds', x: 190, y: 1140, w: 420, at: 66.3, enter: 'none', sway: 0, opts: {grow: [66.3, 67.6], n: 5}},
    {kind: 'fig', fig: 'reeds', x: 900, y: 1150, w: 400, at: 66.5, enter: 'none', sway: 0, opts: {grow: [66.5, 67.8], n: 5}},
    {kind: 'fig', fig: 'magnifier', x: 540, y: 690, w: 760, at: 64.4, sway: 0.5},
    {kind: 'fig', fig: 'pollen', x: 170, y: 330, w: 130, at: 65.3, sway: 0},
    {kind: 'fig', fig: 'pollen', x: 920, y: 300, w: 110, at: 65.6, sway: 0, opts: {color: '#9DBF5A', seed: 2}},
    {kind: 'fig', fig: 'pollen', x: 960, y: 980, w: 120, at: 65.9, sway: 0, opts: {seed: 4}},
    {kind: 'label', text: 'PAPYRUS + RIVER PLANTS', x: 540, y: 1180, rot: -3, size: 44, at: 66.0},
  ]),

  // S15 68.4-71.6: A LOST ARM OF THE NILE reaches the pyramids (3,3)
  ...scene(3, 3, 72.1, [
    full(68.0, 'arm', SKY),
    {kind: 'fig', fig: 'dunes', x: 540, y: 1000, w: 1320, at: 68.0, enter: 'none', edge: false, sway: 0},
    {kind: 'fig', fig: 'pyramid', x: 760, y: 760, w: 520, at: 68.0, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'river', x: 540, y: 1150, w: 1400, at: 68.0, enter: 'none', sway: 0, edge: false, opts: {fill: [68.5, 69.8], bank: '#F0D08E'}},
    {kind: 'fig', fig: 'reeds', x: 180, y: 980, w: 250, at: 69.3, enter: 'none', sway: 0, opts: {grow: [69.3, 70.3], n: 4}},
    {kind: 'fig', fig: 'palm', x: 1000, y: 880, w: 170, at: 69.6, sway: 0},
    {kind: 'fig', fig: 'boat', x: 380, y: 1080, w: 360, at: 70.0, enter: 'left', sway: 0.8, opts: {blocks: 2, crew: 4}},
    {kind: 'label', text: 'A LOST ARM OF THE NILE', x: 540, y: 330, rot: -3, size: 52, at: 68.9},
  ]),

  // S16 71.6-77.0: CLUE 3, radar from space (0,4)
  ...scene(0, 4, 77.5, [
    full(71.2, 'orbit', 'radial-gradient(circle at 50% 30%, #23365E, #0B1222 80%)', '#0B1222'),
    card('CLUE 3', 'Radar from space', 270, 230, 380, -6, 71.64, 60),
    {kind: 'numerals', text: '2024', x: 790, y: 230, size: 120, at: 72.6, dur: 0.5, mode: 'type', color: '#FFFFFF'},
    {kind: 'fig', fig: 'dunes', x: 540, y: 1260, w: 1320, at: 71.2, enter: 'none', edge: false, sway: 0, opts: {back: '#C99A52', mid: '#D9B061', front: '#E9C27A'}},
    {kind: 'fig', fig: 'satellite', x: 540, y: 620, w: 560, at: 72.6, enter: 'none', sway: 0.6,
      path: [{t: 72.6, x: -320, y: 720}, {t: 74.0, x: 540, y: 620}], opts: {ping: true}},
    {kind: 'label', text: 'RADAR SEES UNDER THE SAND', x: 540, y: 960, rot: -3, size: 40, at: 75.0},
  ]),

  // S17 77.0-79.3: THE BURIED CHANNEL lights up (1,4)
  ...scene(1, 4, 79.8, [
    full(76.6, 'buried', DUSK),
    {kind: 'fig', fig: 'buried', x: 540, y: 900, w: 1060, at: 76.6, enter: 'none', sway: 0, edge: false, opts: {reveal: [77.3, 78.6]}},
    {kind: 'fig', fig: 'pyramid', x: 250, y: 530, w: 220, at: 76.6, enter: 'none', sway: 0},
    {kind: 'label', text: 'A BURIED RIVER CHANNEL', x: 540, y: 330, rot: -3, size: 50, at: 77.6},
  ]),

  // S18 79.3-86.5: 64 KM, 31 PYRAMIDS, causeways to its edge (2,4)
  ...scene(2, 4, 87.0, [
    full(78.9, 'branch', 'linear-gradient(#E9C27A, #E9C27A)', '#E9C27A'),
    {kind: 'fig', fig: 'branchmap', x: 670, y: 760, w: 520, at: 78.9, enter: 'none', sway: 0, opts: {draw: [79.3, 80.9], pops: POPS, cause: [83.9, 85.4], river: true}},
    {kind: 'numerals', text: '64 KM', x: 200, y: 300, size: 88, at: 79.6, dur: 0.6, mode: 'type'},
    {kind: 'numerals', text: '31', x: 200, y: 680, size: 180, at: 81.35, dur: 2.0, mode: 'count'},
    {kind: 'label', text: 'PYRAMIDS', x: 200, y: 840, rot: -4, size: 34, at: 81.8},
    {kind: 'label', text: 'CAUSEWAYS', x: 200, y: 1080, rot: -4, size: 32, at: 84.0},
    {kind: 'label', text: "TODAY'S NILE", x: 860, y: 1320, rot: 4, size: 34, at: 80.6},
  ]),

  // S19 86.5-93.4: THE RIVER LEFT THEM (3,4)
  ...scene(3, 4, 93.9, [
    full(86.1, 'answer', SKY),
    {kind: 'fig', fig: 'dunes', x: 540, y: 1000, w: 1320, at: 86.1, enter: 'none', edge: false, sway: 0},
    {kind: 'fig', fig: 'pyramid', x: 270, y: 800, w: 440, at: 86.1, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'pyramid', x: 500, y: 860, w: 250, at: 86.1, enter: 'none', sway: 0},
    {kind: 'panel', x: 540, y: 1420, w: 1240, h: 700, fill: '#F0D08E', at: 86.1, seed: 'answer-sand', torn: false},
    {kind: 'fig', fig: 'river', x: 540, y: 1160, w: 1400, at: 86.1, enter: 'none', sway: 0, edge: false,
      path: [{t: 89.2, x: 540, y: 1160}, {t: 91.0, x: 1180, y: 1160}], opts: {dry: [91.2, 92.9], bank: 'none'}},
    {kind: 'stamp', text: 'EVIDENCE', x: 540, y: 380, size: 170, rot: -8, at: 89.15, color: '#1F7A45'},
    {kind: 'label', text: 'DRIFTED EAST →', x: 760, y: 600, rot: 4, size: 44, at: 90.8},
  ]),

  // S20 96.3-102.4: CORE ON SITE, FINE STONE BY WATER (1,5)
  ...scene(1, 5, 102.9, [
    full(95.9, 'core', SKY),
    {kind: 'fig', fig: 'dunes', x: 540, y: 1000, w: 1320, at: 95.9, enter: 'none', edge: false, sway: 0},
    {kind: 'fig', fig: 'pyramid', x: 290, y: 780, w: 460, at: 95.9, enter: 'none', sway: 0},
    {kind: 'panel', x: 540, y: 1420, w: 1240, h: 700, fill: '#F0D08E', at: 95.9, seed: 'core-sand', torn: false},
    {kind: 'fig', fig: 'river', x: 540, y: 1200, w: 1400, at: 95.9, enter: 'none', sway: 0, edge: false, opts: {bank: 'none'}},
    {kind: 'fig', fig: 'block', x: 600, y: 960, w: 130, at: 96.4, enter: 'none', sway: 0, opts: {color: 'local'}},
    {kind: 'fig', fig: 'egyptian', x: 760, y: 880, w: 140, at: 96.4, enter: 'none', opts: {...WORKER(1), hold: 'lever', armR: [[96.5, 20], [97, 55], [97.5, 20], [98, 55], [98.5, 20]]}},
    {kind: 'label', text: 'CORE: CUT ON THE PLATEAU', x: 540, y: 340, rot: -3, size: 38, at: 96.9},
    {kind: 'fig', fig: 'boat', x: 700, y: 1150, w: 380, at: 98.9, enter: 'none', sway: 0, z: 5, flip: true,
      path: [{t: 98.9, x: 1450, y: 1150}, {t: 100.6, x: 680, y: 1150}], opts: {blocks: 2, crew: 3, sail: false}},
    {kind: 'fig', fig: 'boat', x: 1000, y: 1260, w: 360, at: 99.8, enter: 'none', sway: 0, z: 5, flip: true,
      path: [{t: 99.8, x: 1500, y: 1260}, {t: 101.8, x: 880, y: 1260}], opts: {blocks: 2, crew: 3, sail: false, cargo: '#B94A3C'}},
    {kind: 'label', text: 'WHITE TURA LIMESTONE', x: 600, y: 520, rot: 4, size: 34, at: 99.6},
    {kind: 'label', text: 'ASWAN GRANITE', x: 640, y: 620, rot: -4, size: 34, at: 100.6},
  ]),

  // S21 102.4-112.2: ECHO, the road under the sand + end card (2,5)
  ...scene(2, 5, undefined, [
    full(102.0, 'echo', 'linear-gradient(#5A3D6E, #F2905A 50%, #F6D9A8)'),
    {kind: 'fig', fig: 'sun', x: 540, y: 690, w: 260, at: 102.0, enter: 'none', sway: 0, opts: {color: '#FF9F45', ray: '#FFC07A'}},
    {kind: 'fig', fig: 'buried', x: 540, y: 1190, w: 1200, at: 102.0, enter: 'none', sway: 0, edge: false, opts: {reveal: [104.9, 106.3]}},
    {kind: 'fig', fig: 'pyramid', x: 330, y: 700, w: 520, at: 102.0, enter: 'none', sway: 0, opts: {light: '#C98F4A', shade: '#8F5E2A'}},
    {kind: 'fig', fig: 'pyramid', x: 770, y: 740, w: 320, at: 102.0, enter: 'none', sway: 0, opts: {light: '#C98F4A', shade: '#8F5E2A'}},
    {kind: 'numerals', text: '2,300,000', x: 540, y: 300, size: 150, at: 102.6, dur: 1.6, mode: 'count', color: '#FFFFFF'},
    {kind: 'label', text: 'THE ROAD THAT CARRIED THEM', x: 540, y: 1100, rot: -3, size: 40, at: 105.4},
  ]),
];

// ---------------------------------------------------------------- camera
// Egypt on the paper globe sits up and right of its centre: the dive aims there.
const cameraVertical: CamKey[] = [
  cam(0, 0, 0, 1.0, 'smooth', 0, -100),
  cam(1.25, 0, 0, 3.4, 'smooth', 90, -240),
  cam(1.3, 1, 0, 1.6, 'cut'),
  cam(2.6, 1, 0, 1.0, 'smooth'),
  cam(4.85, 1, 0, 1.04, 'linear'),
  ...shot(5.3, 2, 0, 11.0, 1.0, 1.05),
  ...shot(11.0, 3, 0, 16.0, 1.0, 1.04),
  ...shot(16.0, 0, 1, 18.4, 1.0, 1.06),
  ...shot(18.4, 1, 1, 26.8, 1.0, 1.04),
  ...shot(26.8, 2, 1, 30.7, 1.0, 1.06),
  ...shot(30.7, 3, 1, 34.0, 1.0, 1.05),
  cam(34.0, 0, 2, 1.0, 'whip'),
  cam(35.5, 0, 2, 1.25, 'smooth', 0, 160),
  ...shot(36.0, 1, 2, 41.4, 1.0, 1.04),
  ...shot(41.4, 2, 2, 48.8, 1.0, 1.05),
  ...shot(48.8, 3, 2, 53.2, 1.0, 1.04),
  ...shot(53.2, 0, 3, 59.3, 1.0, 1.06),
  ...shot(59.3, 1, 3, 64.9, 1.0, 1.04),
  ...shot(64.9, 2, 3, 68.4, 1.0, 1.06),
  ...shot(68.4, 3, 3, 71.6, 1.0, 1.04),
  ...shot(71.6, 0, 4, 77.0, 1.0, 1.04),
  ...shot(77.0, 1, 4, 79.3, 1.0, 1.05),
  ...shot(79.3, 2, 4, 86.5, 1.0, 1.04),
  ...shot(86.5, 3, 4, 93.4, 1.0, 1.05),
  ...shot(93.4, 0, 1, 96.3, 1.0, 1.04, 0, 120),
  ...shot(96.3, 1, 5, 102.4, 1.0, 1.04),
  cam(102.4, 2, 5, 1.0, 'whip'),
  cam(104.6, 2, 5, 1.0, 'linear'),
  cam(106.5, 2, 5, 1.06, 'smooth', 0, 80),
  cam(112.2, 2, 5, 1.08, 'linear', 0, 80),
];

// ---------------------------------------------------------------- sound effects
const whips = [5.2, 10.9, 15.9, 18.3, 26.7, 30.6, 33.9, 35.9, 41.3, 48.7, 53.1, 59.2, 64.8, 68.3, 71.5, 76.9, 79.2, 86.4, 93.3, 96.2, 102.3];
const S = (src: string, at: number, volume: number) => ({src: `sfx/${src}.wav`, at, volume});

export const filmProps: HybridProps = {
  duration: 112.2,
  vo: 'vo/vo.wav',
  music: 'music/bed.wav',
  captions: {words: WORDS, y: 1500, size: 80},
  endCard: {at: 108.4, dur: 3.6, line: 'NEW CASE EVERY DAY'},
  segments: [
    {style: 'vox', from: 0, to: 112.2, props: {
      palette: 'paper', world: {w: 1080 + COLW * 3, h: 1920 + ROWH * 5}, light: 0.45, grain: 0.04,
      cameraVertical, pieces,
    }},
  ],
  sfx: [
    ...whips.map((t) => S('whip', t, 0.3)),
    S('sheet_reveal', 1.25, 0.4),
    ...[1.4, 1.6, 1.8, 2.0, 2.2, 2.4].map((t) => S('desk_thud', t, 0.22)),
    S('tick', 6.9, 0.3), S('papers_drop', 8.5, 0.35), S('desk_thud', 9.1, 0.45),
    ...[11.8, 12.6, 13.6].map((t) => S('paper_slide', t, 0.22)),
    S('papers_drop', 16.1, 0.4), S('tape', 16.6, 0.25), S('stamp', 17.3, 0.5),
    S('tape', 18.6, 0.22), S('papers_drop', 20.27, 0.3), S('papers_drop', 21.05, 0.3), S('papers_drop', 21.95, 0.3),
    S('stamp', 22.75, 0.55), S('stamp', 25.0, 0.45), S('stamp', 25.35, 0.45), S('tape', 25.9, 0.22),
    S('marker_underline', 27.1, 0.3), S('stamp', 29.35, 0.5), S('tape', 29.5, 0.22),
    S('papers_drop', 31.1, 0.35), S('type_label', 31.9, 0.35), S('marker_underline', 32.3, 0.3), S('tick', 33.2, 0.35), S('tape', 33.4, 0.22),
    S('paper_slide', 35.05, 0.3), S('tape', 35.1, 0.22),
    S('sheet_reveal', 36.0, 0.35), S('tape', 36.8, 0.22), S('tape', 39.9, 0.22),
    S('tape', 41.8, 0.22), S('cart_clank', 42.55, 0.25), S('desk_thud', 43.4, 0.3), S('tape', 43.3, 0.22), S('tape', 45.2, 0.22),
    S('papers_drop', 48.9, 0.3), S('stamp', 49.5, 0.5), S('paper_slide', 50.0, 0.3), S('tape', 50.2, 0.22),
    ...[0, 1, 2, 3, 4].map((i) => S('tick', 51.05 + i * 0.25, 0.25)), S('tape', 51.5, 0.22),
    S('paper_slide', 55.5, 0.3), S('desk_thud', 55.6, 0.35), S('tape', 55.2, 0.22), S('papers_drop', 56.75, 0.4),
    S('papers_drop', 59.56, 0.35), S('type_label', 60.5, 0.35), S('type_line', 60.7, 0.25), S('type_line', 62.0, 0.25), S('tick', 63.4, 0.3), S('paper_slide', 63.3, 0.3),
    S('paper_slide', 64.85, 0.3), S('tick', 65.3, 0.25), S('tick', 65.6, 0.25), S('tick', 65.9, 0.25), S('tape', 66.0, 0.22),
    S('sheet_reveal', 68.5, 0.3), S('tape', 68.9, 0.22),
    S('papers_drop', 71.64, 0.35), S('type_label', 72.6, 0.35), S('paper_slide', 72.7, 0.3), S('tape', 75.0, 0.22),
    S('sheet_reveal', 77.3, 0.4), S('tape', 77.6, 0.22),
    S('marker_underline', 79.3, 0.35), S('type_label', 79.6, 0.3), S('tape', 80.6, 0.2),
    ...POPS.filter((_, i) => i % 3 === 0).map((t) => S('tick', t, 0.2)), S('tape', 81.8, 0.22),
    S('marker_underline', 83.9, 0.3), S('tape', 84.0, 0.22),
    S('stamp', 89.15, 0.6), S('desk_thud', 89.15, 0.5), S('paper_slide', 89.3, 0.25), S('tape', 90.8, 0.22),
    S('papers_drop', 93.7, 0.35), S('stamp', 94.6, 0.5),
    S('tape', 96.9, 0.22), S('desk_thud', 97.0, 0.2), S('desk_thud', 98.0, 0.2), S('paper_slide', 98.9, 0.25), S('paper_slide', 99.8, 0.25),
    S('tape', 99.6, 0.22), S('tape', 100.6, 0.22),
    S('sheet_reveal', 104.9, 0.35), S('tape', 105.4, 0.22),
    S('paper_slide', 108.45, 0.3), S('tick', 109.55, 0.45), S('tick', 110.45, 0.45),
  ],
};
