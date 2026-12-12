// THE SONG — every sound comes from an event in score.js.
//   node song.js   (STEMS=1 writes stems, LUFS=-14 sets loudness)
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), brass = bus(), fx = bus();
const verb = bus(), dly = bus();

// ---------- 1. the exam hall: drone, heartbeat, the clock ----------
for (const c of sc.chords) {
  if (c.t0 >= ev.groove) break;
  const opts = c.t0 < ev.freeze ? { cutoff: 520, attack: 0.8, release: 0.6 } : { cutoff: 2200, attack: 0.3, release: 1.2 };
  for (const n of c.notes) { const { L, R } = I.padNote(n - (c.t0 < ev.freeze ? 12 : 0), c.t1 - c.t0 + 0.2, opts); pad.addStereo(L, R, c.t0, c.t0 < ev.freeze ? 0.07 : 0.08); verb.addStereo(L, R, c.t0, 0.04); }
}
for (const t of ev.ticks) fx.addMono(I.woodTick(1.6), t, 0.35, 0.25);
for (let k = 0; k < 4; k++) { const hb = I.heartbeat(); fx.addMono(hb, T(0, k * 2) + 0.02, 0.55 + k * 0.08); }
fx.addMono(I.heartbeat(), T(17, 3) - BEAT, 0.6);

// ---------- 2. FREEZE: one big hit, then a shimmering music box as the brain rises ----------
fx.addMono(I.subBoom(2.4, 70, 26), ev.freeze, 0.85);
fx.addMono(I.thud(60, 0.12), ev.freeze, 0.7);
fx.addMono(I.glass(3, { size: 1.4 }), ev.freeze, 0.35); verb.addMono(I.glass(3, { size: 1.4 }), ev.freeze, 0.3);
fx.addMono(I.noiseSweep(1.4, 600, 6000, { q: 0.8, pink: true, shape: (x) => x }), ev.brainUp - 0.9, 0.18);
for (const n of sc.brainBox) { const mb = I.musicBox(n.midi); keys.addMono(mb, n.t, 0.2); verb.addMono(mb, n.t, 0.22); dly.addMono(mb, n.t, 0.1); }

// ---------- 3. REWIND: tape scrub + counter clicks, DAY 120 -> DAY 1 ----------
fx.addMono(I.scratch(0.4), ev.rewind, 0.5);
fx.addMono(I.noiseSweep(T(5) - ev.rewind - 0.1, 5000, 300, { q: 2.5, pink: true }), ev.rewind, 0.3);
for (let i = 0; i < 14; i++) fx.addMono(I.tvClick(), ev.rewind + 0.08 + i * ((ev.day1 - ev.rewind - 0.08) / 14), 0.12);
fx.addMono(I.pop(1400, 4), ev.day1, 0.45);

// ---------- 4. the Afrobeats groove (bars 5-17, back from 18) ----------
const k1 = Genre.play('afrobeats', { clock, from: 5, to: 11, chordAt: sc.chordAt, buses: { drums, bass, pad, keys } }).kicks || [];
// monster: drums out while it grows, back when it shrinks
const kM = Genre.play('afrobeats', { clock, from: 11, to: 12, chordAt: sc.chordAt, buses: { drums, bass, pad, keys }, drums: false }).kicks || [];
const k2 = Genre.play('afrobeats', { clock, from: 13, to: 17, chordAt: sc.chordAt, buses: { drums, bass, pad, keys } }).kicks || [];
const k3 = Genre.play('afrobeats', { clock, from: 18, to: 26, chordAt: sc.chordAt, buses: { drums, bass, pad, keys }, fill: [21, 25] }).kicks || [];
// bar 12: half the bar spooky, then the groove re-enters ON the shrink
for (let k = 2; k < 4; k++) drums.addMono(I.kick(), T(12, k), 0.8);
drums.addMono(I.clap({ spread: 0.8 }), T(12, 3), 0.35);
const kicks = [...k1, ...kM, ...k2, ...k3];

// groove start: crash + log drum on the downbeat
drums.addMono(I.crash(18), ev.groove, 0.35);
fx.addMono(I.subBoom(1.2, 80, 40), ev.groove, 0.4);

// syllabus scroll + Topic 1
fx.addMono(I.paperFwip(0.8, 3), ev.scroll, 0.4);
fx.addMono(I.noiseSweep(0.9, 1200, 4000, { q: 1, pink: true }), ev.scroll, 0.12);
{ const b = I.bell(1318, 0.5); fx.addMono(b, ev.topic1, 0.3); verb.addMono(b, ev.topic1, 0.2); }

// four doors: each one plays a log-drum note and a pop as it opens
sc.SUBJECTS.forEach((s, i) => {
  const t = ev.doors[i];
  fx.addMono(I.logDrum(s.midi + 12, { decay: 0.5 }), t, 0.75);
  fx.addMono(I.pop(900 + i * 300, 10 + i), t, 0.35);
});
for (const n of sc.lead) { const x = I.marimba(n.midi, { thock: 0.2 }); keys.addMono(x, n.t, 0.35, 0.15); verb.addMono(x, n.t, 0.12); dly.addMono(x, n.t, 0.06); }

// monster grows (low bwomps), chalk line, POP: tiny and cute
for (let k = 0; k < 3; k++) fx.addMono(I.bwomp(), T(11, k * 2 + 0.25), 0.55);
fx.addMono(I.thud(45, 0.25), T(11, 0.25), 0.5);
fx.addMono(I.scribble(0.4, 7), ev.chalk, 0.45);
fx.addMono(I.pop(2400, 2), ev.shrink, 0.7);
fx.addMono(I.boing(), ev.shrink + 0.05, 0.35);
drums.addMono(I.crash(9), ev.shrink, 0.25);

// weekly mock tests: one stamp per beat, each a rising note (the meter climbs with the melody)
ev.weeks.forEach((t, i) => {
  fx.addMono(I.thwack(), t, 0.28);
  const x = I.marimba(sc.weekNotes[i], { thock: 0.3 }); keys.addMono(x, t, 0.55, (i % 2 ? 0.25 : -0.25)); verb.addMono(x, t, 0.15);
});
{ const b = I.bell(1760, 0.8); fx.addMono(b, ev.full, 0.4); verb.addMono(b, ev.full, 0.3); }

// ---------- 5. back to exam day ----------
fx.addMono(I.noiseSweep(ev.breath - ev.ff, 300, 7000, { q: 2, pink: true, shape: (x) => x * x }), ev.ff, 0.35); // tape fast-forward
fx.addMono(I.subBoom(1.6, 90, 30), ev.unfreeze, 0.7);
drums.addMono(I.crash(21), ev.unfreeze, 0.45);
fx.addMono(I.tvClick(), ev.click, 0.9); fx.addMono(I.pop(3000, 5), ev.click + 0.01, 0.4);

// ---------- 6. the offer ----------
fx.addMono(I.noiseSweep(0.6, 400, 5000, { q: 1, pink: true, shape: (x) => x * x }), ev.logo - 0.6, 0.25);
drums.addMono(I.crash(30), ev.logo, 0.35); fx.addMono(I.subBoom(1.4, 70, 30), ev.logo, 0.5);
fx.addMono(I.pop(1600, 6), ev.price1, 0.4); fx.addMono(I.pop(1900, 7), ev.price2, 0.4);
ev.checks.forEach((t, i) => fx.addMono(I.ting ? I.ting(m('C6') + [0, 2, 4, 7][i]) : I.pop(2000), t, 0.25));
fx.addMono(I.paperFwip(1.1, 9), ev.pills, 0.3);
fx.addMono(I.noiseSweep(0.5, 500, 6000, { q: 1, pink: true, shape: (x) => x * x }), ev.cta - 0.5, 0.25);
drums.addMono(I.crash(40), ev.cta, 0.35); fx.addMono(I.thud(70, 0.1), ev.cta, 0.6);
fx.addMono(I.thwack(), ev.phone, 0.4);
fx.addMono(I.thwack(), ev.phone2, 0.4);
for (const n of sc.brass) {
  const a = I.brassNote(n.midi, n.dur * 0.9), b = I.brassNote(n.midi - 12, n.dur * 0.9, { bright: 0.8, seed: 99 });
  brass.addStereo(a.L, a.R, n.t, 0.26); brass.addStereo(b.L, b.R, n.t, 0.14);
  verb.addStereo(a.L, a.R, n.t, 0.1); dly.addStereo(a.L, a.R, n.t, 0.04);
}
// final chord
{ const c = sc.chordAt(ev.end); for (const n of c.notes) { const { L, R } = I.padNote(n, 1.6, { cutoff: 3000, attack: 0.02, release: 1 }); pad.addStereo(L, R, ev.end, 0.1); } bass.addMono(I.bass(m('F2'), 1.5, { sub: 1 }), ev.end, 0.5); drums.addMono(I.crash(50), ev.end, 0.4); }

// ---------- mix ----------
MIX.sidechain([pad, bass], kicks.filter((t) => t >= ev.unfreeze), { depth: 0.4 });
const stems = {
  drums, bass, pad, keys, brass, fx,
  verb: reverb(verb, { room: 0.84, damp: 0.3 }),
  dly: pingpong(dly, BEAT * 0.75, 0.35, 3500),
};
const GAIN = { drums: 0.55, bass: 0.8, pad: 2.2, keys: 0.9, brass: 1.7, fx: 0.9, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 22);
MIX.gate(mix, ev.breath, ev.unfreeze); // a held breath before exam day returns
MIX.fadeOut(mix, DURATION - 1.0, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
