// Original score + sound design for scene.html (19s). Usage: node audio.js out.wav
const fs = require('fs');
const SR = 44100, DUR = 20, N = SR * DUR;
const L = new Float32Array(N), R = new Float32Array(N);
let seed = 11; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
const add = (i, l, r = l) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

function pad(t0, t1, notes, g, att = 0.6, rel = 0.6) {
  const s0 = Math.floor(t0 * SR), s1 = Math.floor(t1 * SR), T = (s1 - s0) / SR;
  notes.forEach((m, k) => { let a = 0, b = 0; const f = hz(m);
    for (let i = s0; i < s1; i++) { const t = (i - s0) / SR; const env = Math.min(1, t / att) * Math.min(1, (T - t) / rel);
      const x = Math.sin(2 * Math.PI * f * 1.002 * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.004 * t) + 0.12 * Math.sin(2 * Math.PI * f * 3 * t);
      const y = Math.sin(2 * Math.PI * f * 0.998 * t) + 0.3 * Math.sin(2 * Math.PI * f * 1.996 * t) + 0.12 * Math.sin(2 * Math.PI * f * 3 * t);
      a += 0.2 * (x - a); b += 0.2 * (y - b); add(i, a * env * g, b * env * g); } });
}
function keys(t, notes, g = 0.07, d = 1.6) { // electric-piano-ish chord stab
  notes.forEach((m, k) => { const s = Math.floor((t + k * 0.012) * SR), f = hz(m);
    for (let i = 0; i < SR * d; i++) { const tt = i / SR; const e = Math.exp(-tt * 2.6) * Math.min(1, tt * 300);
      const v = (Math.sin(2 * Math.PI * f * tt + 0.8 * Math.sin(2 * Math.PI * f * tt) * Math.exp(-tt * 6))) * e * g;
      add(s + i, v * (k % 2 ? 0.8 : 1.1), v * (k % 2 ? 1.1 : 0.8)); } });
}
function kick(t, g = 0.9) { const s = Math.floor(t * SR); let ph = 0;
  for (let i = 0; i < SR * 0.4; i++) { const tt = i / SR; const f = 48 + 120 * Math.exp(-tt * 32); ph += 2 * Math.PI * f / SR;
    add(s + i, Math.tanh(Math.sin(ph) * 1.6) * Math.exp(-tt * 8) * g); } }
function snare(t, g = 0.35) { const s = Math.floor(t * SR); let lp = 0;
  for (let i = 0; i < SR * 0.22; i++) { const tt = i / SR; const n = rand(); lp += 0.5 * (n - lp);
    const v = ((n - lp) * Math.exp(-tt * 22) + Math.sin(2 * Math.PI * 190 * tt) * Math.exp(-tt * 30) * 0.6) * g; add(s + i, v, v); } }
function hat(t, g = 0.08, d = 0.05) { const s = Math.floor(t * SR); let p = 0;
  for (let i = 0; i < SR * d; i++) { const n = rand(), h = n - p; p = n; const v = h * Math.exp(-i / SR * (1 / d) * 3) * g; add(s + i, v * 0.8, v * 1.2); } }
function bass(t, m, d, g = 0.32) { const s = Math.floor(t * SR), f = hz(m);
  for (let i = 0; i < SR * d; i++) { const tt = i / SR; const e = Math.min(1, tt * 200) * Math.min(1, (d - tt) * 30);
    add(s + i, (Math.sin(2 * Math.PI * f * tt) + 0.25 * Math.sin(4 * Math.PI * f * tt)) * e * g); } }
function click(t, g = 0.16, tone = 0) { const s = Math.floor(t * SR); const pan = rand() * 0.35;
  for (let i = 0; i < SR * 0.03; i++) { const tt = i / SR; const n = (rand() * 0.7 + (tone ? Math.sin(2 * Math.PI * tone * tt) : 0)) * Math.exp(-tt * 220) * g; add(s + i, n * (1 - pan), n * (1 + pan)); } }
function metal(t, f0, g = 0.12, d = 0.5) { const s = Math.floor(t * SR); [1, 2.76, 5.4, 8.9].forEach((r, k) => {
  for (let i = 0; i < SR * d; i++) { const tt = i / SR; add(s + i, Math.sin(2 * Math.PI * f0 * r * tt) * Math.exp(-tt * (12 + k * 10)) * g / (k + 1)); } }); }
function whoosh(t0, t1, g = 0.3, up = true) { const s0 = Math.floor(t0 * SR), s1 = Math.floor(t1 * SR); let a = 0, b = 0;
  for (let i = s0; i < s1; i++) { let x = (i - s0) / (s1 - s0); if (!up) x = 1 - x; const c = 0.01 + 0.3 * x * x; a += c * (rand() - a); b += c * (rand() - b);
    const e = Math.sin(Math.PI * Math.min(1, (i - s0) / (s1 - s0))) ; add(i, a * e * g * 2.2, b * e * g * 2.2); } }
function blip(t, m, g = 0.1, d = 0.2) { const s = Math.floor(t * SR), f = hz(m);
  for (let i = 0; i < SR * d; i++) { const tt = i / SR; add(s + i, Math.sin(2 * Math.PI * f * tt) * Math.exp(-tt * 18) * g); } }
function thump(t, g = 0.4) { const s = Math.floor(t * SR); let ph = 0;
  for (let i = 0; i < SR * 0.25; i++) { const tt = i / SR; ph += 2 * Math.PI * (90 + 80 * Math.exp(-tt * 40)) / SR; add(s + i, Math.sin(ph) * Math.exp(-tt * 18) * g); } }

// ---------- arrangement ----------
const BEAT = 0.5, START = 2.2, END = 16.6;
// chords per 2s bar: Dm9, Bbmaj7, Fmaj7, C(add9)
const CH = [[50, 57, 60, 64, 65], [46, 53, 57, 62, 65], [41, 53, 57, 60, 64], [48, 55, 60, 62, 67]], BS = [38, 34, 41, 36];
// intro (noir gate): dark, sparse
pad(0, 2.4, [38, 50, 57, 64], 0.05, 0.8, 0.3);
for (let i = 0; i < 4; i++) hat(0.2 + i * 0.5, 0.03, 0.03);
click(0.62, 0.22, 1800);                                   // grab
whoosh(0.7, 1.35, 0.06);                                   // drag
metal(1.5, 900, 0.1, 0.4); click(1.5, 0.2, 2400);          // insert
metal(1.7, 620, 0.14, 0.6); click(1.7, 0.25, 1500);        // turn
metal(1.88, 1300, 0.16, 0.9); click(1.88, 0.3, 3000);      // shackle clack
whoosh(1.9, 2.3, 0.28);
// groove
for (let b = 0; START + b * 2 < END; b++) {
  const t0 = START + b * 2, c = CH[b % 4], bn = BS[b % 4];
  pad(t0, t0 + 2.05, c.map(m => m + 12), 0.022, 0.3, 0.3);
  keys(t0, c.slice(1).map(m => m + 12), 0.05, 1.4); keys(t0 + 1.25, c.slice(2).map(m => m + 12), 0.03, 0.7);
  bass(t0, bn, 0.42); bass(t0 + 0.75, bn, 0.2, 0.26); bass(t0 + 1.0, bn + 12, 0.3, 0.2); bass(t0 + 1.5, bn, 0.45);
  for (let k = 0; k < 4; k++) { const t = t0 + k * BEAT; if (t >= END) break;
    if (k % 2 === 0) kick(t, 0.85); else snare(t, 0.3);
    hat(t + 0.25, 0.07); if (t > 8.4) { hat(t + 0.125, 0.035); hat(t + 0.375, 0.035); } }
  if (b % 2 === 1) kick(t0 + 1.75, 0.5);
}
kick(2.25, 1.0); metal(2.25, 220, 0.05, 1.2);
blip(2.2, 74, 0.08); blip(2.28, 79, 0.08); blip(2.48, 86, 0.1, 0.35);         // H i .
whoosh(3.15, 3.7, 0.18); blip(3.68, 81, 0.07, 0.5);                           // dot grows into medallion
for (let i = 0; i < 7; i++) click(4.15 + i * (0.45 / 7), 0.12);                // Stephen
for (let i = 0; i < 7; i++) click(4.6 + i * (0.45 / 7), 0.12);                 // Wisdom.
for (let i = 0; i < 27; i++) click(5.15 + i * (0.5 / 27), 0.06);               // role
whoosh(5.85, 6.3, 0.22); [6.4, 6.54, 6.68].forEach((t, i) => thump(t, 0.35 + i * 0.05));
whoosh(8.25, 8.65, 0.22);
for (let i = 0; i < 7; i++) blip(8.85 + i * 0.44, [69, 72, 74, 76, 79, 81, 84][i], 0.07, 0.25);
whoosh(11.5, 11.9, 0.18);
for (let i = 0; i < 4; i++) thump(12.05 + i * 0.16, 0.3);
whoosh(14.0, 14.5, 0.3);
thump(14.7, 0.3); thump(14.88, 0.35);
whoosh(16.2, 16.6, 0.42, true);
kick(16.6, 1.0); keys(16.6, [62, 69, 72, 76, 81], 0.08, 2.6); pad(16.6, 20, [38, 50, 57, 64, 69], 0.045, 0.05, 2.0);
// creator credit card: deep whoosh in, two-bell chime as the name rises (as in the Swap with Bread ad)
function bell(t, m, g, d) { const s = Math.floor(t * SR), f = hz(m); for (let i = 0; i < SR * d; i++) { const tt = i / SR; const e = Math.exp(-tt * 2.4) * Math.min(1, tt * 500); const v = (Math.sin(2 * Math.PI * f * tt) + 0.3 * Math.sin(2 * Math.PI * f * 2.76 * tt) * Math.exp(-tt * 5)) * e * g; add(s + i, v * 0.95, v * 1.05); } }
bell(16.6 + 8 / 30 * 1.4, 76, 0.11, 2.4); bell(16.6 + 8 / 30 * 1.4, 83, 0.07, 2.4);

// master
let peak = 0; const fl = 0;
for (let i = 0; i < N; i++) { const t = i / SR; const f = Math.min(1, (DUR - t) / 0.6) * Math.min(1, t / 0.03);
  L[i] = Math.tanh(L[i] * 1.3 * f); R[i] = Math.tanh(R[i] * 1.3 * f); peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
const g = 0.9 / peak;
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4); }
fs.writeFileSync(process.argv[2] || 'soundtrack.wav', buf);
