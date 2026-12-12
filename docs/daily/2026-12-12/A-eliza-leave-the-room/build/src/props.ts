// "Leave the Room" — THE AI DOC, slot A, 2026-12-12. Times come from vo_timeline.json (narration).
// Shot ends overlap by ~4 frames where a whip joins two shots.
import type {HistoryDocProps, Shot} from './HistoryDoc';

const P = 'p/';
const O = 0.13; // whip overlap

const shots: Shot[] = [
  // HOOK 0.15–4.55
  {from: 0, dur: 2.25 + O, family: 'X', custom: 'plate', image: `${P}a_printout_close2.jpg`, out: 'whip',
    params: {from: [1, 0, 0], to: [1.06, 0, -20], origin: '50% 30%'}},
  {from: 2.25, dur: 2.85, family: 'X', custom: 'door', in: 'whip', caption: 'ASKED HIM TO LEAVE', captionAt: 0.3,
    params: {closeAt: 1.95, closeDur: 0.8}},
  // PROBLEM 5.35–11.50
  {from: 5.1, dur: 2.3 + O, family: 'X', custom: 'plate', image: `${P}a_folder_desk.jpg`, out: 'whip',
    params: {from: [1.5, 0, 0], to: [1.62, 0, 0], origin: '256px 560px', archival: true},
    callouts: [{label: 'ELIZA · MIT', x: 120, y: 250, dotX: 256, dotY: 560, delay: 8}]},
  {from: 7.4, dur: 4.6 + O, family: 'X', custom: 'teletype', in: 'whip', out: 'whip',
    params: {header: '[ WEIZENBAUM, 1966 · SAMPLE DIALOGUE ]', rate: 30, lines: [
      {text: 'Men are all alike.', at: 0.1},
      {text: 'IN WHAT WAY', eliza: true, at: 0.8},
      {text: "They're always bugging us about", at: 1.4},
      {text: 'something or other.', at: 2.5},
      {text: 'CAN YOU THINK OF A SPECIFIC EXAMPLE', eliza: true, at: 3.2},
    ]}},
  // ESCALATION 12.30–15.76
  {from: 12.0, dur: 4.2, family: 'X', custom: 'plate', image: `${P}a_printout_close2.jpg`, in: 'whip',
    caption: 'IT UNDERSTOOD NOTHING', captionAt: 0.3,
    params: {from: [1.0, 0, 0], to: [1.1, 0, 0], origin: '600px 284px', scrim: true,
      mark: {x: 218, y: 260, w: 778, h: 48, at: 1.9}}},
  // WITNESS 16.56–19.84
  {from: 16.2, dur: 4.2 + O, family: 'H', image: `${P}a_portrait_iris.jpg`, out: 'whip',
    witness: {name: 'Joseph Weizenbaum', role: 'MIT'}},
  // REVEAL 20.64–26.71
  {from: 20.4, dur: 2.85 + O, family: 'X', custom: 'plate', image: `${P}a_ibm7094.jpg`, in: 'whip', out: 'whip',
    params: {from: [1, 0, 0], to: [1.08, 0, 0], origin: '520px 712px', dim: 0.12},
    callouts: [{label: 'IBM 7094', x: 100, y: 430, dotX: 520, dotY: 712, delay: 8}]},
  {from: 23.25, dur: 4.05, family: 'X', custom: 'door', in: 'whip', caption: 'ALONE WITH IT', captionAt: 2.6,
    params: {closeAt: 2.7, closeDur: 0.8, far: true, paper: [
      {text: 'HOW DO YOU DO. I AM THE DOCTOR.', eliza: true, at: 0.2},
      {text: 'PLEASE SIT DOWN AT THE TYPEWRITER', eliza: true, at: 1.3},
      {text: 'AND TELL ME YOUR PROBLEM.', eliza: true, at: 2.35},
    ]}},
  // CONFRONTATION 27.51–33.28
  {from: 27.3, dur: 6.4, family: 'X', custom: 'quote',
    params: {head: 'J. NERV. MENT. DIS. · FEB 1966', hlAt: 4.1, foot: '— COLBY, WATT & GILBERT', body: [
      {text: '“…'},
      {text: 'several hundred patients an hour', hl: true},
      {text: ' could be handled by a computer system designed for this purpose.”'},
    ]}},
  // TURN 34.08–36.58
  {from: 33.7, dur: 3.4, family: 'X', custom: 'plate', image: `${P}a_portrait.jpg`, out: 'dip',
    params: {from: [1.0, 0, 0], to: [1.12, 0, 40], origin: '50% 28%', dim: 0.08}},
  // PAYOFF 37.38–45.23
  {from: 37.1, dur: 3.8 + O, family: 'F', image: `${P}a_teletype_desk.jpg`, year: '1976', in: 'dip', out: 'whip'},
  {from: 40.9, dur: 4.8 + O, family: 'X', custom: 'book', in: 'whip', out: 'whip',
    params: {lines: ['COMPUTER', 'POWER AND', 'HUMAN REASON'], sub: 'FROM JUDGMENT TO CALCULATION', author: 'JOSEPH WEIZENBAUM'}},
  // SCOREBOARD 46.03–49.91
  {from: 45.7, dur: 4.7 + O, family: 'X', custom: 'chat', in: 'whip', out: 'whip', caption: 'THE ELIZA EFFECT', captionAt: 2.9,
    params: {bubbles: [
      {right: true, w: 430, at: 0.25, rows: 1},
      {right: false, w: 560, at: 0.95, rows: 3},
      {right: true, w: 380, at: 1.8, rows: 1},
      {right: false, w: 600, at: 2.4, rows: 4},
    ]}},
  // ECHO 50.71–55.84
  {from: 50.4, dur: 2.7, family: 'X', custom: 'door', in: 'whip', params: {closeAt: 1.95, closeDur: 0.75}},
  {from: 53.1, dur: 3.5, family: 'X', custom: 'plate', image: `${P}a_printout_close2.jpg`,
    params: {from: [1.06, 0, -20], to: [1, 0, 0], origin: '50% 30%'}}, // ends on the opening frame: the film loops
];

const S = 'sfx/';
export const episodeProps: HistoryDocProps = {
  palette: 'aidoc',
  shots,
  vo: 'vo/narration.wav',
  bed: `${S}bed.wav`,
  sfx: [
    {src: `${S}type_soft.wav`, at: 0.05, volume: 0.18},
    {src: `${S}whip.wav`, at: 2.12, volume: 0.4},
    {src: `${S}door.wav`, at: 4.95, volume: 0.7},
    {src: `${S}latch.wav`, at: 5.0, volume: 0.35},
    {src: `${S}drop.wav`, at: 5.15, volume: 0.45},
    {src: `${S}tick.wav`, at: 5.4, volume: 0.35},
    {src: `${S}whip.wav`, at: 7.28, volume: 0.4},
    {src: `${S}type_short.wav`, at: 7.5, volume: 0.32},
    {src: `${S}type_short.wav`, at: 8.2, volume: 0.32},
    {src: `${S}type_line.wav`, at: 8.8, volume: 0.32},
    {src: `${S}type_short.wav`, at: 9.9, volume: 0.32},
    {src: `${S}type_line.wav`, at: 10.6, volume: 0.32},
    {src: `${S}whip.wav`, at: 11.88, volume: 0.4},
    {src: `${S}tick.wav`, at: 13.9, volume: 0.4},
    {src: `${S}clank.wav`, at: 16.25, volume: 0.22},
    {src: `${S}type_short.wav`, at: 16.85, volume: 0.25},
    {src: `${S}whip.wav`, at: 20.28, volume: 0.4},
    {src: `${S}hum.wav`, at: 20.4, volume: 0.16},
    {src: `${S}tick.wav`, at: 20.7, volume: 0.35},
    {src: `${S}whip.wav`, at: 23.12, volume: 0.4},
    {src: `${S}type_line.wav`, at: 23.45, volume: 0.25},
    {src: `${S}type_line.wav`, at: 24.55, volume: 0.25},
    {src: `${S}door.wav`, at: 26.75, volume: 0.55},
    {src: `${S}drop.wav`, at: 27.35, volume: 0.5},
    {src: `${S}type_line.wav`, at: 27.55, volume: 0.25},
    {src: `${S}type_line.wav`, at: 28.5, volume: 0.25},
    {src: `${S}type_line.wav`, at: 30.0, volume: 0.25},
    {src: `${S}marker.wav`, at: 31.4, volume: 0.35},
    {src: `${S}riser.wav`, at: 32.1, volume: 0.45},
    {src: `${S}boom.wav`, at: 37.1, volume: 0.7},
    {src: `${S}whip.wav`, at: 40.78, volume: 0.4},
    {src: `${S}thud.wav`, at: 41.05, volume: 0.45},
    {src: `${S}whip.wav`, at: 45.58, volume: 0.4},
    {src: `${S}tick.wav`, at: 48.6, volume: 0.35},
    {src: `${S}whip.wav`, at: 50.28, volume: 0.4},
    {src: `${S}door.wav`, at: 53.1, volume: 0.65},
    {src: `${S}latch.wav`, at: 53.15, volume: 0.3},
    {src: `${S}type_soft.wav`, at: 53.3, volume: 0.16},
  ],
};
