/* SchoolCrush: a love note is cut and folded into a paper windmill -> the windmill is the logo flower -> it spins: a fan ->
   every round thing the shop sells, in one pink ring -> the nylon -> the flower printed on it opens on their world -> logo -> dot. */
const PURPLE = '#9106B7', PETAL = '#DD92ED', CRUSH = '#DA35F3', INK = '#1A0094', BLUSH = '#FDF5FF', PLUM = '#76208D', SHADE = '#D9D9D9', WHITE = '#FFFFFF';
const A = 330, K = A * Math.SQRT2 / 117.7, R0 = 35.2 * Math.PI / 180, CY = -215, RR = 250;      // paper half-size, flower scale, windmill->flower turn, where round things sit
let STAR, PIN, L = {};
// photo: where its round head is (px) and its radius
const FANS = { orange: [296, 297, 288], teal: [300, 275, 293], yellow: [357, 288, 292], green: [309, 307, 300] };
function init(S) {
  const c = Math.cos(-R0), s = Math.sin(-R0), raw = S.shape(LOGO.star); STAR = S.poly(raw.rings.map(r => r.map(([x, y]) => [(x * c - y * s) * K, (x * s + y * c) * K])));
  L.star = raw; const pts = []; for (let i = 0; i < 4; i++) for (const [x, y] of [[-A / 2, -A / 2], [0, -A], [A, -A]]) { const q = i * Math.PI / 2; pts.push([x * Math.cos(q) - y * Math.sin(q), x * Math.sin(q) + y * Math.cos(q)]); } 
  const seg = (P, n) => { const d = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), T = d.reduce((a, b) => a + b, 0), o = []; for (let k = 0; k < n; k++) { let q = T * k / n, i = 0; while (q > d[i]) q -= d[i++]; o.push([S.mix(P[i][0], P[i + 1][0], q / d[i]), S.mix(P[i][1], P[i + 1][1], q / d[i])]); } return o; };
  const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)], r = 73.8, i0 = [17, -52], tip = [116, -20], mx = (i0[0] + tip[0]) / 2, my = (i0[1] + tip[1]) / 2, dx = tip[0] - i0[0], dy = tip[1] - i0[1], dd = Math.hypot(dx, dy), hh = Math.sqrt(r * r - dd * dd / 4), ce = [mx - dy / dd * hh, my + dx / dd * hh], a0 = Math.atan2(i0[1] - ce[1], i0[0] - ce[0]), a1 = Math.atan2(tip[1] - ce[1], tip[0] - ce[0]), arc = Array.from({ length: 61 }, (_, k) => [ce[0] + r * Math.cos(S.mix(a0, a1, k / 60)), ce[1] + r * Math.sin(S.mix(a0, a1, k / 60))]), p1 = [], p2 = [];
  for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2; p1.push(...seg([pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]], 120), ...seg([pts[i * 3 + 2], pts[(i * 3 + 3) % 12]], 60)); p2.push(...[...seg(arc, 120), ...seg([tip, [52, 17]], 60)].map(p => rot([p[0] * K, p[1] * K], q - R0))); }
  PIN = S.poly([p1]); L.p1 = p1; L.p2 = p2;
  const split = d => { const subs = d.match(/M[^M]*/g).map(q => ({ d: q, b: S.shape(q).box })), out = []; for (const q of subs.sort((a, b) => b.b.w * b.b.h - a.b.w * a.b.h)) { const host = out.find(o => q.b.x >= o.b.x - 1 && q.b.x + q.b.w <= o.b.x + o.b.w + 1 && q.b.y >= o.b.y - 1 && q.b.y + q.b.h <= o.b.y + o.b.h + 1); host ? host.d += q.d : out.push(q); } return out.sort((a, b) => a.b.x - b.b.x).map(o => ({ b: o.b, path: new Path2D(o.d) })); };
  L.school = split(LOGO.school); L.crush = split(LOGO.crush); L.tag = new Path2D(LOGO.tag);
}
const disc = (x, y, r, col) => { S.c.fillStyle = col; S.c.beginPath(); S.c.arc(x, y, r, 0, 7); S.c.fill(); };
const ring = (x, y, r, w, col) => { if (r <= 0 || w <= 0) return; S.c.strokeStyle = col; S.c.lineWidth = w; S.c.beginPath(); S.c.arc(x, y, r, 0, 7); S.c.stroke(); };
const rr = (x, y, w, h, r, col) => { S.c.fillStyle = col; S.c.beginPath(); S.c.roundRect(x, y, w, h, r); S.c.fill(); };
const poly = (p, col) => { S.c.fillStyle = col; S.c.beginPath(); p.forEach((q, i) => S.c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); S.c.closePath(); S.c.fill(); };
const flower = (x, y, R, rot, col) => S.with({ x, y, rot, s: R / 117.7 }, () => S.fill(L.star, col));          // the exact logo flower
const img = (n, x, y, s, ax, ay) => { const i = S.img[n]; if (i) S.c.drawImage(i, x - ax * s, y - ay * s, i.width * s, i.height * s); };
const turn = t => { const u = t / S.P, tau = Math.max(0, t - S.b(16)); return S.mix(0, R0, S.p(u, 13, 14.5, 'io')) - .8 * S.p(u, 14.7, 15.9, 'io') + 13 * (tau - (1 - Math.exp(-7 * tau)) / 7); };

function note(t) {                                            // u 0..16: write, cut, fold, pin, bloom
  const c = S.c, u = t / S.P, P = S.p; S.bg(BLUSH);
  const size = 128, W = S.word('Dear crush,', { size, font: 'Cor', weight: 'italic 500', measure: true }), wr = P(u, .5, 2.7, 'lin'), edge = P(u, 3.3, 5, 'io'), fill = P(u, 4.7, 5.5, 'out'), bloom = P(u, 13, 14.5, 'snap');
  const corner = [[-A, -A], [A, -A], [A, A], [-A, A]], box = S.poly([corner]), ly = 40;
  S.with({ rot: turn(t), s: (1 + .05 * Math.exp(-Math.max(0, u - 12) * 5) * (u > 12)) * S.mix(1, .92, P(u, 14.7, 15.9)) }, () => {
    if (bloom > 0) { S.fill(bloom < 1 ? S.poly([L.p1.map((p, i) => [S.mix(p[0], L.p2[i][0], bloom), S.mix(p[1], L.p2[i][1], bloom)])]) : STAR, PETAL); }
    if (bloom <= 0) {
      if (fill > 0) { c.save(); c.beginPath(); c.arc(-A, -A, 1000 * fill, 0, 7); c.clip();
        if (fill < 1) poly(corner, PETAL); else for (let i = 0; i < 4; i++) S.with({ rot: i * Math.PI / 2 }, () => poly([[0, 0], [-A / 2, -A / 2], [0, -A], [A, -A]], PETAL)); S.c.strokeStyle = PETAL; S.c.lineWidth = 1.5; S.c.beginPath(); S.c.moveTo(-A / 2, -A / 2); S.c.lineTo(A / 2, A / 2); S.c.moveTo(A / 2, -A / 2); S.c.lineTo(-A / 2, A / 2); S.c.stroke(); c.restore(); }
      if (edge > 0 && u < 8) { c.lineWidth = 6; const n = edge * 4; c.strokeStyle = PETAL; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...corner[0]); for (let i = 0; i < 4; i++) { const g = S.clamp(n - i), a = corner[i], b = corner[(i + 1) % 4]; if (g > 0) c.lineTo(S.mix(a[0], b[0], g), S.mix(a[1], b[1], g)); } c.stroke(); }
    }
    const txt = 1 - P(u, 12.6, 13.1, 'lin'); if (txt > 0 && wr > 0) { c.save(); c.globalAlpha *= txt; c.beginPath(); c.rect(-W / 2 - 30, -200, (W + 70) * wr, 400); c.clip(); S.font(size, 'Cor', 'italic 500'); c.textAlign = 'left'; c.fillStyle = INK; c.fillText('Dear crush,', -W / 2, ly); c.restore(); }
    for (let i = 0; i < 4; i++) S.with({ rot: i * Math.PI / 2 }, () => {                           // four corners
      const th = Math.PI * P(u, 8 + i, 8.55 + i, 'io'), q = [-A / 2, -A / 2], m = [0, -A], k = Math.cos(th), tip = [q[0] - A / 2 * k, q[1] - A / 2 * k]; const tk = 1 - P(u, 13, 13.7, 'io'), sh = p => [p[0] * tk, p[1] * tk]; if (fill >= 1 && tk > 0) poly([sh(m), sh(q), sh(tip)], k > 0 ? S.blend(PETAL, INK, .10 * Math.sin(th)) : S.blend(S.blend(PURPLE, INK, .25 * Math.sin(th)), PETAL, P(u, 13, 14, 'lin')));
      const cut = P(u, 6 + i * .5, 6.28 + i * .5, 'out'); if (cut > 0 && u < 12.9) { c.strokeStyle = BLUSH; c.lineWidth = 7; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-A - 4, -A - 4); const e = S.mix(A, A * .5, cut); c.lineTo(-e, -e); if (th < .1) c.stroke(); } });
  });
  // the pink dot is the pen, the blade, then the pin
  let x = 0, y = 0; const pen = [-W / 2 - 20 + (W + 50) * wr, ly - 34 + 30 * Math.sin(wr * 62) * (wr < 1 && wr > 0)];
  if (u < .5) { const g = P(u, .1, .5); x = S.mix(0, -W / 2 - 20, g); y = S.mix(0, ly - 34, g); }
  else if (u < 2.9) [x, y] = pen;
  else if (u < 5) { const g = P(u, 2.9, 3.3); const n = edge * 4, i = Math.min(3, n | 0), f = n - i, a = corner[i], b = corner[(i + 1) % 4]; x = S.mix(W / 2 + 30, S.mix(a[0], b[0], f), u < 3.3 ? g : 1); y = S.mix(ly - 34, S.mix(a[1], b[1], f), u < 3.3 ? g : 1); }
  else if (u < 8) { const v = S.clamp((u - 6) / .5, 0, 3.999), i = v | 0, f = v - i, dir = corner[i]; if (u < 6) { const g = P(u, 5.4, 6); x = dir[0] * (1 + .12 * g); y = dir[1] * (1 + .12 * g); } else { const g = P(f, 0, .5, 'out'), h = P(f, .5, 1, 'io'), nx = corner[Math.min(3, i + 1)], e = S.mix(1.12, .5, g); x = S.mix(dir[0] * e, nx[0] * 1.12, i < 3 ? h : 0); y = S.mix(dir[1] * e, nx[1] * 1.12, i < 3 ? h : 0); if (i === 3) { x = dir[0] * S.mix(e, 1.12, h); y = dir[1] * S.mix(e, 1.12, h); } } }
  else { const g = P(u, 8, 9), d = P(u, 11.55, 12, 'in'); x = S.mix(-A * 1.12, 0, g); y = S.mix(A * 1.12, -A - 190, g) + 14 * Math.sin((u - 8) * Math.PI) * (1 - d); x = S.mix(x, 0, d); y = S.mix(y, 0, d); }
  const pin = P(u, 11.9, 12.3, 'back'); disc(x, y, S.mix(16, 30, pin), CRUSH);
}
const fanDrawn = (t, head = 1) => {                           // the flower becomes the blades
  const u = t / S.P, P = S.p, g = P(u, 16, 16.9, 'io'), y = S.mix(0, CY, g), hp = P(u, 18, 18.5, 'back'), sway = .05 * Math.sin((u - 18) * Math.PI) * P(u, 18.5, 19, 'lin');
  if (hp > 0) S.with({ y: 620 * (1 - hp) }, () => { rr(-62, CY + RR - 6, 124, 60, 0, BLUSH); rr(-112, CY + RR + 42, 224, 430, 62, BLUSH); S.c.save(); S.c.beginPath(); S.c.roundRect(-112, CY + RR + 42, 224, 430, 62); S.c.clip(); S.c.fillStyle = PETAL; S.c.fillRect(-112, CY + RR + 190, 224, 300); S.c.restore(); disc(0, CY + RR + 118, 32, CRUSH); });
  S.with({ y, rot: sway }, () => { const f = P(u, 17, 17.45, 'back'); if (f > 0) { disc(0, 0, RR * f, S.blend(PURPLE, INK, .45)); }
    flower(0, 0, S.mix(467 * .92, 205, g), turn(t) - R0, PETAL);
    if (f > 0) { S.c.strokeStyle = S.rgb(BLUSH, .8); S.c.lineWidth = 5; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, e = P(u, 17.1 + i * .02, 17.5 + i * .02, 'out'); S.c.beginPath(); S.c.moveTo(Math.cos(a) * 64, Math.sin(a) * 64); S.c.lineTo(Math.cos(a) * S.mix(64, RR - 12, e), Math.sin(a) * S.mix(64, RR - 12, e)); S.c.stroke(); } ring(0, 0, (RR - 14) * f, 30, BLUSH); ring(0, 0, 64 * f, 6, BLUSH); }
    disc(0, 0, S.mix(30, 46, f), CRUSH); });
};
const halo = (t, x = 0, y = CY, r = RR + 34) => { const u = t / S.P, b = u - Math.floor(u); ring(x, y, r + 16 * Math.exp(-b * 6), 13, CRUSH); };
const pop = (t, n) => S.mix(.9, 1, S.p(t / S.P, n, n + .5, 'back'));
const fanPhoto = (t, n, k) => { const [x, y, r] = FANS[k]; S.with({ y: CY, s: pop(t, n), rot: .05 * (n % 2 ? -1 : 1) * (1 - S.p(t / S.P, n, n + .9, 'out')) }, () => img(k, 0, 0, RR / r, x, y)); };
const lightSc = (t, on) => { const u = t / S.P; S.bg(on ? PETAL : INK); const s = 2 * 372 / 1100, cy = -95; S.with({ y: cy, s: pop(t, 24) }, () => { if (on) { disc(0, 0, 300, WHITE); flower(0, 0, 205 * S.p(u, 25, 25.5, 'back'), 0, PETAL); disc(0, 0, 24 * S.p(u, 25.15, 25.5, 'back'), CRUSH); } S.c.save(); if (!on) S.c.filter = 'brightness(.38)'; img('selfie', 0, 0, s, 550, 480); S.c.restore(); }); halo(t, 0, cy, 415); };
const sunsetSc = t => { S.bg(BLUSH); S.with({ y: CY, s: pop(t, 26) }, () => img('sunset', 0, 0, .84, 250, 182)); halo(t, 0, CY, 225); };
const micSc = t => { const u = t / S.P; S.bg(CRUSH); const cy = -185, b = u - Math.floor(u); for (let i = 3; i >= 0; i--) { const r = 250 + (i + b) * 175; ring(0, cy, r, S.mix(20, 5, (i + b) / 4), S.rgb(BLUSH, .95 * (1 - (i + b) / 4.6))); } S.with({ y: cy, s: pop(t, 28) * (1 + .03 * Math.exp(-b * 6)) }, () => img('mic', 0, 0, 1.16, 203, 140)); };
const bagAt = (fx, fy, s, px = 0, py = 0) => img('bag', px, py, s, fx, fy);
const LAST = [1501, 858], BF = [459, 1500];                  // full stop after "here", and the flower printed on the nylon (bag px)
function nylon(t) {                                          // u 32..36
  const u = t / S.P, P = S.p, back = P(u, 33.5, 34.2, 'snap'), into = P(u, 35.25, 36, 'in'), fx = S.mix(980, 998, back), fy = S.mix(960, 1483, back), s0 = S.mix(.77, .352, back), cap = S.mix(0, -45, back);
  S.bg(PETAL);
  if (into <= 0) { bagAt(fx, fy, s0 * (1 + .02 * Math.exp(-Math.max(0, u - 34.1) * 5) * (u > 34.1)), 0, cap); const d = 1 - P(u, 33.5, 33.9, 'lin'); if (d > 0 && u > 32.6) disc((LAST[0] - fx) * s0, (LAST[1] - fy) * s0 + cap, (11 + 14 * Math.exp(-(u - 32.6) * 4)) * d, CRUSH); }
  else { const px = S.mix((BF[0] - 998) * .352, 0, S.E.io(into)), py = S.mix((BF[1] - 1483) * .352 - 45, -40, S.E.io(into)), s = .352 * (470 / 43.5 / .352) ** into; bagAt(BF[0], BF[1], s, px, py); S.c.save(); S.c.globalAlpha = P(into, .35, .6, 'lin'); S.bg(PURPLE); S.c.globalAlpha = P(into, .2, .4, 'lin'); flower(px, py, 43.5 * s, 0, BLUSH); S.c.restore(); }
}
const WIN = [['w1', 800, 800, .67, PURPLE], ['w2', 800, 800, 1, PETAL], ['w3', 800, 800, .74, INK], ['w4', 800, 800, .68, CRUSH]];
function world(t) {                                          // u 36..40: photos inside the flower
  const u = t / S.P, P = S.p, i = S.clamp(Math.floor(u - 36), 0, 3); S.bg(WIN[i][4]); flower(0, -40, 470, 0, BLUSH); const one = (n, z) => { const [k, x, y, s] = WIN[n]; img(k, 0, 0, s * z, x, y); };
  S.with({ y: -40, s: 1 + .03 * Math.exp(-(u - 36 - i) * 6) }, () => { S.c.save(); S.c.scale(470 / 117.7, 470 / 117.7); S.c.clip(L.star.path); S.c.scale(117.7 / 470, 117.7 / 470); const z = n => 1.08 - .05 * S.clamp(u - 36 - n, 0, 1.3); if (i) one(i - 1, z(i - 1)); const g = P(u, 36 + i, 36.3 + i, 'out'); S.c.beginPath(); S.c.arc(0, 0, 500 * g, 0, 7); S.c.clip(); one(i, z(i)); S.c.restore(); }); const f = P(u, 39.6, 39.9, 'lin'); if (f > 0) flower(0, -40, 470, 0, S.rgb(PETAL, f));
}
const LS = .87, LX = 679, LY = 689, OY = -90, FP = [(260 - LX) * LS, (772 - LY) * LS + OY];     // logo scale and centre; where its flower sits
function logo(t) {                                           // u 40..52: the real logo, then back to the dot
  const u = t / S.P, P = S.p, c = S.c; S.bg(BLUSH); const go = P(u, 40, 40.9, 'snap'), fold = P(u, 49.4, 50.1, 'in'), leave = P(u, 50, 51.2, 'io');
  S.with({ x: FP[0], y: FP[1], s: 1 - fold }, () => S.with({ x: -FP[0], y: -FP[1] + OY, s: LS }, () => { c.translate(-LX, -LY);
    const w = P(u, 40.55, 41.2, 'back'); if (w > 0) { const W = 1038 * Math.max(.14, w), h = 265 * Math.min(1, P(u, 40.55, 40.85, 'back')); c.save(); c.translate(143.5, 491.5 + 132.5); const sh = P(u, 41.1, 41.5, 'out'); if (sh > 0) { c.fillStyle = SHADE; c.beginPath(); c.roundRect(32.5 * sh, -132.5 + 32.5 * sh, 1038, 267, 70); c.fill(); } c.beginPath(); c.roundRect(0, -h / 2, W, h, Math.min(70, h / 2)); c.fillStyle = WHITE; c.fill(); c.strokeStyle = PLUM; c.lineWidth = 5; c.stroke(); c.restore(); }
    const put = (arr, col, at, step) => arr.forEach((g, i) => { const x = P(u, at + i * step, at + .5 + i * step, 'back'); if (x <= 0) return; c.save(); c.beginPath(); c.rect(g.b.x - 30, 515, g.b.w + 60, 150); if (x < 1) c.clip(); c.translate(0, 150 * (1 - x)); c.fillStyle = col; c.fill(g.path, 'evenodd'); c.restore(); });
    put(L.school, '#DFABE9', 41, .12); put(L.crush, CRUSH, 42, .2);
    const tg = P(u, 44.1, 46.4, 'lin'); if (tg > 0) { c.save(); c.beginPath(); c.rect(440, 690, 470 * tg, 30); c.clip(); c.fillStyle = '#C873DC'; c.fill(L.tag); c.restore(); } }));
  const cta = P(u, 45.5, 46.1, 'out') * (1 - P(u, 49.2, 49.6, 'lin')); if (cta > 0) { c.save(); c.globalAlpha = cta; c.textAlign = 'center'; c.fillStyle = INK; S.font(40, 'Out', 500); c.fillText('Order on WhatsApp', 0, 232 + 30 * (1 - cta)); S.font(74, 'Out', 800); c.fillText('0913 324 6133', 0, 312 + 30 * (1 - cta)); S.font(40, 'Out', 500); c.fillText('@_schoolcrush_', 0, 378 + 30 * (1 - cta)); c.restore(); }
  const end = [0, 0], fx = S.mix(S.mix(0, FP[0], go), end[0], leave), fy = S.mix(S.mix(-40, FP[1], go), end[1], leave) - 190 * Math.sin(Math.PI * leave), R = S.mix(S.mix(470, 117.7 * LS, go), 14, P(u, 50.5, 51.3, 'io')) * (1 + .1 * Math.exp(-Math.max(0, u - 40.9) * 6) * (u > 40.9)); const gone = P(u, 51.1, 51.5, 'lin');
  if (gone < 1) flower(fx, fy, R * (1 - gone), 2 * Math.PI * (S.p(u, 40, 41, 'io') + P(u, 50, 51.4, 'io') * 2), S.blend(PETAL, CRUSH, P(u, 50.4, 51.2, 'lin'))); const d = P(u, 51, 51.4, 'out'); if (d > 0) disc(0, 0, 16 * d, CRUSH);
}
function draw(S, t) {
  for (const c of [20, 21, 22, 23, 24, 26, 36, 37, 38, 39]) if (t < S.b(c) && t > S.b(c) - .0095) t = S.b(c);   // hard cuts fall between frames, so motion blur never mixes two pictures
  const u = t / S.P, P = S.p, cuts = [[20, INK, 'orange'], [21, PETAL, 'teal'], [22, PURPLE, 'yellow'], [23, BLUSH, 'green']], sc = n => { const [b, bg, k] = cuts[n]; S.bg(bg); halo(t); fanPhoto(t, b, k); };
  const drawn = () => { S.bg(PURPLE); if (u >= 17) { const x = P(u, 17.3, 17.8, 'back'); if (x > 0) halo(t, 0, CY, (RR + 34) * x); } };
  if (u < 15.8) note(t);
  else if (u < 20) { S.iris(P(u, 15.8, 16.5, 'io'), 0, 0, () => note(t), drawn); if (u > 16) fanDrawn(t); else { const w = P(u, 15.8, 16, 'lin'); S.with({ rot: turn(t), s: .92 }, () => { if (w > 0) S.fill(STAR, PETAL); }); disc(0, 0, 30, CRUSH); } }
  else if (u < 24) { const n = Math.floor(u - 20); sc(n); }
  else if (u < 25) lightSc(t, 0);
  else if (u < 26) S.iris(P(u, 25, 25.25, 'out'), 0, -95, () => lightSc(t, 0), () => lightSc(t, 1));
  else if (u < 27.85) sunsetSc(t);
  else if (u < 31.5) S.iris(P(u, 27.85, 28.2, 'io'), 0, CY, () => sunsetSc(t), () => micSc(t));
  else if (u < 36) { const up = P(u, 31.5, 32.1, 'expo'); if (up < 1) { micSc(t); S.with({ y: (2 * S.hh + 260) * (1 - up) }, () => bagAt(980, 960, .77)); } else { nylon(t); const g = P(u, 31.9, 32.6, 'io'); if (g < 1 && u < 32.6) { const x = (LAST[0] - 980) * .77, y = (LAST[1] - 960) * .77; disc(S.mix(0, x, g), S.mix(-185, y, g) - 120 * Math.sin(Math.PI * g), S.mix(46, 24, g), CRUSH); } } }
  else if (u < 39.85) world(t);
  else { S.iris(P(u, 39.85, 40.35, 'io'), 0, -40, () => world(Math.min(t, S.b(39.99))), () => logo(Math.max(t, S.b(40)))); }
  S.caption(t, { font: 'Out', weight: 600, size: 46, y: S.fmt === '9x16' ? 640 : S.hh - 92, color: INK, plate: t => t > 8 && t < 18.7 ? BLUSH : 0, skip: ['l8'] });
}
window.FILM = { duration: 26, fps: 60, init, draw, fonts: ['italic 500 40px "Cor"', '600 40px "Out"'], images: { orange: 'photos/fan-orange.webp', teal: 'photos/fan-teal.webp', yellow: 'photos/fan-yellow.webp', green: 'photos/fan-green.webp', selfie: 'photos/selfie.webp', sunset: 'photos/sunset.webp', mic: 'photos/mic-solo.webp', bag: 'photos/bag.webp', w1: 'photos/w1.jpg', w2: 'photos/w2.jpg', w3: 'photos/w3.jpg', w4: 'photos/w4.jpg' } };
