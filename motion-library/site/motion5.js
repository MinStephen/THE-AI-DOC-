// Batch 5 (MG-26 to MG-39): moves from two X posts.
//   MG-26 to MG-33: a 73-second documentary reel by Whysaksham (the post says it got 965K views).
//   MG-34 to MG-39: a fintech app ad shared by gvofeyii as "peak motion design".
// Only the motion is copied. People, film stills, brand names, logos and tickers are replaced by
// placeholders and neutral words, so swap in your own picture and copy.
// Needs motion.js, motion2.js, motion3.js and motion4.js.

const OR = '#E5401A';                 // the ad's orange
// ---------- shared helpers for this batch ----------
// film grain that changes every frame (25 fps like the source)
function grain(ctx, t, a = .06, n = 900) {
  const f = Math.floor(t * 25) * 977; ctx.save();
  for (let i = 0; i < n; i++) { const v = hash(i + f); ctx.fillStyle = v > .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.4})`; ctx.fillRect(hash(i * 3 + f) * W, hash(i * 7 + f + 1) * H, 2 + 3 * hash(i + 5 + f), 2 + 3 * hash(i + 9 + f)); }
  ctx.restore();
}
// off-white paper with soft fibres
function paper(ctx, tint = '#ecebe6') {
  fill(ctx, tint); ctx.save();
  for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(0,0,0,${.018 + .03 * hash(i + 3)})`; ctx.fillRect(hash(i) * W, hash(i + 77) * H, 2 + 40 * hash(i + 11), 1.5); }
  const g = ctx.createRadialGradient(960, 540, 300, 960, 540, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function vignette(ctx, a = .6) { const g = ctx.createRadialGradient(960, 540, 350, 960, 540, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
// text that sharpens in: p 0..1, max blur in px, slides dx px from the right
function blurIn(ctx, p, maxB, f, dx = 0, dy = 0) {
  if (p <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(p * 1.6); const e = sft(p);
  if (e < .99) ctx.filter = `blur(${(maxB * (1 - e)).toFixed(1)}px)`; ctx.translate(dx * (1 - e), dy * (1 - e)); f(); ctx.restore();
}
// text in Inter at size F, squeezed horizontally by k (the source fonts are narrower), left x, middle y
function sq(ctx, s, x, y, F, wt, col, k = 1, al = 'left') {
  ctx.save(); ctx.font = IN(F, wt); const w = ctx.measureText(s).width * k; const x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
  ctx.translate(x0, y); ctx.scale(k, 1); ctx.fillStyle = col; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 0); ctx.restore(); return w;
}
const sqW = (ctx, s, F, wt, k = 1) => { ctx.font = IN(F, wt); return ctx.measureText(s).width * k; };
// white pointing hand with a black outline; fingertip at (x, y)
function hand(ctx, x, y, s = 1, press = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 - .1 * press), s * (1 - .1 * press));
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  ctx.beginPath();
  ctx.roundRect(-14, 0, 28, 92, 14);                 // index finger
  ctx.roundRect(10, 52, 26, 62, 13); ctx.roundRect(32, 60, 25, 58, 12); ctx.roundRect(53, 70, 22, 52, 11);   // other fingers
  ctx.roundRect(-14, 70, 89, 92, 30);                // palm
  ctx.moveTo(-14, 118); ctx.quadraticCurveTo(-58, 84, -46, 72); ctx.quadraticCurveTo(-34, 64, -10, 98);      // thumb
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#111'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(-8, 74, 78, 50); ctx.fillRect(14, 90, 58, 40);   // hide inner seams
  ctx.strokeStyle = '#111'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const [a, b] of [[23, 62], [44, 70], [64, 78]]) { ctx.beginPath(); ctx.moveTo(a, b + 8); ctx.lineTo(a, b + 34); ctx.stroke(); }
  ctx.restore();
}
// TV colour bars, sliced and shifted (the glitch frames between shots)
function bars(ctx, t, k = 1) {
  const cols = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
  const f = Math.floor(t * 25), bw = W / 7;
  for (let s = 0; s < 18; s++) {
    const y0 = s * 60, off = (hash(s * 13 + f) - .5) * 260 * k * (hash(s + f * 7) > .6 ? 1 : .15);
    for (let i = -1; i < 8; i++) { ctx.fillStyle = cols[((i % 7) + 7) % 7]; ctx.fillRect(i * bw + off, y0, bw + 1, 61); }
  }
  ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
}
// a line of words that build one by one; the line stays centred as it grows
// words: [[text, t0, colour]]; gap is the space between words
function buildLine(ctx, words, t, cx, y, F, wt = 700, gap = .26, k = 1) {
  ctx.font = IN(F, wt); const ws = words.map(w => ctx.measureText(w[0]).width * k), sp = F * gap;
  const total = n => ws.slice(0, n).reduce((a, b) => a + b, 0) + sp * Math.max(0, n - 1);
  let n = 0; while (n < words.length && t >= words[n][1]) n++; if (!n) return;
  const p = sft(at(t, words[n - 1][1], .3)), left = lerp(cx - total(Math.max(1, n - 1)) / 2, cx - total(n) / 2, n > 1 ? p : 1);
  let x = left;
  for (let i = 0; i < n; i++) { const xi = x; blurIn(ctx, at(t, words[i][1], .22), 14, () => sq(ctx, words[i][0], xi, y, F, wt, words[i][2], k), 50); x += ws[i] + sp; }
}

// ---------- MG-26 to MG-33: the documentary reel ----------

// a ribbon that waves along A->B with words running along it
function ribbon(ctx, A, B, th, amp, txt, F, scroll, col = '#c8102e', tcol = '#fff') {
  const N = 48, dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const P = s => { const w = amp * Math.sin(s * 7.5 + 1); return [A[0] + dx * s + nx * w, A[1] + dy * s + ny * w]; };
  const ang = s => { const a = P(s - .002), b = P(s + .002); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  ctx.beginPath();
  for (let i = 0; i <= N; i++) { const s = i / N, p = P(s), a = ang(s); ctx.lineTo(p[0] - Math.sin(a) * th / 2, p[1] + Math.cos(a) * th / 2); }
  for (let i = N; i >= 0; i--) { const s = i / N, p = P(s), a = ang(s); ctx.lineTo(p[0] + Math.sin(a) * th / 2, p[1] - Math.cos(a) * th / 2); }
  ctx.fillStyle = col; ctx.fill();
  ctx.save(); ctx.clip(); ctx.font = IN(F, 700); ctx.fillStyle = tcol; ctx.textBaseline = 'middle';
  const rep = (txt + '  ').repeat(12); let d = -(scroll % (ctx.measureText(txt + '  ').width * .72));
  for (const ch of rep) { const cw = ctx.measureText(ch).width * .72; const s = (d + cw / 2) / L; if (s > 1.05) break;
    if (s > -.05) { const p = P(s), a = ang(s); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a); ctx.scale(.72, 1); ctx.fillText(ch, -cw / .72 / 2, 4); ctx.restore(); } d += cw; }
  ctx.restore();
}
// grey cut-out silhouette standing in for the person (head at 1100, 450)
function silhouette(ctx) {
  const g = ctx.createLinearGradient(800, 250, 1400, 1080); g.addColorStop(0, '#4a4642'); g.addColorStop(1, '#1d1b1a'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(640, 1080); ctx.bezierCurveTo(680, 820, 860, 760, 1030, 720); ctx.lineTo(1040, 620); ctx.lineTo(1160, 620); ctx.lineTo(1170, 720);
  ctx.bezierCurveTo(1340, 760, 1520, 820, 1560, 1080); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1100, 450, 150, 192, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,220,.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(1100, 450, 150, 192, 0, -1.9, -.2); ctx.stroke();
  ctx.font = IN(22, 600); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.textAlign = 'center'; ctx.fillText('Your cut-out photo here', 1100, 980); ctx.textAlign = 'left';
}
// 26. Name card: red ribbons of text wave behind a cut-out, the name stamps in, then the camera tilts in
G.namebands = (ctx, t) => {
  ctx.save();
  const s0 = 1 + .12 * (1 - sft(at(t, 0, .17))), push = qio(at(t, 1.33, .45)), dive = at(t, 1.75, .4) ** 2;
  zoomAt(ctx, s0, 960, 540);
  const z = (1 + .4 * push) * (1 + 3.2 * dive);
  ctx.translate(1100 - 60 * push, 450 + 40 * push + 120 * dive); ctx.rotate(-.175 * push); ctx.scale(z, z); ctx.translate(-1100, -450);
  const b = 14 * (1 - sft(at(t, 0, .17))) + 4 * push + 14 * dive; if (b > .3) ctx.filter = `blur(${b.toFixed(1)}px)`;
  fill(ctx, '#141110'); for (let i = 0; i < 70; i++) disc(ctx, hash(i) * W, hash(i + 40) * H, 30 + 120 * hash(i + 9), `rgba(${i % 2 ? '60,50,44' : '8,6,6'},.25)`);
  ribbon(ctx, [-150, 300], [1500, -60], 420, 40, "HIS NAME'S", 330, 220 * t);
  ribbon(ctx, [380, 1290], [2150, 760], 360, 34, 'HIS NAME', 300, 260 * t + 200);
  silhouette(ctx);
  const p = at(t, .5, .17);
  if (p > 0) { ctx.save(); const e = sft(p); ctx.globalAlpha = clamp(p * 2); zoomAt(ctx, 1.3 - .3 * e, 560, 715);
    if (e < .99 && b < .3) ctx.filter = `blur(${(10 * (1 - e)).toFixed(1)}px)`;
    textW(ctx, 'YOUR', 350, 700, 220, 420, '#f4f1ea'); textW(ctx, 'NAME', 350, 890, 220, 420, '#f4f1ea'); ctx.restore(); }
  ctx.restore();
  vignette(ctx, .55); grain(ctx, t, .05);
};

// one rolodex card with a condensed year on it
function rolo(ctx, year, i, darken = 0) {
  const g = ctx.createLinearGradient(0, 90, 0, 990); g.addColorStop(0, '#f1efe9'); g.addColorStop(1, '#d9d6cf');
  const tx = i % 2 ? 1380 : 360; rr(ctx, tx, 40, 190, 80, 16); ctx.fillStyle = '#e6e3dc'; ctx.fill();
  ctx.font = IN(40, 700); ctx.fillStyle = '#333'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1).padStart(2, '0'), tx + 95, 78); ctx.textAlign = 'left';
  rr(ctx, 155, 90, 1610, 900, 34); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 3; for (let y = 200; y < 950; y += 70) { ctx.beginPath(); ctx.moveTo(220, y); ctx.lineTo(1700, y); ctx.stroke(); }
  ctx.textBaseline = 'alphabetic'; textW(ctx, year, 530, 665, 536, 860, '#111');
  if (darken > 0) { rr(ctx, 155, 90, 1610, 900, 34); ctx.fillStyle = `rgba(0,0,0,${darken})`; ctx.fill(); }
}
// 27. Year flip: a rolodex flicks through the years, cuts in close, then speeds up again
G.yearflip = (ctx, t) => {
  if (t < .07) { broll(ctx); return; }
  const Y = [[.07, '1997'], [.16, '1999'], [.25, '2001'], [.375, '2003'], [.5, '2004'], [1.375, '2005'], [1.625, '2006'], [1.75, '2007']];
  let k = 0; while (k + 1 < Y.length && t >= Y[k + 1][0]) k++;
  ctx.save();
  const close = t >= .56 && t < 1.375, d = t - .56;
  if (close) { const s = 1.44 + .03 * d, cx = 1076 - 118 * d; ctx.translate(cx - s * 960, 440 - s * 470); ctx.scale(s, s); }
  if (t > 1.72) ctx.filter = `blur(${(10 * clamp((t - 1.72) / .1)).toFixed(1)}px)`;
  const g = ctx.createRadialGradient(960, 500, 100, 960, 540, 1200); g.addColorStop(0, '#7a7a78'); g.addColorStop(1, '#2c2c2b'); fill(ctx, g);
  ctx.fillStyle = '#9a9a98'; for (const x of [830, 1100]) { const m = ctx.createLinearGradient(x - 22, 0, x + 22, 0); m.addColorStop(0, '#5a5a5a'); m.addColorStop(.5, '#d8d8d8'); m.addColorStop(1, '#4a4a4a'); ctx.fillStyle = m; ctx.fillRect(x - 22, 900, 44, 260); }
  const u = at(t, Y[k][0], .1);
  rolo(ctx, Y[k][1], k);
  if (k > 0 && u < 1) {        // the old card folds down over its hinge
    ctx.save(); ctx.translate(0, 990); ctx.scale(1, 1 - qio(u)); ctx.translate(0, -990); rolo(ctx, Y[k - 1][1], k - 1, .35 * u); ctx.restore();
  }
  ctx.restore(); vignette(ctx, .55); grain(ctx, t, .07);
};

// rows of a calendar drum; v is the (fractional) index at the window
function drumCol(ctx, items, v, x, F) {
  ctx.save(); ctx.beginPath(); ctx.rect(255, 280, 1435, 550); ctx.clip();
  for (let i = Math.floor(v) - 3; i <= Math.ceil(v) + 3; i++) { const d = i - v, y = 545 + d * 150; if (Math.abs(d) > 2.4) continue;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, Math.cos(d * .5)); ctx.globalAlpha = clamp(1 - Math.abs(d) * .38);
    ctx.font = IN(F, 700); ctx.fillStyle = '#efefef'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(items[((i % items.length) + items.length) % items.length], 0, 0); ctx.restore(); }
  ctx.restore();
}
function drum(ctx, t) {
  fill(ctx, '#0e0e0e');
  [['DAY', 525], ['MONTH', 955], ['DATE', 1380]].forEach(([s, x]) => say(ctx, s, x, 200, 46, 600, '#8d8d8d', 'center'));
  rr(ctx, 255, 280, 1435, 550, 40); ctx.fillStyle = '#1a1a1a'; ctx.fill();
  ctx.fillStyle = '#262626'; ctx.fillRect(255, 465, 1435, 160);
  const M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], Dn = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const v = stepv(t, [[0, 2], [.3, 3], [.38, 4], [.58, 5]], .1, sft);
  drumCol(ctx, Dn, v * 1.7, 525, 120); drumCol(ctx, M, v, 955, 120); drumCol(ctx, Array.from({ length: 31 }, (_, i) => String(i + 1)), 10 + v * 3, 1380, 120);
  const g = ctx.createLinearGradient(0, 280, 0, 830); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.33, 'rgba(0,0,0,0)'); g.addColorStop(.67, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.85)');
  rr(ctx, 255, 280, 1435, 550, 40); ctx.fillStyle = g; ctx.fill();
}
// 28. Date drum: a number lands, the shot glitches, and a calendar drum rolls the months on
G.datedrum = (ctx, t) => {
  if (t < .133) { broll(ctx); return; }
  if (t >= .2 && t < .233) { bars(ctx, t, 1); return; }
  if (t < .333) {   // RGB streak: the drum smeared sideways with colour fringes
    ctx.save(); ctx.filter = 'blur(14px)'; drum(ctx, t); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const f = Math.floor(t * 25);
    for (let i = 0; i < 26; i++) { const y = 260 + hash(i + f) * 600, h = 6 + 30 * hash(i * 3 + f); ctx.fillStyle = ['rgba(255,60,60,.35)', 'rgba(60,255,120,.3)', 'rgba(80,120,255,.35)'][i % 3]; ctx.fillRect(hash(i * 5 + f) * 600, y, 900 + 600 * hash(i + 7), h); }
    ctx.restore();
  } else drum(ctx, t);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 40; ctx.textBaseline = 'alphabetic';
  textW(ctx, '6', 510, 830, 578, 250, '#fff');
  blurIn(ctx, at(t, .38, .08), 10, () => textW(ctx, 'months', 790, 845, 175, 420, '#fff')); ctx.restore();
  grain(ctx, t, .04);
};

// blurred placeholder photo strip (stands in for a house photo)
function photoStrip(ctx, x, y, w, h, seed = 0) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.filter = 'blur(18px)';
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9fb3c4'); g.addColorStop(.55, '#b9b0a2'); g.addColorStop(1, '#5c5246'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 8; i++) { ctx.fillStyle = ['#7b5b45', '#e6e0d6', '#3d3a36', '#a98f74'][(i + seed) % 4]; ctx.fillRect(x + hash(i + seed) * w * .8, y + h * (.35 + .4 * hash(i + 9 + seed)), w * (.15 + .3 * hash(i + 3)), h * .25); }
  ctx.filter = 'none'; ctx.font = IN(22, 600); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillText('Your photo', x + 24, y + h - 30);
  ctx.restore();
}
// 29. Staircase words: each word steps down and right while a thin red line draws through them
G.stairwords = (ctx, t) => {
  ctx.save(); zoomAt(ctx, 1 + .06 * t / 1.2, 1000, 600);
  paper(ctx); photoStrip(ctx, 0, 0, 400, 1080);
  ctx.save(); ctx.filter = 'blur(16px)'; ctx.globalAlpha = .85; ctx.font = IN(430, 700); ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.fillText('PRICES', 1060, 1240); ctx.restore();
  const pts = [[395, 384], [693, 656], [931, 680], [1094, 770], [1272, 948]];
  const lp = at(t, .083, .17);
  if (lp > 0) { ctx.save(); if (t > .667) { ctx.setLineDash([22, 16]); ctx.lineDashOffset = -(t - .667) * 90; } drawOn(ctx, pts, lp, '#d0201f', 4); ctx.restore(); }
  [['would', 530, 388, .083], ['never', 740, 530, .167], ['come', 1052, 640, .417], ['down', 1230, 800, .583]].forEach(([w, x, y, t0]) =>
    blurIn(ctx, at(t, t0, .1), 16, () => say(ctx, w, x, y, 110, 600, '#111')));
  ctx.restore(); grain(ctx, t, .035);
};

// a cut-out line of text on the paper: grey strip, words cut at the edges, light-blue highlight sweeping over the phrase
// parts: [[text, highlighted?]], font as a CSS font string
function clip(ctx, x, y, w, h, parts, hl, font) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = 'rgba(200,200,196,.55)'; ctx.fillRect(x, y, w, h);
  ctx.font = font; ctx.textBaseline = 'middle'; let cx = x - 40;
  for (const [s, mark] of parts) { const tw = ctx.measureText(s).width;
    if (mark && hl > 0) { ctx.fillStyle = 'rgba(120,185,255,.6)'; ctx.fillRect(cx - 6, y + 8, (tw + 12) * clamp(hl), h - 16); }
    ctx.fillStyle = '#1a1a1a'; ctx.fillText(s, cx, y + h / 2 + 2); cx += tw; }
  ctx.restore();
}
// a close-up of a printed page: big lines of text, one phrase highlighted, soft focus at top and bottom
function docPage(ctx, t, t0, v) {
  ctx.save(); zoomAt(ctx, 1.02 + .05 * (t - t0), 700, 500); paper(ctx, '#e9e8e3');
  const L = v ? [['with plenty of cash on hand.', 0, 400, 200], ['But a |rock-solid balance sheet| isn’t everything.', 1, 700, 488], ['To be a strong company, we believe', 0, 400, 668], ['you also need steady earnings and margins.', 0, 400, 836]]
    : [['than what is shown here.', 0, 400, 228], ['We need a |rock-solid balance sheet| so we can', 1, 700, 488], ['keep doing our job, whatever', 0, 700, 636], ['the market does next.', 0, 700, 780]];
  for (const [s, mark, wt, y] of L) { const serif = wt === 400, F = 100; ctx.save(); const off = Math.abs(y - 488);
    if (off > 200) ctx.filter = `blur(${((off - 200) / 60).toFixed(1)}px)`;
    ctx.font = serif ? `400 ${F}px Georgia, serif` : IN(F - 4, 700); ctx.textBaseline = 'middle'; let x = 108;
    s.split('|').forEach((seg, k) => { const tw = ctx.measureText(seg).width;
      if (k === 1 && mark) { ctx.fillStyle = 'rgba(120,185,255,.6)'; ctx.fillRect(x - 6, y - F * .6, (tw + 12) * sft(at(t, t0 + .03, .15)), F * 1.18); }
      ctx.fillStyle = serif ? '#2a2a2a' : '#151515'; ctx.fillText(seg, x, y); x += tw; });
    ctx.restore(); }
  ctx.restore();
}
// 30. Word to highlighted quote: small words tick on, the key word jumps big and a highlighted clipping appears
G.highlight = (ctx, t) => {
  if (t >= 1.5) { docPage(ctx, t, t < 1.83 ? 1.5 : 1.83, t >= 1.83); grain(ctx, t, .03); return; }
  paper(ctx);
  if (t < .833) {
    [['building', 465, 0], ['what', 810, .333], ['he', 1030, .5], ['called', 1130, .667]].forEach(([w, x, t0]) => blurIn(ctx, at(t, t0, .1), 12, () => say(ctx, w, x, 512, 64, 600, '#141414')));
  } else {
    say(ctx, 'called', 165, 485, 124, 600, '#141414');
    if (t < 1) clip(ctx, 600, 432, 1000, 124, [['ur ', 0], ['rock-solid balance sheet', 1], [', including', 0]], at(t, .86, .12), '400 84px Georgia, serif');
    else if (t < 1.333) clip(ctx, 600, 432, 1120, 118, [['ys kept a ', 0], ['rock-solid balance sheet', 1], [' and', 0]], at(t, 1.03, .14), 'italic 400 80px Georgia, serif');
    else clip(ctx, 530, 420, 1040, 130, [['ur ', 0], ['Rock-Solid Balance Sheet', 1]], at(t, 1.35, .1), IN(84, 700));
  }
  grain(ctx, t, .03);
};

// black label box with white text and a soft dark outline (x, y = box top-left)
function label(ctx, s, x, y, h, F) {
  ctx.font = IN(F, 600); const w = ctx.measureText(s).width + h * 1.05;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 34; ctx.fillStyle = '#0b0b0b'; ctx.fillRect(x, y, w, h); ctx.restore();
  say(ctx, s, x + h * .525, y + h / 2 + 2, F, 600, '#fff'); return w;
}
// 31. Label stack: a word label snaps on over the shot, a whip zoom, and a second label stacks under it
G.labelstack = (ctx, t) => {
  ctx.save();
  const z = qio(at(t, .5, .1)), dr = Math.max(0, t - .6), s = lerp(1, 1.38, z) * (1 + .025 * dr);
  ctx.translate(lerp(0, -954, z) - 12 * dr, lerp(0, -205, z) - 14 * dr); ctx.scale(s, s);
  const wb = 30 * (1 - sft(at(t, 0, .1))) + 22 * Math.sin(Math.PI * at(t, .5, .1)); if (wb > .3) ctx.filter = `blur(${wb.toFixed(1)}px)`;
  ctx.translate(160 * (1 - sft(at(t, 0, .1))), 0);
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#5a3e2c'); g.addColorStop(1, '#24170f'); fill(ctx, g);
  for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(0,0,0,${.08 + .1 * hash(i)})`; ctx.fillRect(-200, i * 50 + 20 * hash(i + 3), 2400, 6 + 10 * hash(i + 6)); }
  ctx.save(); ctx.translate(1180, 620); ctx.rotate(.14); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 50; ctx.fillStyle = '#9b1c1c'; ctx.fillRect(-520, -330, 1040, 660);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = '#7c1414'; ctx.fillRect(-520, -330, 70, 660); ctx.restore();
  ctx.font = IN(22, 600); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillText('Your B-roll here', 1700, 1044);
  const p1 = at(t, .03, .1); if (p1 > 0) pop(ctx, 1290, 558, 1.18 - .18 * spr(p1), () => { ctx.globalAlpha = clamp(p1 * 3); label(ctx, 'Boring', 1160, 507, 103, 64); });
  const p2 = at(t, .7, .12); if (p2 > 0) pop(ctx, 1465, 679, 1.18 - .18 * spr(p2), () => { ctx.globalAlpha = clamp(p2 * 3); label(ctx, 'Conservative', 1206, 630, 98, 62); });
  ctx.restore(); vignette(ctx, .45); grain(ctx, t, .04);
};

// grey photo cut-outs scattered on the paper
function clippings(ctx) {
  [[60, 80, 360, 250, -.06], [1500, 40, 380, 260, .05], [40, 760, 330, 240, .04], [1540, 780, 340, 230, -.05], [820, 900, 300, 170, .03]].forEach(([x, y, w, h, r], i) => {
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(r); ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 16;
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#bdbdbd'); g.addColorStop(1, '#5d5d5d'); ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.shadowColor = 'transparent'; for (let k = 0; k < 6; k++) { ctx.fillStyle = `rgba(30,30,30,${.2 + .3 * hash(k + i * 9)})`; ctx.fillRect(-w / 2 + hash(k + i) * w * .7, -h / 2 + h * (.3 + .5 * hash(k + 4 + i)), w * .25, h * .3); }
    ctx.restore(); });
}
// 32. Tracking-in word with an RGB glitch out
G.rgbword = (ctx, t) => {
  if (t >= .75) { bars(ctx, t, 1); return; }
  paper(ctx); clippings(ctx);
  if (t >= .083) {
    ctx.font = IN(426, 700); const L = [...'BANK'], ws = L.map(c => ctx.measureText(c).width), k = 940 / ws.reduce((a, b) => a + b, 0);
    const tr = lerp(98, 20, sft(at(t, .083, .25))), tot = 940 + 3 * tr;
    const draw = (col, dx) => { let x = 990 - tot / 2 + dx; L.forEach((c, i) => { ctx.save(); ctx.translate(x, 580); ctx.scale(k, 1); ctx.fillStyle = col; ctx.textBaseline = 'alphabetic'; ctx.fillText(c, 0, 0); ctx.restore(); x += ws[i] * k + tr; }); };
    ctx.save(); ctx.globalAlpha = clamp((t - .083) / .05);
    if (t > .67 && t < .75) { ctx.globalCompositeOperation = 'multiply'; draw('#ff2a2a', -16); draw('#00d5ff', 16); }
    draw('#111', 0); ctx.restore();
    const n = Math.floor(clamp((t - .3) / .25) * 13), sub = 'that had been'.slice(0, n);
    if (t > .3) { const w = sq(ctx, sub, 550, 645, 78, 600, '#222', .82); if (Math.floor(t * 6) % 2 === 0 || n < 13) { ctx.fillStyle = '#222'; ctx.fillRect(556 + w, 612, 5, 66); } }
  }
  grain(ctx, t, .03);
};

// glowing monospaced caption, typed: shows the first n characters
function glowType(ctx, s, n, x, y, F, a = 1) {
  if (n <= 0 || a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.font = MN(F, 400); ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
  ctx.shadowColor = 'rgba(255,255,255,.75)'; ctx.shadowBlur = F * .3; ctx.fillText(s.slice(0, n), x, y); ctx.restore();
}
// 33. Typed captions that collect in the corners as the story moves on
G.typecursor = (ctx, t) => {
  broll(ctx, '#2a2a2a'); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H);
  const A = 'Either went under', B = 'Got bailed out', C = 'Looking for a buyer';
  const spread = qio(at(t, 1.95, .25)), glitch = t > .8 && t < 1;
  const typed = (s, t0, d) => Math.round(clamp((t - t0) / d) * s.length);
  if (t < 1) { ctx.save(); if (glitch) { const f = Math.floor(t * 25); ctx.translate((hash(f) - .5) * 120, 0); ctx.filter = 'blur(6px)'; ctx.globalAlpha = 1 - at(t, .8, .2); }
    glowType(ctx, A, typed(A, .35, .2), 260, 520, 126); ctx.restore(); }
  if (t >= 1.95) glowType(ctx, A, A.length, lerp(560, 188, spread), lerp(470, 184, spread), lerp(70, 28, spread), spread);
  if (t >= 1.2) glowType(ctx, B, typed(B, 1.15, .2), lerp(530, 1532, spread), lerp(477, 184, spread), lerp(90, 28, spread));
  if (t >= 2.2) glowType(ctx, C, typed(C, 2.2, .25), 436, 848, 95);
  const [cx, cy] = glide(t, [[0, 740, 840], [1.2, 740, 840], [1.5, 640, 700], [2.0, 640, 700], [2.4, 900, 718]]);
  cursor(ctx, cx, cy, 3, '#f2f2f2');
  grain(ctx, t, .04);
};

// ---------- MG-34 to MG-39: the app ad ----------

// dark notification card: round avatar, title, "now", two lines of detail
function notif(ctx, x, y, w, h, title, l1, l2, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  panel(ctx, x, y, w, h, 26, '#1a1a1a', true);
  const cy = y + h / 2; disc(ctx, x + 70, cy, 40, '#6b6b6b'); disc(ctx, x + 70, cy - 10, 14, '#bdbdbd'); ctx.fillStyle = '#bdbdbd'; ctx.beginPath(); ctx.ellipse(x + 70, cy + 22, 24, 14, 0, Math.PI, 0); ctx.fill();
  disc(ctx, x + 100, cy + 28, 13, OR);
  say(ctx, title, x + 140, y + 46, 38, 600, '#f2f2f2'); say(ctx, 'now', x + w - 34, y + 42, 26, 400, '#8a8a8a', 'right');
  say(ctx, l1, x + 140, y + 92, 28, 400, '#cfcfcf'); say(ctx, l2, x + 140, y + 128, 28, 400, '#cfcfcf');
  ctx.restore();
}
// 34. Word slot: the middle word blurs away and a payment notification drops into its place
G.slotword = (ctx, t) => {
  fill(ctx, '#050505'); ctx.save();
  const z = qio(at(t, 1.5, .45)), s = lerp(1, 1.84, z); ctx.translate(lerp(0, -946, z), lerp(0, -778, z)); ctx.scale(s, s);
  const F = 100 * 1312 / sqW(ctx, 'You earned it', 100, 700), sp = sqW(ctx, ' ', F, 700), wY = sqW(ctx, 'You', F, 700), wE = sqW(ctx, 'earned', F, 700);
  const open = sft(at(t, .45, .2));
  say(ctx, 'You', lerp(313, 176, open), 545, F, 700, '#fff');
  say(ctx, 'it', lerp(313 + wY + sp + wE + sp, 1560, open), 545, F, 700, OR);
  const out = at(t, .38, .14);
  if (out < 1) { ctx.save(); ctx.globalAlpha = 1 - out; if (out > 0) ctx.filter = `blur(${(16 * out).toFixed(1)}px)`; say(ctx, 'earned', 313 + wY + sp, 545 - 160 * qio(out), F, 700, OR); ctx.restore(); }
  // the stack: each new card lands under the last and the stack re-centres on the line
  const C = [[.45, 'New Payment: $79.99', 'New customer • Customer A bought', 'a portable water filter'], [1.2, 'New Payment: $100.00', 'New customer • Customer B bought', 'a mystery box'], [1.5, 'New Payment: $199.99', 'New customer • Customer C bought', 'holiday lighting']];
  const H = 170, G2 = 14, n = C.reduce((a, c, i) => a + (i ? sft(at(t, c[0], .3)) : 0), 1), top = 545 - (n * H + (n - 1) * G2) / 2;
  C.forEach(([t0, ti, l1, l2], i) => { const a = at(t, t0, .22); if (a <= 0) return; const yy = top + i * (H + G2);
    blurIn(ctx, a, 14, () => notif(ctx, 584, yy, 904, H, ti, l1, l2), 0, i ? 80 : 140); });
  ctx.restore();
};

// 35. Balance counter that tilts back into a growing chart line
G.tiltbalance = (ctx, t) => {
  fill(ctx, '#0b0b0c');
  if (t >= 2.33 && t < 2.5) { fill(ctx, '#f6f6f6'); return; }
  if (t >= 2.5) {     // "Now you can" on a tilted plane, letters growing to the right
    const str = 'Now you can', p = sft(at(t, 2.5, .4)); ctx.save(); ctx.font = IN(210, 700); let x = 300 + 16 * p;
    [...str].forEach((ch, i) => { const u = i / (str.length - 1), sc = lerp(.8, 1.45 + .2 * p, u * u), cw = ctx.measureText(ch).width * sc * .68;
      ctx.save(); ctx.translate(x, lerp(690, 640, u)); ctx.transform(.68 * sc, -.13 * sc, 0, sc, 0, 0); ctx.fillStyle = '#f2f2f2'; ctx.textBaseline = 'alphabetic'; ctx.fillText(ch, 0, 0); ctx.restore(); x += cw; });
    ctx.restore(); return;
  }
  const V = [[0, 831], [.2, 1200.67], [.4, 2094.65], [.6, 3313.53], [.8, 4734.76], [1, 6260.32], [1.2, 7778.91], [1.4, 9079.89], [1.6, 9465]];
  const v = kf(V, t), str = '$ ' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const K = [[0, 234, 435, 1.15, 1.15, 0], [.2, 234, 348, 1, 1, 0], [.4, 231, 315, 1, 1, 0], [.8, 240, 300, 1, 1, 0], [1, 450, 375, .61, .61, 0], [1.2, 435, 375, .6, .6, 0], [1.35, 400, 375, .56, .62, -.04], [1.55, 243, 362, .36, .8, -.2], [1.65, 240, 370, .33, .79, -.2]];
  const g = i => kfE(K.map(r => [r[0], r[i]]), t), x0 = g(1), y0 = g(2), sx = g(3), sy = g(4), sk = g(5);
  const b = 14 * (1 - sft(at(t, 0, .2))) + 8 * Math.sin(Math.PI * at(t, 1.28, .3));
  ctx.save(); if (b > .3) ctx.filter = `blur(${b.toFixed(1)}px)`; ctx.globalAlpha = clamp(t / .1 + .3);
  ctx.translate(x0, y0); ctx.transform(sx, sk * sx, 0, sy, 0, 0);
  sq(ctx, 'Total Balance', 0, 0, 110, 600, '#f4f4f4', .9);
  ctx.font = IN(330, 700); const k = 1515 / ctx.measureText('$ 2,094.65').width; ctx.save(); ctx.translate(-20, 351); ctx.scale(k, 1); ctx.fillStyle = '#fafafa'; ctx.textBaseline = 'alphabetic'; ctx.fillText(str, 0, 0); ctx.restore();
  say(ctx, 'Today', 0, 489, 118, 400, '#8a8a8a');
  ctx.restore();
  if (t >= 1.15) {   // chart line grows from the number with a glowing tip
    const P = [[858, 624], [939, 618], [1038, 546], [1134, 564], [1239, 522], [1329, 507], [1428, 498]], f = eio(at(t, 1.3, 1));
    ctx.save(); ctx.shadowColor = '#3b6fff'; ctx.shadowBlur = 20; drawOn(ctx, P, f, '#2f5bd3', 12);
    let L = 0; const seg = []; for (let i = 1; i < P.length; i++) { seg.push(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); L += seg[i - 1]; }
    let left = L * f, tip = P[0]; for (let i = 1; i < P.length; i++) { if (left <= seg[i - 1]) { const u = left / seg[i - 1]; tip = [lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)]; break; } left -= seg[i - 1]; tip = P[i]; }
    if (t < 1.3) tip = [1539, 618];
    disc(ctx, tip[0], tip[1], 13 + 11 * sft(at(t, 1.15, .4)), '#3b6fff'); ctx.restore();
  }
};

// small line icons for the menu (home, bolt, chat, handshake, share), centred on (x, y), size s
function icon(ctx, kind, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = 9; ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath();
  if (kind === 'home') { ctx.moveTo(-40, -6); ctx.lineTo(0, -44); ctx.lineTo(40, -6); ctx.lineTo(40, 44); ctx.lineTo(12, 44); ctx.lineTo(12, 14); ctx.lineTo(-12, 14); ctx.lineTo(-12, 44); ctx.lineTo(-40, 44); ctx.closePath(); ctx.fill(); }
  else if (kind === 'bolt') { ctx.moveTo(10, -48); ctx.lineTo(-34, 8); ctx.lineTo(0, 8); ctx.lineTo(-10, 48); ctx.lineTo(34, -8); ctx.lineTo(0, -8); ctx.closePath(); ctx.stroke(); }
  else if (kind === 'chat') { ctx.ellipse(8, -6, 34, 28, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-14, 6); ctx.ellipse(-16, 18, 22, 18, 0, -1, 2.6); ctx.lineTo(-40, 44); ctx.stroke(); }
  else if (kind === 'hands') { ctx.moveTo(-46, -10); ctx.lineTo(-20, -26); ctx.lineTo(4, -14); ctx.lineTo(24, -26); ctx.lineTo(46, -10); ctx.moveTo(-30, 0); ctx.lineTo(0, 30); ctx.lineTo(14, 18); ctx.lineTo(30, 0); ctx.moveTo(-6, 14); ctx.lineTo(10, -2); ctx.stroke(); }
  else { for (const [a, b] of [[-30, 0], [26, -30], [26, 30]]) { ctx.moveTo(a + 14, b); ctx.arc(a, b, 14, 0, 7); } ctx.moveTo(-18, -8); ctx.lineTo(14, -24); ctx.moveTo(-18, 8); ctx.lineTo(14, 24); ctx.stroke(); }
  ctx.restore();
}
// 36. Menu tap: a new row slides into a sidebar, the camera pushes in, a hand taps it and it fills orange
G.navtap = (ctx, t) => {
  fill(ctx, '#050505'); ctx.save();
  const ex = at(t, 1.93, .17); if (ex > 0) { ctx.filter = `blur(${(10 * ex).toFixed(1)}px)`; ctx.globalAlpha = 1 - .55 * ex; zoomAt(ctx, 1 + .25 * ex, 900, 600); }
  // camera: wide sidebar -> push in on the rows
  const z = qio(at(t, .45, .5)), s = lerp(1, 1.71, z); ctx.translate(lerp(0, -541, z), lerp(0, -380, z)); ctx.scale(s, s);
  const glow = 1 - z; if (glow > 0) { ctx.save(); ctx.globalAlpha = glow;
    for (const [x0, x1] of [[260, 470], [1880, 1660]]) { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(229,64,26,0)'); g.addColorStop(.7, 'rgba(229,64,26,.55)'); g.addColorStop(1, 'rgba(229,64,26,0)'); ctx.fillStyle = g; ctx.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), 1080); }
    ctx.fillStyle = '#0b0b0b'; ctx.fillRect(470, 0, 1190, 1080);
    ctx.fillStyle = OR; ctx.beginPath(); ctx.moveTo(640, 80); ctx.lineTo(690, 120); ctx.lineTo(760, 70); ctx.lineTo(730, 70); ctx.lineTo(690, 98); ctx.lineTo(670, 80); ctx.fill(); ctx.restore(); }
  const ins = sft(at(t, .2, .2)), rows = [['home', 'Home'], ['bolt', 'Invest'], ['chat', 'Messages'], ['hands', 'Partners'], ['share', 'Affiliates']];
  const yOf = i => i === 0 ? lerp(405, 363, ins) : i === 1 ? 543 : lerp(405 + 213 * (i - 1), 543 + 186 * (i - 1), ins);
  // hover and tap pill behind Invest
  const hv = sft(at(t, .8, .15)), tap = at(t, 1.43, .14), fade = at(t, 1.65, .2);
  if (hv > 0) { const col = tap > 0 ? cmix('#2a2a2a', '#C93A14', tap) : '#2a2a2a'; ctx.save(); ctx.globalAlpha = hv * (tap > 0 ? 1 - .35 * fade : 1); panel(ctx, 580, 470, 561, 160, 30, col, false); ctx.restore(); }
  if (z < .99) { ctx.save(); ctx.globalAlpha = 1 - z; panel(ctx, 585, 405 - 62, 610, 124, 26, '#1e1e1e', false); ctx.restore(); }
  rows.forEach(([ic, name], i) => { const y = yOf(i), a = i === 1 ? ins : 1; if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
    icon(ctx, ic, 690, y, 66, i === 0 ? '#fff' : '#d8d8d8'); say(ctx, name, 765, y + 2, 68, i === 0 ? 600 : 400, i === 0 ? '#fff' : '#e4e4e4'); ctx.restore(); });
  ctx.restore();
  // the hand (screen space)
  if (t >= .8) { const [hx, hy] = glide(t, [[.8, 1440, 880], [.95, 1420, 860], [1.12, 1335, 560], [1.9, 1335, 560], [2.1, 1300, 380]]); hand(ctx, hx, hy, 1.15, Math.sin(Math.PI * at(t, 1.38, .14))); }
};

// 37. Tab slide: the underline glides between tabs, the list swaps, and a tapped row fills orange
G.tabslide = (ctx, t) => {
  fill(ctx, '#0a0a0a'); ctx.save();
  const up = qio(at(t, 2.1, .4)); ctx.translate(0, -60 * up);
  const intro = at(t, .1, .3); if (intro <= 0) { ctx.restore(); return; }
  if (intro < 1) { ctx.filter = `blur(${(16 * (1 - intro)).toFixed(1)}px)`; ctx.globalAlpha = intro; }
  const tabs = [['All', 250], ['Crypto', 705], ['Perps', 1170], ['Stocks', 1617]];
  const sel = stepv(t, [[0, 1], [1.15, 2], [1.75, 3]], .25, sft), sx = kf([[1, 705], [2, 1170], [3, 1617]], sel);
  tabs.forEach(([s, x], i) => say(ctx, s, x, 128, 60, 600, Math.abs(sel - i) < .5 ? '#f2f2f2' : '#a1a1a1', 'center'));
  ctx.fillStyle = '#1f4fd8'; ctx.fillRect(sx - 210, 216, 420, 7); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, 226, W, 2);
  const L = [[['A', 'Coin A', 'Asset One', '47820.450', '+50 (+3.23%)', '#f7931a'], ['B', 'Coin B', 'Asset Two', '1447.05', '-121 (-20.6%)', '#627eea'], ['C', 'Coin C', 'Asset Three', '59.86', '+2 (+3.5%)', '#9945ff']],
    [['A', 'A-PERP', '', '101.52', '+12 (+2.23%)', '#8b7355'], ['B', 'B-PERP', '', '60540.00', '+50 (+3.23%)', '#f7931a'], ['C', 'C-PERP', '', '1736.05', '-8 (-0.4%)', '#627eea']],
    [['X', 'Company X', 'X Corporation', '130.87', '+2 (+3.23%)', '#2b2b2b'], ['Y', 'Company Y', 'Y Inc', '128.20', '-3.21 (-2.89%)', '#1c1c1c'], ['Z', 'Company Z', 'Z Motors', '368.12', '+4 (+1.1%)', '#b31b1b']]];
  const li = t < 1.2 ? 0 : t < 1.8 ? 1 : 2, l0 = [0, 1.2, 1.8][li];
  const tap = at(t, 2.4, .25), soft = at(t, 2.85, .15);
  if (li === 2 && tap > 0) { ctx.save(); ctx.globalAlpha = tap * (1 - .45 * soft); ctx.shadowColor = OR; ctx.shadowBlur = 40 * tap; panel(ctx, 60, 340, 1800, 268, 56, '#c8461c', false); ctx.restore(); }
  L[li].forEach(([ch, nm, sub, pr, chg, col], i) => { const y = 489 + 296 * i; const a = li === 0 ? 1 : at(t, l0 + .06 * i, .2);
    blurIn(ctx, a, 12, () => { ctx.save(); if (y > 1000) ctx.globalAlpha *= .25; disc(ctx, 225, y, 70, col); say(ctx, ch, 225, y + 3, 64, 700, '#fff', 'center');
      say(ctx, nm, 345, sub ? y - 26 : y, 58, 600, '#f4f4f4'); if (sub) say(ctx, sub, 345, y + 62, 46, 400, li === 2 ? '#8a8a8a' : '#e4e4e4');
      say(ctx, pr, 1707, y - 28, 60, 600, '#f4f4f4', 'right'); say(ctx, chg, 1707, y + 64, 46, 400, chg[0] === '-' ? '#f26b6b' : '#4ade80', 'right'); ctx.restore(); }, 40);
  });
  ctx.restore();
  if (t >= 1.75) { const [hx, hy] = glide(t, [[1.75, 1188, 760], [2.0, 1146, 600], [2.4, 1100, 470], [2.55, 1080, 440]]); if (t < 2.75) hand(ctx, hx, hy, 1.1, Math.sin(Math.PI * at(t, 2.4, .14))); else cursor(ctx, 1116, 432, 1.6, '#f2f2f2'); }
};

// small green "+$99" pills that pop and drift
function moneyPill(ctx, x, y, s, a) {
  if (a <= 0 || s <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(40,200,90,.6)'; ctx.shadowBlur = 20; panel(ctx, -62, -38, 124, 76, 38, 'rgba(36,128,58,.88)', false); ctx.shadowColor = 'transparent';
  say(ctx, '+ $99', 0, 2, 30, 600, '#bff5c9', 'center'); ctx.restore();
}
// 38. Blur swap: a line floats up into focus, money pills pop beside it, then the next line builds word by word
G.blurswap = (ctx, t) => {
  if (t >= 2.5) { fill(ctx, '#f7f7f7'); blurIn(ctx, at(t, 2.5, .2), 14, () => say(ctx, 'Grow', 680, 540, 124, 700, '#555')); return; }
  fill(ctx, '#0d0d0d');
  const out = at(t, 1.2, .1);
  if (out < 1) {
    const p = sft(at(t, 0, .55)), w0 = sqW(ctx, 'From your first ', 120, 700), w1 = sqW(ctx, 'sale', 120, 700), k = 1164 / (w0 + w1);
    ctx.save(); ctx.globalAlpha = 1 - out; const b = 22 * (1 - p) + 14 * out; if (b > .3) ctx.filter = `blur(${b.toFixed(1)}px)`;
    ctx.translate(966, lerp(825, 545, p)); ctx.scale(lerp(1.2, 1, p), lerp(1.2, 1, p)); ctx.transform(1, 0, -.18 * (1 - p), 1, 0, 0);
    sq(ctx, 'From your first ', -582, 0, 120, 700, '#f4f4f4', k); sq(ctx, 'sale', -582 + w0 * k, 0, 120, 700, OR, k); ctx.restore();
  }
  // pills: [appear, x0, y0, x1, y1]
  [[.6, 1620, 369, 1635, 312], [.75, 1533, 396, 1521, 333], [.8, 1653, 429, 1671, 414], [.62, 1581, 459, 1452, 303]].forEach(([t0, x0, y0, x1, y1], i) => {
    const p = at(t, t0, .9), sc = spr(at(t, t0, .25)) * (1 - .45 * at(t, 1.05, .4)), a = 1 - at(t, i === 3 ? 1.5 : 1.25, .15);
    moneyPill(ctx, lerp(x0, x1, sft(p)), lerp(y0, y1, sft(p)), sc * (i === 3 ? .7 : 1), a); });
  buildLine(ctx, [['to', 1.27, '#f4f4f4'], ['your', 1.42, '#f4f4f4'], ['first', 1.5, '#f4f4f4'], ['investment', 1.6, OR]], t, 972, 537, 126 + 6 * sft(at(t, 1.7, .5)));
};

// neutral round "coin" badges (letters instead of logos)
const COINS = [['#1b1b1b', '#9be15d', 'A'], ['#8b7355', '#fff', 'B'], ['#d0202e', '#fff', 'C'], ['#f39a2b', '#fff', 'D'], ['#0e0e0e', '#ddd', 'E']];
function coin(ctx, i, x, y, r, a = 1) {
  if (r <= 0 || a <= 0) return; ctx.save(); ctx.globalAlpha *= a; disc(ctx, x, y, r * 1.35, 'rgba(229,64,26,.16)'); disc(ctx, x, y, r, COINS[i][0]);
  say(ctx, COINS[i][2], x, y + r * .06, r * 1.05, 700, COINS[i][1], 'center'); ctx.restore();
}
// 39. Word split: a word opens up, a row of coins slides into the gap, then the line builds on
G.wordsplit = (ctx, t) => {
  fill(ctx, '#f7f7f7'); const F = 124, y = 540;
  if (t < .3) {
    const out = at(t, .1, .1), wG = sqW(ctx, 'Grow your ', F, 700), wB = sqW(ctx, 'business', F, 700), x0 = 960 - (wG + wB) / 2;
    if (out < 1) { ctx.save(); ctx.globalAlpha = 1 - out; if (out > 0) ctx.filter = `blur(${(14 * out).toFixed(1)}px)`; say(ctx, 'Grow your', x0, y, F, 700, '#111'); ctx.restore(); }
    say(ctx, 'business', lerp(x0 + wG, 963, sft(at(t, .1, .15))), y, F, 700, OR);
  } else if (t < 1.1) {
    // Inv | coins | est : the gap opens, coins slide in, shrink, then collapse
    const open = sft(at(t, .3, .25)), shrink = sft(at(t, .75, .15)), close = qio(at(t, .9, .15));
    const wI = sqW(ctx, 'Inv', F, 700), wE = sqW(ctx, 'est', F, 700), gap = lerp(lerp(20, 525, open) - 30 * shrink, 90, close);
    const tot = wI + gap + wE, xi = 960 - tot / 2;
    say(ctx, 'Inv', xi, y, F, 700, OR); say(ctx, 'est', xi + wI + gap, y, F, 700, OR);
    for (let i = 0; i < 5; i++) { const ci = sft(at(t, .3 + .03 * i, .25)), cx = lerp(xi + wI + 20 + (gap - 40) * (i + .5) / 5, xi + wI + gap / 2, close), r0 = lerp(46, 36, shrink), r = i === 2 ? lerp(r0, 14, close) : r0 * (1 - close);
      coin(ctx, i, lerp(cx + 160, cx, ci), y, r * ci, ci); }
    if (t >= .95) say(ctx, 'in', xi + wI + gap + wE + 50, y, F, 700, '#111', 'left', sft(at(t, .95, .15)));
  } else {
    buildLine(ctx, [['Invest', 0, OR], ['in', 0, '#111'], ['your', 1.1, '#111'], ['future', 1.4, '#111']], t, 964, y, F);
    const slab = qio(at(t, 2.08, .32));
    if (slab > 0) { ctx.fillStyle = OR; ctx.fillRect(0, lerp(1080, 0, slab), W, 1080); }
    if (t >= 2.25) blurIn(ctx, at(t, 2.25, .12), 10, () => say(ctx, 'Do more with your money', 960, 588, 82, 700, '#fff', 'center'));
  }
};
