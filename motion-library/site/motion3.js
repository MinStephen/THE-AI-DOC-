// Batch 3: moves from a 30-second code-driven product ad posted by EHuanglu on X (AI-made, 36K views).
// Only the motion is copied. Every brand, logo, icon and product shot is replaced by neutral shapes
// and a placeholder photo, so swap in your own picture and words. Needs motion.js and motion2.js.
const RED = '#ff365a';
const BD = (s, w = 700) => IN(s, w);
// draw text squeezed or stretched to an exact width (the source font is narrower than Inter)
function textW(ctx, s, x, base, F, w, col, wt = 700) {
  ctx.save(); ctx.font = BD(F, wt); const n = ctx.measureText(s).width; ctx.translate(x, base); ctx.scale(w / n, 1);
  ctx.fillStyle = col; ctx.fillText(s, 0, 0); ctx.restore();
}
// letters rise into place one after another, each one sharpening from a blur
function riseLetters(ctx, s, x, base, F, w, t, t0, span, col, alpha = 1) {
  ctx.save(); ctx.font = BD(F); const n = ctx.measureText(s).width, k = w / n, L = s.length;
  for (let i = 0; i < L; i++) {
    const p = prog(t, t0 + span * i / Math.max(1, L - 1), t0 + span * i / Math.max(1, L - 1) + .2);
    if (p <= 0 || s[i] === ' ') continue;
    const e = eo(p), px = x + ctx.measureText(s.slice(0, i)).width * k;
    ctx.globalAlpha = alpha * clamp(p * 3); ctx.filter = e < .98 ? `blur(${(9 * (1 - e)).toFixed(1)}px)` : 'none';
    ctx.save(); ctx.translate(px, base + 38 * (1 - e)); ctx.scale(k, 1); ctx.fillStyle = col; ctx.fillText(s[i], 0, 0); ctx.restore();
  }
  ctx.filter = 'none'; ctx.restore();
}
const disc = (ctx, x, y, r, col, sx = 1, sy = 1) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, r * sx, r * sy, 0, 0, 7); ctx.fill(); };
// [[t,x,y,d],...] -> position and size at t, linear between 30 fps samples
const path = (k, t) => { const x = kf(k.map(a => [a[0], a[1]]), t), y = kf(k.map(a => [a[0], a[2]]), t), d = kf(k.map(a => [a[0], a[3]]), t); return [x, y, d]; };

// Placeholder photo: a stone cliff with a figure in an orange coat. Head at (1150, 600). Swap for B-roll.
function plate(ctx) {
  let g = ctx.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#d5dbdf'); g.addColorStop(.45, '#ebe6dd'); g.addColorStop(1, '#a59a8c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
  ctx.fillStyle = '#d8c6a2'; ctx.beginPath(); ctx.moveTo(380, 1080); ctx.lineTo(470, 520); ctx.lineTo(640, 260); ctx.lineTo(900, 120); ctx.lineTo(1300, 0); ctx.lineTo(1920, 0); ctx.lineTo(1920, 1080); ctx.fill();
  for (let i = 0; i < 16; i++) { ctx.strokeStyle = i % 2 ? '#c7ae84' : '#e6d9bf'; ctx.lineWidth = 6 + 10 * hash(i); ctx.beginPath();
    for (let x = 420; x <= 1920; x += 60) { const y = 120 + i * 52 + 18 * Math.sin(x / 130 + i) + (1920 - x) * .12; x === 420 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.fillStyle = '#c49a5c'; ctx.beginPath(); ctx.ellipse(1150, 880, 640, 150, -.05, 0, 7); ctx.fill();
  ctx.fillStyle = '#a97f48'; ctx.beginPath(); ctx.ellipse(1250, 830, 420, 60, -.12, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a8178'; ctx.fillRect(0, 990, 1920, 90);
  ctx.fillStyle = '#ff4a1c'; ctx.beginPath(); ctx.moveTo(1120, 640); ctx.quadraticCurveTo(980, 690, 900, 860); ctx.lineTo(1190, 840); ctx.quadraticCurveTo(1230, 720, 1185, 640); ctx.fill();
  ctx.fillStyle = '#2a1a14'; ctx.fillRect(1135, 700, 40, 160);
  disc(ctx, 1150, 600, 30, '#3a2418');
}

let DH;
// 18. Period hop: the full stop pops on, then jumps off the line to lead into the next shot
G.dothop = (ctx, t) => {
  fill(ctx, '#000');
  const a = 1 - prog(t, .75, .92);
  if (a > 0) riseLetters(ctx, 'Small dot', 445, 625, 235, 975, t, -.02, .1, '#fff', a);
  if (t >= .33) {
    const [x, y, d] = path(DH = [[.33, 1456, 607, 12], [.36, 1456, 607, 36], [.47, 1456, 606, 34], [.5, 1454, 588, 33], [.533, 1442, 513, 31], [.567, 1419, 453, 34], [.6, 1388, 401, 37], [.633, 1349, 355, 40], [.667, 1305, 317, 42], [.7, 1257, 291, 45], [.733, 1208, 274, 48], [.767, 1159, 268, 51], [.8, 1111, 273, 53], [.833, 1066, 288, 56], [.867, 1027, 312, 58], [.9, 994, 343, 61], [.933, 972, 380, 63], [.967, 961, 420, 66], [1, 958, 460, 68]], t);
    for (let g = 3; g >= 1; g--) { if (t - .02 * g < .5) continue; const [gx, gy, gd] = path(DH, t - .02 * g); ctx.globalAlpha = .18; disc(ctx, gx, gy, gd / 2, RED); }
    ctx.globalAlpha = 1; disc(ctx, x, y, d / 2, RED);
  }
};

// Neutral tiles: grey squares with plain shapes (no real app icons). Tile 3 is the accent.
function tile(ctx, i, x, y, s, r) {
  ctx.fillStyle = i === 3 ? RED : '#3a3a3c'; ctx.beginPath(); ctx.roundRect(x - s / 2, y - s / 2, s, s, r); ctx.fill();
  const u = s / 212; ctx.save(); ctx.translate(x, y); ctx.scale(u, u); ctx.strokeStyle = ctx.fillStyle = i === 3 ? '#fff' : '#d0d0d0'; ctx.lineWidth = 12; ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  if (i === 0) { for (let k = 0; k < 3; k++) { ctx.moveTo(-56, -36 + 36 * k); ctx.lineTo(56, -36 + 36 * k); } ctx.stroke(); }
  if (i === 1) { ctx.arc(0, 0, 52, 0, 7); ctx.stroke(); }
  if (i === 2) { ctx.rect(-48, -48, 96, 96); ctx.stroke(); }
  if (i === 3) { ctx.arc(0, 0, 18, 0, 7); ctx.fill(); }
  if (i === 4) { for (let k = -3; k <= 3; k++) { const h = 16 + 36 * Math.abs(Math.cos(k * .9)); ctx.moveTo(k * 18, -h); ctx.lineTo(k * 18, h); } ctx.stroke(); }
  if (i === 5) { ctx.moveTo(0, -54); ctx.lineTo(54, 40); ctx.lineTo(-54, 40); ctx.closePath(); ctx.stroke(); }
  if (i === 6) { ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.moveTo(0, -50); ctx.lineTo(0, 50); ctx.stroke(); }
  ctx.restore();
}

// 19. Tap to play: a dot drops onto one tile in a row, it turns into a play button, ripples, and floods the screen
G.tapplay = (ctx, t) => {
  fill(ctx, '#000');
  const XS = [272, 500, 732, 960, 1192, 1420, 1648], Y = 588;
  const sc = kfE([[0, .5], [.05, .8], [.1, 1], [.15, 1.045], [.27, 1.045], [.4, 1]], t) * (1 + .27 * eio(prog(t, 1.45, 1.57)));
  ctx.save(); zoomAt(ctx, sc, 960, Y);
  ctx.fillStyle = '#1c1c1e'; ctx.strokeStyle = '#3a3a3c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(120, 452, 1680, 270, 62); ctx.fill(); ctx.stroke();
  const morph = eio(prog(t, .97, 1.13));
  XS.forEach((x, i) => {
    if (i === 3 && morph > 0) return;
    const b = i === 1 ? Math.sin(Math.PI * prog(t, .5, .85)) : 0;
    ctx.save(); ctx.translate(x, Y - 50 * b); ctx.rotate(-.12 * b); tile(ctx, i, 0, 0, 212, 48); ctx.restore();
  });
  // ripples
  for (let k = 0; k < 3; k++) { const p = prog(t, 1.05 + .12 * k, 1.65 + .12 * k); if (p > 0 && p < 1) { ctx.strokeStyle = RED; ctx.globalAlpha = .55 * (1 - p); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(960, 548, 130 + 520 * p, 0, 7); ctx.stroke(); } }
  ctx.globalAlpha = 1;
  if (morph > 0) {
    const s = lerp(212, 248, morph), r = lerp(48, 124, morph), y = lerp(Y, 548, morph);
    ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(960 - s / 2, y - s / 2, s, s, r); ctx.fill();
    ctx.globalAlpha = clamp(morph * 2); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(938, y - 38); ctx.lineTo(990, y); ctx.lineTo(938, y + 38); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.restore();
  // the dot floats over the row, then drops onto tile 4
  if (t < .97) {
    const [x, y] = path([[0, 960, 420, 0], [.1, 852, 272, 0], [.4, 700, 240, 0], [.65, 656, 220, 0], [.73, 728, 188, 0], [.81, 788, 212, 0], [.89, 868, 292, 0], [.97, 944, 412, 0]], t);
    const sq = prog(t, .9, .97); disc(ctx, x, y, 22, RED, 1 + .35 * sq, 1 - .4 * sq);
  }
  // red floods the screen, then a white circle opens from the centre
  const R = kf([[1.45, 124], [1.57, 380], [1.61, 1250]], t);
  if (t > 1.45) { ctx.filter = t < 1.6 ? 'blur(6px)' : 'none'; disc(ctx, 960, 548, R, RED); ctx.filter = 'none';
    if (t < 1.57) { ctx.fillStyle = '#fff'; ctx.globalAlpha = .5; ctx.beginPath(); ctx.moveTo(950, 520); ctx.lineTo(985, 548); ctx.lineTo(950, 576); ctx.fill(); ctx.globalAlpha = 1; } }
  const hole = eio(prog(t, 1.58, 1.7)) * 1150;
  if (hole > 0) { const g = ctx.createRadialGradient(960, 548, hole * .82, 960, 548, hole + 30); g.addColorStop(0, '#f2f2f2'); g.addColorStop(1, 'rgba(242,242,242,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080); }
};

// 20. Rings become a letter: progress rings fill between waveform bars, then shrink into the "o" of a word
G.ringword = (ctx, t) => {
  fill(ctx, '#000');
  const RC = [RED, '#ffb21f', '#3d66f4'], RR = [290.5, 220.5, 150.5];
  const FR = [kf([[.05, .05], [.2, .56], [.45, .95], [.6, 1]], t), kf([[.05, 0], [.2, .3], [.45, .7], [.6, .8], [1, .85]], t), kf([[.05, 0], [.2, .17], [.45, .62], [.6, .76]], t)];
  // waveform bars either side
  const reach = kf([[.08, 0], [.1, 540], [.15, 866], [.2, 904]], t), vy = 1 - prog(t, .62, .8);
  if (vy > 0 && reach > 0) {
    ctx.fillStyle = RED;
    for (let x = 56; x <= 1863; x += 32) { const dx = Math.abs(x + 8 - 960); if (dx < 360 || dx > reach) continue;
      const i = Math.round(x / 32), env = .35 + .65 * Math.abs(Math.sin(i * .37)) ** 1.5, h = 190 * env * (.55 + .45 * Math.abs(Math.sin(i * 1.9 + t * 11))) * vy;
      ctx.beginPath(); ctx.roundRect(x, 540 - h, 17, 2 * h, 8); ctx.fill(); }
  }
  // ring group: pops in, holds, eases smaller, then flies into the word
  const s = t < 1.05 ? kf([[.05, .38], [.1, .51], [.15, .72], [.2, .963], [.25, .994], [.3, 1], [.6, 1], [.65, .988], [.7, .97], [.75, .938], [.8, .901], [.85, .864], [.9, .833], [.95, .809], [1, .79]], t) : kf([[1.05, .79], [1.1, .519], [1.15, .426], [1.2, .377], [1.25, .364], [1.3, .358]], t);
  const cx = kf([[1.05, 960], [1.1, 902], [1.15, 880], [1.2, 868], [1.25, 866], [1.3, 864]], t), cy = kf([[1.05, 540], [1.1, 562], [1.15, 570], [1.2, 574], [1.25, 576]], t);
  if (t >= .05) { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineWidth = 62; ctx.lineCap = 'round';
    RR.forEach((r, i) => { ctx.strokeStyle = RC[i]; ctx.globalAlpha = .22; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
      ctx.globalAlpha = 1; if (FR[i] > .005) { ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + FR[i] * 2 * Math.PI); ctx.stroke(); } });
    ctx.restore(); }
  // the word lands around the rings
  const w = prog(t, 1.08, 1.26);
  if (w > 0) { const k = lerp(1.1, 1, eo(w)); ctx.save(); ctx.globalAlpha = clamp(w * 2.5); zoomAt(ctx, k, 910, 540);
    textW(ctx, 'M', 396, 688, 415, 319, '#fff'); textW(ctx, 've', 982, 688, 415, 443, '#fff'); ctx.restore(); }
  if (t > 1.08) disc(ctx, lerp(1623, 1489, eo(prog(t, 1.1, 1.3))), 658.5, 33, RED);
};

// 21. Push through a letter: a photo sits inside the "o", the camera flies into it, then steps through zoom levels
G.zoomword = (ctx, t) => {
  fill(ctx, '#000');
  const p = prog(t, .38, .64), S = 16 ** p, OX = 836.5, OY = 566.5, z0 = .14;
  // zoom level and camera after the push
  const z = t < .68 ? 1 : kfE([[1.15, 1], [1.4, 1.6], [1.5, 1.6], [1.75, 2.6], [1.85, 2.6], [2.05, 4]], t), q = (z - 1) / 3;
  const drawScene = (k, x, y) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-960, -540); plate(ctx); ctx.restore(); };
  if (p < 1) {
    ctx.save(); zoomAt(ctx, S, OX, OY);
    // photo in the o; its own scale grows more slowly than the push, so it reads as flying in
    const ax = OX + (lerp(OX, 960, p) - OX) / S, ay = OY + (lerp(OY, 540, p) - OY) / S;
    ctx.save(); ctx.beginPath(); ctx.arc(OX, OY, 71.5, 0, 7); ctx.clip(); ctx.fillStyle = '#d8c6a2'; ctx.fill(); drawScene(z0 * (1 + .2 * prog(t, 0, .4)) * S ** (-.357 * p), ax, ay); ctx.restore();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.globalAlpha = clamp(1 - 3 * p); ctx.beginPath(); ctx.arc(OX, OY, 71.5, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    (p > 0 ? [.9, .95, 1] : [1]).forEach(g => { ctx.save(); ctx.globalAlpha = g === 1 ? 1 : .3; zoomAt(ctx, g, OX, OY);
      textW(ctx, 'Zo', 436, 639, 271, 312, '#fff'); textW(ctx, 'm', 930, 639, 271, 213, '#fff'); textW(ctx, 'in', 1226, 639, 271, 199, '#fff'); disc(ctx, 1472.5, 621, 20.5, RED); ctx.restore(); });
    ctx.restore();
  } else { ctx.save(); zoomAt(ctx, z, 1150, 600); plate(ctx); ctx.restore(); }
  if (t >= .7) { // viewfinder overlay
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; [[124, 108, 1, 1], [1796, 108, -1, 1], [124, 968, 1, -1], [1796, 968, -1, -1]].forEach(([x, y, a, b]) => { ctx.beginPath(); ctx.moveTo(x + 80 * a, y); ctx.lineTo(x, y); ctx.lineTo(x, y + 80 * b); ctx.stroke(); });
    if (t < 1.95) { const fs = lerp(213, 274, q), fx = 1150, fy = 600 - 20 * q;
      ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 3; ctx.strokeRect(fx - fs / 2, fy - fs / 2, fs, fs); }
    ctx.fillStyle = 'rgba(30,30,30,.62)'; ctx.beginPath(); ctx.roundRect(730, 885, 460, 95, 47.5); ctx.fill();
    const LX = [792, 903, 1015, 1126], sel = t < 1.15 ? 0 : t < 1.5 ? 1 : t < 1.85 ? 2 : 3;
    const sx = kfE([[1.13, 792], [1.19, 903], [1.48, 903], [1.54, 1015], [1.83, 1015], [1.89, 1126]], t);
    disc(ctx, sx, 932.5, 46, '#2c2c2e');
    ctx.font = BD(34, 600); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ['1', '2', '4', '8'].forEach((n, i) => { ctx.fillStyle = i === sel ? '#ffd60a' : '#fff'; ctx.fillText(i === sel ? n + '\u00d7' : n, LX[i], 934); });
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }
  if (t > 2.12) { ctx.fillStyle = `rgba(255,255,255,${prog(t, 2.12, 2.18)})`; ctx.fillRect(0, 0, 1920, 1080); }
};

// Placeholder portrait for the scribble: stone wall, orange top, dark head at (1170, 430)
function portrait(ctx, x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 28); ctx.clip();
  ctx.fillStyle = '#d6c29a'; ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 260; i++) { const px = x + hash(i) * w, py = y + hash(i + 999) * h, r = 4 + 16 * hash(i + 55) ** 2; disc(ctx, px, py, r, i % 3 ? 'rgba(120,95,60,.35)' : 'rgba(250,240,220,.5)'); }
  ctx.fillStyle = '#ff6a1a'; ctx.beginPath(); ctx.moveTo(760, 980); ctx.quadraticCurveTo(820, 640, 1120, 600); ctx.quadraticCurveTo(1420, 640, 1500, 980); ctx.fill();
  ctx.fillStyle = '#4a2e22'; ctx.fillRect(1120, 520, 90, 110);
  ctx.fillStyle = '#3b241a'; ctx.beginPath(); ctx.ellipse(1170, 430, 105, 130, -.15, 0, 7); ctx.fill();
  ctx.fillStyle = '#1e120d'; ctx.beginPath(); ctx.ellipse(1215, 380, 95, 120, -.3, 0, 7); ctx.fill();
  ctx.restore();
}
// stroke a list of points up to fraction f of its length (hand-drawn lines that draw on)
function drawOn(ctx, pts, f, col, lw) {
  if (f <= 0) return; let L = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let left = L * clamp(f); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let i = 1; i < pts.length && left > 0; i++) { const u = Math.min(1, left / seg[i - 1]); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); left -= seg[i - 1]; }
  ctx.stroke();
}
const star = (cx, cy, r, rot = 0) => { const p = []; for (let i = 0; i <= 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } return p; };
const ell = (cx, cy, rx, ry, rot, a0, a1) => { const p = []; for (let i = 0; i <= 40; i++) { const a = lerp(a0, a1, i / 40), x = rx * Math.cos(a), y = ry * Math.sin(a); p.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); } return p; };

// 22. Scribble annotations: a word and hand-drawn marks draw themselves over a photo
G.scribble = (ctx, t) => {
  fill(ctx, '#000');
  ctx.save(); zoomAt(ctx, 1 + .05 * eio(prog(t, .85, 1)), 960, 540);
  ctx.fillStyle = '#0e0e10'; ctx.strokeStyle = '#3a3a3c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(240, 22, 1440, 1036, 64); ctx.fill(); ctx.stroke();
  portrait(ctx, 280, 100, 1360, 880);
  // the word darkens from grey to black, then gets its red full stop
  ctx.save(); ctx.translate(405, 581); ctx.rotate(-.1); ctx.globalAlpha = 1;
  textW(ctx, 'Draw', 0, 0, 165, 335, t < .2 ? `rgba(30,30,30,${lerp(.55, 1, prog(t, 0, .2))})` : '#111');
  ctx.restore();
  if (t >= .2) disc(ctx, 405 + 350 * Math.cos(-.1), 581 + 350 * Math.sin(-.1) - 10, 13 * eo(prog(t, .2, .26)), RED);
  drawOn(ctx, [[400, 640], [520, 618], [640, 596], [735, 575]], prog(t, .14, .24), '#fff', 8);
  drawOn(ctx, [[430, 665], [560, 642], [700, 615]], prog(t, .22, .3), '#fff', 7);
  // star glasses
  drawOn(ctx, star(1062, 442, 62, -.2), prog(t, 0, .12), '#fff', 8);
  drawOn(ctx, star(1185, 425, 62, -.2), prog(t, .1, .2), '#fff', 8);
  drawOn(ctx, [[1240, 420], [1330, 412]], prog(t, .2, .26), '#fff', 8);
  // sun rays fanning round the head
  for (let i = 0; i < 8; i++) { const a = (196 + i * 16) * Math.PI / 180, p = prog(t, .38 + .03 * i, .45 + .03 * i);
    drawOn(ctx, [[1150 + 225 * Math.cos(a), 455 + 225 * Math.sin(a)], [1150 + 290 * Math.cos(a), 455 + 290 * Math.sin(a)]], p, '#ffd60a', 10); }
  // loop under the chin and three little stars
  drawOn(ctx, ell(940, 733, 273, 100, -.06, 2.9, -2.3), prog(t, .38, .64), '#fff', 7);
  [[680, 340, 22, .62], [860, 600, 26, .58], [1400, 640, 24, .66]].forEach(([x, y, r, t0]) => drawOn(ctx, star(x, y, r, .3), prog(t, t0, t0 + .08), '#fff', 5));
  ctx.restore();
};

// 23. Card vortex: a stream of image cards spirals round and collapses into one point
G.vortex = (ctx, t) => {
  const g = ctx.createRadialGradient(960, 540, 40, 960, 540, 900); g.addColorStop(0, '#15152a'); g.addColorStop(1, '#000'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
  const N = 150, COL = ['#f0f0f0', '#d9d9d9', '#c9302c', '#5b3fd4', '#1d1d1f', '#bfbfbf', '#e8e8e8', '#8a8a8a'];
  const R = 1100 * (1 - eio(prog(t, .8, 1.45))) + 8, spin = 1.2 * t + 2.2 * t * t;
  const cards = [];
  for (let j = 0; j < N; j++) {
    const u = j / N, te = .45 * (1 - u); if (t < te) continue;
    const enter = eo(prog(t, te, te + .35)), a = spin + u * 4.4 * Math.PI, r = R * (.18 + .82 * u) * (1 + 1.4 * (1 - enter));
    const x = 960 + r * Math.cos(a) - 900 * (1 - enter), y = 540 + .48 * r * Math.sin(a), depth = .75 + .35 * Math.sin(a);
    cards.push([depth, x, y, a, j]);
  }
  cards.sort((p, q) => p[0] - q[0]);
  const fade = 1 - prog(t, 1.4, 1.48);
  for (const [d, x, y, a, j] of cards) {
    const sz = d * (.35 + .65 * Math.min(1, R / 788)); ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.scale(sz * Math.abs(Math.cos(a)) * .55 + sz * .45, sz);
    ctx.globalAlpha = fade * clamp(.4 + d * .7); ctx.fillStyle = COL[j % COL.length]; ctx.fillRect(-55, -75, 110, 150);
    ctx.fillStyle = j % 3 ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.4)'; ctx.fillRect(-40, -10 - 30 * hash(j), 80, 50); ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// 24. Pause, question, rewind: transport icons around a one-word question whose dot hops away
G.transport = (ctx, t) => {
  fill(ctx, '#000');
  // pause icon
  const pa = 1 - prog(t, .38, .5);
  if (pa > 0) { const s = kfE([[0, 1.25], [.12, 1.25], [.18, 1], [.32, .86]], t); ctx.save(); ctx.globalAlpha = pa; zoomAt(ctx, s, 960, 540); ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.roundRect(886, 425, 50, 230, 12); ctx.roundRect(983, 425, 50, 230, 12); ctx.fill(); ctx.restore(); }
  // the question pops out of the pause, its dot turns red and hops into the centre
  const ta = prog(t, .36, .45) * (1 - prog(t, 1, 1.05));
  ctx.font = BD(225); const wA = ctx.measureText('Again').width, wQ = ctx.measureText('?').width, k = 678 / (wA + wQ), X0 = 621;
  const qx = X0 + (wA + wQ / 2) * k;
  if (ta > 0) { const s = kf([[.36, .45], [.45, .89], [.52, 1.058], [.6, 1.058], [.65, 1.01], [.72, 1]], t); ctx.save(); ctx.globalAlpha = ta; zoomAt(ctx, s, 960, 540);
    textW(ctx, 'Again', X0, 604, 225, wA * k, '#fff');
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1920, 560); ctx.clip(); textW(ctx, '?', X0 + wA * k, 604, 225, wQ * k, '#fff'); ctx.restore();
    if (t < .85) disc(ctx, qx, 586, 18.5, t < .66 ? '#fff' : RED);
    ctx.restore(); }
  if (t >= .85 && t < 1.2) { const [x, y, d] = path([[.85, qx, 586, 37], [.917, qx - 13, 511, 36], [.983, qx - 110, 394, 54], [1.05, qx - 230, 414, 75], [1.117, 960, 537, 100], [1.18, 960, 540, 30]], t); disc(ctx, x, y, d / 2, RED); }
  // rewind icon with rings
  const rw = prog(t, 1.15, 1.32);
  if (rw > 0) { const s = kf([[1.15, .62], [1.25, .93], [1.32, 1]], t);
    for (let i = 0; i < 3; i++) { const p = prog(t, 1.18 + .08 * i, 1.62 + .08 * i); if (p > 0 && p < 1) { ctx.strokeStyle = ['#1f6b64', '#5b3fd4', RED][i]; ctx.globalAlpha = .7 * (1 - p); ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(960, 540, 420 + 640 * eo(p), 0, 7); ctx.stroke(); } }
    ctx.globalAlpha = 1; ctx.save(); zoomAt(ctx, s, 960, 540); ctx.fillStyle = '#fff'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 14;
    [[722, 928], [928, 1134]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(a + 7, 540); ctx.lineTo(b - 7, 429); ctx.lineTo(b - 7, 651); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    ctx.restore(); }
};

// 25. Colour burst to full stop: rainbow arcs spin into a dot, it hops, lands as the period of a line, then jumps away
G.dotburst = (ctx, t) => {
  fill(ctx, '#000');
  const AC = ['#e8705a', '#c46bff', '#3fb7ff', '#7ad65b', '#ffd23c', '#ff9a3c', '#e8705a', '#c46bff', '#3fb7ff'];
  const f = kf([[0, 2], [.15, 1], [.3, .15], [.33, 0]], t);
  if (f > 0) { ctx.lineCap = 'round'; ctx.lineWidth = 64 * Math.min(1, f + .3);
    AC.forEach((c, i) => { const r = (110 + 84 * i) * f, a0 = 5 * (t - .15) - 2.2 + i * .06; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(960, 540, r, a0, a0 + 3.9 - .1 * i); ctx.stroke(); }); }
  // six coloured dots orbit in
  const o = prog(t, .42, .85);
  if (o > 0 && o < 1) ['#ff9a3c', RED, '#c46bff', '#3fb7ff', '#7ad65b', '#ffd23c'].forEach((c, i) => {
    for (let g = 4; g >= 0; g--) { const oo = Math.max(0, o - g * .012), a = i * 1.047 + 6 * oo, r = 380 * (1 - eio(oo)); ctx.globalAlpha = g ? .2 : 1; disc(ctx, 960 + r * Math.cos(a), 540 + r * Math.sin(a), 30 * (1 - .5 * oo), c); } });
  ctx.globalAlpha = 1;
  // the dot: sits in the centre, squashes, hops, then slides out to the end of the line
  let x = 960, y = 538, w = 103, h = 103;
  if (t > .9) { [x, y, w] = path([[.9, 959.5, 538, 105], [.983, 959.5, 471.5, 105], [1.05, 959.5, 416, 87], [1.117, 959.5, 384.5, 71], [1.183, 959.5, 384.5, 67], [1.25, 959.5, 414, 67], [1.317, 959.5, 468.5, 67], [1.383, 959.5, 535.5, 63], [1.45, 1275.5, 572.5, 30], [1.517, 1426.5, 587.5, 33], [1.583, 1476.5, 592.5, 37], [1.65, 1485.5, 593.5, 37], [2.117, 1485.5, 593.5, 37], [2.183, 1476, 474.5, 37], [2.25, 1446.5, 374.5, 49], [2.317, 1407.5, 336.5, 57], [2.383, 1368.5, 371.5, 61], [2.45, 1338.5, 469.5, 69]], t);
    h = t > 1.6 ? w : kf([[.9, 76], [.983, 77], [1.05, 93], [1.117, 101], [1.183, 93], [1.25, 72], [1.317, 49], [1.383, 39], [1.45, 30], [1.517, 33], [1.583, 37]], t); }
  if (t > .02) disc(ctx, x, y, w / 2 * Math.min(1, t / .1), RED, 1, h / w);
  const ta = 1 - prog(t, 2.25, 2.38);
  if (t > 1.42 && ta > 0) riseLetters(ctx, 'Big ideas', 414, 612, 260, 1034, t, 1.38, .08, '#fff', ta);
};
