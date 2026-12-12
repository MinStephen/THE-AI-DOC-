// Sample hybrid film (24 s): a cinematic cold open, a paper-world explainer, a cinematic payoff.
// All times are film time (seconds). Images are placeholders from both style templates'
// make_placeholders.sh (public/demo/): replace every one with sourced material for a real film.
import {HybridProps} from './Hybrid';

const D = 'demo/';
const INK_BLUE = '#2F55B8';

export const sampleProps: HybridProps = {
  duration: 24,
  segments: [
    // 1. HOOK + PROBLEM: cinematic
    {style: 'cine', from: 0, to: 8, props: {palette: 'aidoc', shots: [
      {from: 0, dur: 4.1, family: 'A', image: `${D}night.jpg`, caption: 'ONE SMALL THING', out: 'whip'},
      {from: 4.0, dur: 4.0, family: 'F', image: `${D}desk.jpg`, year: '1966', in: 'whip'},
    ]}},
    // 2. QUESTION + ANSWER: the paper world, entered under a sheet of paper
    {style: 'vox', from: 8, to: 17, in: 'paper', props: {
      palette: 'paper', world: {w: 1080, h: 3840}, light: 0.8,
      cameraVertical: [
        {t: 8, x: 540, y: 900, zoom: 1.1},
        {t: 12, x: 540, y: 1000, zoom: 1.05, ease: 'linear'},
        {t: 12.8, x: 540, y: 2700, zoom: 1.0},
        {t: 17, x: 540, y: 2760, zoom: 1.1, ease: 'linear'},
      ],
      pieces: [
        {kind: 'title', text: 'But how?', x: 540, y: 520, size: 140, at: 8.2},
        {kind: 'strip', x: 540, y: 1050, w: 900, h: 420, rot: -1.5, at: 8.8, seed: 's1', fill: '#F1EFEA'},
        {kind: 'text', text: 'Men are all alike.', font: 'typewriter', x: 540, y: 1000, size: 62, at: 9.3, type: true, rate: 18},
        {kind: 'text', text: 'IN WHAT WAY', font: 'typewriter', x: 540, y: 1110, size: 62, at: 10.6, type: true, rate: 14, color: INK_BLUE},
        {kind: 'highlight', text: 'a keyword', x: 540, y: 1450, size: 80, at: 11.2},
        {kind: 'image', src: `${D}paper_page.jpg`, x: 540, y: 2700, w: 760, rot: 2, at: 12.6, from: 'bottom'},
        {kind: 'marker', shape: 'circle', x: 540, y: 2400, w: 520, h: 120, at: 14.2, dur: 0.6},
        {kind: 'label', text: 'THE RECORD', x: 760, y: 3200, size: 46, rot: -5, at: 15.0},
      ],
    }},
    // 3. TURN + ECHO: back to cinematic with a whip pan
    {style: 'cine', from: 17, to: 24, in: 'whip', props: {palette: 'aidoc', shots: [
      {from: 17, dur: 3.6, family: 'H', image: `${D}witness.jpg`, witness: {name: 'A WITNESS', role: 'THE PERSON WHO SAW IT'}},
      {from: 20.6, dur: 3.4, family: 'D', image: `${D}room.jpg`, caption: 'IT CHANGED EVERYTHING', in: 'dip'},
    ]}},
  ],
  // Add the narration and the music bed once they exist (make_music.py --vo levels the music):
  // vo: 'vo/narration.wav',
  // music: 'music/bed.wav',
  sfx: [],
};
