// Synthesizes an original soundtrack synced to scene.html's timeline. Usage: node audio.js out.wav
const fs = require('fs');
const SR = 44100, DUR = 16, N = SR * DUR;
const L = new Float32Array(N), R = new Float32Array(N);
let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
const add = (i, l, r = l) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

// pad: Am9-ish chord, slow swell, detuned saws filtered by simple one-pole
function pad(t0, t1, notes, gain) {
  const s0 = Math.floor(t0 * SR), s1 = Math.floor(t1 * SR);
  notes.forEach((m, k) => {
    let lpL = 0, lpR = 0; const f = hz(m);
    for (let i = s0; i < s1; i++) {
      const t = (i - s0) / SR, T = (s1 - s0) / SR;
      const env = Math.min(1, t / 1.2) * Math.min(1, (T - t) / 1.0);
      const sawA = ((t * f * 1.003) % 1) * 2 - 1, sawB = ((t * f * 0.997) % 1) * 2 - 1;
      const cut = 0.02 + 0.03 * (0.5 + 0.5 * Math.sin(t * 0.7 + k));
      lpL += cut * (sawA - lpL); lpR += cut * (sawB - lpR);
      add(i, lpL * env * gain, lpR * env * gain);
    }
  });
}
function kick(t, g = 0.9) {
  const s = Math.floor(t * SR); let ph = 0;
  for (let i = 0; i < SR * 0.45; i++) { const tt = i / SR; const f = 45 + 110 * Math.exp(-tt * 28);
    ph += 2 * Math.PI * f / SR; add(s + i, Math.sin(ph) * Math.exp(-tt * 7) * g); }
}
function boom(t, g = 0.8) { // big hit: kick + sub tail + noise crack
  kick(t, g); const s = Math.floor(t * SR); let ph = 0;
  for (let i = 0; i < SR * 1.6; i++) { const tt = i / SR; ph += 2 * Math.PI * 38 / SR;
    add(s + i, Math.sin(ph) * Math.exp(-tt * 2.2) * g * 0.5);
    if (tt < 0.25) { const n = rand() * Math.exp(-tt * 18) * g * 0.35; add(s + i, n, rand() * Math.exp(-tt * 18) * g * 0.35); } }
}
function hat(t, g = 0.12) { const s = Math.floor(t * SR); let prev = 0;
  for (let i = 0; i < SR * 0.06; i++) { const n = rand(); const hp = n - prev; prev = n; add(s + i, hp * Math.exp(-i / SR * 70) * g); } }
function click(t, g = 0.18) { const s = Math.floor(t * SR); const pan = rand() * 0.3;
  for (let i = 0; i < SR * 0.025; i++) { const n = rand() * Math.exp(-i / SR * 260) * g; add(s + i, n * (1 - pan), n * (1 + pan)); } }
function whoosh(t0, t1, g = 0.3) { const s0 = Math.floor(t0 * SR), s1 = Math.floor(t1 * SR); let lp = 0;
  for (let i = s0; i < s1; i++) { const x = (i - s0) / (s1 - s0); lp += (0.01 + 0.25 * x * x) * (rand() - lp);
    add(i, lp * x * x * g * 2, lp * x * x * g * 2); } }
function bell(t, m, g = 0.15, d = 2.5) { const s = Math.floor(t * SR), f = hz(m);
  for (let i = 0; i < SR * d; i++) { const tt = i / SR; const e = Math.exp(-tt * 2.2) * Math.min(1, tt * 400);
    const v = (Math.sin(2 * Math.PI * f * tt) + 0.35 * Math.sin(2 * Math.PI * f * 2.76 * tt) * Math.exp(-tt * 4)) * e * g;
    add(s + i, v * 0.9, v * 1.1); } }
function blip(t, m, g = 0.12) { const s = Math.floor(t * SR), f = hz(m);
  for (let i = 0; i < SR * 0.18; i++) { const tt = i / SR; add(s + i, Math.sin(2 * Math.PI * f * tt) * Math.exp(-tt * 22) * g); } }

// --- arrangement (matches scene.html timeline)
pad(0, 4.2, [45, 52, 60, 64], 0.10);                 // A2 E3 C4 E4
pad(3.9, 13.4, [45, 52, 59, 64, 67], 0.085);          // Am add9 feel
pad(13.0, 16, [41, 48, 57, 64, 67], 0.10);            // Fmaj9 resolve
const txtLen = 38; for (let i = 0; i < txtLen; i++) click(0.55 + i * (1.1 / txtLen) + rand() * 0.008);
blip(1.86, 81, 0.1); blip(1.95, 88, 0.08);
whoosh(1.7, 2.4, 0.35); boom(2.4, 0.9);
blip(4.0, 76, 0.1); kick(4.0, 0.8);
for (let b = 4.0; b < 13.15; b += 0.5) { kick(b, 0.55); hat(b + 0.25, 0.1); if (b >= 7.2) hat(b + 0.125, 0.05), hat(b + 0.375, 0.05); }
blip(5.95, 84, 0.09);                                 // name types
for (let i = 0; i < 9; i++) click(5.95 + i * 0.066, 0.12);
boom(7.2, 0.6);
const dur = (11.2 - 7.2 - 0.4) / 6; [69, 72, 74, 76, 79, 81].forEach((m, i) => blip(7.4 + i * dur, m, 0.11));
whoosh(10.6, 11.2, 0.25); boom(11.2, 0.75); bell(11.55, 76, 0.1);
whoosh(12.4, 13.2, 0.45); boom(13.2, 1.0);
[69, 76, 81, 84].forEach((m, i) => bell(13.25 + i * 0.12, m, 0.09, 2.7));

// master: fade out, soft clip, normalize
let peak = 0;
for (let i = 0; i < N; i++) { const t = i / SR; const f = Math.min(1, (DUR - t) / 0.6) * Math.min(1, t / 0.05);
  L[i] = Math.tanh(L[i] * 1.2 * f); R[i] = Math.tanh(R[i] * 1.2 * f); peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
const g = 0.89 / peak;
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4); }
fs.writeFileSync(process.argv[2] || 'soundtrack.wav', buf);
