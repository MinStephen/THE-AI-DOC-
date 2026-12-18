// The Statues That Walked, 9:16 Short, about 122 s. History's secrets, investigated.
// Every statue, map, road, rope, fire and person is a paper cut-out drawn in code (vox/illo.tsx,
// vox/ancient.tsx, vox/moai.tsx). People are generic cartoons labelled by role. Facts: dossier.md.
// Film time everywhere (from the narration's word times). Each scene is laid out in frame coordinates
// (1080 x 1920) and placed on a grid of regions in one world; the camera whips between regions.
// Look (the owner's note after Antikythera): one big subject per frame, short big labels, lit scenery
// with parallax hills, a glow behind the hero object, long holds on the key images.
import {HybridProps} from './Hybrid';
import {Piece} from './vox/VoxDoc';
import {CamKey} from './vox/world';
import './vox/ancient';
import './vox/moai';
import {WORDS} from './words';

const COLW = 1280;
const ROWH = 2120;
const GREEN = '#1F7A45';
const AMBER = '#B05A00';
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
/** A moai standing with its base at (x, baseY). */
const moai = (x: number, baseY: number, w: number, at: number, opts: Any = {}, extra: Any = {}) =>
  fig('moai', x, baseY - ((w * 620) / 300) * (590 / 620 - 0.5), w, at, {sway: 0, enter: 'bottom', opts, ...extra});
const paper = (x: number, y: number, w: number, h: number, at: number, seed: string) => ({kind: 'panel', x, y, w, h, fill: '#F4EFE3', at, seed, torn: true});
const sky = (at: number, mode: string, hill = 1240, extra: Any = {}) =>
  fig('scenery', 540, 960, 1240, at, {enter: 'none', sway: 0, edge: false, z: 0, opts: {mode, hill, ...extra}});

const SPACE = 'radial-gradient(circle at 50% 40%, #23365E, #0B1222 80%)';
const OCEAN = 'radial-gradient(circle at 50% 40%, #3FA6D6, #1F6FA8 60%, #134766)';
const LIGHT = 'radial-gradient(circle at 40% 35%, #FFF6DE, #E9D8B4 70%, #CDB68A)';
const DAYSKY = 'linear-gradient(#4FA9E6, #A9DBF7 55%, #E6F6FF)';
const SILRIM = '#FFB070';

const sunsetRow = (at: number) => [
  sky(at, 'sunset', 1240),
  moai(130, 1190, 150, at, {tone: 'sil', rim: SILRIM}, {enter: 'none'}),
  moai(280, 1185, 170, at, {tone: 'sil', rim: SILRIM}, {enter: 'none'}),
  moai(450, 1192, 190, at, {tone: 'sil', rim: SILRIM}, {enter: 'none'}),
];

const pieces: Piece[] = [
  // S0 0-1.4: ORBIT DIVE, a paper globe of the empty Pacific (0,0)
  ...scene(0, 0, 1.7, [
    full(-1, 'space', SPACE, '#0E1528'),
    fig('pacificglobe', 540, 860, 880, -1, {enter: 'none', sway: 0, opts: {pulse: 0.2}}),
  ]),

  // S1 1.4-6.6: THE HOOK, stone giants at sunset; the nearest one takes a step (1,0)
  ...scene(1, 0, 7.0, [
    ...sunsetRow(1.0),
    moai(770, 1390, 440, 1.0, {tone: 'warm', step: [4.9, 6.2]}, {enter: 'none'}),
    label('NEARLY', 360, 250, 1.6, 44, -4),
    {kind: 'numerals', text: '1,000', x: 380, y: 400, size: 180, at: 1.8, dur: 0.9, mode: 'count', color: '#FFFFFF'},
    label('STONE GIANTS', 380, 560, 2.7, 56, 3),
    label('THEY WALKED?', 400, 760, 5.3, 58, -4),
  ]),

  // S2 6.6-9.5: RAPA NUI, a dot in the Pacific (2,0)
  ...scene(2, 0, 9.9, [
    full(6.2, 'ocean', OCEAN, '#1F6FA8'),
    fig('pacificmap', 540, 820, 900, 6.6, {enter: 'drop', sway: 0.4, rot: -2, opts: {pin: 7.3}}),
    label('RAPA NUI', 560, 1330, 7.2, 72, -3),
    label('EASTER ISLAND', 540, 230, 8.2, 54, 3),
  ]),

  // S3 9.5-17.6: SCALE CHECK, a person, an average moai, then the tallest ever raised (3,0)
  ...scene(3, 0, 18.0, [
    sky(9.1, 'day', 1300),
    fig('person', 180, 1235, 120, 9.7, {enter: 'left', opts: {role: 'passenger', suit: '#2F55B8', pants: '#34557F', skin: '#B97A4E', seed: 3}}),
    moai(360, 1310, 250, 10.0, {tone: 'tuff'}),
    label('4 M', 360, 700, 12.0, 60, -4),
    label('~12 TONNES', 330, 1360, 13.3, 50, 2),
    moai(800, 1320, 540, 14.5, {tone: 'warm'}),
    label('ALMOST 10 M', 600, 230, 16.2, 62, -3),
  ]),

  // S4 17.6-25.9: CASE FILE, one quarry, nearly half never left; how did the rest move? (0,1)
  ...scene(0, 1, 26.3, [
    full(17.2, 'map', OCEAN, '#1F6FA8'),
    fig('islandmap', 540, 830, 1000, 17.6, {enter: 'none', sway: 0, opts: {glow: 19.6, crowd: [21.9, 23.0], roads: [23.6, 25.2], move: [24.0, 25.7]}}),
    card('CASE FILE: RAPA NUI', 'How did they move?', 540, 240, 740, -3, 17.9, 40),
    label('RANO RARAKU', 780, 640, 20.4, 50, 4),
    label('THE QUARRY', 780, 1070, 19.8, 40, -3),
    label('NEARLY HALF STAY', 540, 1330, 22.2, 58, -3),
    {kind: 'stamp', icon: 'question', x: 330, y: 700, size: 240, rot: -8, at: 24.9},
  ]),

  // S5 25.9-33.7: THEORY 1, aliens; but the half-carved statues are still in the quarry: BUSTED (1,1)
  ...scene(1, 1, 34.1, [
    sky(25.5, 'night', 1900, {sea: false}),
    card('THEORY 1', 'Aliens', 270, 230, 380, -6, 26.3, 64),
    fig('ufo', 600, 430, 560, 26.6, {enter: 'right', sway: 0}),
    fig('moai', 600, 900, 180, 26.6, {enter: 'none', sway: 0, opts: {tone: 'tuff'}, path: [{t: 26.8, x: 600, y: 1100, rot: 0}, {t: 28.2, x: 600, y: 760, rot: 14}]}),
    fig('quarry', 540, 1290, 1240, 28.0, {enter: 'bottom', sway: 0, edge: false}),
    label('HALF-CARVED', 540, 980, 29.0, 58, -3),
    label('PEOPLE MADE THEM', 540, 1340, 31.6, 56, 3),
    paper(540, 760, 700, 300, 32.85, 'p1'),
    {kind: 'stamp', text: 'BUSTED', x: 540, y: 760, size: 230, rot: -10, at: 32.9, color: RED},
  ]),

  // S6 33.7-45.3: THEORY 2, sledges and log rollers, up to 150 people: POSSIBLE (2,1)
  ...scene(2, 1, 45.7, [
    sky(33.3, 'day', 1220),
    card('THEORY 2', 'Sledges', 270, 230, 380, -6, 34.0, 64),
    fig('haul', 540, 1080, 1000, 34.1, {enter: 'left', sway: 0, edge: false, opts: {haul: [34.2, 45.0]},
      path: [{t: 34.1, x: 470, y: 1080}, {t: 45.0, x: 560, y: 1080}]}),
    label('SLEDGES + LOG ROLLERS', 540, 520, 36.0, 48, 3),
    label('UP TO 150 PEOPLE', 540, 660, 38.6, 56, -3),
    paper(620, 340, 720, 280, 40.75, 'p2'),
    {kind: 'stamp', text: 'POSSIBLE', x: 620, y: 340, size: 200, rot: -8, at: 40.8, color: AMBER},
    card('THE CLUES?', undefined, 760, 840, 420, 3, 42.4, 60),
  ]),

  // S7 45.3-53.1: CLUE 1, 62 statues abandoned along the ancient roads (3,1)
  ...scene(3, 1, 53.5, [
    full(44.9, 'grass', DAYSKY, '#6FAE4B'),
    fig('roadmap', 540, 860, 1240, 44.9, {enter: 'none', sway: 0, edge: false, opts: {pins: [46.6, 49.8]}}),
    card('CLUE 1', 'Road moai', 270, 230, 380, -6, 45.6, 64),
    {kind: 'numerals', text: '62', x: 830, y: 330, size: 230, at: 47.9, dur: 0.8, mode: 'count', color: '#FFFFFF'},
    label('ON THE ROADS', 830, 500, 48.6, 46, 4),
    fig('moai', 260, 800, 300, 50.2, {enter: 'drop', sway: 0, rot: 96, opts: {tone: 'tuff'}}),
    label('FELL HERE', 560, 960, 50.5, 50, -4),
    label('NEVER ARRIVED', 400, 1340, 51.3, 60, 3),
  ]),

  // S8 53.1-60.6: CLUE 2, a D-shaped base and a forward lean, like someone mid-step (0,2)
  ...scene(0, 2, 61.0, [
    full(52.7, 'clue2', 'radial-gradient(circle at 40% 35%, #3C86A8, #163E58 75%, #0E2A3E)', '#163E58'),
    card('CLUE 2', 'The base', 270, 230, 380, -6, 53.35, 64),
    moai(400, 1340, 560, 53.4, {tone: 'tuff', view: 'side', lean: 14, leanAt: [57.5, 58.3], scan: [54.4, 55.9]}, {enter: 'none'}),
    fig('dshape', 820, 1110, 420, 55.5, {sway: 0, outAt: 57.4, opts: {draw: [55.6, 56.8]}}),
    label('D-SHAPED BASE', 780, 880, 56.0, 46, 4),
    fig('protractor', 830, 560, 340, 57.4, {sway: 0, opts: {draw: [57.6, 58.4], deg: 12, label: '5–15°'}}),
    label('LEANS FORWARD', 740, 330, 57.9, 50, 3),
    fig('ghostwalker', 830, 1080, 280, 58.6, {sway: 0.4}),
    label('MID-STEP', 800, 1350, 59.0, 50, -4),
  ]),

  // S9 60.6-67.7: CLUE 3, a cutaway of the road: 4.5 m wide and curved like a bowl (1,2)
  ...scene(1, 2, 68.1, [
    full(60.2, 'slice', DAYSKY, '#8FCBF2'),
    fig('roadslice', 540, 1000, 1240, 60.2, {enter: 'none', sway: 0, edge: false, opts: {tape: [63.3, 64.6], curve: 65.6, rock: [61.8, 67.5]}}),
    card('CLUE 3', 'The roads', 270, 230, 380, -6, 60.7, 64),
    label('4.5 M WIDE', 540, 560, 64.2, 66, -3),
    label('LIKE A SHALLOW BOWL', 540, 1340, 66.2, 54, 3),
  ]),

  // S10 67.7-78.5: THE TEST, 2012: a concrete copy, 18 people, three ropes (2,2)
  ...scene(2, 2, 78.9, [
    sky(67.3, 'day', 1240),
    card('THE TEST', undefined, 270, 230, 380, -6, 67.9, 64),
    {kind: 'numerals', text: '2012', x: 800, y: 240, size: 140, at: 68.4, dur: 0.5, mode: 'type', color: '#FFFFFF'},
    fig('testrig', 540, 860, 1080, 69.3, {enter: 'bottom', sway: 0, edge: false, opts: {team: 74.3, ropes: [75.5, 77.8]}}),
    label('3 M TALL', 230, 560, 71.2, 48, -4),
    label('4+ TONNES', 250, 680, 72.8, 48, 3),
    {kind: 'numerals', text: '18', x: 870, y: 560, size: 170, at: 74.3, dur: 0.6, mode: 'count', color: '#FFFFFF'},
    label('PEOPLE', 870, 700, 74.6, 46, 4),
    label('3 ROPES', 540, 1360, 75.7, 60, -3),
  ]),

  // S11 78.5-86.4: THE WALK, held long: it rocks left, right, and steps; 100 m in under an hour (3,2)
  ...scene(3, 2, 86.8, [
    sky(78.1, 'sunset', 1380, {drift: 0.6}),
    fig('footprints', 540, 1270, 640, 78.6, {enter: 'none', sway: 0, edge: false, opts: {run: [79.2, 85.0]}}),
    moai(540, 1380, 520, 78.1, {tone: 'concrete', walk: [78.6, 85.0], rim: SILRIM}, {enter: 'none'}),
    label('LEFT', 170, 940, 78.7, 54, -6),
    label('RIGHT', 910, 940, 79.5, 54, 6),
    fig('clock', 230, 320, 220, 82.6, {sway: 0, opts: {sweep: [82.8, 84.6], turn: 0.67}}),
    label('UNDER AN HOUR', 290, 490, 84.0, 40, -3),
    {kind: 'numerals', text: '100', x: 800, y: 300, size: 150, at: 82.7, dur: 1.0, mode: 'count', color: '#FFFFFF'},
    label('METRES', 800, 440, 83.2, 46, 4),
    label('IT WALKED', 540, 1290, 85.0, 96, -4),
  ]),

  // S12 86.4-93.0: THE ORAL TRADITION, a storyteller by the fire; the smoke walks (0,3)
  ...scene(0, 3, 93.4, [
    sky(86.0, 'night', 1330, {drift: 0.3}),
    fig('campfire', 640, 880, 700, 86.0, {enter: 'none', sway: 0, edge: false, opts: {smoke: [88.8, 92.7]}}),
    fig('person', 260, 1180, 250, 86.6, {enter: 'left', opts: {role: 'passenger', seated: true, suit: '#8A3A2A', pants: '#3A2A2A', skin: '#8A5A3C', hair: 'short', hairColor: '#1E1612', armR: [[86.6, -8], [87.4, 70], [89.5, 95], [91.5, 70]], seed: 4}}),
    label('ISLAND STORYTELLER', 330, 1360, 87.0, 40, -3),
    label('ORAL TRADITION', 540, 230, 87.5, 62, 3),
    label('THE STATUES WALKED', 600, 400, 91.4, 54, -3),
  ]),

  // S13 93.0-99.95: THE 2025 STUDY, 962 moai: EVIDENCE (1,3)
  ...scene(1, 3, 100.3, [
    {kind: 'board', x: 540, y: 860, w: 1010, h: 1260, at: 92.6},
    card('2025 STUDY', 'The same team', 540, 340, 720, -3, 93.2, 64),
    {kind: 'numerals', text: '962', x: 540, y: 700, size: 230, at: 95.7, dur: 0.9, mode: 'count', color: '#1E1E1E'},
    label('MOAI STUDIED', 540, 880, 96.5, 54, 3),
    label('THE EVIDENCE FITS', 540, 1010, 98.2, 48, -3),
    paper(540, 1220, 760, 300, 98.55, 'p3'),
    {kind: 'stamp', text: 'EVIDENCE', x: 540, y: 1220, size: 220, rot: -8, at: 98.6, color: GREEN},
  ]),

  // S14 99.95-111.9: THE DEBATE, "a stunt and not an experiment"; the copy's shape; STILL DEBATED (2,3)
  ...scene(2, 3, 112.3, [
    {kind: 'board', x: 540, y: 860, w: 1010, h: 1260, at: 99.6},
    label('NOT EVERYONE AGREES', 540, 250, 100.2, 54, -3),
    fig('person', 240, 1030, 250, 101.9, {enter: 'left', opts: {suit: '#4A4A6A', tie: '#2F55B8', pants: '#3A3A4A', skin: '#F1C7A5', hair: 'bun', hairColor: '#6B5A4A', hold: 'papers', seed: 5}}),
    label('MOAI EXPERT', 250, 680, 102.4, 42, -4),
    label('“A STUNT AND NOT', 560, 420, 104.8, 58, -3),
    label('AN EXPERIMENT”', 600, 520, 105.4, 58, -3),
    fig('outline', 760, 1010, 380, 107.2, {sway: 0.3, opts: {copy: 107.4, gaps: 109.1}}),
    label('THE SHAPE?', 760, 640, 108.0, 50, 4),
    label('STILL DEBATED', 540, 1300, 110.2, 76, -6),
  ]),

  // S15 111.9-117.9: THE ECHO, back on the sunset hill; the last statue finishes its step (3,3)
  ...scene(3, 3, 118.2, [
    ...sunsetRow(111.5),
    moai(640, 1192, 210, 111.5, {tone: 'sil', rim: SILRIM}, {enter: 'none'}),
    moai(830, 1300, 330, 111.5, {tone: 'sil', rim: SILRIM, step: [116.3, 117.5]}, {enter: 'none'}),
    label('THE ISLANDERS TOLD US', 540, 300, 114.4, 52, -3),
    label('THE STONE GIANTS WALKED', 540, 450, 116.4, 50, 3),
  ]),

  // S16 117.9-122: back out to the globe (the opening frame), then the end card (0,4)
  ...scene(0, 4, undefined, [
    full(117.5, 'space2', SPACE, '#0E1528'),
    fig('pacificglobe', 540, 860, 880, 117.5, {enter: 'none', sway: 0, opts: {pulse: 117.9}}),
  ]),
];

// ---------------------------------------------------------------- camera
// The island dot on the globe sits at (628, 948) in frame coordinates: the dive aims there.
const cameraVertical: CamKey[] = [
  cam(0, 0, 0, 1.0, 'smooth', 0, -100),
  cam(1.35, 0, 0, 3.6, 'smooth', 88, -12),
  cam(1.4, 1, 0, 1.25, 'cut', 0, 100),
  cam(3.0, 1, 0, 1.0, 'smooth'),
  cam(6.5, 1, 0, 1.06, 'linear', 0, 60),
  ...shot(6.6, 2, 0, 9.5, 1.0, 1.06),
  cam(9.5, 3, 0, 1.08, 'whip', -120, 160),
  cam(14.3, 3, 0, 1.04, 'smooth', -60, 120),
  cam(16.4, 3, 0, 1.0, 'smooth', 0, -20),
  cam(17.15, 3, 0, 1.02, 'linear', 0, -30),
  ...shot(17.6, 0, 1, 25.9, 1.0, 1.06),
  ...shot(25.9, 1, 1, 33.7, 1.0, 1.05),
  ...shot(33.7, 2, 1, 45.3, 1.0, 1.05),
  ...shot(45.3, 3, 1, 53.1, 1.0, 1.06),
  ...shot(53.1, 0, 2, 60.6, 1.0, 1.04),
  ...shot(60.6, 1, 2, 67.7, 1.0, 1.06),
  ...shot(67.7, 2, 2, 78.5, 1.0, 1.04),
  cam(78.5, 3, 2, 1.0, 'whip'),
  cam(85.0, 3, 2, 1.03, 'smooth', 0, 20),
  cam(86.0, 3, 2, 1.04, 'linear', 0, 20),
  ...shot(86.4, 0, 3, 93.0, 1.0, 1.06),
  ...shot(93.0, 1, 3, 99.95, 1.0, 1.05),
  ...shot(99.95, 1 + 1, 3, 111.9, 1.0, 1.04),
  cam(111.9, 3, 3, 1.0, 'whip'),
  cam(117.5, 3, 3, 1.06, 'linear', 0, 60),
  cam(117.9, 0, 4, 3.6, 'cut', 88, -12),
  cam(119.3, 0, 4, 1.0, 'smooth', 0, -100),
  cam(122.0, 0, 4, 1.0, 'linear', 0, -100),
];

// ---------------------------------------------------------------- sound effects (punctuation only)
const S = (src: string, at: number, volume: number) => ({src: `sfx/${src}.wav`, at, volume});
export const SFX = [
  S('whip', 17.55, 0.12), S('whip', 67.6, 0.12), S('whip', 117.85, 0.12),
  S('stamp', 32.9, 0.18), S('stamp', 40.8, 0.15), S('stamp', 98.6, 0.22),
  S('tick', 119.55, 0.1), S('tick', 120.45, 0.1),
];

export const DURATION = 122.0;
export const filmProps: HybridProps = {
  duration: DURATION,
  vo: 'vo/vo_polished.wav',
  music: 'music/bed.wav',
  captions: {words: WORDS, y: 1500, size: 80},
  endCard: {at: 118.4, dur: 3.6, line: 'NEW CASE EVERY DAY'},
  segments: [
    {style: 'vox', from: 0, to: DURATION, props: {
      palette: 'paper', world: {w: 1080 + COLW * 3, h: 1920 + ROWH * 4}, light: 0.45, grain: 0.04,
      cameraVertical, pieces,
    }},
  ],
  sfx: SFX,
};
