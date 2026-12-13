// Batch 2 from the same video. Uses the helpers in motion.js (load that first).
const MN = (s, w = 400) => `${w} ${s}px "JetBrains Mono", ui-monospace, Menlo, monospace`;
const zoomAt = (ctx, s, cx = 960, cy = 540) => { ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); };

// Little pictograms: a person (grey) and a robot (blue), 21 x 28 px, centred on (x, y)
function person(ctx, x, y, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 6, 6.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 10.5, y + 14); ctx.lineTo(x - 10.5, y + 8); ctx.quadraticCurveTo(x - 10.5, y + 2, x - 4, y + 2); ctx.lineTo(x + 4, y + 2); ctx.quadraticCurveTo(x + 10.5, y + 2, x + 10.5, y + 8); ctx.lineTo(x + 10.5, y + 14); ctx.fill();
}
function robot(ctx, x, y, col) {
  ctx.fillStyle = col; ctx.fillRect(x - 1, y - 14, 2, 4);
  ctx.beginPath(); ctx.roundRect(x - 9, y - 10, 18, 12, 2); ctx.fill();
  ctx.fillRect(x - 10.5, y + 3, 21, 11);
  ctx.fillStyle = C.bg; ctx.fillRect(x - 5, y - 6, 3, 3); ctx.fillRect(x + 2, y - 6, 3, 3);
}

// 9. Pass-mark dot chart: two distributions of pictograms either side of an axis
G.passmark = (ctx, t) => {
  fill(ctx, '#060606');
  ctx.save(); zoomAt(ctx, kfE([[2.63, 1], [2.8, 1.052], [2.93, 1.063]], t), 959, 546);
  const shape = [1, 1, 2, 4, 6, 8, 8, 8, 6, 4, 2, 1, 1], ai = [1, 2, 4, 6, 8, 8, 6, 4, 2, 1], P = 44.25, PASS = 1092;
  // axis
  ctx.fillStyle = '#2b2b2b'; ctx.fillRect(177, 609, 1566, 2);
  // humans: grey, hanging below the axis, rows appear top to bottom
  shape.forEach((n, c) => { for (let r = 0; r < n; r++) { const a = prog(t, -.03 + .035 * r, 0 + .035 * r); if (a > 0) { ctx.globalAlpha = a; person(ctx, 495 + c * P, 639 + 37 * r, '#7d7d7d'); } } });
  ctx.globalAlpha = 1;
  // AI: stacked up from the axis, starts over the humans, then slides right past the pass mark
  const sx = 398.25 * eo(prog(t, .82, 1.35)), x0 = 1026 - 398.25 + sx;
  let right = 0, total = 0;
  ai.forEach((n, c) => { const x = x0 + c * P; for (let r = 0; r < n; r++) {
    const a = prog(t, .23 + .033 * r, .26 + .033 * r); if (a <= 0) continue; total++;
    const pass = t >= .7 && x > PASS, dim = t >= .7 && !pass; if (pass) right++;
    ctx.globalAlpha = a; robot(ctx, x, 590 - 37 * r, dim ? '#203277' : '#3e6cff'); } });
  ctx.globalAlpha = 1;
    ctx.textBaseline = 'alphabetic'; ctx.font = IN(41);
  if (t > .23) { ctx.fillStyle = '#3e6cff'; ctx.fillText('AI', 199, 589); }
  ctx.fillStyle = '#7f7f7f'; ctx.fillText('Humans', 200, 669);
  // pass mark: dashed line drops in, label follows
  const d = eo(prog(t, .7, .85));
  if (d > 0) { ctx.strokeStyle = '#eaeaea'; ctx.lineWidth = 2.5; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(PASS, 262); ctx.lineTo(PASS, 262 + 698 * d); ctx.stroke(); ctx.setLineDash([]); }
  if (t > .85) { ctx.globalAlpha = prog(t, .85, .95); ctx.fillStyle = '#f2f2f2'; ctx.font = IN(39); ctx.fillText('Pass mark', 1111, 296); ctx.globalAlpha = 1; }
  // live pass rates, counted from the pictograms right of the line
  if (t > .9) {
    ctx.globalAlpha = prog(t, .9, 1.25); ctx.font = MN(35);
    ctx.fillStyle = '#3e6cff'; ctx.fillText(`${Math.round(100 * right / 42)}% pass`, 1522, 575);
    ctx.fillStyle = '#969696'; ctx.fillText('0% pass', 1523, 676); ctx.globalAlpha = 1;
  }
  // headline lands on top
  if (t > 2.23) {
    const s = fit(ctx, 'statistical', 557); ctx.font = UB(s); ctx.textBaseline = 'alphabetic';
    pop(ctx, 425, 140, 1 + .04 * (1 - eo(prog(t, 2.23, 2.35))), () => { ctx.fillStyle = silver(ctx, 147, 557); ctx.fillText('statistical', 147, 176); });
    if (t > 2.7) pop(ctx, 1030, 140, 1 + .04 * (1 - eo(prog(t, 2.7, 2.82))), () => { ctx.fillStyle = '#3e6cff'; ctx.fillText('superiority.', 732, 176); });
  }
  ctx.restore();
};

// Words that pop in one at a time on a shared baseline (used by several graphics below)
function wordsIn(ctx, words, x, y, size, t, gap) {
  ctx.font = UB(size); ctx.textBaseline = 'alphabetic'; const sp = gap ?? ctx.measureText(' ').width, sil = silver(ctx, x, ctx.measureText(words.map(w => w[0]).join(' ')).width);
  for (const [w, t0, col] of words) {
    const ww = ctx.measureText(w).width;
    if (t >= t0) pop(ctx, x + ww / 2, y - size * .35, 1 + .05 * (1 - eo(prog(t, t0, t0 + .1))), () => { ctx.fillStyle = col || sil; ctx.fillText(w, x, y); });
    x += ww + sp;
  }
}
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// 10. Scoreboard that scrambles, then goes blank
G.scoreboard = (ctx, t) => {
  fill(ctx, '#020202');
  for (const x of [432, 1042]) { ctx.strokeStyle = '#373737'; ctx.lineWidth = 2; ctx.strokeRect(x, 250, 444, 333); }
  ctx.fillStyle = '#4a4a4a'; ctx.fillRect(952, 393, 15, 15); ctx.fillRect(952, 444, 15, 15);
  const live = t >= .63 && t < 1.63;
  if (live) {
    const k = Math.floor((t - .63) / .067); ctx.font = MN(256, 600); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center'; ctx.fillStyle = '#a3a3a3';
    ctx.fillText(String(Math.floor(hash(k) * 100)).padStart(2, '0'), 654, 508);
    ctx.fillText(String(Math.floor(hash(k + 50) * 100)).padStart(2, '0'), 1264, 508); ctx.textAlign = 'left';
  } else for (const x of [538, 1148]) { ctx.fillStyle = '#f4f4f4'; ctx.fillRect(x, 410, 100, 26); ctx.fillRect(x + 131, 410, 100, 26); }
  const s = fit(ctx, 'No score to practice against.', 1223);
  wordsIn(ctx, [['No', .3], ['score', .67, '#4e6cf0'], ['to', 1.13], ['practice', 1.27], ['against.', 1.7]], 342, 789, s, t);
};

// 11. Quiz card: options build in, a selection ring hunts through them, the answer key stays "?"
G.quiz = (ctx, t) => {
  broll(ctx);
  const Q = t < 1.73 ? { q: ['Which business to', 'start?'], o: ['Coffee roaster', 'Software studio', 'Ad agency', 'Bakery'], t0: 0, rows: [.21, .28, .35, .41], sel: [[.53, 0], [.6, 1], [.93, 2], [1.2, 3], [1.53, 0]], qm: .66 }
                     : { q: ['Who to hire?'], o: ['Ana, 9 years', 'Marcus, 2 years', 'Priya, 5 years', 'Tom, 12 years'], t0: 1.73, rows: [1.73, 1.78, 1.84, 1.9], sel: [[2, 1], [2.33, 2], [2.66, 3]], qm: 2.08 };
  const a = prog(t, 0, .07); if (a <= 0) return; ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(8,8,8,.88)'; ctx.fillRect(1010, 168, 796, 745); ctx.strokeStyle = '#262626'; ctx.lineWidth = 2; ctx.strokeRect(1010, 168, 796, 745);
  ctx.font = IN(27); ctx.fillStyle = '#8c8c8c'; ctx.textBaseline = 'middle'; ctx.fillText('Your answer', 1052, 216); ctx.textAlign = 'right'; ctx.fillText('Answer key', 1764, 216); ctx.textAlign = 'left';
  const s = fit(ctx, 'Which business to', 603); ctx.font = UB(s); ctx.textBaseline = 'alphabetic';
  Q.q.forEach((l, i) => { ctx.fillStyle = silver(ctx, 1052, 620); ctx.fillText(l, 1052, 317 + 63 * i); });
  if (t >= Q.qm) pop(ctx, 1733, 300, 1 + .2 * (1 - eo(prog(t, Q.qm, Q.qm + .12))), () => { ctx.font = UB(s * 1.12); ctx.fillStyle = '#3a5ad6'; ctx.fillText('?', 1707, 330); });
  let cur = -1; for (const [ts, i] of Q.sel) if (t >= ts) cur = i;
  Q.o.forEach((o, i) => {
    const r = prog(t, Q.rows[i], Q.rows[i] + .07); if (r <= 0) return; const y = 450 + 112.5 * i;
    ctx.globalAlpha = a * r; ctx.fillStyle = '#232323'; ctx.fillRect(1052, y - 51, 712, 1.5);
    ctx.strokeStyle = i === cur ? '#f2f2f2' : '#3c3c3c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(1078, y, 26, 0, 7); ctx.stroke();
    ctx.font = MN(20); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = i === cur ? '#f2f2f2' : '#9a9a9a'; ctx.fillText('ABCD'[i], 1078, y + 1); ctx.textAlign = 'left';
    ctx.font = IN(34); ctx.fillStyle = '#ededed'; ctx.fillText(o, 1130, y);
    ctx.strokeStyle = '#3a3a3a'; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(1717, y, 26, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  });
  ctx.globalAlpha = 1;
};

// 12. Two progress bars racing: one refills thousands of times, the other crawls across a week
G.race = (ctx, t) => {
  broll(ctx, t < 4.33 ? '#1b1f24' : '#1f1f1f'); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); zoomAt(ctx, lerp(1, 1.012, prog(t, 1.7, 7.9)));
  const bar = (y, f, col) => { ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(140, y - 1, 1643 * eo(prog(t, .1, .5)), 2); if (f > 0) { ctx.fillStyle = col; ctx.fillRect(140, y - 6.5, 1643 * f, 13); } };
  const label = (txt, y, w, a) => { ctx.globalAlpha = a; const s = fit(ctx, txt, w); ctx.font = UB(s); ctx.textBaseline = 'alphabetic'; ctx.fillStyle = silver(ctx, 140, w); ctx.fillText(txt, 140, y); ctx.globalAlpha = 1; };
  const right = (txt, y, a = 1) => { ctx.globalAlpha = a; ctx.font = MN(44); ctx.textAlign = 'right'; ctx.fillStyle = '#4a6ae0'; ctx.fillText(txt, 1779, y); ctx.textAlign = 'left'; ctx.globalAlpha = 1; };
  label('Answer key', 298, 415, prog(t, .06, .13));
  // answer key: one quick fill, then it refills ~7 times a second
  if (t >= .1 && t < 1.73) bar(399, 0);
  if (t >= 1.73) {
    const f = t < 1.87 ? eo(prog(t, 1.73, 1.87)) : clamp(.1 + 3.5 * (((t - 1.87) / .1333) % 1));
    bar(399, f, '#3d67ff');
    const n = kf([[2.6, 443668], [3.13, 2055205], [3.73, 6429939], [4.33, 14881459], [4.93, 28913335], [5.53, 50101272], [6.13, 80081795], [6.93, 179909656], [7.6, 201024537], [7.9, 212000000]], t);
    right(t < 2.3 ? '0.001 s' : comma(t < 2.6 ? 443668 * prog(t, 2.3, 2.6) : n) + ' tries', 304);
  }
  // real world: a single slow bar over a week of days
  if (t >= 4.33) {
    label('Real world', 678, 365, prog(t, 4.33, 4.43));
    bar(774.5, kf([[4.53, .02], [5.53, .25], [6.53, .5], [7.53, 1]], t) , '#3d67ff');
    let lab = 'waiting'; for (const [ts, l] of [[6.36, '6 h'], [6.56, '12 h'], [6.76, '18 h'], [6.96, '1 week'], [7.2, '2 weeks'], [7.56, '3 weeks']]) if (t >= ts) lab = l;
    right(lab, 678, prog(t, 4.4, 4.5));
    ctx.font = MN(21); ctx.fillStyle = '#8d8d8d';
    'Mon Tue Wed Thu Fri Sat Sun Mon Tue Wed Thu Fri Sat Sun'.split(' ').forEach((d, i) => ctx.fillText(d, 137 + 123.8 * i, 815));
  }
  ctx.restore();
};

// Halftone treatment the source puts on its B-roll: footage shown as a grid of dots.
// Here the dots sample moving soft light streaks, standing in for the footage.
function halftone(ctx, t, tint = [150, 150, 150]) {
  fill(ctx, '#050505'); const P = 24;
  for (let y = P / 2; y < H; y += P) for (let x = P / 2; x < W; x += P) {
    const v = .5 + .5 * Math.sin(x * .004 + y * .011 - t * 1.3) * Math.cos(y * .006 - x * .002 + t * .7);
    const b = clamp(v ** 3 * 1.4 - .12 + .12 * hash(x * 7 + y));
    if (b < .06) continue;
    ctx.fillStyle = `rgba(${tint[0]},${tint[1]},${tint[2]},${.25 + .55 * b})`; ctx.beginPath(); ctx.arc(x, y, 1.5 + 8 * b, 0, 7); ctx.fill();
  }
  ctx.font = IN(22, 600); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.textAlign = 'right'; ctx.fillText('Your B-roll here', W - 40, H - 36); ctx.textAlign = 'left';
}

// 13. Title with a typed subline and a block cursor
G.typeline = (ctx, t) => {
  halftone(ctx, t); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H);
  const s = fit(ctx, 'Move into work', 1041); ctx.font = UB(s); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';
  ctx.fillStyle = '#f4f4f4'; ctx.fillText('Move into work', 966, 410);
  const full = 'where the answer only shows up in the real world.', n = Math.round(clamp((t - 1.23) / 1.8) * full.length), sub = full.slice(0, n);
  ctx.font = IN(41, 600); const w = ctx.measureText(sub).width, gap = n ? 6 : 0, x0 = 961 - (w + gap + 21) / 2;
  ctx.textAlign = 'left'; ctx.fillText(sub, x0, 540); ctx.fillRect(x0 + w + gap, 506, 21, 41);
};

// 14. Filter funnel: a cloud of dots falls through two grids; most stick, a few get through
const FUN = (() => { const d = []; for (let i = 0; i < 1400; i++) { const u = hash(i * 3.1), v = hash(i * 5.7 + 1), blue = i % 140 === 0;
  d.push({ x: 540 + 843 * u, y: 60 + 260 * v, ts: 1.2 + 2.6 * (1 - v) * .75 + .55 * hash(i * 9.3 + 2), dep: hash(i * 2.3 + 4), dep2: hash(i * 4.1 + 7), blue }); } return d; })();
G.funnel = (ctx, t) => {
  fill(ctx, '#060606');
  const plane = (y0, a) => { if (a <= 0) return; ctx.globalAlpha = a; ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 1;
    for (let k = 1; k < 12; k++) { ctx.beginPath(); ctx.moveTo(lerp(553, 1366, k / 12), y0); ctx.lineTo(lerp(451, 1468, k / 12), y0 + 71); ctx.stroke(); }
    for (let k = 1; k < 4; k++) { const y = y0 + 71 * k / 4; ctx.beginPath(); ctx.moveTo(lerp(553, 451, k / 4), y); ctx.lineTo(lerp(1366, 1468, k / 4), y); ctx.stroke(); }
    ctx.strokeStyle = '#7a7a7a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(553, y0); ctx.lineTo(1366, y0); ctx.lineTo(1468, y0 + 71); ctx.lineTo(451, y0 + 71); ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1; };
  const onPlane = (u, d, y0) => [lerp(lerp(553, 1366, u), lerp(451, 1468, u), d), y0 + 71 * d];
  plane(433, prog(t, 1.27, 1.4)); plane(687, prog(t, 1.53, 1.66));
  ctx.font = IN(38); ctx.fillStyle = '#d4d4d4'; ctx.textBaseline = 'alphabetic';
  if (t > 1.27) { ctx.globalAlpha = prog(t, 1.27, 1.4); ctx.fillText('Trust', 240, 484); } if (t > 1.53) { ctx.globalAlpha = prog(t, 1.53, 1.66); ctx.fillText('Taste', 240, 738); } ctx.globalAlpha = 1;
  const g = 1500;
  for (const p of FUN) {
    const u = (p.x - 540) / 843; let x = p.x, y = p.y, a = .8, col = p.blue ? '#4c5be8' : '#dcdcdc';
    if (t > p.ts) {
      const fall = .5 * g * (t - p.ts) ** 2, [lx, ly] = onPlane(u, p.dep, 433);
      if (!p.blue || p.y + fall < ly) { const f = clamp(fall / (ly - p.y)); x = lerp(p.x, lx, f); y = Math.min(p.y + fall, ly); if (f >= 1) a = .55 * (1 - .5 * prog(t, 4.8, 5.5)); }
      else { const [mx, my] = onPlane(u, p.dep2, 687), f = clamp(fall / (my - p.y)); x = lerp(lx, mx, clamp((p.y + fall - ly) / (my - ly))); y = Math.min(p.y + fall, my); if (f >= 1) { col = '#9a9a9a'; a = .6; } }
    }
    if (p.blue && t < 1.2) continue; ctx.globalAlpha = a; ctx.fillStyle = col; const z = p.blue ? 9 : 3; ctx.fillRect(x - z / 2, y - z / 2, z, z);
  }
  ctx.globalAlpha = 1;
  // the ones that made it: twelve squares drop into a row
  [641, 698, 755, 819, 869, 926, 982, 1039, 1096, 1153, 1210, 1267].forEach((x, i) => {
    const ts = [2.1, 3.4, 2.8, 3.6, 3.93, 3.15, 4.2, 3.27, 4.73, 3.5, 2.4, 3.0][i] - .3; if (t < ts) return;
    const y = Math.min(758 + .5 * g * (t - ts) ** 2, 900); ctx.fillStyle = '#f4f4f4'; ctx.fillRect(x, y, 11, 11);
  });
  const num = (txt, w, y, t0) => { if (t < t0) return; ctx.globalAlpha = prog(t, t0, t0 + .07); ctx.font = UB(fit(ctx, txt, w)); ctx.fillStyle = silver(ctx, 1510, w); ctx.fillText(txt, 1510, y); ctx.globalAlpha = 1; };
  num('10,000', 245, 199, .2); num('312', 137, 625, 1.93); num('12', 90, 905, 5.33);
};

// Line of headline type revealed left to right by a wipe (ease-out)
function wipeLine(ctx, txt, x, y, size, t0, dur, t, col) {
  const p = eo(prog(t, t0, t0 + dur)); if (p <= 0) return;
  ctx.font = UB(size); const w = ctx.measureText(txt).width;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 10, y - size * 1.2, (w + 20) * p, size * 1.6); ctx.clip();
  ctx.fillStyle = col || silver(ctx, x, w); ctx.textBaseline = 'alphabetic'; ctx.fillText(txt, x, y); ctx.restore(); return w;
}

// 15. Running clock with blue hundredths, headline wiped in above
G.clock = (ctx, t) => {
  const g = ctx.createRadialGradient(960, 600, 100, 960, 600, 1100); g.addColorStop(0, '#121212'); g.addColorStop(1, '#040404'); fill(ctx, g);
  const v = 7.05 + t, ss = Math.floor(v), cs = Math.floor((v - ss) * 100);
  ctx.textBaseline = 'alphabetic'; ctx.font = MN(252);
  ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillText('88 88 88', 222, 793); ctx.filter = 'none';
  ctx.shadowColor = 'rgba(255,255,255,.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#ececec';
  ctx.fillText(`09:41:${String(ss).padStart(2, '0')}`, 222, 793); ctx.shadowBlur = 0;
  ctx.font = MN(155); ctx.fillStyle = '#4169e1'; ctx.fillText('.' + String(cs).padStart(2, '0'), 1432, 793);
  const s = fit(ctx, 'Machines are better', 958);
  wipeLine(ctx, 'Machines are better', 112, 194, s, 1.16, .35, t);
  const w = wipeLine(ctx, 'at keeping', 112, 320, s, 2.06, .3, t);
  if (w) { ctx.font = UB(s); wipeLine(ctx, 'time.', 112 + w + ctx.measureText(' ').width, 320, s, 2.3, .3, t, '#4169e1'); }
};

// 16. Dotted world map: a few people marked, then blue dots take over the land
// Land mask sampled from the source's own dot grid (13 px pitch), one hex string per row.
const MAP = (() => { const rows = ["0000000001ffff8", "00000000007fff", "00000000003fff0000000000ff8", "00007fffc01fff00000000ffffff", "1ffffffff80ffe0007f01fffffffffff", "7fffffffff0ff8001fffffffffffffffc", "3fffffffff9fc0003fffffffffffffff", "3fffffffff9f00007ffffffffffffffe", "0c07ffffffc000003fffffffffffe1f8", "0001ffffffc000063fffffffffffc0e", "0000ffffffc00007ffffffffffffc0c", "00007fffffc00007ffffffffffffe", "00007fffff000003ffffffffffffe", "00007ffffe000003ffffffffffffc", "00007ffff800000f07fffffffffe1", "00003ffff800000e017ffffffffc3", "00003ffff000000c203ffffffffe7", "00003fffe0000007e02ffffffff07", "00001fff8000000ffdfffffffff", "000003fc4000001fffff9ffffff", "000003e04000003ffff7cfffffe", "000001e00000003ffff7f87fffc", "000000f00000007ffffbf03e7f", "0000003e0000007ffffbe03c3e", "0000000e0000007ffffdc0181e", "000000010000007ffffe00101e", "000000009f80003fffffc0101", "000000003fc0001fffff8", "000000001fe00009ffff0000086", "000000003ff000001ffe000000e", "000000003ffc00001ffc000008e", "000000007fff80000ffc000004007", "000000003fffc0000ffc0000000038", "000000003fffc0000ffc0000000004", "000000001fff80000ffc00000001c", "000000000fff80000ffcc0000007f8", "0000000007ff80000ff88000000ff8", "0000000007ff80000ff88000001ffc", "0000000007ff00000ff08000007ffe", "0000000007fe000007f00000007fff", "0000000007f8000007e00000007fff", "0000000007f0000007c00000007fff", "0000000007c000000300000000703f", "000000000f8000000000000000001f01", "000000000f8000000000000000000001", "000000000f", "000000000e", "000000000e", "000000000e"], pts = [];
  rows.forEach((h, r) => { for (let i = 0; i < h.length; i++) { const n = parseInt(h[i], 16); for (let b = 0; b < 4; b++) if (n & (8 >> b)) pts.push([116.95 + (i * 4 + b) * 13.05, 129 + r * 13]); } }); return pts; })();
G.dotmap = (ctx, t) => {
  fill(ctx, '#050505');
  const a = prog(t, 0, .35);
  MAP.forEach(([x, y], i) => {
    const h = hash(i * 1.37), on = a > h * .9; if (!on) return;
    const tb = 1.45 - 1.1 * hash(i * 7.1 + 3) ** 6, b = t > tb ? eo(prog(t, tb, tb + .12)) : 0;
    ctx.fillStyle = b > 0 ? `rgba(${lerp(90, 62, b)},${lerp(90, 90, b)},${lerp(90, 215 + 40 * hash(i), b)},1)` : '#5a5a5a';
    const z = 5.4 + 1.4 * b * hash(i * 3.3); ctx.fillRect(x - z / 2, y - z / 2, z, z);
  });
  [[922, 258], [592, 308], [364, 336], [1603, 337], [1072, 361], [1303, 361], [950, 467], [706, 612], [1656, 663]].forEach(([x, y], i) => {
    const r = eo(prog(t, .13 + .03 * i, .25 + .03 * i)); if (r <= 0) return;
    y += 9; ctx.strokeStyle = '#f0f0f0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 12 * r, 0, 7); ctx.stroke(); ctx.fillStyle = '#f0f0f0'; ctx.fillRect(x - 4, y - 4, 8, 8);
  });
  wordsIn(ctx, [['Before', .07], ['AI', .33], ['agents', .6], ['outnumber', .87, '#4467f0'], ['you.', 1.27]], 374, 937, fit(ctx, 'Before AI agents outnumber you.', 1159), t);
};

// 17. Timeline ruler that glides to a stop, headline wipes in, a span of years lights up
G.timeline = (ctx, t) => {
  broll(ctx, '#15171c'); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H);
  const off = 300 * (1 - eio(prog(t, .45, 3.95)));
  ctx.fillStyle = '#7b7b7b'; ctx.fillRect(0, 620, W, 2);
  ctx.font = MN(29); ctx.textBaseline = 'alphabetic';
  for (let y = 2018; y <= 2046; y++) {
    const x = 33 + (y - 2025) * 111.4 + off; if (x < -120 || x > W) continue;
    const hot = t >= 3.53 && y >= 2027 && y <= 2039;
    ctx.fillStyle = hot ? '#f2f2f2' : '#6e6e6e'; ctx.font = MN(29, hot ? 600 : 400); ctx.fillText(String(y), x, 668);
    for (let k = 0; k < 4; k++) { ctx.fillStyle = k ? '#2c2c2c' : '#5a5a5a'; ctx.fillRect(x + 35 + k * 27.85, k ? 610 : 602, 1.5, k ? 10 : 18); }
  }
  const b = eio(prog(t, 3.46, 4.6));
  if (b > 0) { ctx.shadowColor = 'rgba(61,103,255,.8)'; ctx.shadowBlur = 10; ctx.fillStyle = '#3d67ff'; ctx.fillRect(290, 578, 1309 * b, 4); ctx.shadowBlur = 0; }
  const s = fit(ctx, 'The most valuable asset', 1242); ctx.font = UB(s);
  const p = prog(t, 2.23, 2.6);
  if (p > 0) { ctx.save(); ctx.beginPath(); ctx.rect(330, 280, 1262 * p, 130); ctx.clip(); ctx.textBaseline = 'alphabetic';
    let x = 340; for (const [w, c] of [['The most ', '#f2f2f2'], ['valuable', '#4a6cf2'], [' asset', '#f2f2f2']]) { ctx.fillStyle = c; ctx.fillText(w, x, 378); x += ctx.measureText(w).width; }
    ctx.restore(); }
};
