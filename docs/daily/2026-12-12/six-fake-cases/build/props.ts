// Six Fake Cases (Mata v. Avianca), 9:16 Short, 109.6 s. Version 2: illustrated paper world.
// Every person, plane, cart and machine is a paper cut-out drawn in code (vox/illo.tsx). People are
// generic cartoons labelled by role, not likenesses. Real court pages appear only as taped evidence.
// Film time everywhere. Each scene is laid out in frame coordinates (1080 x 1920) and placed on a
// grid of regions in one big world; the camera whips from region to region.
import {HybridProps} from './Hybrid';
import {Piece} from './vox/VoxDoc';
import {CamKey} from './vox/world';
import {WORDS} from './words';

const I = 'img/';
const COLW = 1280;
const ROWH = 2120;

// ---------------------------------------------------------------- cast (role-labelled cartoons)
const LAWYER = {role: 'lawyer', hair: 'side', glasses: true, skin: '#F1C7A5', hairColor: '#3A2A1E'};
const PARTNER = {role: 'lawyer', hair: 'short', skin: '#D9A07A', suit: '#3B4A6B', tie: '#2E5AAC', hairColor: '#5A5A5A'};
const PASSENGER = {role: 'passenger', hair: 'curly', skin: '#B57A52'};
const DEFENSE = {role: 'lawyer', suit: '#5A2E3C', tie: '#E8C547', hair: 'bun', hairColor: '#6B3E1C', skin: '#F1C7A5'};
const JUDGE = {role: 'judge', hair: 'grey', hairColor: '#CFCFCF', skin: '#E2B08A'};

// ---------------------------------------------------------------- placing scenes in the world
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
/** Scene at grid cell (c, r): its pieces in frame coordinates. Drawn figures unmount after `until`. */
const scene = (c: number, r: number, until: number | undefined, pieces: Any[]): Piece[] =>
  pieces.map((p) => shiftPiece(p, c * COLW, r * ROWH, until));
const cx = (c: number) => 540 + c * COLW;
const cy = (r: number) => 960 + r * ROWH;
/** Camera framing cell (c, r) at time t, optionally offset (frame px) and zoomed. */
const cam = (t: number, c: number, r: number, zoom = 1, ease: CamKey['ease'] = 'smooth', dx = 0, dy = 0): CamKey => ({
  t, x: cx(c) + dx, y: cy(r) + dy, zoom, ease,
});
/** Arrive at a cell with a whip that lands at t, then push in slowly until `end`. */
const shot = (t: number, c: number, r: number, end: number, z0 = 1, z1 = 1.05, dx = 0, dy = 0, move = 0.45): CamKey[] => [
  cam(t, c, r, z0, 'whip', dx, dy),
  cam(end - move, c, r, z1, 'linear', dx, dy),
];

const pin = (x: number, y: number, at: number) => ({kind: 'pin', x, y, at, size: 40});
const CARDS: [string, string][] = [
  ['VARGHESE', 'v. China Southern'], ['SHABOON', 'v. Egyptair'], ['PETERSEN', 'v. Iran Air'],
  ['MARTINEZ', 'v. Delta Airlines'], ['DURDEN', 'v. KLM'], ['MILLER', 'v. United Airlines'],
];
const cardPos = (i: number): [number, number, number] => [[270, 540, 810][i % 3], i < 3 ? 560 : 840, [-3, 2, -2, 3, -2, 2][i]];

// ---------------------------------------------------------------- the scenes
const pieces: Piece[] = [
  // S1 + S6 + S16: THE BOARD (cell 0,0). Six case cards, crossed out, strung to a question mark.
  ...scene(0, 0, undefined, [
    {kind: 'board', x: 540, y: 860, w: 1010, h: 1260, at: -1},
    ...CARDS.flatMap(([title, sub], i) => {
      const [x, y, rot] = cardPos(i);
      const at = [0.05, 0.4, 0.75, 1.1, 1.45, 1.8][i];
      return [
        {kind: 'fig', fig: 'card', x, y, w: 250, rot, at, enter: 'drop', sway: 0, opts: {title, sub, size: 40, xAt: 3.62 + i * 0.1}},
        pin(x, y - 64, at + 0.1),
      ];
    }),
    {kind: 'yarn', from: [270, 496], to: [540, 776], at: 2.35, dur: 0.5, sag: 0.08},
    {kind: 'yarn', from: [540, 496], to: [810, 776], at: 2.55, dur: 0.5, sag: 0.08},
    {kind: 'yarn', from: [810, 496], to: [270, 776], at: 2.75, dur: 0.6, sag: 0.1},
    {kind: 'stamp', text: 'FAKE', x: 540, y: 1080, size: 230, rot: -12, at: 4.15, until: 30.0},
  ]),
  ...scene(0, 0, 5.6, [
    {kind: 'fig', fig: 'person', x: 190, y: 1190, w: 320, at: -0.25, enter: 'left', opts: {...LAWYER, hold: 'papers', armR: [[0.2, 10], [0.6, 95], [2.3, 95], [2.7, 15]], moods: [[3.7, 'shock']]}},
    {kind: 'fig', fig: 'person', x: 890, y: 1190, w: 320, at: 1.42, enter: 'right', opts: {...JUDGE, moods: [[3.62, 'frown']], armL: [[3.6, 8], [3.9, 40]]}},
  ]),
  // S6 additions on the board (30.35): yarn from every card to one question mark
  ...scene(0, 0, undefined, [
    {kind: 'title', text: 'Where did they come from?', x: 540, y: 180, size: 66, at: 30.66},
    {kind: 'fig', fig: 'question', x: 540, y: 1150, w: 200, at: 31.0, enter: 'drop', sway: 2, until: 106.3},
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const [x, y] = cardPos(i);
      return {kind: 'yarn', from: [x, y - 64], to: [540, 1010], at: 31.2 + i * 0.18, dur: 0.45, sag: 0.05};
    }),
    pin(540, 1010, 31.2),
  ]),
  // S16 echo (103.1): the machine swears they are real
  ...scene(0, 0, undefined, [
    {kind: 'fig', fig: 'machine', x: 840, y: 1200, w: 360, at: 106.35, z: 6, enter: 'bottom', opts: {look: [[106.4, -1]]}},
    {kind: 'fig', fig: 'bubble', x: 420, y: 1060, w: 640, at: 106.8, z: 6, sway: 1, opts: {lines: ['"...the other cases', 'I provided are real"'], size: 50, tail: 'right'}},
  ]),

  // S2: NEW YORK, 2023 (cell 1,0) 5.15-11.1
  ...scene(1, 0, 11.8, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1560, fill: '#9CC3E6', gradient: 'linear-gradient(#6FA6DD, #CFE4F4 80%)', at: 4.6, seed: 'ny'},
    {kind: 'fig', fig: 'skyline', x: 540, y: 1260, w: 1060, at: 4.6, enter: 'none', edge: false, sway: 0},
    {kind: 'title', text: 'New York, 2023', x: 540, y: 330, size: 104, at: 5.24},
    {kind: 'fig', fig: 'person', x: 300, y: 1170, w: 300, at: 7.15, enter: 'none', walk: true,
      path: [{t: 7.15, x: -170, y: 1170}, {t: 8.4, x: 300, y: 1170}], opts: {...PASSENGER, mood: 'smile'}},
    {kind: 'label', text: 'Roberto Mata', x: 300, y: 790, rot: -5, size: 40, at: 7.8},
    {kind: 'fig', fig: 'plane', x: 720, y: 600, w: 720, at: 8.9, enter: 'none', sway: 0.6,
      path: [{t: 8.9, x: -520, y: 760, rot: -6}, {t: 10.4, x: 720, y: 600, rot: -5}]},
    {kind: 'label', text: 'The airline: Avianca', x: 680, y: 800, rot: 4, size: 40, at: 10.3},
  ]),

  // S3: THE CART (cell 2,0) 11.1-14.45
  ...scene(2, 0, 15.0, [
    {kind: 'fig', fig: 'cabin', x: 540, y: 920, w: 1320, at: 10.6, enter: 'none', edge: false, sway: 0},
    {kind: 'fig', fig: 'seat', x: 320, y: 1090, w: 270, at: 10.6, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'person', x: 360, y: 1030, w: 300, at: 10.6, enter: 'none', sway: 0.6, shake: [12.68, 13.05, 9],
      opts: {...PASSENGER, seated: true, moods: [[12.7, 'shock']], armL: [[12.6, 8], [12.85, 75]]}},
    {kind: 'fig', fig: 'cart', x: 610, y: 1110, w: 300, at: 11.45, enter: 'none', sway: 0, shake: [12.68, 12.9, 6],
      path: [{t: 11.45, x: 1400, y: 1110}, {t: 12.68, x: 610, y: 1110}]},
    {kind: 'fig', fig: 'burst', x: 470, y: 900, w: 330, at: 12.68, opts: {text: 'CLANK!'}},
    {kind: 'marker', shape: 'circle', x: 470, y: 1160, w: 210, h: 150, at: 13.15, dur: 0.45},
    {kind: 'strip', x: 540, y: 290, w: 1000, h: 190, rot: -1.2, at: 13.3, seed: 'quote', fill: '#F7F3EA'},
    {kind: 'text', text: '"struck on the left knee by a metal snack/drink cart"', font: 'typewriter', x: 540, y: 290, size: 40, w: 900, at: 13.35},
    {kind: 'label', text: "Mata's brief", x: 200, y: 175, rot: -6, size: 32, at: 13.6},
  ]),

  // S4a: THROWN OUT, FIRED BACK (cell 2,1) 14.45-19.7
  ...scene(2, 1, 20.3, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1560, fill: '#E9D8B4', at: 14.0, seed: 's4'},
    {kind: 'label', text: 'Motion to dismiss', x: 540, y: 300, rot: -4, size: 50, at: 14.94},
    {kind: 'fig', fig: 'book', x: 640, y: 880, w: 200, at: 14.9, until: 16.15, sway: 0,
      path: [{t: 15.35, x: 640, y: 880, rot: 0}, {t: 16.0, x: 230, y: 1150, rot: -200}], opts: {lines: ['MATA', 'v.', 'AVIANCA'], sub: '2023'}},
    {kind: 'fig', fig: 'bin', x: 230, y: 1230, w: 230, at: 14.4, sway: 0, shake: [16.0, 16.25, 6]},
    {kind: 'fig', fig: 'person', x: 820, y: 1030, w: 320, at: 14.0, enter: 'none',
      opts: {...DEFENSE, armL: [[15.15, 8], [15.4, 115], [16.0, 30]], moods: [[18.3, 'shock']]}},
    {kind: 'fig', fig: 'person', x: 250, y: 1030, w: 320, at: 16.6, enter: 'none', walk: true,
      path: [{t: 16.6, x: -220, y: 1030}, {t: 17.3, x: 250, y: 1030}], opts: {...LAWYER, hold: 'papers', armR: [[17.3, 10], [17.6, 95], [18.0, 30]], mood: 'frown'}},
    {kind: 'fig', fig: 'card', x: 560, y: 640, w: 520, at: 17.6, sway: 0.8, rot: -5,
      path: [{t: 17.6, x: 380, y: 900, rot: -30}, {t: 18.15, x: 560, y: 640, rot: -5}], opts: {title: 'BRIEF', sub: 'full of precedents', size: 56}},
  ]),

  // S4b: THE NAMES (cell 1,1) 19.7-23.75
  ...scene(1, 1, 24.3, [
    {kind: 'board', x: 540, y: 860, w: 1010, h: 1260, at: 19.0},
    ...([
      ['VARGHESE', 'v. China Southern', 20.0, 430, 500, -4],
      ['SHABOON', 'v. Egyptair', 21.04, 650, 720, 3],
      ['MARTINEZ', 'v. Delta Airlines', 21.9, 430, 940, -2],
      ['DURDEN', 'v. KLM', 23.04, 650, 1160, 4],
    ] as [string, string, number, number, number, number][]).flatMap(([title, sub, at, x, y, rot]) => [
      {kind: 'fig', fig: 'card', x, y, w: 560, rot, at, enter: 'drop', sway: 0, opts: {title, sub, size: 56}},
      pin(x - 10, y - 150, at + 0.08),
    ]),
  ]),

  // S5a: SOMETHING STRANGE (cell 0,1) 23.75-27.2
  ...scene(0, 1, 27.8, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1560, fill: '#D8C3A0', at: 23.3, seed: 's5'},
    {kind: 'fig', fig: 'person', x: 690, y: 640, w: 300, at: 23.3, enter: 'none', opts: {...JUDGE, moods: [[26.1, 'frown']]}},
    {kind: 'fig', fig: 'bench', x: 690, y: 900, w: 620, at: 23.3, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'person', x: 260, y: 1050, w: 320, at: 23.75, enter: 'left',
      opts: {...DEFENSE, talk: [[24.9, 26.4]], armR: [[24.5, 8], [24.95, 70]], mood: 'frown'}},
    {kind: 'fig', fig: 'bubble', x: 340, y: 560, w: 360, at: 25.9, opts: {lines: ['?!'], size: 150, font: 'label', ink: '#C9161D'}},
  ]),

  // S5b: NOT FOUND (cell 0,2) 27.2-30.35
  ...scene(0, 2, 30.9, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1560, fill: '#E9D8B4', at: 26.7, seed: 's5b'},
    {kind: 'fig', fig: 'shelf', x: 560, y: 700, w: 880, at: 26.7, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'person', x: 820, y: 1060, w: 320, at: 27.2, enter: 'none', walk: true,
      path: [{t: 27.2, x: 200, y: 1060}, {t: 29.6, x: 820, y: 1060}], opts: {...DEFENSE, hold: 'magnifier', armR: [[27.2, 75]], mood: 'frown'}},
    {kind: 'label', text: 'Not found', x: 330, y: 470, size: 58, rot: -10, at: 27.66},
    {kind: 'label', text: 'Not found', x: 700, y: 640, size: 58, rot: 8, at: 28.14},
    {kind: 'label', text: 'Not found', x: 430, y: 880, size: 58, rot: -5, at: 28.58},
    {kind: 'fig', fig: 'question', x: 900, y: 420, w: 170, at: 28.9, sway: 3},
  ]),

  // S7a: THE AFFIDAVIT (cell 1,2) 35.2-38.2
  ...scene(1, 2, 38.8, [
    {kind: 'board', x: 540, y: 860, w: 1010, h: 1300, at: 34.7},
    {kind: 'image', src: `${I}aff_p1.jpg`, x: 520, y: 900, w: 700, rot: -2, at: 35.55, from: 'bottom'},
    {kind: 'tape', x: 300, y: 460, w: 150, rot: -25, at: 35.85},
    {kind: 'tape', x: 760, y: 450, w: 150, rot: 20, at: 35.95},
    {kind: 'label', text: 'Sworn affidavit', x: 540, y: 310, rot: -4, size: 52, at: 36.3},
    {kind: 'fig', fig: 'frame', x: 870, y: 1210, w: 250, rot: 7, at: 36.6, sway: 0.5,
      opts: {caption: 'THE LAWYER', inner: {fig: 'person', opts: {...LAWYER}}}},
    pin(870, 1050, 36.7),
  ]),

  // S7b: HE HAD USED CHATGPT (cell 2,2) 38.2-43.3
  ...scene(2, 2, 43.9, [
    {kind: 'panel', x: 540, y: 820, w: 1060, h: 1440, fill: '#BFD7EA', at: 37.75, seed: 's7'},
    {kind: 'image', src: `${I}aff_para8.jpg`, x: 540, y: 300, w: 1000, rot: 0.8, at: 38.25, from: 'left'},
    {kind: 'marker', shape: 'circle', x: 745, y: 273, w: 200, h: 70, at: 38.85, dur: 0.55},
    {kind: 'marker', shape: 'underline', x: 525, y: 322, w: 470, h: 20, at: 40.1, dur: 0.5},
    {kind: 'fig', fig: 'person', x: 230, y: 930, w: 300, at: 37.75, enter: 'none', opts: {...LAWYER, mood: 'smile', moods: [[41.3, 'neutral']]}},
    {kind: 'panel', x: 540, y: 1290, w: 1080, h: 340, fill: '#7A4A26', at: 37.75, torn: false},
    {kind: 'panel', x: 540, y: 1135, w: 1080, h: 30, fill: '#5E3519', at: 37.75, torn: false},
    {kind: 'fig', fig: 'laptop', x: 650, y: 900, w: 660, at: 37.75, enter: 'none', sway: 0,
      opts: {msgs: [{at: 38.5, who: 'user', lines: 1}, {at: 39.0, who: 'bot', lines: 2}, {at: 41.4, who: 'user', lines: 1}, {at: 42.0, who: 'bot', lines: 2}]}},
    {kind: 'label', text: 'ChatGPT', x: 650, y: 560, rot: -4, size: 48, at: 38.68},
  ]),

  // S8: THE CHAT (cell 2,3) 43.3-51.6. Words verbatim from the screenshots in ECF 32-1.
  ...scene(2, 3, 52.2, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1600, fill: '#F2C6B4', at: 42.8, seed: 's8'},
    {kind: 'fig', fig: 'phone', x: 540, y: 900, w: 880, at: 42.8, enter: 'none', sway: 0.3},
    {kind: 'chat', side: 'user', text: 'Is varghese a real case', x: 560, y: 390, w: 720, size: 46, at: 43.36},
    {kind: 'chat', side: 'bot', text: 'Yes, Varghese v. China Southern Airlines Co Ltd, 925 F.3d 1339 (11th Cir. 2019) is a real case.', x: 530, y: 640, w: 740, size: 40, at: 44.95,
      hl: 'is a real case', hlAt: 45.4},
    {kind: 'chat', side: 'user', text: 'Are the other cases you provided fake', x: 560, y: 900, w: 720, size: 46, at: 46.4},
    {kind: 'chat', side: 'bot', text: 'No, the other cases I provided are real and can be found in reputable legal databases such as LexisNexis and Westlaw.', x: 530, y: 1180, w: 740, size: 40, at: 47.35,
      hl: 'reputable legal databases', hlAt: 49.4},
    {kind: 'stamp', text: 'FALSE', x: 640, y: 1190, size: 190, rot: -12, at: 50.55},
    {kind: 'label', text: 'Court exhibit', x: 300, y: 250, rot: -5, size: 34, at: 43.6},
  ]),

  // S9a: IT DOESN'T LOOK IT UP. IT PREDICTS. (cell 1,3) 51.6-58.9
  ...scene(1, 3, 59.5, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1600, fill: '#CFE3C8', at: 51.1, seed: 's9'},
    {kind: 'title', text: "Here's the catch.", x: 540, y: 250, size: 92, at: 51.82},
    {kind: 'fig', fig: 'machine', x: 760, y: 900, w: 440, at: 51.95, enter: 'bottom', opts: {look: [[53.3, 0], [53.8, -1], [56.2, -1], [56.6, -0.6]]}},
    {kind: 'label', text: 'The machine', x: 760, y: 1250, rot: 4, size: 38, at: 52.5},
    {kind: 'fig', fig: 'shelf', x: 270, y: 800, w: 400, at: 53.4, outAt: 56.0, sway: 0},
    {kind: 'stamp', icon: 'x', x: 270, y: 800, size: 340, rot: 0, at: 54.9, until: 56.1},
    {kind: 'text', text: 'China Southern ...', font: 'typewriter', x: 290, y: 520, size: 44, at: 56.2, type: true, rate: 22},
    {kind: 'fig', fig: 'tile', x: 290, y: 680, w: 340, at: 56.75, sway: 0, opts: {word: 'Airlines', bar: 0.9, barAt: 56.85, hot: true}},
    {kind: 'fig', fig: 'tile', x: 290, y: 860, w: 340, at: 57.05, sway: 0, opts: {word: 'Bank', bar: 0.35, barAt: 57.15}},
    {kind: 'fig', fig: 'tile', x: 290, y: 1040, w: 340, at: 57.35, sway: 0, opts: {word: 'Hotel', bar: 0.15, barAt: 57.45}},
    {kind: 'highlight', text: 'most likely next word', x: 540, y: 1340, size: 54, at: 57.2},
  ]),

  // S9b: SHAPED LIKE A CASE (cell 0,3) 58.9-64.7
  ...scene(0, 3, 65.3, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1600, fill: '#E9D8B4', at: 58.4, seed: 's9b'},
    {kind: 'fig', fig: 'machine', x: 230, y: 540, w: 300, at: 58.4, enter: 'none', opts: {look: [[59.5, 1]]}},
    {kind: 'route', points: [[330, 700], [420, 760], [470, 800]], at: 59.0, dur: 0.4, dashed: true, width: 6},
    {kind: 'strip', x: 560, y: 1000, w: 1000, h: 470, rot: -1, at: 59.0, seed: 'mech', fill: '#F7F3EA'},
    {kind: 'text', text: 'Varghese v. China Southern Airlines', font: 'typewriter', x: 560, y: 890, size: 42, at: 59.1, type: true, rate: 15},
    {kind: 'text', text: '925 F.3d 1339', font: 'typewriter', x: 420, y: 1005, size: 56, at: 61.0, type: true, rate: 12, color: '#2F55B8'},
    {kind: 'text', text: '(11th Cir. 2019)', font: 'typewriter', x: 420, y: 1115, size: 50, at: 61.9, type: true, rate: 14},
    {kind: 'label', text: 'A name', x: 820, y: 795, rot: -6, size: 40, at: 62.64},
    {kind: 'label', text: 'A court', x: 850, y: 1120, rot: 5, size: 40, at: 63.12},
    {kind: 'label', text: 'A citation', x: 850, y: 1005, rot: -4, size: 40, at: 63.74},
  ]),

  // S10: SOUNDING REAL (cell 0,4) 64.7-70.1
  ...scene(0, 4, 70.6, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1600, fill: '#D6E0EC', at: 64.2, seed: 's10'},
    {kind: 'image', src: `${I}dismissal_p1.jpg`, x: 285, y: 860, w: 480, rot: -3, at: 64.85, from: 'left'},
    {kind: 'image', src: `${I}fake_p1.jpg`, x: 795, y: 860, w: 480, rot: 3, at: 65.25, from: 'right'},
    {kind: 'label', text: 'Real opinion', x: 285, y: 480, rot: -6, size: 40, at: 65.0},
    {kind: 'label', text: 'Fake opinion', x: 795, y: 480, rot: 5, size: 40, at: 65.4},
    {kind: 'stamp', text: 'FAKE', x: 795, y: 900, size: 150, rot: -14, at: 65.7},
    {kind: 'highlight', text: 'Sounding real. Not being real.', x: 540, y: 1290, size: 54, at: 66.9},
  ]),

  // S11: THEY DOUBLED DOWN (cell 1,4) 70.1-76.6
  ...scene(1, 4, 77.2, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1600, fill: '#D8C3A0', at: 69.9, seed: 's11'},
    {kind: 'title', text: 'They doubled down.', x: 540, y: 250, size: 84, at: 70.95},
    {kind: 'fig', fig: 'person', x: 800, y: 560, w: 260, at: 69.9, enter: 'none', opts: {...JUDGE, moods: [[74.8, 'frown']]}},
    {kind: 'fig', fig: 'bench', x: 790, y: 790, w: 560, at: 69.9, enter: 'none', sway: 0},
    {kind: 'fig', fig: 'person', x: 430, y: 1080, w: 290, at: 69.9, enter: 'none', opts: {...PARTNER, mood: 'smile'}},
    {kind: 'fig', fig: 'person', x: 200, y: 1060, w: 310, at: 69.9, enter: 'none',
      opts: {...LAWYER, mood: 'smile', hold: 'papers', armR: [[73.4, 10], [73.7, 85], [74.7, 20]]}},
    ...[0, 1, 2].map((i) => ({kind: 'fig', fig: 'card', x: 640 + i * 70, y: 700 - i * 14, w: 230, rot: -8 + i * 8, at: 73.6 + i * 0.3, sway: 0,
      path: [{t: 73.6 + i * 0.3, x: 330, y: 880, rot: -40}, {t: 74.2 + i * 0.3, x: 640 + i * 70, y: 700 - i * 14, rot: -8 + i * 8}], opts: {title: 'OPINION', size: 40}})),
    {kind: 'stamp', text: 'FAKE', x: 720, y: 640, size: 130, rot: -10, at: 74.85},
  ]),

  // S12: UNPRECEDENTED / GIBBERISH (cell 2,4) 76.6-84.3
  ...scene(2, 4, 84.9, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1600, fill: '#C9B48E', at: 76.1, seed: 's12'},
    {kind: 'fig', fig: 'person', x: 540, y: 980, w: 470, at: 76.1, enter: 'none', sway: 0.6,
      opts: {...JUDGE, talk: [[76.84, 78.6], [82.36, 83.7]], moods: [[79.9, 'frown']], armR: [[79.8, 8], [80.2, 55]]}},
    {kind: 'fig', fig: 'bench', x: 540, y: 1290, w: 1060, at: 76.1, enter: 'none', sway: 0},
    {kind: 'strip', x: 540, y: 300, w: 1010, h: 250, rot: -1, at: 77.0, seed: 'q1', fill: '#F7F3EA'},
    {kind: 'text', text: '"The Court is presented with an unprecedented circumstance."', font: 'typewriter', x: 540, y: 300, size: 42, w: 900, at: 77.15},
    {kind: 'label', text: "The judge's order", x: 220, y: 165, rot: -6, size: 32, at: 77.5},
    {kind: 'image', src: `${I}fake_p1.jpg`, x: 870, y: 800, w: 340, rot: 7, at: 80.0, from: 'right'},
    {kind: 'strip', x: 540, y: 300, w: 1010, h: 250, rot: 1.2, at: 82.4, seed: 'q2', fill: '#F7F3EA'},
    {kind: 'text', text: '"Its legal analysis is gibberish."', font: 'typewriter', x: 540, y: 300, size: 54, w: 900, at: 82.5},
    {kind: 'stamp', text: 'GIBBERISH', x: 820, y: 820, size: 130, rot: -14, at: 83.16},
  ]),

  // S13: SANCTIONED (cell 2,5) 84.3-87.5
  ...scene(2, 5, 88.1, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1600, fill: '#F2E6C9', at: 83.8, seed: 's13'},
    {kind: 'highlight', text: 'June 2023', x: 540, y: 380, size: 100, at: 84.5},
    {kind: 'fig', fig: 'gavel', x: 560, y: 1010, w: 780, at: 84.3, enter: 'bottom', sway: 0, opts: {strikes: [86.28]}},
    {kind: 'stamp', text: 'SANCTIONED', x: 540, y: 640, size: 170, rot: -9, at: 86.3},
  ]),

  // S14: $5,000 AND A LETTER TO EVERY JUDGE (cell 1,5) 87.5-94.3
  ...scene(1, 5, 94.9, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1600, fill: '#CFE3C8', at: 87.0, seed: 's14'},
    {kind: 'fig', fig: 'money', x: 560, y: 470, w: 520, at: 87.7, enter: 'drop', sway: 0.6},
    {kind: 'label', text: 'Fine', x: 860, y: 640, rot: 6, size: 44, at: 88.2},
    {kind: 'fig', fig: 'person', x: 170, y: 1080, w: 290, at: 88.9, enter: 'left', opts: {...LAWYER, mood: 'frown', armR: [[90.8, 10], [91.1, 70], [92.8, 70], [93.1, 10]]}},
    ...[0, 1, 2, 3, 4, 5].flatMap((i) => {
      const jx = [470, 690, 910][i % 3];
      const jy = i < 3 ? 900 : 1200;
      return [
        {kind: 'fig', fig: 'person', x: jx, y: jy, w: 140, at: 90.0 + i * 0.12, sway: 0.6, opts: {...JUDGE, skin: ['#E2B08A', '#F1C7A5', '#8A5A3C', '#D9A07A', '#B57A52', '#F1C7A5'][i], hair: ['grey', 'bun', 'short', 'curly', 'grey', 'side'][i], hairColor: ['#CFCFCF', '#3A2A1E', '#1E1E1E', '#2B1D14', '#9A9A9A', '#6B3E1C'][i]}},
        {kind: 'fig', fig: 'envelope', x: jx + 30, y: jy + 40, w: 110, at: 91.0 + i * 0.25, sway: 0, rot: -6,
          path: [{t: 91.0 + i * 0.25, x: 290, y: 980, rot: 30}, {t: 91.6 + i * 0.25, x: jx + 30, y: jy + 40, rot: -6}]},
      ];
    }),
  ]),

  // S15a: THROWN OUT ANYWAY. FILED TOO LATE. (cell 0,5) 94.3-98.55
  ...scene(0, 5, 99.1, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1600, fill: '#E9D8B4', at: 93.8, seed: 's15'},
    {kind: 'fig', fig: 'person', x: 230, y: 1050, w: 310, at: 93.8, enter: 'none', opts: {...PASSENGER, mood: 'frown', moods: [[96.0, 'shock']]}},
    {kind: 'fig', fig: 'book', x: 640, y: 720, w: 250, at: 94.4, until: 96.3, sway: 0,
      path: [{t: 95.6, x: 640, y: 720, rot: 0}, {t: 96.15, x: 840, y: 1150, rot: 170}], opts: {lines: ['MATA', 'v.', 'AVIANCA'], sub: '2023'}},
    {kind: 'fig', fig: 'bin', x: 840, y: 1240, w: 240, at: 93.8, sway: 0, shake: [96.15, 96.4, 6]},
    {kind: 'stamp', text: 'DISMISSED', x: 600, y: 420, size: 150, rot: -9, at: 96.0},
    {kind: 'fig', fig: 'hourglass', x: 560, y: 980, w: 190, at: 96.6, opts: {from: 96.7, to: 97.4}},
    {kind: 'stamp', text: 'FILED TOO LATE', x: 560, y: 660, size: 110, rot: 7, at: 97.4},
  ]),

  // S15b: CHECK THE MACHINE (cell 0,6) 98.35-103.1
  ...scene(0, 6, 103.6, [
    {kind: 'panel', x: 540, y: 900, w: 1060, h: 1600, fill: '#BFD7EA', at: 97.9, seed: 's15b'},
    {kind: 'fig', fig: 'book', x: 540, y: 760, w: 380, at: 98.6, enter: 'drop', sway: 0.8, opts: {lines: ['MATA', 'v.', 'AVIANCA'], sub: '2023'}},
    {kind: 'fig', fig: 'person', x: 230, y: 1080, w: 290, at: 100.9, enter: 'left', opts: {...PARTNER, suit: '#2F7D6E', hold: 'magnifier', armR: [[101.2, 15], [101.6, 70]]}},
    {kind: 'fig', fig: 'machine', x: 830, y: 1110, w: 300, at: 101.4, enter: 'bottom', opts: {look: [[101.8, -1]]}},
    {kind: 'highlight', text: 'Check the machine.', x: 540, y: 300, size: 84, at: 101.74},
  ]),
];

// ---------------------------------------------------------------- camera
const cameraVertical: CamKey[] = [
  cam(0, 0, 0, 1.12, 'smooth', 0, -60),
  cam(3.5, 0, 0, 1.0, 'smooth', 0, -40),
  cam(4.7, 0, 0, 0.98, 'linear', 0, -40),
  ...shot(5.15, 1, 0, 11.1),
  ...shot(11.1, 2, 0, 14.45, 1.0, 1.08, -40, 40),
  ...shot(14.45, 2, 1, 19.7),
  ...shot(19.7, 1, 1, 23.75, 1.0, 1.08),
  ...shot(23.75, 0, 1, 27.2),
  ...shot(27.2, 0, 2, 30.35, 1.02, 1.08),
  ...shot(30.35, 0, 0, 35.2, 1.0, 1.08, 0, 40),
  ...shot(35.2, 1, 2, 38.2),
  ...shot(38.2, 2, 2, 43.3, 1.0, 1.06, 30, 0),
  ...shot(43.3, 2, 3, 51.6, 1.0, 1.04, 0, -20),
  ...shot(51.6, 1, 3, 58.9),
  ...shot(58.9, 0, 3, 64.7, 1.0, 1.06),
  ...shot(64.7, 0, 4, 70.1, 1.0, 1.05),
  cam(70.1, 1, 4, 1.0, 'cut'),
  cam(76.15, 1, 4, 1.06, 'linear'),
  ...shot(76.6, 2, 4, 84.3, 1.0, 1.06, 0, -40),
  cam(84.3, 2, 5, 1.0, 'whip'),
  cam(86.28, 2, 5, 1.02, 'linear'),
  cam(86.34, 2, 5, 1.12, 'linear'),
  cam(87.05, 2, 5, 1.06, 'smooth'),
  ...shot(87.5, 1, 5, 94.3),
  ...shot(94.3, 0, 5, 98.55, 1, 1.05, 0, 0, 0.3),
  ...shot(98.55, 0, 6, 103.1),
  cam(103.1, 0, 0, 1.0, 'cut', 0, -40),
  cam(106.3, 0, 0, 1.04, 'linear', 0, -40),
  cam(109.6, 0, 0, 1.12, 'smooth', 0, -60),
];

// ---------------------------------------------------------------- sound effects
const whips = [4.7, 10.65, 14.0, 19.25, 23.3, 26.75, 29.9, 34.75, 37.75, 42.85, 51.15, 58.45, 64.25, 76.15, 83.85, 87.05, 93.85, 98.25];
const S = (src: string, at: number, volume: number) => ({src: `sfx/${src}.wav`, at, volume});

export const filmProps: HybridProps = {
  duration: 112.4,
  vo: 'vo/vo.wav',
  music: 'music/bed.wav',
  captions: {words: WORDS, y: 1500, size: 80},
  endCard: {at: 108.6, dur: 3.6, line: 'NEW CASE EVERY DAY'},
  segments: [
    {style: 'vox', from: 0, to: 112.4, props: {
      palette: 'paper', world: {w: 540 * 2 + COLW * 2, h: 960 * 2 + ROWH * 6}, light: 0.45, grain: 0.04,
      cameraVertical, pieces,
      wipes: [{at: 102.8, dur: 0.6, from: 'right'}],
    }},
  ],
  sfx: [
    S('papers_drop', 0.02, 0.4), S('desk_thud', 0.08, 0.5),
    ...[0.05, 0.4, 0.75, 1.1, 1.45, 1.8].map((t) => S('tick', t, 0.35)),
    S('tape', 2.4, 0.25), S('marker_underline', 3.62, 0.35), S('stamp', 4.15, 0.55),
    ...whips.map((t) => S('whip', t, 0.32)),
    S('year_stamp', 5.24, 0.3), S('paper_slide', 7.2, 0.25), S('tape', 7.8, 0.25), S('tape', 10.3, 0.25),
    S('cart_clank', 12.6, 0.5), S('marker_circle', 13.15, 0.35), S('paper_slide', 13.3, 0.28),
    S('tape', 14.94, 0.25), S('paper_slide', 15.35, 0.3), S('desk_thud', 16.0, 0.45), S('paper_slide', 17.6, 0.32),
    ...[20.0, 21.04, 21.9, 23.04].flatMap((t) => [S('desk_thud', t, 0.38), S('tick', t, 0.3)]),
    S('tick', 25.9, 0.4),
    S('stamp', 27.66, 0.45), S('stamp', 28.14, 0.45), S('stamp', 28.58, 0.5), S('tick', 28.9, 0.3),
    S('tape', 31.0, 0.25), S('marker_underline', 31.3, 0.25),
    S('paper_slide', 35.55, 0.3), S('tape', 35.85, 0.25), S('tape', 36.3, 0.25), S('tick', 36.6, 0.25),
    S('paper_slide', 38.25, 0.3), S('marker_circle', 38.85, 0.38), S('marker_underline', 40.1, 0.32),
    S('type_line', 41.4, 0.3), S('type_line', 42.0, 0.3),
    S('tick', 43.36, 0.35), S('tick', 44.95, 0.3), S('tick', 46.4, 0.35), S('tick', 47.35, 0.3),
    S('marker_underline', 49.4, 0.32), S('stamp', 50.55, 0.55),
    S('paper_slide', 51.95, 0.3), S('paper_slide', 53.4, 0.25), S('marker_circle', 54.9, 0.35),
    S('type_line', 56.2, 0.3), S('tick', 56.75, 0.3), S('tick', 57.05, 0.3), S('tick', 57.35, 0.3), S('marker_underline', 57.2, 0.28),
    S('paper_slide', 59.0, 0.3), S('type_line', 59.1, 0.38), S('type_label', 61.0, 0.36), S('type_label', 61.9, 0.36),
    S('tape', 62.64, 0.25), S('tape', 63.12, 0.25), S('tape', 63.74, 0.25),
    S('paper_slide', 64.85, 0.3), S('paper_slide', 65.25, 0.3), S('stamp', 65.7, 0.45), S('marker_underline', 66.9, 0.3),
    S('desk_thud', 70.1, 0.35), S('tape', 70.95, 0.22),
    S('paper_slide', 73.6, 0.28), S('paper_slide', 73.9, 0.28), S('paper_slide', 74.2, 0.28), S('stamp', 74.85, 0.5),
    S('paper_slide', 77.0, 0.3), S('type_line', 77.15, 0.3), S('paper_slide', 80.0, 0.3),
    S('paper_slide', 82.4, 0.3), S('type_line', 82.5, 0.3), S('stamp', 83.16, 0.55),
    S('year_stamp', 84.5, 0.3), S('desk_thud', 86.28, 0.85), S('stamp', 86.3, 0.5),
    S('papers_drop', 87.7, 0.45), S('tape', 88.2, 0.22),
    ...[0, 1, 2, 3, 4, 5].map((i) => S('tick', 90.0 + i * 0.12, 0.22)),
    ...[0, 1, 2, 3, 4, 5].map((i) => S('paper_slide', 91.0 + i * 0.25, 0.2)),
    S('paper_slide', 95.6, 0.3), S('stamp', 96.0, 0.5), S('desk_thud', 96.15, 0.4), S('tick', 96.6, 0.3), S('stamp', 97.4, 0.55),
    S('papers_drop', 98.6, 0.4), S('paper_slide', 100.9, 0.25), S('tick', 101.4, 0.3), S('marker_underline', 101.74, 0.32),
    S('sheet_reveal', 102.8, 0.4), S('tick', 106.35, 0.3), S('tick', 106.8, 0.3),
    S('paper_slide', 108.65, 0.3), S('tick', 109.75, 0.45), S('tick', 110.65, 0.45),
  ],
};
