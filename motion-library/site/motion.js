// Motion graphics rebuilt from Nick Saraev, "The World's Shortest Course on Surviving the AI Economy" (X version).
// Every graphic draws on a 1920x1080 canvas at time t (seconds from the start of its source clip),
// so it can be played in sync with the original clip. Timings and positions were measured from the
// source at 10 to 30 frames a second.
const W = 1920, H = 1080;
const C = { bg: '#040404', ink: '#e4e4e4', blue: '#3d66f4', grey: '#8a8a8a', dim: '#4a4a4a' };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eo = x => 1 - (1 - x) ** 3;
const eio = x => x < .5 ? 4 * x * x * x : 1 - ((-2 * x + 2) ** 3) / 2;
const lerp = (a, b, x) => a + (b - a) * x;
// keyframes [[t,v],...]: linear (kf), eased (kfE), or interpolated on a log scale (kfL)
const kfBy = ease => (k, t) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) {
    const [a, va] = k[i - 1], [b, vb] = k[i]; return lerp(va, vb, ease((t - a) / (b - a)));
  }
  return k[k.length - 1][1];
};
const kf = kfBy(x => x), kfE = kfBy(eio);
const kfL = (k, t) => 10 ** kf(k.map(([a, v]) => [a, Math.log10(v)]), t);
const UB = s => `800 ${s}px Unbounded, "Arial Black", sans-serif`;
const IN = (s, w = 400) => `${w} ${s}px Inter, Arial, sans-serif`;
// font size that makes `txt` exactly `w` px wide (calibrated to widths measured in the source)
const fit = (ctx, txt, w) => { ctx.font = UB(100); return 100 * w / ctx.measureText(txt).width; };
const silver = (ctx, x, w) => { const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#b4b4b4'); g.addColorStop(1, '#efefef'); return g; };
const fill = (ctx, c) => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };
const comma = v => Math.round(v).toLocaleString('en-US');

// Stand-in for the B-roll the source runs behind the graphic: dark, soft, clearly a placeholder.
function broll(ctx, tint = '#1c1c1c', warm = false) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, tint); g.addColorStop(1, '#060606'); fill(ctx, g);
  const blobs = warm ? [[420, 300, 260, '#6b5a12'], [1500, 760, 300, '#5a4a0c'], [1250, 220, 180, '#4d420f']] : [[520, 380, 420, '#2a2a2a'], [1420, 520, 380, '#222']];
  for (const [x, y, r, c] of blobs) { const rg = ctx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); }
  ctx.font = IN(22, 600); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('Your B-roll here', W - 40, H - 36); ctx.textAlign = 'left';
}
function pop(ctx, x, y, s, draw) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); draw(); ctx.restore(); }

const G = {};

// 1. Word-by-word headline with a draw-on underline
G.headline = (ctx, t) => {
  fill(ctx, C.bg);
  const size = fit(ctx, "This is the world's", 1215); ctx.font = UB(size); ctx.textBaseline = 'middle';
  const words = [['This', .07, 0], ['is', .17, 0], ['the', .23, 0], ["world's", .4, 0], ['shortest', .77, 1], ['guide', 1.1, 1], ['on', 1.4, 1], ['how', 1.73, 1], ['to', 1.8, 2], ['survive', 1.9, 2], ['that.', 2.23, 2]];
  const ys = [355, 485, 615], sp = ctx.measureText(' ').width, xs = [150, 150, 150];
  let under = null;
  for (const [w, t0, line] of words) {
    const x = xs[line], ww = ctx.measureText(w).width; xs[line] += ww + sp;
    if (w === 'shortest') under = [x, ww];
    if (t < t0) continue;
    const s = 1 + .04 * (1 - eo(prog(t, t0, t0 + .12)));
    pop(ctx, x + ww / 2, ys[line], s, () => { ctx.fillStyle = silver(ctx, 150, 1600); ctx.fillText(w, x, ys[line]); });
  }
  if (under) {
    const u = eo(prog(t, .9, 1.15));
    if (u > 0) { ctx.strokeStyle = C.blue; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(under[0], 565); ctx.lineTo(under[0] + under[1] * u, 565); ctx.stroke(); }
  }
};

// 2. Numbered section title: hairline draws on, then the title rises out of a mask
G.section = (ctx, t) => {
  broll(ctx);
  const g = ctx.createLinearGradient(0, 500, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.75)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const u = eo(prog(t, .1, .5));
  if (u > 0) { ctx.strokeStyle = 'rgba(255,255,255,.38)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(96, 610); ctx.lineTo(96 + 1728 * u, 610); ctx.stroke(); }
  const size = fit(ctx, '1. Verifiability.', 1250), r = eo(prog(t, 1.3, 1.58));
  if (r > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 620, W, 800 + size * .62 - 620); ctx.clip();
    ctx.font = UB(size); ctx.textBaseline = 'middle'; ctx.fillStyle = silver(ctx, 96, 1300);
    ctx.fillText('1. Verifiability.', 96, 800 + size * .9 * (1 - r)); ctx.restore();
  }
};

// 3. Count-up stat that races up a log scale, then a live line chart draws under it
G.counter = (ctx, t) => {
  broll(ctx, '#1a2426');
  if (t >= .4 && t < 1.4) {
    const s = fit(ctx, 'Fast.', 365); ctx.font = UB(s); ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    pop(ctx, 960, 540, 1 + .04 * (1 - eo(prog(t, .4, .52))), () => { ctx.fillStyle = C.ink; ctx.fillText('Fast.', 960, 540); });
    ctx.textAlign = 'left';
  }
  if (t < 1.4) return;
  const v = t < 3.2
    ? 10 ** kf([[1.4, 0], [1.6, 0], [1.8, .301], [2, 1], [2.2, 2.245], [2.4, 3.993], [2.6, 5.149], [2.8, 5.745], [3, 5.967], [3.2, 6]], t)
    : kf([[3.2, 1e6], [3.4, 1831624], [3.6, 2547361], [3.8, 3138131], [4, 3615924], [4.2, 3992729], [4.4, 4280536], [4.6, 4491335], [4.8, 4637115], [5, 4740000]], t);
  ctx.font = IN(30); ctx.fillStyle = '#b8b8b8'; ctx.textBaseline = 'middle'; ctx.fillText('Practice runs', 90, 300);
  ctx.font = UB(fit(ctx, '926,874', 895)); ctx.fillStyle = silver(ctx, 90, 1300); ctx.fillText(comma(v), 90, 440);
  if (t < 3) return;
  const hx = kf([[3, 100], [3.2, 300], [3.4, 660], [3.6, 980], [3.8, 1225], [4, 1425], [4.2, 1565], [4.4, 1670], [4.6, 1740], [4.8, 1795], [5, 1830]], t);
  const nz = x => { const i = Math.floor(x / 9), f = x / 9 - i, h = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) - .5; }; return lerp(h(i), h(i + 1), f); };
  const y = x => 975 - 240 * (1 - Math.exp(-(x - 80) / 420)) + (60 * Math.exp(-(x - 80) / 500) + 10) * nz(x);
  ctx.strokeStyle = C.blue; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(100, y(100));
  for (let x = 103; x < hx; x += 3) ctx.lineTo(x, y(x));
  ctx.lineTo(hx, y(hx)); ctx.stroke();
  ctx.fillStyle = C.blue; ctx.shadowColor = C.blue; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(hx, y(hx), 6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
};

// 4. Answer-sheet scan: a blue line steps down row by row, ticking or crossing each answer
G.answerkey = (ctx, t) => {
  fill(ctx, C.bg);
  const a = eo(prog(t, .1, .3)); if (a <= 0) return; ctx.globalAlpha = a;
  const your = [1, 3, 0, 2, 2, 1, 3, 0], key = [1, 3, 0, 2, 0, 1, 3, 0], L = 'ABCD';
  const yx = [640, 725, 810, 895], kx = [1070, 1155, 1240, 1325], T = [.3, .5, .9, 1.1, 1.3, 1.7, 1.9, 2.1];
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = IN(36); ctx.fillStyle = '#8a8a8a'; ctx.fillText('Your work', 767, 112); ctx.fillText('Answer key', 1197, 112);
  const bubble = (x, y, l, on) => {
    ctx.beginPath(); ctx.arc(x, y, on ? 34 : 33, 0, 7);
    if (on) { ctx.fillStyle = '#e8e8e8'; ctx.fill(); ctx.fillStyle = '#111'; ctx.font = IN(26, 600); }
    else { ctx.strokeStyle = '#2e2e2e'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#8a8a8a'; ctx.font = IN(24); }
    ctx.fillText(l, x, y + 1);
  };
  for (let k = 0; k < 8; k++) {
    const y = 210 + 100 * k;
    ctx.fillStyle = '#151515'; ctx.fillRect(590, y + 49, 985, 2);
    ctx.font = IN(30, 600); ctx.fillStyle = '#9a9a9a'; ctx.fillText('0' + (k + 1), 505, y);
    for (let i = 0; i < 4; i++) { bubble(yx[i], y, L[i], your[k] === i); bubble(kx[i], y, L[i], key[k] === i); }
    const m = eo(prog(t, T[k] + .08, T[k] + .2)); if (m <= 0) continue;
    ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
    if (your[k] === key[k]) { ctx.strokeStyle = C.blue; ctx.moveTo(1478, y); ctx.lineTo(1478 + 14 * m, y + 15 * m); if (m > .4) ctx.lineTo(1492 + 30 * (m - .4) / .6, y + 15 - 36 * (m - .4) / .6); }
    else { ctx.strokeStyle = '#ececec'; ctx.moveTo(1484, y - 16); ctx.lineTo(1484 + 32 * m, y - 16 + 32 * m); ctx.moveTo(1516, y - 16); ctx.lineTo(1516 - 32 * m, y - 16 + 32 * m); }
    ctx.stroke(); ctx.lineCap = 'butt';
  }
  if (t > .2) {
    const ly = kfE([[.15, 110], [.3, 212], [.5, 312], [.9, 412], [1.1, 512], [1.3, 612], [1.7, 712], [1.9, 812], [2.1, 912], [2.3, 980]], t);
    ctx.strokeStyle = C.blue; ctx.lineWidth = 3; ctx.shadowColor = C.blue; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(440, ly); ctx.lineTo(1575, ly); ctx.stroke(); ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
};

// 5. Feedback loop: a tilted ring of steps turns to bring each step to the front,
//    a circle-masked clip sits on top, and a blue arc traces the loop as it goes
G.loop = (ctx, t) => {
  fill(ctx, C.bg);
  const ta = 1 - prog(t, 2.2, 2.5);
  if (ta > 0) {
    ctx.globalAlpha = ta; const s = fit(ctx, 'The feedback loop.', 1285); ctx.font = UB(s); ctx.textBaseline = 'middle';
    const w1 = ctx.measureText('The ').width, x0 = 960 - 1285 / 2;
    ctx.fillStyle = C.ink; ctx.fillText('The ', x0, 315); ctx.fillStyle = C.blue; ctx.fillText('feedback loop.', x0 + w1, 315); ctx.globalAlpha = 1;
  }
  const z = kfE([[6.5, 1], [6.8, 1.11], [8, 1.11], [8.35, 1]], t);
  const cy = kfE([[0, 660], [2.3, 660], [2.7, 666]], t), rx = kfE([[0, 780], [2.3, 780], [2.7, 792]], t) * z, ry = kfE([[0, 160], [2.3, 160], [2.7, 154]], t) * z;
  const phi = kfE([[0, 135], [2, 90], [5.6, 90], [6, 0], [7.6, 0], [8, -90], [8.05, -90], [8.4, -180]], t) * Math.PI / 180;
  const P = a => [960 + rx * Math.cos(a), cy + ry * Math.sin(a)];
  ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(960, cy, rx, ry, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let d = 6; d < 180; d += 6) { const [x, y] = P(d * Math.PI / 180); ctx.moveTo(x, y); ctx.lineTo(x, y + 9); }
  ctx.stroke();
  if (t > 5.6) {
    ctx.strokeStyle = C.blue; ctx.lineWidth = 3; ctx.shadowColor = C.blue; ctx.shadowBlur = 10; ctx.beginPath();
    for (let a = phi; a <= Math.PI / 2 + 1e-3; a += .02) { const [x, y] = P(a); a === phi ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke(); ctx.shadowBlur = 0;
  }
  const names = ['Decide', 'Act in the real world', 'Wait', 'Learn'], front = t > 2.6;
  names.forEach((n, k) => {
    const a = phi + k * Math.PI / 2, [x, y] = P(a), isF = front && Math.sin(a) > .97;
    if (isF) {
      ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
      ctx.font = IN(34, 600); ctx.fillStyle = '#f0f0f0'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(n, x, y + 20);
    } else {
      ctx.fillStyle = '#777'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
      ctx.font = IN(24); ctx.fillStyle = '#9a9a9a'; ctx.textBaseline = 'middle'; ctx.textAlign = Math.cos(a) < 0 ? 'right' : 'left';
      ctx.fillText(n, x + (Math.cos(a) < 0 ? -14 : 14), y);
    }
  });
  ctx.textAlign = 'left';
  const ca = eo(prog(t, 2.4, 2.75));
  if (ca > 0) {
    const ccy = 466, r = 248 * z * (.85 + .15 * ca);
    const step = t < 5.6 ? 0 : t < 7.6 ? 1 : t < 8.05 ? 2 : 3, tint = ['#3a3024', '#1d2a3a', '#262626', '#2c2f33'][step];
    ctx.globalAlpha = ca; const rg = ctx.createRadialGradient(960, ccy - r * .3, 0, 960, ccy, r); rg.addColorStop(0, tint); rg.addColorStop(1, '#0c0c0c');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(960, ccy, r, 0, 7); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = t > 5.6 ? C.blue : 'rgba(255,255,255,.8)'; ctx.stroke();
    ctx.font = IN(22, 600); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Your clip', 960, ccy);
    ctx.globalAlpha = 1;
  }
  const q = (txt, x, a0) => { const o = prog(t, a0, a0 + .15) * (1 - prog(t, 5.5, 5.65)); if (o > 0) { ctx.globalAlpha = o; ctx.font = IN(32, 600); ctx.fillStyle = '#dcdcdc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, 464); ctx.globalAlpha = 1; } };
  q('Right thing?', 508, 4.2); q('Wrong thing?', 1425, 5);
  ctx.textAlign = 'left';
};

// 6. Balance beam: two counted totals weighed against each other
G.balance = (ctx, t) => {
  broll(ctx, '#202020');
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = prog(t, 0, .2); ctx.font = UB(38); ctx.fillStyle = '#f0f0f0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Today', 960, 150); ctx.globalAlpha = 1;
  const b = eo(prog(t, .05, .4));
  if (b > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(960 - 800 * b, 695 + 75 * b); ctx.lineTo(960 + 800 * b, 695 - 75 * b); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.moveTo(960, 700); ctx.lineTo(930, 745); ctx.lineTo(990, 745); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(990, 768); ctx.lineTo(1280, 768); ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.stroke();
  }
  const metal = (x, w, a, z) => { const g = ctx.createLinearGradient(0, 560, 0, 690); g.addColorStop(0, a); g.addColorStop(.5, z); g.addColorStop(1, a); return g; };
  if (t > .62) {
    const v = kfBy(eo)([[.62, 2], [1.4, 8.3]], t);
    ctx.globalAlpha = prog(t, .62, .72); ctx.textAlign = 'center'; ctx.font = IN(30, 600); ctx.fillStyle = '#dcdcdc'; ctx.fillText('Humans', 530, 470);
    ctx.font = UB(fit(ctx, '8.3B', 700)); ctx.textAlign = 'left'; ctx.fillStyle = metal(180, 700, '#f4f4f4', '#8d8d8d'); ctx.fillText(v.toFixed(1) + 'B', 180, 620); ctx.globalAlpha = 1;
  }
  if (t > 3.2) {
    const v = kfE([[3.2, 0], [3.4, 195], [3.73, 299], [4.07, 300]], t);
    ctx.globalAlpha = prog(t, 3.2, 3.4); ctx.textAlign = 'center'; ctx.font = IN(28, 600); ctx.fillStyle = '#6c8cff'; ctx.fillText('AI agents', 1395, 500);
    ctx.font = UB(fit(ctx, '300K', 410)); ctx.fillStyle = metal(1190, 410, '#d6e2ff', '#5d7fd6'); ctx.fillText(Math.round(v) + 'K', 1395, 595); ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'left';
};

// 7. Racing bar charts: a flat "Skill" series stalls, a compounding "Ownership" series overtakes
G.bars = (ctx, t) => {
  fill(ctx, '#050505');
  ctx.textBaseline = 'middle';
  const pa = prog(t, 1.5, 1.8); if (pa > 0) { ctx.fillStyle = `rgba(255,255,255,${.05 * pa})`; ctx.fillRect(544, 260, 476, 668); }
  ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(560, 512); ctx.lineTo(1400, 512); ctx.moveTo(560, 928); ctx.lineTo(1400, 928); ctx.stroke();
  ctx.font = UB(44); ctx.fillStyle = '#f0f0f0'; ctx.fillText('Skill', 148, 484);
  const n1 = clamp(t / 1.5) * 20;
  for (let i = 0; i < 20; i++) {
    const h = (180 + 10 * Math.sin(i * 2.1)) * eo(clamp(n1 - i));
    if (h > 0) { ctx.fillStyle = '#e9e9e9'; ctx.fillRect(560 + i * 23, 512 - h, 15, h); }
  }
  ctx.font = UB(50); ctx.textAlign = 'right'; ctx.fillStyle = t < 1.6 ? '#f0f0f0' : '#8a8a8a';
  ctx.fillText('$' + comma(kf([[0, 0], [1.5, 128705]], t)), 1772, 484); ctx.textAlign = 'left';
  const ph = 1 - prog(t, 2.3, 2.6);
  if (ph > 0) { const x = t < 1.5 ? 560 + n1 * 23 : kfE([[1.5, 1020], [2.2, 1225]], t); ctx.globalAlpha = ph; ctx.strokeStyle = '#9a9a9a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, 188); ctx.lineTo(x, 512); ctx.stroke(); ctx.globalAlpha = 1; }
  if (t > 1.6) { ctx.setLineDash([4, 6]); ctx.strokeStyle = '#3a3a3a'; ctx.beginPath(); ctx.moveTo(1024, 335); ctx.lineTo(1024, 928); ctx.stroke(); ctx.setLineDash([]); }
  if (t < 2.5) return;
  ctx.font = UB(44); ctx.fillStyle = C.blue; ctx.fillText('Ownership', 148, 895);
  const n2 = clamp((t - 2.5) / 2.45) * 22;
  for (let i = 0; i < 22; i++) {
    const h = 90 * (200 / 90) ** (i / 21) * eo(clamp(n2 - i));
    if (h > 0) { ctx.fillStyle = C.blue; ctx.fillRect(560 + i * 23, 928 - h, 15, h); }
  }
  const x2 = 560 + n2 * 23; ctx.strokeStyle = '#9a9a9a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x2, 600); ctx.lineTo(x2, 928); ctx.stroke();
  ctx.font = UB(50); ctx.textAlign = 'right'; ctx.fillStyle = C.blue;
  ctx.fillText('$' + comma(kf([[2.5, 1309], [2.83, 12447], [3.17, 24504], [3.5, 38300], [3.83, 53312], [4.17, 70171], [4.5, 88515], [4.83, 109579], [5.2, 133000]], t)), 1772, 895);
  ctx.textAlign = 'left';
};

// 8. Price that collapses, then a split screen where a second price compounds
G.price = (ctx, t) => {
  broll(ctx, '#151208', true);
  const Lx = kfE([[2.73, 960], [3.08, 480]], t), s = fit(ctx, '$100', 445);
  const v = kf([[.07, 100], [1.07, 100], [1.4, 85], [1.6, 70], [1.73, 15], [2.07, 1.72], [2.4, 1.04], [2.73, 1]], t);
  ctx.font = UB(s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f2f2f2';
  ctx.fillText(v >= 10 ? '$' + Math.round(v) : '$' + v.toFixed(2), Lx, 410);
  const u = kf([[.07, 0], [1.07, .28], [2.73, 1]], t), sm = x => x * x * (3 - 2 * x);
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.beginPath();
  for (let k = 0; k <= u + 1e-6; k += .01) { const x = Lx - 275 + 510 * k, y = 620 + 135 * sm(clamp((k - .3) / .6)); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  const X = kfE([[2.73, 1920], [3.08, 960]], t);
  if (X < 1920) {
    ctx.save(); ctx.beginPath(); ctx.rect(X, 0, W - X, H); ctx.clip();
    const g = ctx.createLinearGradient(X, 0, W, H); g.addColorStop(0, '#1a1712'); g.addColorStop(1, '#050505'); ctx.fillStyle = g; ctx.fillRect(X, 0, W - X, H);
    const cx = X + 480, r = t < 3.07 ? 100 : kfL([[3.07, 100], [3.4, 103], [3.73, 141], [4.07, 380], [4.4, 2278], [4.6, 2647], [4.73, 6676], [5.07, 9617], [5.4, 9973]], t);
    ctx.font = UB(s); ctx.fillStyle = '#f2f2f2'; ctx.fillText('$' + comma(r), cx, 410);
    const q = clamp((Math.log10(r) - 2) / (Math.log10(9973) - 2));
    ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath();
    for (let k = 0; k <= q + 1e-6; k += .01) { const x = cx - 215 + 430 * k, y = 760 - 140 * k ** 2.2; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
  }
  ctx.textAlign = 'left';
};

window.MG = { G, W, H, helpers: [clamp, prog, eo, eio, lerp, kfBy, fit, silver, fill, comma, broll, pop].map(f => f.toString()).join('\n') };
