// Batch 4 (DP series): recipes from the d3motion-pro design pack (a skill pack the user uploaded).
// These are NOT copied from a video. Each is built from a written recipe in the pack (its springs,
// timings, colours and layout rules) and redrawn as a deterministic canvas function of t.
// Needs motion.js, motion2.js and motion3.js.

// Pack tokens: neutral dark surfaces, one accent per card, Inter, concentric radii.
const D = { bg: '#09090B', s1: '#0F0F12', card: '#141417', raised: '#1C1C20', line: 'rgba(255,255,255,.08)', ink: '#F4F4F5', mute: '#A1A1AA', dim: '#52525B', off: '#27272A',
  blue: '#3B82F6', blue2: '#2563EB', green: '#10B981', green2: '#34D399', rose: '#E11D48', amber: '#F59E0B', indigo: '#6366F1', teal: '#14B8A6', figma: '#0D99FF' };
// Pack easings, pure functions of p in [0,1]
const sprRaw = p => 1 - Math.exp(-6.5 * p) * (Math.cos(9.86 * p) + (6.5 / 9.86) * Math.sin(9.86 * p));
const spr = p => p <= 0 ? 0 : p >= 1 ? 1 : sprRaw(p) / sprRaw(1);          // ~12% overshoot
const sft = p => { const f = q => 1 - Math.exp(-7 * q) * (1 + 7 * q); return p <= 0 ? 0 : p >= 1 ? 1 : f(p) / f(1); }; // no overshoot
const xpo = p => p <= 0 ? 0 : p >= 1 ? 1 : (1 - 2 ** (-10 * p)) / (1 - 2 ** -10);
const qio = p => { p = clamp(p); return p < .5 ? 16 * p ** 5 : 1 - (-2 * p + 2) ** 5 / 2; };
const at = (t, a, d) => clamp((t - a) / d);
// value stepping through [[t,v],...]; each change eased over d seconds
const stepv = (t, k, d, e = spr) => { let i = 0; while (i + 1 < k.length && t >= k[i + 1][0]) i++; return i === 0 ? k[0][1] : lerp(k[i - 1][1], k[i][1], e(at(t, k[i][0], d))); };
// colour mix of two #rrggbb
const cmix = (a, b, p) => { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], clamp(p)))).join(',')})`; };
const rgba = (c, a) => { const h = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return `rgba(${h.join(',')},${a})`; };

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.max(0, Math.min(r, w / 2, h / 2))); }
function panel(ctx, x, y, w, h, r, col = D.card, edge = true) { rr(ctx, x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); if (edge) { ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke(); } }
function dark(ctx) { fill(ctx, D.bg); const g = ctx.createRadialGradient(960, 380, 0, 960, 380, 1150); g.addColorStop(0, 'rgba(59,130,246,.07)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function say(ctx, s, x, y, size, wt, col, al = 'left', a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.font = IN(size, wt); ctx.fillStyle = col; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.restore(); }
// crossfade with a 4 px blur, the pack's rule for swapping content (no binary pops)
function xin(ctx, a, f) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; if (a < .99) ctx.filter = `blur(${(4 * (1 - a)).toFixed(2)}px)`; f(); ctx.restore(); }
function scaleAt(ctx, s, x, y) { ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); }
// draw a polyline only up to fraction p of its length (drawn checkmarks, strikes)
function polyP(ctx, pts, p) {
  const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let left = L * clamp(p); if (left <= 0) return; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / seg[i - 1]); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); left -= seg[i - 1]; }
  ctx.stroke();
}
function tick(ctx, x, y, s, p, col, lw) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = ctx.lineJoin = 'round'; polyP(ctx, [[x - .42 * s, y + .02 * s], [x - .12 * s, y + .3 * s], [x + .44 * s, y - .32 * s]], p); ctx.restore(); }
// odometer: each digit rolls on its own column, staggered 0.04 s, spring 0.65 s (pack's roll helper)
function rollDigit(ctx, x, y, size, a, b, p, col, wt = 700) {
  const lh = size * 1.12, w = size * .62, v = lerp(a, b, p); ctx.save(); ctx.beginPath(); ctx.rect(x, y - lh / 2, w, lh); ctx.clip();
  ctx.font = IN(size, wt); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let d = Math.floor(v) - 1; d <= Math.ceil(v) + 1; d++) if (d >= 0 && d <= 9) ctx.fillText(d, x + w / 2, y + (d - v) * lh);
  ctx.restore(); return w;
}
function roll(ctx, from, to, x, y, size, t, t0, col, al = 'left', wt = 700) {
  const n = Math.max(from.length, to.length), f = from.padStart(n, ' '), g = to.padStart(n, ' ');
  ctx.font = IN(size, wt); const cw = c => /\d/.test(c) ? size * .62 : ctx.measureText(c).width;
  let tw = 0; for (let i = 0; i < n; i++) tw += Math.max(cw(f[i]), cw(g[i]));
  let cx = al === 'center' ? x - tw / 2 : al === 'right' ? x - tw : x;
  for (let i = 0; i < n; i++) {
    const a = f[i], b = g[i], p = spr(at(t, t0 + i * .04, .65)), w = Math.max(cw(a), cw(b));
    if (/\d/.test(a) && /\d/.test(b)) rollDigit(ctx, cx, y, size, +a, +b, p, col, wt);
    else if (a === b) say(ctx, a, cx, y, size, wt, col);
    else { const q = sft(at(t, t0 + i * .04, .42)); say(ctx, a, cx, y, size, wt, col, 'left', 1 - q); say(ctx, b, cx, y, size, wt, col, 'left', q); }
    cx += w;
  }
  return tw;
}
// Figma-style arrow cursor from the pack (tip at x, y)
function cursor(ctx, x, y, s = 2.6, col = D.figma, label) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-3.2, -2.2);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  ctx.beginPath(); ctx.moveTo(3.2, 2.2); ctx.lineTo(18.4, 12.6); ctx.lineTo(11.1, 13.8); ctx.lineTo(7.6, 20.6); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  if (label) { ctx.font = IN(24, 600); const w = ctx.measureText(label).width + 28; panel(ctx, x + 40, y + 50, w, 40, 12, col, false); say(ctx, label, x + 54, y + 71, 24, 600, '#fff'); }
}
// 4-point sparkle (AI mark)
function sparkle(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, d = i % 2 ? r * .28 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.closePath(); ctx.fill(); }
// waypoints [[t,x,y],...]: glide between them with quintic in-out, hold otherwise
function glide(t, k) { if (t <= k[0][0]) return [k[0][1], k[0][2]]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const e = qio((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return [lerp(k[i - 1][1], k[i][1], e), lerp(k[i - 1][2], k[i][2], e)]; } const l = k[k.length - 1]; return [l[1], l[2]]; }

// DP-01. Plan switch with odometer price roll and a badge pop
G.planroll = (ctx, t) => {
  dark(ctx);
  const a = sft(at(t, 0, .4)); ctx.save(); ctx.globalAlpha = a; scaleAt(ctx, lerp(.94, 1, spr(at(t, 0, .6))), 960, 540);
  panel(ctx, 560, 170, 800, 740, 28, D.card);
  // segmented toggle, spring pill
  const p = spr(at(t, 1.0, .5)), q = sft(at(t, 1.0, .35));
  panel(ctx, 700, 230, 520, 84, 42, D.s1);
  panel(ctx, lerp(708, 960, p), 238, 252, 68, 34, D.raised);
  say(ctx, 'Monthly', 834, 272, 32, 600, cmix(D.ink, D.mute, q), 'center');
  say(ctx, 'Yearly', 1086, 272, 32, 600, cmix(D.mute, D.ink, q), 'center');
  say(ctx, 'Pro', 640, 395, 36, 600, D.mute);
  // price rolls digit by digit
  const w = roll(ctx, '$29', '$24', 640, 515, 200, t, 1.05, D.ink);
  say(ctx, '/ month', 660 + w, 548, 38, 400, D.mute);
  xin(ctx, 1 - q, () => say(ctx, 'Billed every month', 640, 630, 32, 400, D.mute));
  xin(ctx, q, () => say(ctx, 'Billed yearly, $288', 640, 630, 32, 400, D.mute));
  // badge pops with the spring overshoot
  const b = spr(at(t, 1.25, .55));
  if (b > 0) { ctx.save(); scaleAt(ctx, b, 1170, 400); ctx.globalAlpha *= clamp(b * 2); panel(ctx, 1060, 370, 220, 62, 31, 'rgba(16,185,129,.16)', false); say(ctx, 'Save 20%', 1170, 401, 30, 700, D.green2, 'center'); ctx.restore(); }
  for (const [i, s] of ['Unlimited exports', '4K renders', 'Priority support'].entries()) { tick(ctx, 652, 690 + i * 44, 24, 1, D.mute, 4); say(ctx, s, 688, 690 + i * 44, 29, 400, D.ink); }
  panel(ctx, 620, 818, 680, 68, 20, D.ink, false); say(ctx, 'Choose plan', 960, 852, 32, 600, D.bg, 'center');
  ctx.restore();
};

// DP-02. Morph island: one pill whose width, height and radius are separate springs; content swaps with a blur crossfade
G.island = (ctx, t) => {
  broll(ctx);
  const K = [[0, 0], [.5, 1], [2.3, 2], [3.9, 0]], shape = [[260, 76, 38], [880, 206, 60], [500, 84, 42]];
  const val = j => stepv(t, K.map(([tt, s]) => [tt, shape[s][j]]), .6, spr);
  const w = val(0), h = val(1), r = val(2), x = 960 - w / 2, y = 56;
  const ent = spr(at(t, 0, .45));
  ctx.save(); ctx.globalAlpha = clamp(ent * 2); scaleAt(ctx, lerp(.7, 1, ent), 960, y + 38);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; rr(ctx, x, y, w, h, r); ctx.fillStyle = '#000'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke(); ctx.clip();
  // idle: camera dot
  xin(ctx, 1 - sft(at(t, .5, .2)) + sft(at(t, 4.0, .3)), () => { disc(ctx, 960 + w / 2 - 44, y + h / 2, 12, '#1d1d24'); disc(ctx, 960 + w / 2 - 44, y + h / 2, 5, '#2f3a5c'); });
  // notification
  xin(ctx, sft(at(t, .62, .35)) * (1 - sft(at(t, 2.3, .22))), () => {
    const lx = x + 44; panel(ctx, lx, y + 42, 122, 122, 30, rgba(D.indigo, .16), false); sparkle(ctx, lx + 61, y + 103, 34, '#818CF8');
    say(ctx, 'Render finished', lx + 156, y + 82, 40, 600, D.ink); say(ctx, 'final_cut_v3.mp4  ·  4K  ·  2:41', lx + 156, y + 132, 30, 400, D.mute);
    panel(ctx, x + w - 194, y + 70, 150, 66, 33, D.blue2, false); say(ctx, 'Open', x + w - 119, y + 103, 30, 600, '#fff', 'center');
  });
  // timer
  xin(ctx, sft(at(t, 2.45, .35)) * (1 - sft(at(t, 3.9, .2))), () => {
    const cy = y + h / 2, pulse = .5 + .5 * Math.cos((t - 2.45) * 6);
    disc(ctx, x + 50, cy, 16 + 6 * pulse, rgba(D.rose, .3)); disc(ctx, x + 50, cy, 12, '#F43F5E');
    say(ctx, 'Recording', x + 82, cy, 30, 600, D.ink);
    const s = 9 + Math.max(0, t - 2.45); ctx.font = MN(30, 600); ctx.fillStyle = D.ink; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(`00:${s.toFixed(1).padStart(4, '0')}`, x + w - 104, cy); ctx.textAlign = 'left';
    for (let i = 0; i < 4; i++) { const bh = 10 + 22 * Math.abs(Math.sin(t * 7 + i * 1.3)); rr(ctx, x + w - 84 + i * 12, cy - bh / 2, 6, bh, 3); ctx.fillStyle = '#F43F5E'; ctx.fill(); }
  });
  ctx.restore();
};

// DP-03. Design cursor refine: cursor arrives, selection box snaps on, then 0.15 s later the element polishes
G.refine = (ctx, t) => {
  dark(ctx);
  const p1 = sft(at(t, 1.1, .5)), p2 = sft(at(t, 2.2, .5)), p3 = sft(at(t, 3.3, .55));
  const pad = lerp(28, 60, p3), X = 560, Y = 220, Wc = 800, Hc = 640, cx = X + pad;
  ctx.save(); if (p3 > 0) { ctx.shadowColor = `rgba(0,0,0,${.5 * p3})`; ctx.shadowBlur = 60 * p3; ctx.shadowOffsetY = 24 * p3; }
  rr(ctx, X, Y, Wc, Hc, lerp(4, 28, p3)); ctx.fillStyle = cmix('#18181b', D.card, p3); ctx.fill(); ctx.restore();
  rr(ctx, X, Y, Wc, Hc, lerp(4, 28, p3)); ctx.strokeStyle = `rgba(255,255,255,${lerp(.18, .08, p3)})`; ctx.lineWidth = 2; ctx.stroke();
  // title: size, weight and colour polish
  const ty = Y + pad + lerp(26, 34, p1), ts = lerp(38, 60, p1);
  say(ctx, 'Weekly report', cx, ty, ts, 400, '#8b8b92', 'left', 1 - p1); say(ctx, 'Weekly report', cx, ty, ts, 700, D.ink, 'left', p1);
  say(ctx, '3 edits shipped, 2 in review', cx, ty + lerp(52, 70, p1), 30, 400, cmix('#6b6b72', D.mute, p1));
  // media block
  const my = ty + lerp(96, 124, p1), mh = Y + Hc - pad - lerp(64, 76, p2) - 28 - my;
  rr(ctx, cx, my, Wc - 2 * pad, mh, lerp(0, 18, p3)); const g = ctx.createLinearGradient(cx, my, cx + Wc, my + mh); g.addColorStop(0, cmix('#27272a', '#1e293b', p3)); g.addColorStop(1, cmix('#27272a', '#312e81', p3)); ctx.fillStyle = g; ctx.fill();
  for (let i = 0; i < 12; i++) { const bh = (30 + 70 * hash(i + 3)) * lerp(.6, 1, p3); rr(ctx, cx + 30 + i * ((Wc - 2 * pad - 60) / 12), my + mh - 24 - bh, (Wc - 2 * pad - 60) / 12 - 10, bh, lerp(0, 6, p3)); ctx.fillStyle = i === 9 ? cmix('#52525b', D.blue, p3) : 'rgba(255,255,255,.12)'; ctx.fill(); }
  // button
  const bw = lerp(170, 250, p2), bh = lerp(58, 76, p2), by = Y + Hc - pad - bh;
  rr(ctx, cx, by, bw, bh, lerp(4, 38, p2)); ctx.fillStyle = cmix('#3f3f46', D.blue2, p2); ctx.fill();
  say(ctx, 'Share', cx + bw / 2, by + bh / 2, lerp(28, 32, p2), 600, '#fff', 'center');
  // selection boxes snap on upon arrival
  const sel = (on, off, x, y, w, h, tag) => { if (t < on || t > off) return; ctx.save(); ctx.globalAlpha = 1 - sft(at(t, off - .2, .2)); ctx.strokeStyle = D.figma; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(13,153,255,.06)'; ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
    for (const [hx, hy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { ctx.fillStyle = '#fff'; ctx.fillRect(hx - 7, hy - 7, 14, 14); ctx.strokeRect(hx - 7, hy - 7, 14, 14); }
    ctx.font = MN(22, 600); const tw = ctx.measureText(tag).width + 20; panel(ctx, x + w / 2 - tw / 2, y + h + 14, tw, 34, 6, D.figma, false); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tag, x + w / 2, y + h + 31); ctx.textAlign = 'left'; ctx.restore(); };
  ctx.font = IN(ts, p1 > .5 ? 700 : 400); const tW = ctx.measureText('Weekly report').width;
  sel(.95, 1.85, cx - 8, ty - ts * .62, tW + 16, ts * 1.24, `${Math.round(tW)} × ${Math.round(ts * 1.24)}`);
  sel(2.05, 2.95, cx - 6, by - 6, bw + 12, bh + 12, `${Math.round(bw)} × ${Math.round(bh)}`);
  sel(3.15, 4.05, X, Y, Wc, Hc, `${Wc} × ${Hc}`);
  // cursor path, then out with a Done pill
  const [mx, my2] = glide(t, [[0, 1960, -60], [.95, cx + tW * .6, ty + 10], [1.65, cx + tW * .6, ty + 10], [2.05, cx + bw * .6, by + bh * .6], [2.75, cx + bw * .6, by + bh * .6], [3.15, X + Wc - 4, Y + 4], [4.1, X + Wc - 4, Y + 4], [4.7, 1720, 1000]]);
  if (t < 4.7) cursor(ctx, mx, my2, 2.6, D.figma, 'Editor');
  const dn = spr(at(t, 4.4, .5)); if (dn > 0) { ctx.save(); ctx.globalAlpha = clamp(dn * 2); scaleAt(ctx, lerp(.7, 1, dn), 960, 960); panel(ctx, 860, 932, 200, 60, 30, D.raised); tick(ctx, 902, 962, 26, sft(at(t, 4.5, .3)), D.green2, 5); say(ctx, 'Done', 930, 962, 28, 600, D.ink); ctx.restore(); }
};

// DP-04. Bento motion grid: cards spring in on a diagonal stagger, each with its own clock
G.bento = (ctx, t) => {
  dark(ctx);
  const cols = [[['metric', 520], ['eq', 340]], [['live', 300], ['bars', 560]], [['ring', 560], ['ai', 300]], [['export', 110], ['streak', 300], ['team', 430]]];
  cols.forEach((col, ci) => { let y = 100; const x = 120 + ci * 425; for (const [kind, h] of col) { cell(ctx, t, kind, x, y, 405, h); y += h + 20; } });
};
function cell(ctx, t, kind, x, y, w, h) {
  const d = .12 + (x / W) * .55 + (y / H) * .38, p = spr(at(t, d, .7)), a = xpo(at(t, d, .4)); if (a <= 0) return;
  const l = t - d, oy = 6 * (1 - sft(at(t, d + .1, .5)));
  ctx.save(); ctx.globalAlpha = a; scaleAt(ctx, lerp(.86, 1, p), x + w / 2, y + h / 2); panel(ctx, x, y, w, h, 28, D.card); ctx.translate(0, oy);
  const L = (s, yy = y + 52) => say(ctx, s, x + 36, yy, 26, 600, D.mute);
  if (kind === 'metric') {
    L('Views today'); const v = 48912 * eo(clamp(l / 1.6)); say(ctx, comma(v), x + 36, y + 150, 92, 700, D.ink);
    panel(ctx, x + 36, y + 216, 150, 46, 23, 'rgba(16,185,129,.15)', false); say(ctx, '+12.4%', x + 111, y + 240, 24, 700, D.green2, 'center');
    const n = 28, pts = []; for (let i = 0; i < n; i++) pts.push([x + 24 + i * (w - 48) / (n - 1), y + h - 40 - (i / n) * 120 - 30 * hash(i * 2.3) - 12 * Math.sin(i * .8)]);
    const k = clamp((l - .2) / 1.4) * (n - 1), m = Math.floor(k);
    if (k > 0) { ctx.beginPath(); ctx.moveTo(pts[0][0], y + h - 20); for (let i = 0; i <= m; i++) ctx.lineTo(...pts[i]); const tip = m + 1 < n ? [lerp(pts[m][0], pts[m + 1][0], k - m), lerp(pts[m][1], pts[m + 1][1], k - m)] : pts[n - 1]; ctx.lineTo(...tip); ctx.lineTo(tip[0], y + h - 20); ctx.closePath();
      const g = ctx.createLinearGradient(0, y + 260, 0, y + h); g.addColorStop(0, 'rgba(59,130,246,.35)'); g.addColorStop(1, 'rgba(59,130,246,0)'); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i <= m; i++) ctx.lineTo(...pts[i]); ctx.lineTo(...tip); ctx.strokeStyle = D.blue; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke();
      const pu = (l * 1.2) % 1; disc(ctx, tip[0], tip[1], 10 + 22 * pu, rgba(D.blue, .35 * (1 - pu))); disc(ctx, tip[0], tip[1], 9, '#fff'); }
  }
  if (kind === 'eq') { L('Voice level'); for (let i = 0; i < 16; i++) { const bh = 30 + 150 * Math.abs(Math.sin(l * 3.1 + i * .7) * Math.cos(l * 1.7 + i * .3)); rr(ctx, x + 36 + i * 21.5, y + h - 50 - bh, 13, bh, 6.5); ctx.fillStyle = i % 5 === 2 ? '#818CF8' : rgba(D.indigo, .55); ctx.fill(); } }
  if (kind === 'live') { L('Live'); const cx = x + w - 80, cy = y + 52; for (let k = 0; k < 2; k++) { const u = ((l + k * .8) % 1.6) / 1.6; ctx.strokeStyle = rgba(D.teal, .6 * (1 - u)); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 10 + 40 * u, 0, 7); ctx.stroke(); } disc(ctx, cx, cy, 10, '#2DD4BF');
    say(ctx, comma(1204 + Math.floor(Math.max(0, l) * 3.4)), x + 36, y + 170, 80, 700, D.ink); say(ctx, 'watching now', x + 36, y + 238, 28, 400, D.mute); }
  if (kind === 'bars') { L('Edits per day'); const v = [.42, .58, .5, .76, .64, .95, .7], dd = 'MTWTFSS'; for (let i = 0; i < 7; i++) { const bh = 360 * v[i] * spr(at(l, .25 + i * .07, .6)); rr(ctx, x + 40 + i * 50, y + h - 80 - bh, 34, bh, 10); ctx.fillStyle = i === 5 ? D.blue : D.off; ctx.fill(); say(ctx, dd[i], x + 57 + i * 50, y + h - 46, 22, 600, i === 5 ? D.ink : D.dim, 'center'); }
    if (l > .9) { const q = spr(at(l, .9, .5)); ctx.save(); ctx.globalAlpha *= clamp(q * 2); scaleAt(ctx, q, x + 290, y + h - 80 - 342 - 34); panel(ctx, x + 236, y + h - 80 - 342 - 62, 108, 50, 14, D.raised); say(ctx, '38', x + 290, y + h - 80 - 342 - 37, 26, 700, D.ink, 'center'); ctx.restore(); } }
  if (kind === 'ring') { L('Weekly goal'); const cx = x + w / 2, cy = y + 300, R = 130, f = .72 * spr(at(l, .3, 1.1));
    ctx.lineCap = 'round'; ctx.lineWidth = 26; ctx.strokeStyle = D.off; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); if (f > 0) { ctx.strokeStyle = D.green; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * f); ctx.stroke(); }
    say(ctx, Math.round(f * 100) + '%', cx, cy - 6, 76, 700, D.ink, 'center'); say(ctx, 'of 10 videos', cx, cy + 52, 26, 400, D.mute, 'center'); }
  if (kind === 'ai') { sparkle(ctx, x + 48, y + 52, 15, '#818CF8'); say(ctx, 'AI summary', x + 74, y + 52, 26, 600, D.mute);
    const lines = ['Shorter hooks kept', 'viewers 23% longer', 'this week.'], s = lines.join(' '), n = Math.floor(clamp((l - .5) / 1.6) * s.length);
    let used = 0, cx = x + 38, cy = y + 120; lines.forEach((ln, i) => { const part = s.slice(used, Math.min(n, used + ln.length)); used += ln.length + 1; say(ctx, part, x + 36, y + 120 + i * 46, 32, 600, D.ink); if (part.length) { ctx.font = IN(32, 600); cx = x + 40 + ctx.measureText(part).width; cy = y + 120 + i * 46; } });
    if (n < s.length && l > .5 && (l * 2) % 1 < .6) { rr(ctx, cx, cy - 18, 4, 36, 2); ctx.fillStyle = '#818CF8'; ctx.fill(); } }
  if (kind === 'export') { const f = clamp((l - .2) / 1.5); say(ctx, f < 1 ? 'Exporting' : 'Exported', x + 36, y + 40, 26, 600, D.mute, 'left'); say(ctx, Math.round(f * 100) + '%', x + w - 36, y + 40, 26, 700, D.ink, 'right');
    rr(ctx, x + 36, y + 72, w - 72, 10, 5); ctx.fillStyle = D.off; ctx.fill(); rr(ctx, x + 36, y + 72, (w - 72) * f, 10, 5); ctx.fillStyle = f < 1 ? D.blue : D.green; ctx.fill(); }
  if (kind === 'streak') { L('Posting streak'); for (let i = 0; i < 28; i++) { const c = i % 7, r = Math.floor(i / 7), on = l > .3 + i * .035, lv = hash(i * 1.7); rr(ctx, x + 36 + c * 48, y + 100 + r * 46, 38, 36, 8); ctx.fillStyle = on ? rgba(D.green, .25 + .7 * lv) : D.off; ctx.fill(); } }
  if (kind === 'team') { L('Editors online'); const nm = ['A', 'K', 'M', 'J'], col = ['#4F46E5', '#0D9488', '#E11D48', '#D97706']; for (let i = 0; i < 4; i++) { const q = spr(at(l, .3 + i * .1, .5)); if (q <= 0) continue; ctx.save(); scaleAt(ctx, q, x + 80 + i * 74, y + 150); disc(ctx, x + 80 + i * 74, y + 150, 46, D.card); disc(ctx, x + 80 + i * 74, y + 150, 40, col[i]); say(ctx, nm[i], x + 80 + i * 74, y + 152, 32, 700, '#fff', 'center'); ctx.restore(); }
    say(ctx, '4 working on', x + 36, y + 260, 28, 400, D.mute); say(ctx, 'Episode 12', x + 36, y + 306, 40, 700, D.ink);
    const [mx, my] = glide(((l % 3.2) + 3.2) % 3.2, [[0, x + 300, y + 360], [1.2, x + 120, y + 380], [2.2, x + 260, y + 300], [3.2, x + 300, y + 360]]); if (l > .6) cursor(ctx, mx, my, 1.4, '#0D9488'); }
  ctx.restore();
}

// DP-05. AI live activity: "Thinking" with a 110° shimmer sweep, then the answer streams in
G.thinking = (ctx, t) => {
  dark(ctx);
  const X = 360, Y = 230, Wc = 1200; panel(ctx, X, Y, Wc, 620, 28, D.card);
  const u = spr(at(t, .05, .5)); if (u > 0) { ctx.save(); ctx.globalAlpha = clamp(u * 2); ctx.translate(0, 16 * (1 - u)); ctx.font = IN(34, 400); const s = 'Write a hook for this video', bw = ctx.measureText(s).width + 64; panel(ctx, X + Wc - 50 - bw, Y + 50, bw, 76, 26, D.raised, false); say(ctx, s, X + Wc - 50 - bw + 32, Y + 88, 34, 400, D.ink); ctx.restore(); }
  const ax = X + 60, ay = Y + 222, av = spr(at(t, .55, .5));
  if (av > 0) { ctx.save(); scaleAt(ctx, av, ax + 30, ay); disc(ctx, ax + 30, ay, 30, rgba(D.indigo, .2)); sparkle(ctx, ax + 30, ay, 18 + 2 * Math.sin(t * 5), '#818CF8'); ctx.restore(); }
  const sw = 1 - sft(at(t, 2.35, .3));
  xin(ctx, sft(at(t, .65, .3)) * sw, () => {
    const band = X + ((t - .65) % 1.1) / 1.1 * (Wc + 600) - 300, shine = (x0, y0) => { const g = ctx.createLinearGradient(band - 170, y0 - 62, band + 170, y0 + 62); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); return g; };
    say(ctx, 'Thinking…', ax + 84, ay, 38, 600, D.dim); ctx.save(); ctx.font = IN(38, 600); ctx.textBaseline = 'middle'; ctx.fillStyle = shine(ax, ay); ctx.fillText('Thinking…', ax + 84, ay); ctx.restore();
    [[.9, ay + 90], [.75, ay + 150], [.5, ay + 210]].forEach(([f, yy]) => { rr(ctx, ax + 84, yy - 16, (Wc - 260) * f, 32, 16); ctx.fillStyle = D.raised; ctx.fill(); ctx.save(); rr(ctx, ax + 84, yy - 16, (Wc - 260) * f, 32, 16); ctx.clip(); const g = ctx.createLinearGradient(band - 260, yy - 80, band + 260, yy + 80); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(ax, yy - 20, Wc, 40); ctx.restore(); });
  });
  const lines = ['Everyone says AI will take your job.', 'Here is what it actually takes.'], full = lines.join(' '), n = Math.floor(clamp((t - 2.45) / 1.7) * full.length);
  xin(ctx, sft(at(t, 2.4, .3)), () => {
    let used = 0, cx = 0, cy = 0; lines.forEach((ln, i) => { const part = full.slice(used, Math.min(n, used + ln.length)); used += ln.length + 1; say(ctx, part, ax + 84, ay + i * 66, 46, 600, D.ink); if (part.length && n <= used) { ctx.font = IN(46, 600); cx = ax + 88 + ctx.measureText(part).width; cy = ay + i * 66; } });
    if (n < full.length && (t * 2.2) % 1 < .6) { rr(ctx, cx || ax + 88, (cy || ay) - 24, 5, 48, 2.5); ctx.fillStyle = '#818CF8'; ctx.fill(); }
  });
  const dn = sft(at(t, 4.35, .4)); if (dn > 0) { say(ctx, 'Done in 1.7 s', ax + 84, ay + 170, 28, 400, D.mute, 'left', dn); [['Copy', 0], ['Retry', 1]].forEach(([s, i]) => { const bx = ax + 84 + i * 150; ctx.save(); ctx.globalAlpha *= dn; panel(ctx, bx, ay + 220, 130, 56, 16, D.raised); say(ctx, s, bx + 65, ay + 248, 26, 600, D.ink, 'center'); ctx.restore(); }); }
};

// DP-06. Like burst: heart squashes, overshoots to 125%, fills, 8 spokes burst outward; counter rolls
function heart(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, .42); ctx.bezierCurveTo(-.56, .02, -.6, -.4, -.27, -.43); ctx.bezierCurveTo(-.12, -.45, -.02, -.34, 0, -.22); ctx.bezierCurveTo(.02, -.34, .12, -.45, .27, -.43); ctx.bezierCurveTo(.6, -.4, .56, .02, 0, .42); ctx.closePath(); ctx.restore(); }
G.likeburst = (ctx, t) => {
  dark(ctx);
  const cx = 960, cy = 450, sc = kfE([[.35, 1], [.45, .8], [.62, 1.25], [.9, 1]], t), S = 300 * sc;
  const ring = at(t, .45, .32); if (ring > 0 && ring < 1) { ctx.strokeStyle = rgba(D.rose, .7 * (1 - ring)); ctx.lineWidth = 34 * (1 - ring); ctx.beginPath(); ctx.arc(cx, cy, 80 + 200 * eo(ring), 0, 7); ctx.stroke(); }
  const pb = at(t, .45, .55); if (pb > 0 && pb < 1) for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 - Math.PI / 2 + .2, r = 120 + 150 * eo(pb), k = 1 - pb;
    disc(ctx, cx + Math.cos(an) * r, cy + Math.sin(an) * r, 16 * k, i % 2 ? '#FB7185' : D.amber); disc(ctx, cx + Math.cos(an + .24) * r * .82, cy + Math.sin(an + .24) * r * .82, 9 * k, i % 2 ? D.indigo : D.rose); }
  const f = sft(at(t, .43, .2));
  heart(ctx, cx, cy, S); ctx.lineWidth = 9 / sc * sc; ctx.strokeStyle = cmix('#A1A1AA', '#E11D48', f); ctx.lineJoin = 'round'; ctx.stroke();
  if (f > 0) { ctx.save(); heart(ctx, cx, cy, S); ctx.clip(); disc(ctx, cx, cy + S * .1, S * .7 * f, D.rose); ctx.restore(); }
  roll(ctx, '1,284', '1,285', 960, 760, 96, t, .45, D.ink, 'center');
  say(ctx, 'likes', 960, 850, 34, 400, D.mute, 'center');
  // tap marker
  const tp = at(t, .3, .3); if (tp > 0 && tp < 1) { ctx.strokeStyle = `rgba(255,255,255,${.6 * (1 - tp)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx + 90, cy + 90, 20 + 40 * tp, 0, 7); ctx.stroke(); }
};

// DP-07. Hold to confirm: fill runs while held, then the button springs into a green tick
G.holdok = (ctx, t) => {
  dark(ctx);
  const done = spr(at(t, 1.45, .55)), held = sft(at(t, .3, .12)) * (1 - sft(at(t, 1.45, .1))), sc = 1 - .03 * held;
  const w = Math.max(132, lerp(640, 132, done)), h = 132, x = 960 - w / 2, y = 474;
  ctx.save(); scaleAt(ctx, sc, 960, 540);
  rr(ctx, x, y, w, h, 66); ctx.fillStyle = cmix(D.raised, D.green, sft(at(t, 1.45, .3))); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke();
  const f = clamp((t - .35) / 1.1); if (f > 0 && t < 1.7) { ctx.save(); rr(ctx, x, y, w, h, 66); ctx.clip(); ctx.globalAlpha = 1 - sft(at(t, 1.45, .25)); ctx.fillStyle = D.blue2; ctx.fillRect(x, y, w * f, h); ctx.restore(); }
  xin(ctx, 1 - sft(at(t, 1.42, .18)), () => say(ctx, 'Hold to publish', 960, 541, 44, 600, D.ink, 'center'));
  const ck = spr(at(t, 1.6, .45)); if (ck > 0) { ctx.save(); scaleAt(ctx, ck, 960, 540); tick(ctx, 960, 540, 64, sft(at(t, 1.6, .3)), '#fff', 12); ctx.restore(); }
  ctx.restore();
  const pr = at(t, .3, .35); if (pr > 0 && pr < 1) { ctx.strokeStyle = `rgba(255,255,255,${.5 * (1 - pr)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(1110, 560, 26 + 50 * eo(pr), 0, 7); ctx.stroke(); }
  if (t > .25 && t < 1.55) { disc(ctx, 1110, 560, 22 * (1 - .15 * held), 'rgba(255,255,255,.9)'); }
  say(ctx, 'Published', 960, 690 - 14 * sft(at(t, 1.85, .4)), 40, 600, D.ink, 'center', sft(at(t, 1.85, .4)));
  say(ctx, 'Hold 1 s so nothing goes out by mistake', 960, 400, 30, 400, D.mute, 'center', 1 - sft(at(t, 1.45, .3)));
};

// DP-08. Command palette: background blurs, palette scales 96 → 100%, query types, highlight glides, Enter
function fauxApp(ctx, t, blur) {
  ctx.save(); if (blur > .01) ctx.filter = `blur(${(10 * blur).toFixed(1)}px)`;
  fill(ctx, D.bg); ctx.fillStyle = D.s1; ctx.fillRect(0, 0, 300, H); for (let i = 0; i < 7; i++) { rr(ctx, 40, 140 + i * 70, 220 - 50 * hash(i), 26, 13); ctx.fillStyle = i === 1 ? D.off : '#18181B'; ctx.fill(); }
  panel(ctx, 1340, 40, 520, 70, 20, D.s1); say(ctx, 'Search', 1380, 75, 28, 400, D.dim);
  const pr = at(t, .12, .16), dn = pr > 0 && pr < 1 ? 3 : 0; panel(ctx, 1730, 52 + dn, 100, 46, 12, D.raised); say(ctx, '⌘K', 1780, 76 + dn, 24, 600, D.mute, 'center');
  for (let i = 0; i < 6; i++) panel(ctx, 360 + (i % 3) * 510, 160 + Math.floor(i / 3) * 450, 480, 420, 24, D.card);
  ctx.restore(); if (blur > 0) { ctx.fillStyle = `rgba(0,0,0,${.5 * blur})`; ctx.fillRect(0, 0, W, H); }
}
G.palette = (ctx, t) => {
  const open = sft(at(t, .3, .4)) * (1 - sft(at(t, 3.7, .3)));
  fauxApp(ctx, t, open);
  if (open > 0) {
    ctx.save(); ctx.globalAlpha = open; scaleAt(ctx, t < 3.7 ? lerp(.96, 1, open) : lerp(.98, 1, open), 960, 500);
    const X = 480, Y = 170, Wp = 960; panel(ctx, X, Y, Wp, 640, 24, D.card);
    const q = 'captions', n = Math.floor(clamp((t - .85) * 12 / q.length) * q.length);
    ctx.strokeStyle = D.mute; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X + 56, Y + 58, 14, 0, 7); ctx.moveTo(X + 66, Y + 68); ctx.lineTo(X + 78, Y + 80); ctx.stroke();
    if (n === 0) say(ctx, 'Type a command…', X + 100, Y + 62, 34, 400, D.dim); else say(ctx, q.slice(0, n), X + 100, Y + 62, 34, 400, D.ink);
    if (n > 0 && (t * 2) % 1 < .6) { ctx.font = IN(34, 400); rr(ctx, X + 104 + ctx.measureText(q.slice(0, n)).width, Y + 42, 3, 40, 1.5); ctx.fillStyle = D.blue; ctx.fill(); }
    ctx.fillStyle = D.line; ctx.fillRect(X, Y + 120, Wp, 2);
    const A = [['Add captions', '#3B82F6'], ['Cut silences', '#14B8A6'], ['Find B-roll', '#6366F1'], ['Export 4K', '#F59E0B'], ['Share link', '#E11D48']],
      B = [['Add captions', '#3B82F6'], ['Translate captions', '#6366F1'], ['Style captions', '#14B8A6'], ['Burn in captions', '#F59E0B']];
    const sw = sft(at(t, 1.25, .3)), idx = stepv(t, [[0, 0], [2.0, 1], [2.45, 2]], .4, spr), ry = i => Y + 150 + i * 92;
    const enter = at(t, 3.05, .25), hl = enter > 0 ? lerp(.16, .32, Math.sin(Math.PI * enter)) : .16;
    rr(ctx, X + 16, ry(idx), Wp - 32, 80, 16); ctx.fillStyle = rgba(D.blue, hl); ctx.fill();
    const list = (L, a) => xin(ctx, a, () => L.forEach(([s, c], i) => { const yy = ry(i) + 40, act = 1 - clamp(Math.abs(idx - i)); panel(ctx, X + 40, yy - 26, 52, 52, 14, rgba(c, .18), false); disc(ctx, X + 66, yy, 9, c); say(ctx, s, X + 116, yy, 32, 600, cmix(D.mute, D.ink, act)); if (act > .5) { ctx.save(); ctx.globalAlpha *= act; panel(ctx, X + Wp - 100, yy - 22, 60, 44, 10, D.raised); say(ctx, '↵', X + Wp - 70, yy, 26, 600, D.mute, 'center'); ctx.restore(); } }));
    list(A, 1 - sw); list(B, sw);
    say(ctx, '↑↓ to move   ↵ to run   esc to close', X + 40, Y + 600, 24, 400, D.dim);
    ctx.restore();
  }
  const ts = spr(at(t, 3.95, .55)); if (ts > 0) { ctx.save(); ctx.globalAlpha = clamp(ts * 2); ctx.translate(0, 60 * (1 - ts)); panel(ctx, 760, 930, 400, 80, 40, D.raised); disc(ctx, 812, 970, 22, D.green); tick(ctx, 812, 970, 22, sft(at(t, 4.05, .25)), '#fff', 5); say(ctx, 'Captions added', 850, 970, 30, 600, D.ink); ctx.restore(); }
};

// DP-09. Checklist: box pops, tick draws, strike line runs across and the row dims to 55%
G.checklist = (ctx, t) => {
  dark(ctx);
  const X = 560, Y = 150, rows = ['Cut the dead air', 'Add captions', 'Colour grade', 'Music under voice', 'Export in 4K'], T = [.8, 1.25, 1.7, 2.15];
  const en = spr(at(t, 0, .55)); ctx.save(); ctx.globalAlpha = clamp(en * 2); scaleAt(ctx, lerp(.95, 1, en), 960, 540);
  panel(ctx, X, Y, 800, 780, 28, D.card);
  say(ctx, 'Edit checklist', X + 56, Y + 80, 48, 700, D.ink);
  const done = T.filter(x => t >= x + .05).length, prev = Math.max(0, done - 1), lastT = done ? T[done - 1] + .05 : 0;
  const cw = roll(ctx, String(prev), String(done), X + 744, Y + 82, 36, t, lastT, D.mute, 'right', 600);
  say(ctx, ' of 5', X + 744, Y + 82, 36, 600, D.mute, 'left');
  for (let i = 0; i < 5; i++) { rr(ctx, X + 56 + i * 140, Y + 150, 128, 10, 5); ctx.fillStyle = D.off; ctx.fill(); const f = i < 4 ? spr(at(t, T[i] + .1, .5)) : 0; if (f > 0) { rr(ctx, X + 56 + i * 140, Y + 150, 128 * Math.min(1.05, f), 10, 5); ctx.fillStyle = D.blue; ctx.fill(); } }
  rows.forEach((s, i) => {
    const a = sft(at(t, .1 + i * .06, .35)); if (a <= 0) return; const y = Y + 250 + i * 110; ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, 14 * (1 - a));
    const tt = T[i], b = tt !== undefined ? spr(at(t, tt, .5)) : 0, k = tt !== undefined ? sft(at(t, tt + .05, .22)) : 0, st = tt !== undefined ? sft(at(t, tt + .12, .32)) : 0;
    rr(ctx, X + 56, y - 28, 56, 56, 16); ctx.strokeStyle = '#3F3F46'; ctx.lineWidth = 3; ctx.stroke();
    if (b > 0) { ctx.save(); scaleAt(ctx, lerp(.6, 1, b), X + 84, y); rr(ctx, X + 56, y - 28, 56, 56, 16); ctx.fillStyle = D.blue2; ctx.fill(); ctx.restore(); tick(ctx, X + 84, y, 30, k, '#fff', 6); }
    say(ctx, s, X + 140, y, 38, 600, D.ink, 'left', 1 - .45 * st);
    if (st > 0) { ctx.font = IN(38, 600); const w = ctx.measureText(s).width; ctx.fillStyle = 'rgba(244,244,245,.75)'; ctx.fillRect(X + 136, y - 2, (w + 8) * st, 4); }
    ctx.restore();
  });
  ctx.restore();
};

// DP-10. Rubber dock as a chapter bar: the leading edge springs fast, the trailing edge lags, so the pill stretches
G.dock = (ctx, t) => {
  broll(ctx);
  const tabs = ['Intro', 'Setup', 'Demo', 'Results'], tw = 220, X = 960 - (tabs.length * tw + 16) / 2, Y = 870, steps = [[0, 0], [1.0, 1], [2.2, 2], [3.4, 3]];
  const en = spr(at(t, 0, .55)); ctx.save(); ctx.globalAlpha = clamp(en * 2); ctx.translate(0, 50 * (1 - en));
  panel(ctx, X, Y, tabs.length * tw + 16, 104, 52, 'rgba(9,9,11,.86)');
  let i = 0; while (i + 1 < steps.length && t >= steps[i + 1][0]) i++;
  const tl = k => X + 8 + k * tw; let L = tl(0), R = tl(0) + tw;
  if (i > 0) { const a = steps[i - 1][1], b = steps[i][1], t0 = steps[i][0], fwd = b > a, lead = spr(at(t, t0, .34)), trail = spr(at(t, t0 + .04, .7));
    L = lerp(tl(a), tl(b), fwd ? trail : lead); R = lerp(tl(a) + tw, tl(b) + tw, fwd ? lead : trail); }
  rr(ctx, L, Y + 8, R - L, 88, 44); ctx.fillStyle = D.ink; ctx.fill();
  tabs.forEach((s, k) => { const c = tl(k) + tw / 2, on = clamp(1 - Math.abs(((L + R) / 2) - c) / tw); say(ctx, s, c, Y + 53, 32, 600, cmix(D.mute, D.bg, on), 'center'); });
  const ch = steps[i][1] + 1, pv = i > 0 ? steps[i - 1][1] + 1 : 1;
  ctx.font = MN(26, 600); ctx.fillStyle = 'rgba(244,244,245,.7)'; ctx.textBaseline = 'middle'; ctx.fillText('CHAPTER', X + 24, Y - 50);
  roll(ctx, '0' + pv, '0' + ch, X + 24 + ctx.measureText('CHAPTER ').width, Y - 50, 30, t, steps[i][0], D.ink, 'left', 600);
  ctx.restore();
};

// DP-11. Storage meter: stacked segments spring open in turn, then one is picked and the rest dim
G.meter = (ctx, t) => {
  dark(ctx);
  const segs = [['Editing', 18, D.blue], ['B-roll', 9, D.teal], ['Captions', 6, D.indigo], ['Music', 3, D.amber], ['Export', 2, D.rose]], tot = 38;
  say(ctx, 'Where the hours go', 210, 250, 64, 700, D.ink, 'left', sft(at(t, 0, .4)));
  say(ctx, 'Hours per finished video', 210, 320, 32, 400, D.mute, 'left', sft(at(t, .1, .4)));
  const X = 210, Y = 510, Wb = 1500, Hb = 72, gap = 8, pick = sft(at(t, 2.3, .35));
  rr(ctx, X, Y, Wb, Hb, 20); ctx.fillStyle = D.s1; ctx.fill();
  let x = X; const pos = [];
  segs.forEach(([n, v, c], i) => { const w = (Wb - gap * 4) * v / tot * spr(at(t, .4 + i * .12, .65)); pos.push([x, w]); if (w > 1) { ctx.beginPath(); ctx.roundRect(x, Y, w, Hb, i === 0 ? [20, 8, 8, 20] : i === segs.length - 1 ? [8, 20, 20, 8] : 8); ctx.fillStyle = c; ctx.globalAlpha = i === 0 ? 1 : 1 - .7 * pick; ctx.fill(); ctx.globalAlpha = 1; } x += w + (w > 1 ? gap : 0); });
  segs.forEach(([n, v, c], i) => { const a = sft(at(t, .6 + i * .12, .4)), lx = X + i * 300, ly = 680; ctx.save(); ctx.globalAlpha = a * (i === 0 ? 1 : 1 - .6 * pick); disc(ctx, lx + 12, ly, 12, c); say(ctx, n, lx + 38, ly, 30, 600, D.ink); say(ctx, Math.round(v * eo(at(t, .6 + i * .12, .8))) + ' h', lx + 38, ly + 48, 30, 400, D.mute); ctx.restore(); });
  const b = spr(at(t, 2.35, .55)); if (b > 0) { const [sx, sw] = pos[0], cx = sx + sw / 2; ctx.save(); ctx.globalAlpha = clamp(b * 2); scaleAt(ctx, lerp(.6, 1, b), cx, Y - 30);
    panel(ctx, cx - 190, Y - 120, 380, 80, 20, D.raised); ctx.fillStyle = D.raised; ctx.beginPath(); ctx.moveTo(cx - 14, Y - 41); ctx.lineTo(cx + 14, Y - 41); ctx.lineTo(cx, Y - 24); ctx.fill();
    say(ctx, 'Editing  ·  18 h  ·  47%', cx, Y - 80, 32, 600, D.ink, 'center'); ctx.restore(); }
};
