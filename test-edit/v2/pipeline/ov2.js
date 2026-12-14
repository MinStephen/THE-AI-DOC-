// Overlay for the test edit. Program time t. Uses library helpers (motion.js, motion2.js, motion3.js) and DATA.
const ACC = RED;
const IMG = {}; window.READY = Promise.all(Object.entries(IMGDATA).map(([k, f]) => new Promise(r => { const i = new Image(); i.onload = () => { IMG[k] = i; r(); }; i.onerror = r; i.src = f; })));
// draw an image to cover a box, with a slow push (k = extra scale)
function cover(ctx, img, x, y, w, h, k, fx = .5, fy = .5) {
  const s = Math.max(w / img.width, h / img.height) * (1 + k), dw = img.width * s, dh = img.height * s;
  ctx.drawImage(img, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh);
}
// photo card: flies in from the right with a small turn, settles, slow push inside, drops out
function photoCard(ctx, t, d, img, tag, X = 1545, Y = 395, R = 4, S = 1) {
  if (!img) return;
  const i = eo(prog(t, 0, .32)), o = eio(prog(t, d - .28, d));
  const cx = X + 520 * (1 - i) + 40 * o, cy = Y + 260 * o, rot = (-9 * (1 - i) + R + 6 * o) * Math.PI / 180, sc = S * (.86 + .14 * i) * (1 - .25 * o);
  const W0 = 560, H0 = 400;
  ctx.save(); ctx.globalAlpha = 1 - o; ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = '#fff'; ctx.fillRect(-W0 / 2 - 14, -H0 / 2 - 14, W0 + 28, H0 + (tag ? 76 : 28)); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.rect(-W0 / 2, -H0 / 2, W0, H0); ctx.clip(); cover(ctx, img, -W0 / 2, -H0 / 2, W0, H0, .04 + .08 * prog(t, 0, d)); ctx.restore();
  if (tag) { ctx.font = BD(30, 700); ctx.fillStyle = '#111'; ctx.textBaseline = 'alphabetic'; ctx.fillText(tag, -W0 / 2, H0 / 2 + 46);
  disc(ctx, -W0 / 2 + ctx.measureText(tag).width + 14, H0 / 2 + 37, 6, ACC); }
  ctx.restore();
}
// full-frame painting with a slow push, behind the headline words
function starryBg(ctx, t) {
  const img = IMG.starry; if (!img) return;
  ctx.save(); ctx.globalAlpha = eo(prog(t, 0, .18)); cover(ctx, img, 0, 0, 1920, 1080, .05 + .1 * prog(t, 0, 1.6), .5, .45); ctx.restore();
}
const CUT = DATA.ev.cut, inC = (k, t) => t >= CUT[k][0] && t < CUT[k][1];
const dim = (ctx, a) => { ctx.fillStyle = `rgba(6,6,8,${a})`; ctx.fillRect(0, 0, 1920, 1080); };

// --- MG-18 period hop, re-texted
function gEmbrace(ctx, t) {
  fill(ctx, '#000');
  const s = 'Embrace it', F = 235; ctx.font = BD(F); const w = ctx.measureText(s).width, x0 = (1920 - w - 60) / 2, dx = x0 + w + 36 - 1456;
  const a = 1 - prog(t, .75, .95);
  if (a > 0) riseLetters(ctx, s, x0, 625, F, w, t, -.02, .1, '#fff', a);
  if (t >= .33) {
    const K = [[.33, 1456, 607, 12], [.36, 1456, 607, 36], [.47, 1456, 606, 34], [.5, 1454, 588, 33], [.533, 1442, 513, 31], [.567, 1419, 453, 34], [.6, 1388, 401, 37], [.633, 1349, 355, 40], [.667, 1305, 317, 42], [.7, 1257, 291, 45], [.733, 1208, 274, 48], [.767, 1159, 268, 51], [.8, 1111, 273, 53], [.833, 1066, 288, 56], [.867, 1027, 312, 58], [.9, 994, 343, 61], [.933, 972, 380, 63], [.967, 961, 420, 66], [1, 958, 460, 68], [1.1, 955, 700, 90]].map(k => [k[0], k[1] + dx * (1 - prog(k[0], .5, 1)), k[2], k[3]]);
    for (let g = 3; g >= 1; g--) { if (t - .02 * g < .5) continue; const [gx, gy, gd] = path(K, t - .02 * g); ctx.globalAlpha = .18; disc(ctx, gx, gy, gd / 2, RED); }
    ctx.globalAlpha = 1; const [x, y, d] = path(K, t); disc(ctx, x, y, d / 2, RED);
  }
}

// --- MG-17 timeline ruler, re-texted and re-timed to the speech
function gTimeline(ctx, t, T) {
  dim(ctx, .66 * prog(t, 0, .15) + .1);
  const off = 300 * (1 - eio(prog(t, .2, 3.6))), X = y => 33 + (y - 2025) * 111.4 + off;
  ctx.globalAlpha = prog(t, 0, .2);
  ctx.fillStyle = '#7b7b7b'; ctx.fillRect(0, 620, W, 2);
  const r1 = t >= T.three ? 2030 : 0, r2 = t >= T.ten ? 2036 : r1;
  for (let y = 2018; y <= 2046; y++) {
    const x = X(y); if (x < -120 || x > W) continue;
    const hot = y >= 2027 && y <= r2;
    ctx.fillStyle = hot ? '#f2f2f2' : '#6e6e6e'; ctx.font = MN(29, hot ? 600 : 400); ctx.textBaseline = 'alphabetic'; ctx.fillText(String(y), x, 668);
    for (let k = 0; k < 4; k++) { ctx.fillStyle = k ? '#2c2c2c' : '#5a5a5a'; ctx.fillRect(x + 35 + k * 27.85, k ? 610 : 602, 1.5, k ? 10 : 18); }
  }
  const x0 = X(2027) + 30;
  const e1 = eio(prog(t, T.three, T.three + .6)), e2 = eio(prog(t, T.ten, T.ten + .7));
  const xe = lerp(x0, X(2030) + 30, e1) + (X(2036) - X(2030)) * e2;
  if (e1 > 0) { ctx.shadowColor = 'rgba(255,54,90,.8)'; ctx.shadowBlur = 12; ctx.fillStyle = ACC; ctx.fillRect(x0, 578, xe - x0, 5); ctx.shadowBlur = 0; disc(ctx, xe, 580.5, 9, ACC); }
  ctx.font = BD(34, 600); ctx.fillStyle = '#e6e6e6';
  if (e1 > 0) { ctx.globalAlpha = clamp(e1 * 2) * (1 - e2); ctx.fillText('3 to 4 years', x0, 548); }
  if (e2 > 0) { ctx.globalAlpha = e2; ctx.fillText('10 years', xe - ctx.measureText('10 years').width, 548); }
  ctx.globalAlpha = 1;
  const s = fit(ctx, 'Embedded into everything.', 1300); ctx.font = UB(s);
  const p = prog(t, T.embedded - .1, T.embedded + .35);
  if (p > 0) { ctx.save(); ctx.beginPath(); ctx.rect(300, 250, 1360 * p, 170); ctx.clip(); ctx.textBaseline = 'alphabetic';
    let x = 310; for (const [w, c] of [['Embedded into ', '#f2f2f2'], ['everything', ACC], ['.', '#f2f2f2']]) { ctx.fillStyle = c; ctx.fillText(w, x, 378); x += ctx.measureText(w).width; }
    ctx.restore(); }
  ctx.globalAlpha = 1 - prog(t, CUT.timeline[1] - CUT.timeline[0] - .15, CUT.timeline[1] - CUT.timeline[0]);
}

// --- MG-01 word-by-word headline, synced to his words, red underline on the key phrase
function gHeadline(ctx, t, abs) {
  const sn = abs >= DATA.ev.starry;
  dim(ctx, (sn ? .27 : .74) * prog(t, 0, .15) + .05);
  const lines = [['Artificial', 'intelligence'], ['and', 'robots', "can't", 'duplicate'], ['true', 'creativity.']];
  const times = {}; DATA.ev.hl.forEach(([w, p]) => { times[w.replace(/[^a-z']/gi, '').toLowerCase()] ??= p; });
  const size = fit(ctx, "and robots can't duplicate", 1560); ctx.font = UB(size); ctx.textBaseline = 'middle';
  const ys = [370, 520, 670], sp = ctx.measureText(' ').width; let under = null;
  lines.forEach((L, li) => { let x = 180;
    L.forEach(w => { const t0 = (times[w.replace(/[^a-z']/gi, '').toLowerCase()] ?? CUT.headline[0]) - .04, ww = ctx.measureText(w).width;
      if (li === 2) under = under ? [under[0], x + ww] : [x, x + ww];
      if (abs >= t0) pop(ctx, x + ww / 2, ys[li], 1 + .05 * (1 - eo(prog(abs, t0, t0 + .12))), () => { ctx.fillStyle = li === 2 ? '#fff' : silver(ctx, 180, 1560); ctx.fillText(w, x, ys[li]); });
      x += ww + sp; }); });
  const tc = times['creativity'] ?? 0, u = eo(prog(abs, tc, tc + .35));
  if (u > 0) { ctx.strokeStyle = ACC; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(under[0], 740); ctx.lineTo(under[0] + (under[1] - under[0]) * u, 740); ctx.stroke(); }
}

// --- MG-25 colour burst into a full stop, re-texted as the end card
const gEnd = (() => { const src = G.dotburst.toString().replace("'Big ideas', 414, 612, 260, 1034", "'Think higher', 414, 612, FE, 1034");
  return new Function('ctx', 't', 'FE', 'return (' + src + ')(ctx, t);'); })();

// --- lower third: name card (letters rise like MG-18, subtitle wipes like MG-17's headline)
function lowerThird(ctx, t, d) {
  const a = 1 - prog(t, d - .3, d);
  const g = ctx.createLinearGradient(0, 0, 900, 0); g.addColorStop(0, `rgba(0,0,0,${.55 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 700, 1000, 220);
  ctx.font = BD(74); const w = ctx.measureText('Glen Caruso').width;
  riseLetters(ctx, 'Glen Caruso', 120, 790, 74, w, t, 0, .18, '#fff', a);
  if (t > .3) { ctx.globalAlpha = a; disc(ctx, 120 + w + 20, 782, 9 * eo(prog(t, .3, .38)), ACC); ctx.globalAlpha = 1; }
  const p = eo(prog(t, .35, .8));
  if (p > 0) { ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.rect(118, 800, 760 * p, 70); ctx.clip(); ctx.font = BD(32, 400); ctx.fillStyle = '#e8e8e8'; ctx.fillText('English teacher  ·  Lake Lure Classical Academy', 122, 846); ctx.restore(); }
  const b = eo(prog(t, .2, .55)); ctx.globalAlpha = a; ctx.fillStyle = ACC; ctx.fillRect(120, 866, 96 * b, 4); ctx.globalAlpha = 1;
}

// --- stat counter (MG-08 style) over the left of frame
function counter(ctx, t, d) {
  const a = clamp(t / .12) * (1 - prog(t, d - .25, d));
  const g = ctx.createLinearGradient(0, 0, 1000, 0); g.addColorStop(0, `rgba(0,0,0,${.62 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1100, 1080);
  ctx.globalAlpha = a; ctx.font = BD(36, 600); ctx.fillStyle = '#dcdcdc'; ctx.textBaseline = 'alphabetic'; ctx.fillText('Teaching for', 120, 360);
  const v = 12.5 * eo(prog(t, .05, .75)), sz = fit(ctx, '12.5', 470); ctx.font = UB(sz); ctx.fillStyle = silver(ctx, 120, 470);
  const txt = v >= 12.45 ? '12.5' : v.toFixed(1); ctx.fillText(txt, 120, 560);
  ctx.font = BD(56, 700); ctx.fillStyle = '#fff'; ctx.fillText('years', 128, 650); disc(ctx, 128 + ctx.measureText('years').width + 14, 640, 8, ACC);
  ctx.globalAlpha = 1;
}

// --- MG-22 scribble rays round his head on "think at a higher level"
function rays(ctx, t, d) {
  const a = 1 - prog(t, d - .2, d), cx = 1012, cy = 318; ctx.globalAlpha = a;
  for (let i = 0; i < 9; i++) { const ang = (200 + i * 17.5) * Math.PI / 180, p = prog(t, .05 + .04 * i, .14 + .04 * i);
    drawOn(ctx, [[cx + 235 * Math.cos(ang), cy + 235 * Math.sin(ang)], [cx + 310 * Math.cos(ang), cy + 310 * Math.sin(ang)]], p, '#ffd60a', 11); }
  [[700, 200, 26, .45], [1330, 230, 30, .55], [760, 470, 20, .65]].forEach(([x, y, r, t0]) => drawOn(ctx, star(x, y, r, .3), prog(t, t0, t0 + .12), '#fff', 6));
  ctx.globalAlpha = 1;
}

// --- captions: 1 to 3 words, the word being said turns red
function captions(ctx, t) {
  const C = DATA.chunks;
  for (let i = 0; i < C.length; i++) {
    const c = C[i], s = c[0][0] - .04, e = Math.min(c[c.length - 1][1] + .3, i + 1 < C.length ? C[i + 1][0][0] - .04 : 1e9);
    if (t < s || t >= e) continue;
    ctx.font = BD(78); ctx.textBaseline = 'alphabetic';
    const words = c.map(w => w[2]), sp = ctx.measureText(' ').width, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    const k = 1 + .08 * (1 - eo(prog(t, s, s + .1)));
    ctx.save(); ctx.translate(960, 940); ctx.scale(k, k); ctx.translate(-960, -940);
    let x = 960 - tot / 2;
    c.forEach((w, j) => { const on = t >= w[0] - .03, cur = on && t < w[1] + .02, em = DATA.ev.emph.includes(w[2].toLowerCase().replace(/[.,!]/g, ''));
      ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.strokeText(w[2], x, 960);
      ctx.fillStyle = (cur || (on && em)) ? ACC : on ? '#fff' : 'rgba(255,255,255,.55)'; ctx.fillText(w[2], x, 960); x += ws[j] + sp; });
    ctx.restore();
  }
}

function OV(ctx, t) {
  const ev = DATA.ev;
  if (t >= ev.lower[0] && t < ev.lower[1]) lowerThird(ctx, t - ev.lower[0], ev.lower[1] - ev.lower[0]);
  if (t >= ev.count[0] && t < ev.count[1] + .25) counter(ctx, t - ev.count[0], ev.count[1] + .25 - ev.count[0]);
  if (t >= ev.rays[0] && t < ev.rays[1]) rays(ctx, t - ev.rays[0], ev.rays[1] - ev.rays[0]);
  if (t >= ev.card[0] && t < ev.card[1]) [['s3', 0, 1510, 640, -3], ['s2', .28, 1640, 470, 5], ['s1', .56, 1490, 300, -4]].forEach(([k, dt, x, y, r]) => {
    const tt = t - ev.card[0] - dt; if (tt >= 0) photoCard(ctx, tt, ev.card[1] - ev.card[0] - dt, IMG[k], '', x, y, r, .72); });
  captions(ctx, t);
  if (inC('embrace', t)) gEmbrace(ctx, t - CUT.embrace[0]);
  if (inC('timeline', t)) { const T = {}; for (const k in ev.tl) T[k] = ev.tl[k] - CUT.timeline[0]; gTimeline(ctx, t - CUT.timeline[0], T); ctx.globalAlpha = 1; }
  if (inC('headline', t)) gHeadline(ctx, t - CUT.headline[0], t);
  if (inC('endcard', t)) { ctx.font = BD(260); const FE = 260 * 1034 / ctx.measureText('Think higher').width; gEnd(ctx, t - CUT.endcard[0], FE); }
}
