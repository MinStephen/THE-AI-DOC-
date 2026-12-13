// Six Fake Cases (Mata v. Avianca), hybrid 9:16 Short, 109.6 s. Film time everywhere.
// Narration starts: HOOK 0.25 · PROBLEM 5.21 · STAKES 14.46 · ESCALATION 23.78 · QUESTION 30.52 ·
// EVIDENCE 35.49 · MECHANISM 51.87 · ANSWER 64.82 · REVEAL 70.13 · CONFRONTATION 76.72 ·
// TURN 84.38 · PAYOFF 87.64 · SCOREBOARD 94.34 · ECHO 103.19.
// Every picture is a page of the court record (public domain), composed by plates.py / paper_imgs.py.
import {HybridProps} from './Hybrid';

const I = 'img/';
const F = {x: 540, y: 885}; // focus point of every passage plate (plates.json)
const BLUE = '#2F55B8';

export const filmProps: HybridProps = {
  duration: 109.6,
  vo: 'vo/vo.wav',
  music: 'music/bed.wav',
  segments: [
    // ---------------------------------------------------------------- 1. cinematic: the brief
    {style: 'cine', from: 0, to: 30.35, props: {palette: 'aidoc', shots: [
      {from: 0, dur: 5.15, family: 'A', image: `${I}six_sheets.jpg`, push: 0.1, caption: 'SIX CASES. NONE REAL.'},
      {from: 5.15, dur: 5.95, family: 'F', image: `${I}brief_caption.jpg`, year: '2023', title: 'MATA v. AVIANCA', push: 0.05},
      {from: 11.1, dur: 3.4, family: 'C', image: `${I}brief_cart.jpg`, push: 0.06, caption: 'A METAL SERVING CART'},
      {from: 14.5, dur: 5.2, family: 'A', image: `${I}brief_args.jpg`, push: 0.06,
        callouts: [{label: "Mata's brief · Mar 1, 2023", x: 70, y: 380, dotX: 330, dotY: 560, delay: 8}]},
      {from: 19.7, dur: 1.1, family: 'D', image: `${I}name_varghese.jpg`, push: 0.04, ring: {x: 445, y: 885, r: 210}},
      {from: 20.8, dur: 0.88, family: 'D', image: `${I}name_shaboon.jpg`, push: 0.04, ring: {x: 540, y: 885, r: 200}},
      {from: 21.68, dur: 1.1, family: 'D', image: `${I}name_martinez.jpg`, push: 0.04, ring: {x: 520, y: 885, r: 220}},
      {from: 22.78, dur: 1.0, family: 'D', image: `${I}name_durden.jpg`, push: 0.04, ring: {x: 540, y: 885, r: 240}},
      {from: 23.78, dur: 3.42, family: 'A', image: `${I}reply_unable.jpg`, push: 0.05,
        callouts: [{label: "Avianca's reply · Mar 15", x: 70, y: 380, dotX: 300, dotY: 600, delay: 8}]},
      {from: 27.2, dur: 3.15, family: 'A', image: `${I}reply_unable_tight.jpg`, push: 0.05,
        ring: {x: 540, y: 885, r: 260}, caption: "COULDN'T FIND THEM."},
    ]}},

    // ---------------------------------------------------------------- 2. paper: the question and the answer
    {style: 'vox', from: 30.35, to: 70.1, in: 'paper', props: {
      palette: 'paper', world: {w: 1080, h: 7800}, light: 0.7,
      cameraVertical: [
        {t: 30.35, x: 540, y: 900, zoom: 1.0},
        {t: 35.2, x: 540, y: 950, zoom: 1.06, ease: 'linear'},
        {t: 35.6, x: 540, y: 2350, zoom: 0.95},
        {t: 37.9, x: 540, y: 2380, zoom: 0.97, ease: 'linear'},
        {t: 38.4, x: 560, y: 2960, zoom: 1.15},
        {t: 40.6, x: 560, y: 2980, zoom: 1.2, ease: 'linear'},
        {t: 41.1, x: 540, y: 3330, zoom: 1.0},
        {t: 43.2, x: 540, y: 3400, zoom: 1.05, ease: 'linear'},
        {t: 46.0, x: 540, y: 3620, zoom: 1.05},
        {t: 47.5, x: 540, y: 3800, zoom: 1.08},
        {t: 48.7, x: 600, y: 3990, zoom: 1.35},
        {t: 51.6, x: 600, y: 3995, zoom: 1.42, ease: 'linear'},
        {t: 52.0, x: 540, y: 4880, zoom: 1.0},
        {t: 58.6, x: 540, y: 4990, zoom: 1.04, ease: 'linear'},
        {t: 59.0, x: 540, y: 5430, zoom: 1.02},
        {t: 64.4, x: 540, y: 5440, zoom: 1.07, ease: 'linear'},
        {t: 64.85, x: 540, y: 6960, zoom: 0.98},
        {t: 67.2, x: 540, y: 7060, zoom: 1.0, ease: 'linear'},
        {t: 70.1, x: 540, y: 7120, zoom: 1.04, ease: 'linear'},
      ],
      pieces: [
        // QUESTION
        {kind: 'title', text: 'Where did they come from?', x: 540, y: 520, size: 68, at: 30.7},
        {kind: 'image', src: `${I}aff_caselist.jpg`, x: 540, y: 1000, w: 960, rot: -1.5, at: 31.2, from: 'right'},
        {kind: 'label', text: 'THE SIX CASES', x: 290, y: 830, rot: -6, at: 31.8},
        {kind: 'stamp', icon: 'question', x: 880, y: 1230, size: 170, rot: -10, at: 33.6},
        // EVIDENCE: the affidavit, then the screenshots it attached
        {kind: 'image', src: `${I}aff_p1.jpg`, x: 540, y: 2350, w: 760, rot: -2, at: 35.5, from: 'bottom'},
        {kind: 'label', text: 'SWORN AFFIDAVIT · MAY 2023', x: 540, y: 1880, rot: -5, at: 36.3},
        {kind: 'image', src: `${I}aff_para8.jpg`, x: 540, y: 3020, w: 980, rot: 0.8, at: 38.15, from: 'left'},
        {kind: 'marker', shape: 'circle', x: 745, y: 2993, w: 190, h: 66, at: 38.9, dur: 0.6},
        {kind: 'marker', shape: 'underline', x: 525, y: 3040, w: 470, h: 20, at: 40.1, dur: 0.5},
        {kind: 'label', text: 'HE ASKED IT AGAIN', x: 540, y: 3180, rot: -4, at: 41.0},
        {kind: 'image', src: `${I}chat_q1.jpg`, x: 540, y: 3350, w: 980, rot: -0.6, at: 43.2, from: 'right'},
        {kind: 'image', src: `${I}chat_a1.jpg`, x: 540, y: 3560, w: 980, rot: 0.5, at: 45.2, from: 'left'},
        {kind: 'image', src: `${I}chat_q2.jpg`, x: 540, y: 3770, w: 980, rot: -0.4, at: 46.25, from: 'right'},
        {kind: 'image', src: `${I}chat_a2.jpg`, x: 540, y: 3990, w: 980, rot: 0.6, at: 47.55, from: 'left'},
        {kind: 'marker', shape: 'circle', x: 610, y: 3996, w: 500, h: 92, at: 48.6, dur: 0.8},
        // MECHANISM
        {kind: 'title', text: "It doesn't look it up.", x: 540, y: 4720, size: 88, at: 53.4},
        {kind: 'title', text: 'It predicts.', x: 540, y: 4930, size: 110, at: 56.1},
        {kind: 'highlight', text: 'the most likely next word', x: 540, y: 5090, size: 60, at: 56.9},
        {kind: 'strip', x: 540, y: 5440, w: 1010, h: 470, rot: -1, at: 58.8, seed: 'mech', fill: '#F1EFEA'},
        {kind: 'text', text: 'Varghese v. China Southern Airlines', font: 'typewriter', x: 540, y: 5330, size: 42, at: 59.1, type: true, rate: 15},
        {kind: 'text', text: '925 F.3d 1339', font: 'typewriter', x: 400, y: 5445, size: 56, at: 61.0, type: true, rate: 12, color: BLUE},
        {kind: 'text', text: '(11th Cir. 2019)', font: 'typewriter', x: 400, y: 5555, size: 50, at: 61.9, type: true, rate: 14},
        {kind: 'label', text: 'A NAME', x: 800, y: 5235, rot: -6, at: 62.6, size: 40},
        {kind: 'label', text: 'A COURT', x: 830, y: 5560, rot: 5, at: 63.15, size: 40},
        {kind: 'label', text: 'A CITATION', x: 830, y: 5445, rot: -4, at: 63.75, size: 40},
        // ANSWER
        {kind: 'image', src: `${I}dismissal_p1.jpg`, x: 285, y: 6960, w: 500, rot: -3, at: 64.8, from: 'left'},
        {kind: 'label', text: 'REAL OPINION', x: 290, y: 6450, rot: -6, at: 65.2},
        {kind: 'image', src: `${I}fake_p1.jpg`, x: 795, y: 6960, w: 500, rot: 3, at: 65.6, from: 'right'},
        {kind: 'label', text: 'FAKE OPINION', x: 790, y: 6450, rot: 5, at: 66.0},
        {kind: 'highlight', text: 'Sounding real. Not being real.', x: 540, y: 7440, size: 64, at: 67.4},
      ],
    }},

    // ---------------------------------------------------------------- 3. cinematic: doubled down, sanctioned
    {style: 'cine', from: 70.1, to: 94.3, in: 'whip', props: {palette: 'aidoc', shots: [
      {from: 70.1, dur: 6.55, family: 'A', image: `${I}fake_opinion.jpg`, push: 0.07, caption: 'THEY DOUBLED DOWN.'},
      {from: 76.65, dur: 3.2, family: 'D', image: `${I}osc_unprecedented.jpg`, push: 0.04,
        ring: {x: 540, y: 885, r: 300}, caption: '"An unprecedented circumstance"', captionBuild: true},
      {from: 79.85, dur: 3.05, family: 'D', image: `${I}op_gibberish.jpg`, push: 0.05},
      {from: 82.9, dur: 1.35, family: 'D', image: `${I}op_gibberish_tight.jpg`, push: 0.04,
        ring: {x: 540, y: 885, r: 230}, caption: '"GIBBERISH."'},
      {from: 84.25, dur: 3.25, family: 'F', image: `${I}op_title.jpg`, year: '2023', title: 'SANCTIONED', push: 0.04},
      {from: 87.5, dur: 2.0, family: 'D', image: `${I}op_penalty.jpg`, push: 0.05,
        ring: {x: 540, y: 885, r: 150}, caption: '$5,000 FINE'},
      {from: 89.5, dur: 4.8, family: 'A', image: `${I}op_letters.jpg`, push: 0.06, ring: {x: 540, y: 885, r: 230},
        caption: 'A LETTER TO EVERY JUDGE'},
    ]}},

    // ---------------------------------------------------------------- 4. paper: the scoreboard
    {style: 'vox', from: 94.3, to: 103.1, in: 'paper', props: {
      palette: 'paper', world: {w: 1080, h: 2600}, light: 0.7,
      cameraVertical: [
        {t: 94.3, x: 540, y: 1150, zoom: 0.85},
        {t: 96.9, x: 540, y: 1200, zoom: 0.9, ease: 'linear'},
        {t: 97.3, x: 600, y: 1300, zoom: 1.12},
        {t: 100.6, x: 600, y: 1320, zoom: 1.15, ease: 'linear'},
        {t: 101.0, x: 540, y: 1600, zoom: 0.95},
        {t: 103.1, x: 540, y: 1620, zoom: 0.98, ease: 'linear'},
      ],
      pieces: [
        {kind: 'image', src: `${I}dismissal_p1.jpg`, x: 540, y: 1100, w: 860, rot: -2, at: 94.35, from: 'bottom'},
        {kind: 'label', text: 'MATA v. AVIANCA · JUNE 22, 2023', x: 540, y: 420, rot: -4, at: 94.8},
        {kind: 'marker', shape: 'circle', x: 621, y: 1295, w: 330, h: 80, at: 97.15, dur: 0.6},
        {kind: 'stamp', text: 'FILED TOO LATE', x: 640, y: 1560, size: 110, rot: -12, at: 97.4},
        {kind: 'highlight', text: 'Check the machine.', x: 540, y: 2050, size: 92, at: 101.0},
      ],
    }},

    // ---------------------------------------------------------------- 5. cinematic echo (loops to the first frame)
    {style: 'cine', from: 103.1, to: 109.6, in: 'dip', inDur: 0.4, props: {palette: 'aidoc', shots: [
      {from: 103.1, dur: 3.15, family: 'A', image: `${I}six_sheets.jpg`, push: 0.05, caption: 'SIX CASES. NONE REAL.'},
      {from: 106.25, dur: 3.35, family: 'A', image: `${I}six_sheets.jpg`, push: 0.04, caption: 'THE MACHINE SWORE THEY DID.'},
    ]}},
  ],
  sfx: [
    {src: 'sfx/papers_drop.wav', at: 0.02, volume: 0.45},
    {src: 'sfx/desk_thud.wav', at: 0.08, volume: 0.55},
    {src: 'sfx/year_stamp.wav', at: 5.15, volume: 0.35},
    {src: 'sfx/cart_clank.wav', at: 12.35, volume: 0.25},
    {src: 'sfx/tick.wav', at: 19.7, volume: 0.5},
    {src: 'sfx/tick.wav', at: 20.8, volume: 0.5},
    {src: 'sfx/tick.wav', at: 21.68, volume: 0.5},
    {src: 'sfx/tick.wav', at: 22.78, volume: 0.5},
    {src: 'sfx/sheet_reveal.wav', at: 29.85, volume: 0.5},
    {src: 'sfx/paper_slide.wav', at: 31.2, volume: 0.35},
    {src: 'sfx/tape.wav', at: 31.8, volume: 0.3},
    {src: 'sfx/stamp.wav', at: 33.6, volume: 0.5},
    {src: 'sfx/sheet_reveal.wav', at: 35.45, volume: 0.35},
    {src: 'sfx/tape.wav', at: 36.3, volume: 0.28},
    {src: 'sfx/paper_slide.wav', at: 38.15, volume: 0.3},
    {src: 'sfx/marker_circle.wav', at: 38.9, volume: 0.4},
    {src: 'sfx/marker_underline.wav', at: 40.1, volume: 0.35},
    {src: 'sfx/tape.wav', at: 41.0, volume: 0.28},
    {src: 'sfx/paper_slide.wav', at: 43.2, volume: 0.3},
    {src: 'sfx/paper_slide.wav', at: 45.2, volume: 0.3},
    {src: 'sfx/paper_slide.wav', at: 46.25, volume: 0.3},
    {src: 'sfx/paper_slide.wav', at: 47.55, volume: 0.3},
    {src: 'sfx/marker_circle.wav', at: 48.6, volume: 0.42},
    {src: 'sfx/paper_slide.wav', at: 58.8, volume: 0.3},
    {src: 'sfx/type_line.wav', at: 59.1, volume: 0.4},
    {src: 'sfx/type_label.wav', at: 61.0, volume: 0.38},
    {src: 'sfx/type_label.wav', at: 61.9, volume: 0.38},
    {src: 'sfx/tape.wav', at: 62.6, volume: 0.25},
    {src: 'sfx/tape.wav', at: 63.15, volume: 0.25},
    {src: 'sfx/tape.wav', at: 63.75, volume: 0.25},
    {src: 'sfx/paper_slide.wav', at: 64.8, volume: 0.3},
    {src: 'sfx/paper_slide.wav', at: 65.6, volume: 0.3},
    {src: 'sfx/marker_underline.wav', at: 67.4, volume: 0.32},
    {src: 'sfx/whip.wav', at: 69.85, volume: 0.5},
    {src: 'sfx/tick.wav', at: 76.65, volume: 0.35},
    {src: 'sfx/tick.wav', at: 82.9, volume: 0.45},
    {src: 'sfx/year_stamp.wav', at: 84.25, volume: 0.3},
    {src: 'sfx/stamp.wav', at: 87.5, volume: 0.4},
    {src: 'sfx/sheet_reveal.wav', at: 93.85, volume: 0.45},
    {src: 'sfx/tape.wav', at: 94.8, volume: 0.28},
    {src: 'sfx/marker_circle.wav', at: 97.15, volume: 0.42},
    {src: 'sfx/stamp.wav', at: 97.4, volume: 0.55},
    {src: 'sfx/marker_underline.wav', at: 101.0, volume: 0.35},
    {src: 'sfx/papers_drop.wav', at: 103.15, volume: 0.35},
    {src: 'sfx/desk_thud.wav', at: 103.2, volume: 0.4},
  ],
};
