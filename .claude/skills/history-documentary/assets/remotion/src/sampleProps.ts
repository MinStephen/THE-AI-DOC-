import type {HistoryDocProps} from './HistoryDoc';

// A 16-second demo that exercises every shot family. Replace the demo/ images with your
// licensed archives and props (see assets.md), or generate placeholders with
// `bash make_placeholders.sh` from the project root.
export const sampleProps: HistoryDocProps = {
  palette: 'rosso',
  shots: [
    {from: 0, dur: 2.0, family: 'A', image: 'demo/room.jpg', subject: 'demo/person_a.png', out: 'whip'},
    {from: 1.8, dur: 1.8, family: 'B', image: 'demo/desk.jpg', caption: 'BOUGHT A FERRARI', in: 'whip', out: 'whip'},
    {from: 3.4, dur: 2.0, family: 'C', image: 'demo/object.jpg', in: 'whip',
      callouts: [{label: 'clutch slipping', x: 240, y: 1500, dotX: 540, dotY: 1080, delay: 6}]},
    {from: 5.4, dur: 1.6, family: 'D', image: 'demo/blueprint.jpg', ring: {x: 540, y: 980, r: 230},
      caption: 'BUT IT STILL SLIPPED', out: 'dip'},
    {from: 7.0, dur: 2.0, family: 'H', image: 'demo/witness.jpg', witness: {name: 'Jane Doe', role: 'his test driver'}, in: 'dip'},
    {from: 9.0, dur: 2.4, family: 'E', image: 'demo/night.jpg', subject: 'demo/person_a.png', second: 'demo/person_b.png',
      rackAt: 0.45, caption: 'NEVER HANDLE A FERRARI', captionBuild: true},
    {from: 11.4, dur: 2.2, family: 'F', image: 'demo/group.jpg', year: '1963', title: 'LAMBORGHINI'},
    {from: 13.6, dur: 2.4, family: 'G', image: 'demo/asphalt.jpg', years: [1966, 1973]},
  ],
  // vo: 'vo/narration.mp3', bed: 'sfx/bed.wav',
  // sfx: [{src: 'sfx/whip.wav', at: 1.7}, {src: 'sfx/clutch_slip.wav', at: 3.4, volume: 0.6}],
};
