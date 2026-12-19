// The Tomb No One Opens, 9:16 Short, about 116 s. History's secrets, investigated.
// Every hill, figure, map, scroll, soldier, truck and chart is a paper cut-out drawn in code (vox/illo.tsx,
// vox/moai.tsx for the sky and the clock, vox/tomb.tsx). People are generic cartoons labelled by role; the
// emperor is a silhouette with no likeness. Facts: dossier.md. Film time everywhere (from the narration's
// word times). Each scene is laid out in frame coordinates (1080 x 1920) on a grid of regions in one world;
// the camera whips between regions. Look (the owner's note after Antikythera): one big subject per frame,
// short big labels, lit scenery with parallax hills, a glow behind the hero, long holds on the key images.
// Silver is only ever mercury.
import {HybridProps} from './Hybrid';
import {Piece} from './vox/VoxDoc';
import {CamKey} from './vox/world';
import './vox/moai';
import './vox/tomb';
import {WORDS} from './words';

const COLW = 1280;
const ROWH = 2120;
const GREEN = '#1F7A45';
const RED = '#C9161D';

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
  ({kind: 'fig', fig: 'card', x, y, w, rot, at, enter: 'drop', sway: 0.6, z: 8, opts: {title, sub, size}});
const fig = (f: string, x: number, y: number, w: number, at: number, extra: Any = {}) => ({kind: 'fig', fig: f, x, y, w, at, ...extra});
const label = (text: string, x: number, y: number, at: number, size = 52, rot = -3) => ({kind: 'label', text, x, y, rot, size, at});
const paper = (x: number, y: number, w: number, h: number, at: number, seed: string) => ({kind: 'panel', x, y, w, h, fill: '#F4EFE3', at, seed, torn: true});
const sky = (at: number, mode: string, hill = 1240, extra: Any = {}) =>
  fig('scenery', 540, 960, 1240, at, {enter: 'none', sway: 0, edge: false, z: 0, opts: {mode, hill, sea: false, ...extra}});
/** The tomb mound with its ground line at groundY (box 1080 x 1100, ground at 560 of 1100). */
const mound = (groundY: number, w: number, at: number, opts: Any = {}, extra: Any = {}) =>
  fig('mound', 540, groundY + w * (550 - 560) / 1080, w, at, {enter: 'none', sway: 0, edge: false, opts, ...extra});

const SPACE = 'radial-gradient(circle at 50% 40%, #23365E, #0B1222 80%)';
const GOLD = 'radial-gradient(circle at 50% 38%, #FFE9A8, #F5B24A 55%, #C86A1E)';
const LIGHT = 'radial-gradient(circle at 40% 35%, #FFF6DE, #E9D8B4 70%, #CDB68A)';
const DUST = 'linear-gradient(#E8CF9A, #C9A46A 45%, #A67E4C)';
const PURPLE = 'radial-gradient(circle at 50% 42%, #5A3E6E, #2A2238 70%, #17121F)';

const hookHill = (at: number, extra: Any = {}) => [
  sky(at, 'sunset', 860, {drift: 0.5}),
  mound(860, 1080, at, {mode: 'dusk', rivers: 0, ...extra}),
];

const pieces: Piece[] = [
  // S0 0-1.4: ORBIT DIVE, a paper globe turned to China (0,0)
  ...scene(0, 0, 1.7, [
    full(-1, 'space', SPACE, '#0E1528'),
    fig('chinaglobe', 540, 860, 880, -1, {enter: 'none', sway: 0, opts: {pulse: 0.2}}),
  ]),

  // S1 1.4-6.56: THE HOOK, a huge hill at dusk; the ground slices open to a silver glow (1,0)
  ...scene(1, 0, 6.9, [
    ...hookHill(1.0, {cut: [3.7, 5.0], hazard: 5.3}),
    label('NEVER OPENED', 540, 240, 2.4, 70, -4),
  ]),

  // S2 6.56-12.4: THE FIRST EMPEROR, a generic silhouette; died 210 BC (2,0)
  ...scene(2, 0, 12.7, [
    full(6.2, 'gold', GOLD, '#F5B24A'),
    fig('emperor', 540, 740, 540, 6.6, {enter: 'bottom', sway: 0.3, opts: {rim: '#FFE9A8'}}),
    label('FIRST EMPEROR', 540, 1150, 8.6, 64, -3),
    label('QIN SHI HUANG', 540, 1270, 7.0, 46, 2),
    {kind: 'numerals', text: '210 BC', x: 540, y: 300, size: 190, at: 10.9, dur: 0.6, mode: 'type', color: '#FFFFFF'},
  ]),

  // S3 12.4-17.86: TIME-LAPSE, the hill rises over nearly forty years (3,0)
  ...scene(3, 0, 18.2, [
    sky(12.0, 'day', 1150, {drift: 1}),
    mound(1150, 1000, 12.0, {mode: 'day', grow: [12.5, 16.4]}),
    label('246 BC', 260, 1300, 12.7, 50, -3),
    label('208 BC', 820, 1300, 15.6, 50, 3),
    {kind: 'numerals', text: '~40', x: 540, y: 270, size: 200, at: 13.6, dur: 0.6, mode: 'type', color: '#FFFFFF'},
    label('YEARS OF WORK', 540, 430, 14.2, 54, 3),
    label('A MAN-MADE HILL', 540, 560, 16.4, 52, -3),
  ]),

  // S4 17.86-23.0: THE HISTORIAN, about a century later, writes down what was inside (0,1)
  ...scene(0, 1, 23.3, [
    sky(17.5, 'night', 1250, {drift: 0.3}),
    {kind: 'panel', x: 300, y: 980, w: 760, h: 760, fill: 'rgba(255,170,80,0)', gradient: 'radial-gradient(circle, rgba(255,180,90,.55), rgba(255,140,40,0) 70%)', at: 17.6, seed: 'lamp', torn: false},
    fig('person', 250, 1060, 300, 17.9, {enter: 'left', opts: {role: 'passenger', seated: true, suit: '#6A3A8A', pants: '#2A2238', skin: '#D9A877', hair: 'bun', hairColor: '#1A1410', armR: [[18.0, 20], [19.0, 60], [20.0, 40], [21.0, 60], [22.0, 40]], seed: 6}}),
    fig('bamboo', 720, 980, 620, 18.3, {enter: 'pop', sway: 0.2, opts: {unroll: [18.4, 20.4], write: [19.0, 22.6]}}),
    label('~100 YEARS LATER', 540, 260, 18.4, 60, -3),
    label('HISTORIAN · SIMA QIAN', 540, 1300, 19.8, 46, 2),
  ]),

  // S5 23.0-33.5: SIMA QIAN'S ACCOUNT, stars, crossbows, rivers of mercury; CASE FILE (1,1)
  ...scene(1, 1, 33.8, [
    full(22.6, 'parch', LIGHT, '#E9D8B4'),
    fig('palace', 540, 880, 900, 22.9, {enter: 'none', sway: 0, edge: false, opts: {stars: 23.2, bows: 24.7, rivers: [27.0, 29.6]}}),
    label("SIMA QIAN'S ACCOUNT", 540, 230, 23.0, 54, -2),
    label('STARS', 540, 520, 23.6, 52, 3),
    label('CROSSBOWS', 540, 760, 25.0, 52, -3),
    label('RIVERS OF MERCURY', 540, 1210, 27.4, 52, 2),
    card('CASE FILE', 'The first emperor', 760, 1320, 520, -5, 30.8, 52),
    {kind: 'stamp', icon: 'question', x: 260, y: 1280, size: 220, rot: -8, at: 31.6},
  ]),

  // S6 33.5-40.0: CLUE 1, 1974: farmers digging a well hit clay (2,1)
  ...scene(2, 1, 40.3, [
    sky(33.1, 'day', 820, {drift: 1}),
    {kind: 'panel', x: 540, y: 1380, w: 1240, h: 1120, fill: '#C9A46A', gradient: DUST, at: 33.1, seed: 'field', torn: false},
    card('CLUE 1', 'The clay army', 270, 230, 380, -6, 33.6, 64),
    {kind: 'numerals', text: '1974', x: 800, y: 250, size: 150, at: 34.5, dur: 0.5, mode: 'type', color: '#FFFFFF'},
    fig('person', 200, 1010, 260, 34.6, {enter: 'left', opts: {role: 'passenger', suit: '#4E7A3A', pants: '#3A3A2A', skin: '#C98B5E', hair: 'short', hairColor: '#1E1612', seed: 7}}),
    fig('person', 880, 1010, 260, 34.9, {enter: 'right', flip: true, opts: {role: 'passenger', suit: '#A8562E', pants: '#3A3A2A', skin: '#B97A4E', hair: 'short', hairColor: '#1E1612', seed: 8}}),
    fig('well', 540, 960, 640, 35.0, {enter: 'pop', sway: 0, edge: true, opts: {dig: [35.3, 37.6], head: 37.7}}),
    label('FARMERS DIGGING A WELL', 540, 560, 35.4, 46, 3),
    label('CLAY!', 540, 1290, 37.8, 80, -5),
  ]),

  // S7 40.0-47.95: THE ARMY, more than 8,000 life-size soldiers; the historian never mentioned them (3,1)
  ...scene(3, 1, 48.3, [
    full(38.0, 'pit', DUST, '#C9A46A'),
    fig('army', 540, 900, 1240, 38.3, {enter: 'none', sway: 0, edge: false, opts: {rise: [38.4, 41.6]}}),
    {kind: 'numerals', text: '8,000+', x: 540, y: 220, size: 170, at: 40.6, dur: 0.6, mode: 'type', color: '#FFFFFF'},
    label('LIFE-SIZE SOLDIERS', 540, 370, 41.4, 52, 3),
    card('NOT IN SIMA QIAN', 'His account never names them', 540, 660, 640, -3, 43.9, 46),
    label('WHAT ELSE IS DOWN THERE?', 540, 1310, 46.0, 50, -3),
  ]),

  // S8 47.95-57.4: CLUE 2, the 1980s soil tests: unusually high mercury over the tomb (0,2)
  ...scene(0, 2, 57.7, [
    sky(47.6, 'day', 1000, {drift: 1}),
    mound(1000, 1000, 47.6, {mode: 'day', cores: [49.4, 52.4], hot: 55.0}),
    card('CLUE 2', 'The soil', 800, 230, 380, 5, 48.1, 64),
    label('1980s', 800, 420, 49.2, 56, 3),
    fig('gauge', 330, 340, 400, 52.9, {sway: 0, opts: {swing: [53.2, 55.0]}}),
    label('UP TO 1,440 ppb', 330, 590, 55.2, 46, -3),
    label('RIGHT ABOVE THE TOMB', 540, 1300, 55.6, 50, 2),
  ]),

  // S9 57.4-69.85: CLUE 3, 2016: a laser measures the air; mercury several times higher; cracks (1,2)
  ...scene(1, 2, 70.2, [
    sky(57.0, 'night', 1150, {drift: 0.3}),
    mound(1150, 1000, 57.0, {mode: 'night', hot: 64.6, cracks: 67.6, wisps: [67.8, 69.8]}),
    fig('lidar', 540, 1150 - 1005 + 550, 1080, 57.0, {enter: 'none', sway: 0, edge: false, opts: {on: 60.9, sweep: [61.0, 69.6]}}),
    card('CLUE 3', 'The air', 270, 230, 380, -6, 57.6, 64),
    {kind: 'numerals', text: '2016', x: 270, y: 430, size: 130, at: 58.3, dur: 0.5, mode: 'type', color: '#FFFFFF'},
    fig('bars', 760, 470, 520, 63.2, {sway: 0.2, opts: {a: 63.4, b: 65.0}}),
    label('LEAKING THROUGH CRACKS?', 540, 1300, 67.9, 48, -3),
  ]),

  // S10 69.85-80.6: THE CONCLUSION, "only explained by the mound": EVIDENCE (2,2)
  ...scene(2, 2, 80.9, [
    {kind: 'board', x: 540, y: 860, w: 1010, h: 1260, at: 69.5},
    card('2020 STUDY', 'The laser team', 300, 340, 440, -5, 70.0, 56),
    card('SIMA QIAN', '~100 years after', 780, 360, 440, 4, 70.6, 56),
    mound(860, 460, 71.0, {mode: 'dusk', hot: 71.8}, {enter: 'pop', edge: true, sway: 0.3}),
    label('“ONLY EXPLAINED', 540, 900, 72.6, 58, -3),
    label('BY THE MOUND”', 560, 1000, 73.6, 58, -3),
    paper(540, 1220, 760, 300, 76.95, 'p1'),
    {kind: 'stamp', text: 'EVIDENCE', x: 540, y: 1220, size: 220, rot: -8, at: 77.0, color: GREEN},
    label('MORE BELIEVABLE', 540, 230, 78.8, 54, 3),
  ]),

  // S11 80.6-92.3: THE DOUBTS, rivers never seen; a newer study; local pollution? STILL DEBATED (3,2)
  ...scene(3, 2, 92.6, [
    {kind: 'board', x: 540, y: 860, w: 1010, h: 1260, at: 80.2},
    label('RIVERS: NEVER SEEN', 540, 300, 81.2, 58, -3),
    card('NEWER STUDY', 'Soil not clearly raised', 540, 560, 640, 2, 83.3, 54),
    label('LOCAL POLLUTION?', 420, 860, 86.6, 56, -3),
    fig('factory', 830, 860, 260, 86.9, {sway: 0.3}),
    label('NOBODY CAN PROVE IT', 540, 1080, 89.0, 48, 3),
    label('STILL DEBATED', 540, 1270, 90.0, 78, -6),
  ]),

  // S12 92.3-103.6: WHY IT STAYS SHUT, the painted soldier: curls in 15 s, flakes in 4 min (0,3)
  ...scene(0, 3, 103.9, [
    full(91.9, 'purple', PURPLE, '#2A2238'),
    {kind: 'panel', x: 540, y: 820, w: 900, h: 900, fill: 'rgba(255,200,120,0)', gradient: 'radial-gradient(circle, rgba(255,190,110,.5), rgba(255,150,60,0) 70%)', at: 92.0, seed: 'halo', torn: false},
    fig('soldier', 540, 830, 500, 92.4, {enter: 'bottom', sway: 0.2, opts: {paint: true, curl: [99.6, 100.8], flake: [101.3, 103.3]}}),
    label('OPEN IT, DESTROY IT?', 540, 200, 92.9, 54, -3),
    label('DRY AIR', 230, 760, 97.6, 50, -4),
    fig('clock', 210, 470, 240, 99.2, {sway: 0, opts: {sweep: [99.4, 103.2], turn: 1}}),
    {kind: 'numerals', text: '15 SEC', x: 850, y: 440, size: 110, at: 100.2, dur: 0.5, mode: 'type', color: '#FFFFFF'},
    label('CURL', 850, 560, 100.4, 48, 3),
    {kind: 'numerals', text: '4 MIN', x: 850, y: 760, size: 110, at: 101.9, dur: 0.5, mode: 'type', color: '#FFFFFF'},
    label('FLAKE OFF', 850, 880, 102.2, 48, -3),
  ]),

  // S13 103.6-112.0: THE ECHO, back at the hill at dusk; the emperor waits beyond the silver (1,3)
  ...scene(1, 3, 112.3, [
    ...hookHill(103.2, {cut: [103.4, 103.5], ghost: 1, hazard: 103.3}),
    label('STILL CLOSED', 540, 240, 104.4, 70, -4),
    label('STILL WAITING', 540, 1310, 110.5, 60, 3),
  ]),

  // S14 112.0-116: back out to the globe (the opening frame), then the end card (0,4)
  ...scene(0, 4, undefined, [
    full(111.6, 'space2', SPACE, '#0E1528'),
    fig('chinaglobe', 540, 860, 880, 111.6, {enter: 'none', sway: 0, opts: {pulse: 112.0}}),
  ]),
];

// ---------------------------------------------------------------- camera
// The tomb dot on the globe sits at about (648, 792) in frame coordinates: the dive aims there.
const cameraVertical: CamKey[] = [
  cam(0, 0, 0, 1.0, 'smooth', 0, -100),
  cam(1.35, 0, 0, 3.6, 'smooth', 108, -168),
  cam(1.4, 1, 0, 1.25, 'cut', 0, -60),
  cam(3.2, 1, 0, 1.0, 'smooth', 0, 40),
  cam(6.4, 1, 0, 1.06, 'linear', 0, 80),
  ...shot(6.56, 2, 0, 12.4, 1.0, 1.08),
  ...shot(12.4, 3, 0, 17.86, 1.0, 1.05, 0, 40),
  ...shot(17.86, 0, 1, 23.0, 1.0, 1.06),
  cam(23.0, 1, 1, 1.0, 'whip'),
  cam(24.3, 1, 1, 1.12, 'smooth', 0, -300),
  cam(26.6, 1, 1, 1.12, 'smooth', 0, -160),
  cam(29.8, 1, 1, 1.1, 'smooth', 0, 200),
  cam(30.6, 1, 1, 1.0, 'smooth', 0, 40),
  cam(33.1, 1, 1, 1.02, 'linear', 0, 40),
  ...shot(33.5, 2, 1, 38.0, 1.0, 1.06),
  cam(38.0, 3, 1, 1.0, 'whip'),
  cam(41.8, 3, 1, 1.0, 'smooth'),
  cam(47.5, 3, 1, 1.06, 'linear', 0, 40),
  ...shot(47.95, 0, 2, 57.4, 1.0, 1.04),
  ...shot(57.4, 1, 2, 69.85, 1.0, 1.05),
  ...shot(69.85, 2, 2, 80.6, 1.0, 1.04),
  ...shot(80.6, 3, 2, 92.3, 1.0, 1.04),
  cam(92.3, 0, 3, 1.0, 'whip'),
  cam(99.2, 0, 3, 1.04, 'smooth', 0, -20),
  cam(103.2, 0, 3, 1.1, 'linear', 0, -40),
  cam(103.6, 1, 3, 1.0, 'whip', 0, 40),
  cam(111.6, 1, 3, 1.08, 'linear', 0, 80),
  cam(112.0, 0, 4, 3.6, 'cut', 108, -168),
  cam(113.4, 0, 4, 1.0, 'smooth', 0, -100),
  cam(116.0, 0, 4, 1.0, 'linear', 0, -100),
];

// ---------------------------------------------------------------- sound effects (punctuation only)
const S = (src: string, at: number, volume: number) => ({src: `sfx/${src}.wav`, at, volume});
export const SFX = [
  S('whip', 33.45, 0.12), S('whip', 47.9, 0.12), S('whip', 57.35, 0.12),
  S('clink', 37.7, 0.12),
  S('stamp', 77.0, 0.22),
  S('whip', 111.95, 0.1),
  S('tick', 113.6, 0.1), S('tick', 114.5, 0.1),
];

export const DURATION = 116.0;
export const filmProps: HybridProps = {
  duration: DURATION,
  vo: 'vo/vo_polished.wav',
  music: 'music/bed.wav',
  captions: {words: WORDS, y: 1500, size: 80},
  endCard: {at: 112.2, dur: 3.8, line: 'NEW CASE EVERY DAY'},
  segments: [
    {style: 'vox', from: 0, to: DURATION, props: {
      palette: 'paper', world: {w: 1080 + COLW * 3, h: 1920 + ROWH * 4}, light: 0.45, grain: 0.04,
      cameraVertical, pieces,
    }},
  ],
  sfx: SFX,
};
