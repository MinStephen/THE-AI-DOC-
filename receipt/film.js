// The Non-GMO Master Cookbook: The Receipt. A pure function of time: window.seek(t) paints frame t.
// Timing is in beats (u) on the 90 bpm grid in beats.json; docs/shotlist.md is the plan this file follows.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, bump, springU, springKeys, SPRING, wobble, font, layout, glyph, text, fill, cover, rrect, hash01, mix } = M;

const C = {
  black: '#0B0B0C', paper: '#EEEBE3', ink: '#1C1B19', inkDim: '#6B6760', red: '#E0303A',
  forest: '#1E3A2E', forestDeep: '#152A21', cream: '#F6F0E2', gold: '#D6B05C', white: '#F4F2EE', grey: '#8D8A84',
};
const D = 'Display', UI = 'UI';
const P = FORMAT.portrait;
const S = FORMAT.safe;
const pick = FORMAT.pick;

// ------------------------------------------------------------------ copy
const R1 = {
  head: ['CORNER STORE', 'RECEIPT  #0417'],
  lines: [
    ['INSTANT NOODLES', 'x2'], ['  FLAVOUR ENHANCER E621'], ['  ANTIOXIDANT E319'],
    ['SOFT DRINK 50CL', 'x1'], ['  GLUCOSE-FRUCTOSE SYRUP'], ['  PRESERVATIVE E211'],
    ['STOCK CUBES', 'x4'], ['  HYDROGENATED FAT'], ['  COLOUR E150D'],
    ['SLICED WHITE BREAD', 'x1'], ['  EMULSIFIER E471'],
  ],
  total: ['TOTAL', 'YOUR HEALTH'], stamp: 'PAID IN FULL', t0: 0.1, dt: 0.6, color: C.red,
};
const R2 = {
  head: ['OPEN MARKET', 'SATURDAY MORNING'],
  lines: [
    ['BLACK-EYED BEANS', '2 CUPS'], ['PLUM TOMATOES', '6'], ['RED BELL PEPPERS', '3'],
    ['SCOTCH BONNET', '1'], ['ONIONS', '2'], ['RED PALM OIL', '3 TBSP'], ['GROUND CRAYFISH', '2 TBSP'],
    ['HIDDEN INGREDIENTS', '0'],
  ],
  total: ['TOTAL', 'YOUR HEALTH'], stamp: 'NOTHING HIDDEN', t0: 62.4, dt: 0.6, color: C.gold,
};
R1.totalAt = 7.25; R2.totalAt = R2.t0 + R2.lines.length * R2.dt + 0.25;
R1.stampAt = 8; R2.stampAt = 68.5;
R1.stampY = 2.6; R2.stampY = 7.2;

const DISHES = [
  ['n_egusi', 'Egusi Soup', 480, 'NIGERIAN'], ['w_pancakes', 'Banana Pancakes', 345, 'WESTERN'],
  ['n_suya', 'Beef Suya', 440, 'NIGERIAN'], ['w_roastchk', 'Roast Chicken & Veg', 590, 'WESTERN'],
  ['n_moimoi', 'Moi Moi', 420, 'NIGERIAN'], ['w_minestrone', 'Minestrone', 245, 'WESTERN'],
  ['n_peppersoup', 'Catfish Pepper Soup', 300, 'NIGERIAN'], ['w_pizza', 'Whole-Wheat Pizza', 540, 'WESTERN'],
];
const MONTAGE0 = 36, CHOP = 28, PAGES0 = 52, R2U = 62, END0 = 72;

// ------------------------------------------------------------------ hits (sfx.mjs voices every one)
const HITS = [];
const typeHits = (R) => {
  R.lines.forEach((_, i) => HITS.push([R.t0 + i * R.dt, `print ${i}`, 'type', { n: 7, len: 0.28, gain: 0.13 }]));
  HITS.push([R.totalAt, 'print total', 'type', { n: 9, len: 0.3, gain: 0.15 }]);
};
typeHits(R1);
HITS.push(
  [8, 'stamp YOUR HEALTH', 'impact', { gain: 0.6 }],
  [10, 'receipt whips away', 'whoosh', { len: 0.45, from: 300, to: 2400, gain: 0.22 }],
  ...[0, 1, 2, 3, 4, 5].map((k) => [11 + k * 0.25, `count ${k}`, 'tick', { gain: 0.16 }]),
  [12.5, '55% lands', 'thud', { pitch: 140, gain: 0.35 }],
  [16, 'Cheap.', 'thud', { pitch: 150, gain: 0.42 }],
  [17, 'Fast.', 'thud', { pitch: 140, gain: 0.42 }],
  [18, 'Engineered.', 'thud', { pitch: 110, gain: 0.5 }],
  [20.5, 'WHO card', 'whoosh', { len: 0.35, from: 500, to: 1800, gain: 0.15 }],
  [22, 'chip heart', 'click'], [22.5, 'chip diabetes', 'click'], [23, 'chip cancer', 'click'],
  [28, 'the knife', 'whoosh', { len: 0.32, from: 2500, to: 9000, peak: 0.95, gain: 0.32 }],
  [28, 'the cut', 'impact', { gain: 0.75 }],
  [29, 'Two kitchens.', 'pop', { pitch: 'D5' }], [31, 'One table.', 'pop', { pitch: 'F#5' }], [33, 'Real food.', 'pop', { pitch: 'A5' }],
  [MONTAGE0, 'whip to the table', 'whoosh', { len: 0.4, from: 400, to: 2600, gain: 0.22 }],
  ...DISHES.map((d, i) => [MONTAGE0 + 2 * i, `print lands: ${d[1]}`, 'thud', { pitch: i % 2 ? 160 : 130, gain: 0.32 }]),
  [PAGES0, 'whip to the book', 'whoosh', { len: 0.4, from: 400, to: 2600, gain: 0.22 }],
  [54, 'to the steps', 'whoosh', { len: 0.35, from: 600, to: 2000, gain: 0.14 }],
  [56, 'to nutrition', 'whoosh', { len: 0.35, from: 2000, to: 600, gain: 0.14 }],
  [58, 'to budget swap', 'whoosh', { len: 0.35, from: 600, to: 2000, gain: 0.14 }],
  [60, 'not a luxury', 'bell', { pitch: 'A5', gain: 0.18 }],
);
typeHits(R2);
HITS.push(
  [R2.t0 + 7 * R2.dt, 'hidden: 0', 'pop', { pitch: 'D6', gain: 0.3 }],
  [R2.stampAt, 'stamp NOTHING HIDDEN', 'thud', { pitch: 120, gain: 0.45 }],
  [71, 'receipt torn off', 'whoosh', { len: 0.45, from: 2400, to: 500, gain: 0.22 }],
  [END0, 'end card', 'impact', { gain: 0.55 }],
  [END0 + 0.5, 'cover', 'bell', { pitch: 'D6', gain: 0.22 }],
  [76, 'GET IT NOW', 'pop', { pitch: 'A5', gain: 0.3 }],
  [76.5, 'link', 'click'],
);

// ------------------------------------------------------------------ helpers
function wrap(ctx, str, f, maxW) {
  ctx.font = f;
  const out = []; let line = '';
  for (const w of str.split(' ')) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

// words rise into place one by one; returns nothing. align: 'left' | 'center'
function riseWords(ctx, str, x, y, f, color, u, u0, step = 0.12, { align = 'left', exitAt = null, clipH = null, track = 0 } = {}) {
  ctx.font = f; ctx.letterSpacing = `${track}px`;
  const words = str.split(' ');
  const space = ctx.measureText(' ').width;
  const ws = words.map((w) => ctx.measureText(w).width);
  ctx.letterSpacing = '0px';
  const total = ws.reduce((a, b) => a + b, 0) + space * (words.length - 1);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const size = parseInt(f.split(' ')[1], 10);
  words.forEach((w, i) => {
    const k = springU(u, u0 + i * step, SPRING.snappy);
    const ex = exitAt == null ? 0 : E.inCubic(prog(u, exitAt + i * 0.04, exitAt + 0.35 + i * 0.04));
    if (k > 0 && ex < 1) {
      ctx.save();
      if (clipH) { ctx.beginPath(); ctx.rect(cx - 20, y - clipH, ws[i] + 40, clipH * 1.35); ctx.clip(); }
      ctx.globalAlpha *= clamp(k * 1.6) * (1 - ex);
      text(ctx, w, cx, y + (1 - k) * size * 0.9 - ex * size * 0.9, f, color, 'left', track);
      ctx.restore();
    }
    cx += ws[i] + space;
  });
}

function shadowed(ctx, blur, oy, alpha, fn) {
  ctx.save(); ctx.shadowColor = `rgba(0,0,0,${alpha})`; ctx.shadowBlur = blur; ctx.shadowOffsetY = oy; fn(); ctx.restore();
}

// ------------------------------------------------------------------ the receipt printer
// The paper rises out of a slot; each line prints left to right. Returns the slot y for captions.
function receipt(ctx, u, R, { cx, slotY, rw, lh, bodyColor, paper = C.paper, exitY = 0, exitRot = 0 }) {
  const fs = Math.round(lh * 0.56);
  const pad = lh * 1.0;
  const items = [...R.head.map((h) => ({ head: h })), { rule: true }, ...R.lines.map((l) => ({ l })), { rule: true }, { total: true }];
  // when each item prints
  const at = items.map((it, i) => {
    if (i < R.head.length) return R.t0 - (R === R1 ? 1.2 : 0.4) + i * 0.15;
    if (it.rule && i === R.head.length) return R.t0 - 0.1;
    if (it.l) return R.t0 + (i - R.head.length - 1) * R.dt;
    if (it.rule) return R.totalAt - 0.2;
    return R.totalAt;
  });
  const shown = at.reduce((s, a) => s + E.outCubic(prog(u, a, a + 0.3)), 0);
  const ph = pad + shown * lh + lh * 0.5;
  const x0 = cx - rw / 2;
  ctx.save();
  ctx.translate(cx, slotY); ctx.rotate(exitRot); ctx.translate(-cx, -slotY + exitY);
  // paper with torn top edge
  const top = slotY - ph;
  shadowed(ctx, 40, 18, 0.45, () => {
    ctx.beginPath();
    ctx.moveTo(x0, slotY);
    ctx.lineTo(x0, top + 10);
    const n = 22;
    for (let k = 0; k <= n; k++) ctx.lineTo(x0 + (rw * k) / n, top + (k % 2 ? 0 : 12));
    ctx.lineTo(x0 + rw, slotY);
    ctx.closePath();
    const g = ctx.createLinearGradient(x0, 0, x0 + rw, 0);
    g.addColorStop(0, mix(paper, '#000000', 0.08)); g.addColorStop(0.12, paper); g.addColorStop(0.88, paper); g.addColorStop(1, mix(paper, '#000000', 0.1));
    ctx.fillStyle = g; ctx.fill();
  });
  ctx.save(); ctx.beginPath(); ctx.rect(x0 - 200, top - 400, rw + 400, ph + 400); ctx.clip();
  const lx = x0 + rw * 0.08, rx = x0 + rw * 0.92;
  items.forEach((it, i) => {
    const a = at[i];
    const rev = prog(u, a, a + 0.3);
    if (rev <= 0) return;
    // line i sits (number printed after it) lines above the slot
    const after = at.slice(i + 1).reduce((s, b) => s + E.outCubic(prog(u, b, b + 0.3)), 0);
    const y = slotY - lh * 0.6 - after * lh;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y - lh, (rw) * E.outCubic(rev) + 2, lh * 1.4); ctx.clip();
    if (it.head) text(ctx, it.head, cx, y, font(fs * 0.95, 700, UI), C.ink, 'center', fs * 0.12);
    else if (it.rule) { ctx.setLineDash([6, 7]); ctx.strokeStyle = C.inkDim; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, y - fs * 0.35); ctx.lineTo(rx, y - fs * 0.35); ctx.stroke(); ctx.setLineDash([]); }
    else if (it.l) {
      const sub = it.l[0].startsWith('  ');
      const hidden = it.l[0] === 'HIDDEN INGREDIENTS';
      const f = font(sub ? fs * 0.86 : fs, sub ? 500 : 650, UI);
      text(ctx, it.l[0].trim(), lx + (sub ? fs * 1.1 : 0), y, f, sub ? C.inkDim : C.ink, 'left', fs * 0.06);
      if (sub) text(ctx, '+', lx + fs * 0.3, y, f, R.color === C.red ? C.red : C.inkDim, 'left');
      if (it.l[1]) text(ctx, it.l[1], rx, y, font(fs, 700, UI), hidden ? mix(C.gold, C.ink, 0.35) : C.ink, 'right', fs * 0.06);
    } else {
      text(ctx, R.total[0], lx, y, font(fs * 1.15, 800, UI), C.ink, 'left', fs * 0.1);
      text(ctx, R.total[1], rx, y, font(fs * 1.15, 800, UI), R.color === C.red ? C.red : mix(C.gold, C.ink, 0.35), 'right', fs * 0.1);
    }
    ctx.restore();
  });
  // stamp over the paper, slammed in
  const sk = springU(u, R.stampAt, SPRING.snappy);
  if (sk > 0) {
    const sy = slotY - lh * R.stampY;
    ctx.save();
    ctx.translate(cx + rw * 0.05, sy); ctx.rotate(-0.16); const sc = lerp(1.8, 1, sk); ctx.scale(sc, sc);
    ctx.globalAlpha = clamp(sk * 2) * 0.9;
    const sf = font(fs * 1.35, 800, UI);
    const L = layout(ctx, R.stamp, sf, fs * 0.18);
    const bw = L.width + fs * 1.6, bh = fs * 2.3;
    rrect(ctx, -bw / 2, -bh / 2, bw, bh, 10); ctx.lineWidth = 6; ctx.strokeStyle = R.color; ctx.stroke();
    rrect(ctx, -bw / 2 + 9, -bh / 2 + 9, bw - 18, bh - 18, 6); ctx.lineWidth = 2; ctx.stroke();
    text(ctx, R.stamp, 0, fs * 0.47, sf, R.color, 'center', fs * 0.18);
    ctx.restore();
  }
  ctx.restore();
  // printer body + slot
  const bw = Math.min(rw * 1.22, W - 60), bh = lh * 2.6;
  shadowed(ctx, 30, -6, 0.5, () => { rrect(ctx, cx - bw / 2, slotY - 6, bw, bh, 22); ctx.fillStyle = bodyColor; ctx.fill(); });
  ctx.fillStyle = '#000'; rrect(ctx, cx - rw * 0.53, slotY - 4, rw * 1.06, 10, 5); ctx.fill();
  ctx.fillStyle = mix(bodyColor, '#ffffff', 0.08); ctx.fillRect(cx - bw / 2 + 22, slotY + 16, bw - 44, 2);
  ctx.restore();
}

// ------------------------------------------------------------------ act 1
function sceneReceipt(ctx, u) {
  fill(ctx, C.black);
  const ex = E.inBack(prog(u, 9.55, 10.1), 1.3);
  const rw = pick({ '16x9': 680, '9x16': 900 }), lh = pick({ '16x9': 48, '9x16': 60 });
  const slotY = pick({ '16x9': 900, '9x16': 1190 }) - ex * (H + 400);
  const cx = pick({ '16x9': W * 0.31, '9x16': W / 2 });
  // stamp shake
  ctx.save();
  M.shake(ctx, u, 8, 14, 5, 0.25);
  // slow push in
  const z = 1 + 0.05 * E.inOutSine(prog(u, 0, 10));
  ctx.translate(cx, slotY); ctx.scale(z, z); ctx.translate(-cx, -slotY);
  receipt(ctx, u, R1, { cx, slotY, rw, lh, bodyColor: '#232326' });
  ctx.restore();
  // caption
  const cf = font(pick({ '16x9': 82, '9x16': 80 }), 600, D);
  const exitC = 9.4;
  if (P) {
    riseWords(ctx, 'We were never told', W / 2, slotY + 215, cf, C.white, u, 0.6, 0.16, { align: 'center', exitAt: exitC });
    riseWords(ctx, 'what we were eating.', W / 2, slotY + 310, cf, C.white, u, 1.6, 0.16, { align: 'center', exitAt: exitC + 0.1 });
  } else {
    const x = W * 0.56;
    riseWords(ctx, 'We were never told', x, 430, cf, C.white, u, 0.6, 0.16, { exitAt: exitC });
    riseWords(ctx, 'what we were eating.', x, 530, cf, C.white, u, 1.6, 0.16, { exitAt: exitC + 0.1 });
    const k = E.outCubic(prog(u, 4, 4.6)) * (1 - prog(u, exitC, exitC + 0.4));
    if (k > 0) { ctx.globalAlpha = k; text(ctx, 'Read the receipt.', x + 4, 610, font(34, 500, UI), C.grey, 'left', 1); ctx.globalAlpha = 1; }
  }
  if (P) {
    const k = E.outCubic(prog(u, 4, 4.6)) * (1 - prog(u, exitC, exitC + 0.4));
    if (k > 0) { ctx.globalAlpha = k; text(ctx, 'Read the receipt.', W / 2, slotY + 385, font(34, 500, UI), C.grey, 'center', 1); ctx.globalAlpha = 1; }
  }
}

// heart monitor trace: R peak on every beat, scrolling left, flat from beat 24
function ecgV(p) {
  const g = (c, w) => Math.exp(-(((p - c) / w) ** 2)) + Math.exp(-(((p - 1 - c) / w) ** 2)) + Math.exp(-(((p + 1 - c) / w) ** 2));
  return 1.0 * g(0.012, 0.009) - 0.28 * g(0.042, 0.012) - 0.12 * g(-0.014, 0.007) + 0.22 * g(0.3, 0.06) + 0.1 * g(0.84, 0.035);
}
function ecg(ctx, u, y, amp, alpha, color = C.red) {
  const headX = W * pick({ '16x9': 0.82, '9x16': 0.86 });
  const span = 3; // beats per screen width
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.lineWidth = pick({ '16x9': 5, '9x16': 6 });
  const step = 3;
  let prev = null;
  for (let x = 0; x <= headX; x += step) {
    const ux = u - ((headX - x) / W) * span;
    const live = ux >= 10 && ux < 24 ? 1 : 0;
    const v = ecgV(((ux % 1) + 1) % 1) * live;
    const py = y - v * amp;
    if (prev) {
      ctx.globalAlpha = alpha * (0.15 + 0.85 * (x / headX) ** 1.5);
      ctx.strokeStyle = color;
      ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(x, py); ctx.stroke();
    }
    prev = [x, py];
  }
  if (prev && u >= 10) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = C.white; ctx.beginPath(); ctx.arc(prev[0], prev[1], ctx.lineWidth * 1.3, 0, M.TAU); ctx.fill();
  }
  ctx.restore();
}

function sceneFacts(ctx, u) {
  fill(ctx, C.black);
  const dim = u >= 27 ? 0 : 1 - E.inOutCubic(prog(u, 26, 27));
  const textOn = (u >= 11.2 && u < 24.3);
  const ey = pick({ '16x9': H * 0.5, '9x16': H * 0.52 });
  const eAmp = pick({ '16x9': 150, '9x16': 170 });
  const ecgY = textOn ? pick({ '16x9': H * 0.86, '9x16': H * 0.82 }) : ey;
  // the trace glides between centre (alone) and the bottom (under the facts)
  const yk = springKeys(u, [[10, ey], [11, pick({ '16x9': H * 0.86, '9x16': H * 0.82 })], [24, ey]], SPRING.gentle);
  const ak = springKeys(u, [[10, eAmp], [11, eAmp * 0.55], [24, eAmp]], SPRING.gentle);
  ecg(ctx, u, yk, ak, dim * (u < 24 ? 0.95 : 1));
  void ecgY;

  // fact 1: 55%   (11 .. 15.6)
  if (u >= 11 && u < 16) {
    const out = E.inCubic(prog(u, 15.3, 15.8));
    const n = Math.round(55 * E.outCubic(prog(u, 11, 12.5)));
    const big = pick({ '16x9': 340, '9x16': 420 });
    const bx = pick({ '16x9': 110, '9x16': S.x }), by = pick({ '16x9': 540, '9x16': 760 });
    const k = springU(u, 11, SPRING.snappy);
    ctx.save(); ctx.globalAlpha = clamp(k * 2) * (1 - out);
    const L = layout(ctx, `${n}`, font(big, 800, D), -big * 0.02);
    text(ctx, `${n}`, bx, by + (1 - k) * 80 - out * 60, font(big, 800, D), C.white, 'left', -big * 0.02);
    text(ctx, '%', bx + L.width + 8, by + (1 - k) * 80 - out * 60, font(big * 0.62, 700, D), C.red, 'left');
    ctx.restore();
    const bf = font(pick({ '16x9': 54, '9x16': 60 }), 500, UI);
    const bw = pick({ '16x9': 860, '9x16': S.w });
    const lines = wrap(ctx, 'of the calories Americans eat each day come from ultra-processed food.', bf, bw);
    const lx = pick({ '16x9': 900, '9x16': S.x }), ly = pick({ '16x9': 330, '9x16': 880 });
    const lgap = pick({ '16x9': 70, '9x16': 78 });
    lines.forEach((ln, i) => riseWords(ctx, ln, lx, ly + i * lgap, bf, C.white, u, 12.6 + i * 0.3, 0.06, { exitAt: 15.3 }));
    const sk = E.outCubic(prog(u, 13.8, 14.3)) * (1 - out);
    if (sk > 0) {
      ctx.globalAlpha = sk;
      text(ctx, 'CDC  ·  NCHS DATA BRIEF 536  ·  2025', lx, ly + lines.length * lgap + 20, font(30, 600, UI), C.grey, 'left', 3);
      ctx.globalAlpha = 1;
    }
  }
  // cheap. fast. engineered.  (16 .. 20.5)
  if (u >= 15.8 && u < 21) {
    const out = E.inCubic(prog(u, 20.1, 20.5));
    const words = [['Cheap.', 16, C.white], ['Fast.', 17, C.white], ['Engineered.', 18, C.red]];
    const size = pick({ '16x9': 190, '9x16': M.fitSize(ctx, 'Engineered.', 800, D, S.w - 10, 230) });
    const x = pick({ '16x9': 110, '9x16': S.x });
    const y0 = pick({ '16x9': 300, '9x16': 600 }), gap = pick({ '16x9': 0, '9x16': size * 1.08 });
    words.forEach(([w, b, col], i) => {
      const k = springU(u, b, SPRING.snappy);
      if (k <= 0) return;
      const sc = lerp(1.35, 1, k);
      ctx.save();
      const wx = P ? x : x + [0, 600, 1100][i] * 0 , wy = P ? y0 + i * gap : y0 + i * 190;
      ctx.translate(wx, wy); ctx.scale(sc, sc);
      ctx.globalAlpha = clamp(k * 3) * (1 - out);
      text(ctx, w, 0, -out * 40, font(size, 800, D), col, 'left', -size * 0.02);
      ctx.restore();
    });
    const cf = font(pick({ '16x9': 50, '9x16': 54 }), 500, UI);
    const cy = pick({ '16x9': 820, '9x16': 1120 });
    riseWords(ctx, 'And it is costing us our health.', x, cy, cf, C.white, u, 19, 0.1, { exitAt: 20.1 });
  }
  // WHO  (20.5 .. 24.3)
  if (u >= 20.4 && u < 24.6) {
    const out = E.inCubic(prog(u, 24, 24.4));
    const f = font(pick({ '16x9': 88, '9x16': 96 }), 600, D);
    const x = pick({ '16x9': 110, '9x16': S.x }), y0 = pick({ '16x9': 280, '9x16': 520 });
    const lines = wrap(ctx, 'An unhealthy diet is one of the leading global risks to health.', f, pick({ '16x9': 1500, '9x16': S.w }));
    const lg = pick({ '16x9': 104, '9x16': 116 });
    lines.forEach((ln, i) => riseWords(ctx, ln, x, y0 + i * lg, f, C.white, u, 20.6 + i * 0.35, 0.07, { exitAt: 24 }));
    const chips = ['Heart disease', 'Diabetes', 'Cancer'];
    const cfnt = font(pick({ '16x9': 40, '9x16': 44 }), 650, UI);
    let cx = x; const cy = y0 + lines.length * lg + pick({ '16x9': 30, '9x16': 50 });
    chips.forEach((c, i) => {
      ctx.font = cfnt; const w = ctx.measureText(c).width + 56, h = 84;
      const k = springU(u, 22 + i * 0.5, SPRING.bouncy);
      if (k > 0) {
        ctx.save(); ctx.globalAlpha = clamp(k * 2) * (1 - out);
        ctx.translate(cx + w / 2, cy); ctx.scale(k, k);
        rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.lineWidth = 3; ctx.strokeStyle = C.red; ctx.stroke();
        text(ctx, c, 0, 15, cfnt, C.white, 'center');
        ctx.restore();
      }
      cx += w + 18;
    });
    const sk = E.outCubic(prog(u, 23.3, 23.8)) * (1 - out);
    if (sk > 0) { ctx.globalAlpha = sk; text(ctx, 'WORLD HEALTH ORGANIZATION', x, cy + 120, font(30, 600, UI), C.grey, 'left', 3); ctx.globalAlpha = 1; }
  }
}

// ------------------------------------------------------------------ act 2: the knife, two kitchens
const ANG = pick({ '16x9': -1.36, '9x16': -0.21 });   // seam direction (radians from +x)
function sceneKitchens(ctx, u, IMG) {
  fill(ctx, C.forestDeep);
  const dx = Math.cos(ANG), dy = Math.sin(ANG);
  const nx = -dy, ny = dx;                     // normal (points to side B: bottom / right)
  const cx = W / 2, cy = H / 2;
  const R = Math.hypot(W, H);
  const half = (sgn) => {
    ctx.beginPath();
    ctx.moveTo(cx - dx * R, cy - dy * R); ctx.lineTo(cx + dx * R, cy + dy * R);
    ctx.lineTo(cx + dx * R + sgn * nx * R, cy + dy * R + sgn * ny * R); ctx.lineTo(cx - dx * R + sgn * nx * R, cy - dy * R + sgn * ny * R);
    ctx.closePath();
  };
  const kb = (p) => 1.14 * (1 / 1.14) ** p;     // log-space push out
  const p = E.outCubic(prog(u, CHOP, 36));
  const band = springU(u, CHOP + 0.5, SPRING.gentle) * pick({ '16x9': 230, '9x16': 250 });
  const sepA = band / 2, sepB = band / 2;
  // side A (top/left): Western: shakshuka
  ctx.save(); half(-1); ctx.clip();
  ctx.translate(-nx * sepA, -ny * sepA);
  if (IMG.w_shakshuka) cover(ctx, IMG.w_shakshuka, -60, -60, W + 120, H / (P ? 1.6 : 1) + 120, { fx: 0.5, fy: P ? 0.55 : 0.5, zoom: kb(p) });
  ctx.restore();
  // side B (bottom/right): Nigerian: jollof
  ctx.save(); half(1); ctx.clip();
  ctx.translate(nx * sepB, ny * sepB);
  if (P) cover(ctx, IMG.n_jollof, -60, H * 0.36, W + 120, H * 0.64 + 60, { fx: 0.5, fy: 0.5, zoom: kb(p) });
  else cover(ctx, IMG.n_jollof, W * 0.4, -60, W * 0.6 + 60, H + 120, { fx: 0.45, fy: 0.5, zoom: kb(p) });
  ctx.restore();
  // the band along the seam
  if (band > 1) {
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(ANG);
    ctx.fillStyle = C.forest; ctx.fillRect(-R, -band / 2, 2 * R, band);
    ctx.fillStyle = C.gold; ctx.fillRect(-R, -band / 2, 2 * R, 3); ctx.fillRect(-R, band / 2 - 3, 2 * R, 3);
    if (!P) ctx.rotate(Math.PI / 2 + ANG * 0 - (Math.PI / 2 + ANG)); // keep text horizontal in 16x9 handled below
    ctx.restore();
    // band copy
    ctx.save();
    ctx.translate(cx, cy);
    if (P) ctx.rotate(ANG);
    const tf = font(pick({ '16x9': 96, '9x16': 92 }), 700, D);
    const lines = [['Two kitchens.', 29, 30.8], ['One table.', 31, 32.8], ['Real food. Nothing hidden.', 33, 99]];
    lines.forEach(([s, a, b]) => {
      const size = P ? Math.min(92, M.fitSize(ctx, s, 700, D, W * 0.86, 92)) : 96;
      const f = font(size, 700, D);
      const clip = P ? band / 2 : 9999;
      if (P) {
        ctx.save(); ctx.beginPath(); ctx.rect(-W, -band / 2 + 4, 2 * W, band - 8); ctx.clip();
        riseWords(ctx, s, 0, size * 0.34, f, C.cream, u, a, 0.12, { align: 'center', exitAt: b });
        ctx.restore();
      } else {
        // 16x9: the band is near vertical; type sits on a forest plate across the centre
        void clip;
        const pk = E.outCubic(prog(u, a - 0.15, a + 0.2)) * (1 - E.inCubic(prog(u, b, b + 0.3)));
        if (pk > 0) {
          ctx.font = f; const tw = ctx.measureText(s).width + 110;
          ctx.save(); ctx.globalAlpha = pk;
          rrect(ctx, -tw / 2, -size * 0.72, tw, size * 1.36, size * 0.68); ctx.fillStyle = C.forest; ctx.fill();
          ctx.lineWidth = 3; ctx.strokeStyle = C.gold; ctx.stroke();
          ctx.restore();
        }
        riseWords(ctx, s, 0, size * 0.34, f, C.cream, u, a, 0.12, { align: 'center', exitAt: b });
      }
    });
    ctx.restore();
  }
  // kitchen labels beside the band
  const lf = font(pick({ '16x9': 28, '9x16': 30 }), 700, UI);
  const la = E.outCubic(prog(u, 29.6, 30.2)), lb = E.outCubic(prog(u, 30.1, 30.7));
  const plate = (s, x, y, a, align) => {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.font = lf; ctx.letterSpacing = '5px';
    const w = ctx.measureText(s).width + 44; ctx.letterSpacing = '0px';
    const x0 = align === 'left' ? x : x - w;
    rrect(ctx, x0, y - 44 + (1 - a) * 20, w, 64, 32); ctx.fillStyle = C.forest; ctx.fill();
    text(ctx, s, x0 + 22, y - 2 + (1 - a) * 20, lf, C.gold, 'left', 5);
    ctx.restore();
  };
  if (P) {
    plate('THE WESTERN KITCHEN', S.x, H * 0.36, la, 'left');
    plate('THE NIGERIAN KITCHEN', W - S.x + 30, H * 0.69, lb, 'right');
  } else {
    plate('THE WESTERN KITCHEN', 96, 150, la, 'left');
    plate('THE NIGERIAN KITCHEN', W - 96, H - 110, lb, 'right');
  }
  // black halves fly apart from the cut
  const fly = 0.025 * E.outCubic(prog(u, CHOP, CHOP + 0.12)) + 0.975 * E.inOutCubic(prog(u, CHOP + 0.12, CHOP + 1.5));
  if (fly < 1) {
    [-1, 1].forEach((sg) => {
      ctx.save();
      ctx.translate(sg * nx * fly * R * 0.7, sg * ny * fly * R * 0.7);
      ctx.translate(cx, cy); ctx.rotate(sg * 0.12 * fly); ctx.translate(-cx, -cy);
      half(sg); ctx.fillStyle = C.black; ctx.fill();
      ctx.restore();
    });
    // the blade's edge: one bright hairline on the first frames
    const e = 1 - E.inCubic(prog(u, CHOP, CHOP + 1.0));
    ctx.save(); ctx.globalAlpha = e; ctx.strokeStyle = C.white; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - dx * R, cy - dy * R); ctx.lineTo(cx + dx * R, cy + dy * R); ctx.stroke(); ctx.restore();
  }
}

// ------------------------------------------------------------------ montage: prints land on the table
function header(ctx, u, a, l1, l2) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  if (P) {
    riseWords(ctx, l1, W / 2, S.y + 70, font(84, 700, D), C.cream, u, MONTAGE0 + 0.2, 0.12, { align: 'center' });
    riseWords(ctx, l2, W / 2, S.y + 130, font(30, 650, UI), C.gold, u, MONTAGE0 + 0.8, 0.08, { align: 'center', track: 3 });
  } else {
    riseWords(ctx, l1, 1090, 470, font(86, 700, D), C.cream, u, MONTAGE0 + 0.2, 0.12);
    riseWords(ctx, l2, 1094, 540, font(30, 650, UI), C.gold, u, MONTAGE0 + 0.8, 0.08, { track: 3 });
  }
  ctx.restore();
}
function printCard(ctx, img, title, kcal, kitchen, x, y, w, h, rot, sc, shade) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  const b = w * 0.03;
  const th = h * 0.2;
  shadowed(ctx, 50 * sc, 24 * sc, 0.5, () => { ctx.fillStyle = C.cream; ctx.fillRect(-w / 2, -h / 2, w, h); });
  if (img) cover(ctx, img, -w / 2 + b, -h / 2 + b, w - 2 * b, h - th - b, { fx: 0.5, fy: 0.5 });
  const ty = h / 2 - th + th * 0.5;
  const tf = font(Math.min(w * 0.072, M.fitSize(ctx, title, 700, D, w * 0.62, 999)), 700, D);
  text(ctx, title, -w / 2 + b * 1.6, ty + w * 0.012, tf, C.ink, 'left');
  text(ctx, kitchen + ' KITCHEN', -w / 2 + b * 1.7, ty + w * 0.062, font(w * 0.026, 700, UI), '#8A6A1E', 'left', 3);
  // kcal chip
  const cf = font(w * 0.034, 800, UI);
  ctx.font = cf; const cw = ctx.measureText(`${kcal} kcal`).width + w * 0.05, ch = w * 0.075;
  rrect(ctx, w / 2 - b * 1.6 - cw, ty - ch * 0.62, cw, ch, ch / 2); ctx.fillStyle = C.forest; ctx.fill();
  text(ctx, `${kcal} kcal`, w / 2 - b * 1.6 - cw / 2, ty - ch * 0.62 + ch * 0.66, cf, C.gold, 'center');
  if (shade > 0) { ctx.fillStyle = `rgba(14,28,22,${shade})`; ctx.fillRect(-w / 2, -h / 2, w, h); }
  ctx.restore();
}
function sceneMontage(ctx, u, IMG) {
  fill(ctx, C.forest);
  // linen texture: fine diagonal threads
  ctx.save(); ctx.globalAlpha = 0.05; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
  for (let k = -H; k < W; k += 14) { ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + H, H); ctx.stroke(); }
  ctx.restore();
  header(ctx, u, 1, 'Forty-two recipes.', P ? 'WESTERN & NIGERIAN · STEP BY STEP' : 'WESTERN & NIGERIAN · STEP BY STEP');
  const cw = pick({ '16x9': 700, '9x16': 860 }), chh = pick({ '16x9': 640, '9x16': 900 });
  const bx = pick({ '16x9': 600, '9x16': W / 2 }), by = pick({ '16x9': H / 2 + 10, '9x16': H * 0.535 });
  const cur = Math.floor((u - MONTAGE0) / 2);
  DISHES.forEach((d, i) => {
    const u0 = MONTAGE0 + 2 * i - 0.25;
    if (u < u0 || i < cur - 3) return;
    const k = springU(u, u0, SPRING.snappy);
    const rot = (hash01(i, 7) - 0.5) * 0.14 + 0.05 * wobble((u - u0 - 0.25) * M.GRID.period, 2.4, 5) * (i % 2 ? 1 : -1);
    const ox = (hash01(i, 3) - 0.5) * pick({ '16x9': 60, '9x16': 50 }), oy = (hash01(i, 5) - 0.5) * 40;
    const sc = lerp(1.32, 1, k);
    const fromX = (i % 2 ? 1 : -1) * W * 0.25 * (1 - k);
    const depth = cur - i;
    const shade = depth > 0 ? Math.min(0.55, depth * 0.22) : 0;
    ctx.save(); ctx.globalAlpha = clamp(k * 3);
    printCard(ctx, IMG[d[0]], d[1], d[2], d[3], bx + ox + fromX, by + oy - (1 - k) * 120, cw, chh, rot, sc, shade);
    ctx.restore();
  });
  // tally in 16x9 right column
  if (!P) {
    const n = Math.min(DISHES.length, cur + 1);
    text(ctx, `${String(n).padStart(2, '0')}`, 1090, 700, font(64, 700, D), C.gold, 'left');
    text(ctx, `of 42 in the book`, 1180, 700, font(30, 500, UI), C.cream, 'left');
  }
}

// ------------------------------------------------------------------ the real book pages
const FOCI = { all: [0.5, 0.5], steps: [0.755, 0.31], nut: [0.385, 0.655], budget: [0.875, 0.755] };
function scenePages(ctx, u, IMG) {
  fill(ctx, C.forest);
  const a = IMG.p96, b = IMG.p97;
  if (!a || !b) return;
  const sw0 = pick({ '16x9': 864 * (2 * a.width / a.height), '9x16': W * 0.92 });
  const sh0 = sw0 * a.height / (2 * a.width);
  const Z = { steps: pick({ '16x9': 1.85, '9x16': 2.05 }), nut: pick({ '16x9': 3.0, '9x16': 3.7 }), budget: pick({ '16x9': 3.1, '9x16': 3.8 }) };
  const keys = [[PAGES0 - 0.2, [...FOCI.all, 0]], [54, [...FOCI.steps, Math.log(Z.steps)]], [56, [...FOCI.nut, Math.log(Z.nut)]], [58, [...FOCI.budget, Math.log(Z.budget)]], [60, [...FOCI.all, Math.log(0.92)]]];
  const [fx, fy, lz] = springKeys(u, keys, { stiffness: 150, damping: 22 });
  const z = Math.exp(lz);
  const vx = W / 2, vy = pick({ '16x9': H / 2 + 50, '9x16': H * 0.53 });
  ctx.save();
  ctx.translate(vx, vy); ctx.scale(z, z); ctx.translate(-fx * sw0, -fy * sh0);
  shadowed(ctx, 60 / z, 20 / z, 0.5, () => { ctx.fillStyle = C.cream; ctx.fillRect(0, 0, sw0, sh0); });
  ctx.drawImage(a, 0, 0, sw0 / 2, sh0);
  ctx.drawImage(b, sw0 / 2, 0, sw0 / 2, sh0);
  // spine shading
  const g = ctx.createLinearGradient(sw0 / 2 - 30, 0, sw0 / 2 + 30, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(sw0 / 2 - 30, 0, 60, sh0);
  ctx.restore();
  // captions on a forest plate
  const caps = [['Every recipe on two pages.', PAGES0 + 0.3, 53.8], ['A picture for every step.', 54.1, 55.8], ['Nutrition for every dish.', 56.1, 57.8], ['A budget swap for every recipe.', 58.1, 59.8], ["Healthy shouldn't be a luxury.", 60.1, 99]];
  caps.forEach(([s, a0, b0], i) => {
    const last = i === caps.length - 1;
    const size = pick({ '16x9': last ? 80 : 64, '9x16': last ? 70 : 60 });
    const f = font(Math.min(size, M.fitSize(ctx, s, 700, D, (P ? S.w : 1500) - 60, size)), 700, D);
    const k = E.outCubic(prog(u, a0 - 0.1, a0 + 0.25)) * (1 - E.inCubic(prog(u, b0, b0 + 0.25)));
    if (k <= 0) return;
    ctx.font = f; const tw = ctx.measureText(s).width;
    const py = pick({ '16x9': 120, '9x16': S.y + 60 });
    const fsz = parseInt(f.split(' ')[1], 10);
    ctx.save(); ctx.globalAlpha = k;
    rrect(ctx, W / 2 - tw / 2 - 36, py - fsz * 0.95, tw + 72, fsz * 1.5, 18); ctx.fillStyle = C.forest; ctx.fill();
    ctx.restore();
    riseWords(ctx, s, W / 2, py, f, last ? C.gold : C.cream, u, a0, 0.06, { align: 'center', exitAt: b0 });
  });
}

// ------------------------------------------------------------------ honest receipt
function sceneHonest(ctx, u) {
  fill(ctx, C.forest);
  const tear = E.inBack(prog(u, 70.6, 71.6), 1.5);
  const rise = E.outCubic(prog(u, R2U - 0.6, R2U + 0.3));
  const rw = pick({ '16x9': 680, '9x16': 900 }), lh = pick({ '16x9': 48, '9x16': 60 });
  const slot = pick({ '16x9': 900, '9x16': 1190 }) + (1 - rise) * 700 + E.inCubic(prog(u, 71, 71.8)) * 900;
  const cx = pick({ '16x9': W * 0.31, '9x16': W / 2 });
  receipt(ctx, u, R2, { cx, slotY: slot, rw, lh, bodyColor: C.forestDeep, exitY: -tear * (H + 900), exitRot: -0.5 * tear });
  const cf = font(pick({ '16x9': 82, '9x16': 74 }), 600, D);
  const ex = 70.4;
  if (P) {
    riseWords(ctx, "Know what's on your plate.", W / 2, slot + 205, cf, C.cream, u, 64, 0.14, { align: 'center', exitAt: ex });
    riseWords(ctx, 'Again.', W / 2, slot + 300, font(86, 700, D), C.gold, u, 66, 0.1, { align: 'center', exitAt: ex });
  } else {
    riseWords(ctx, "Know what's on", W * 0.56, 430, cf, C.cream, u, 64, 0.14, { exitAt: ex });
    riseWords(ctx, 'your plate.', W * 0.56, 530, cf, C.cream, u, 64.5, 0.14, { exitAt: ex });
    riseWords(ctx, 'Again.', W * 0.56, 650, font(96, 700, D), C.gold, u, 66, 0.1, { exitAt: ex });
  }
}

// ------------------------------------------------------------------ end card
function sceneEnd(ctx, u, IMG) {
  fill(ctx, C.forest);
  const k = springU(u, END0, { stiffness: 140, damping: 16 });
  const cv = IMG.cover;
  const cw = pick({ '16x9': 560, '9x16': 460 }), ch = cw * (cv ? cv.height / cv.width : 1.414);
  const ccx = pick({ '16x9': 560, '9x16': W / 2 }), ccy = pick({ '16x9': H / 2 + 6, '9x16': S.y + 20 + ch / 2 });
  // ring of gold behind the cover, drawn on
  const rp = E.outCubic(prog(u, END0 + 0.2, END0 + 1.6));
  ctx.save(); ctx.strokeStyle = C.gold; ctx.globalAlpha = 0.35; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ccx, ccy, ch * 0.62, -Math.PI / 2, -Math.PI / 2 + M.TAU * rp); ctx.stroke(); ctx.restore();
  if (cv) {
    ctx.save();
    ctx.translate(ccx, ccy + (1 - k) * 500); ctx.rotate((1 - k) * 0.25 - 0.02 * bump(u, END0 + 0.6, 0.6));
    const sc = 1 + 0.012 * Math.sin((u - END0) * 0.35);
    ctx.scale(sc, sc);
    shadowed(ctx, 60, 30, 0.55, () => ctx.drawImage(cv, -cw / 2, -ch / 2, cw, ch));
    ctx.restore();
  }
  const pulse = u >= 78 ? 1 + 0.045 * bump((u - 78) % 2, 0.15, 0.45) : 1;
  const block = (x, align, y0, sp) => {
    const hf = font(pick({ '16x9': 80, '9x16': 72 }), 700, D);
    riseWords(ctx, 'Your health starts', x, y0, hf, C.cream, u, 73.5, 0.12, { align });
    riseWords(ctx, 'in your kitchen.', x, y0 + sp[0], hf, C.cream, u, 74, 0.12, { align });
    riseWords(ctx, 'The Non-GMO Master Cookbook by Stephen Wisdom', x, y0 + sp[1], font(pick({ '16x9': 32, '9x16': 32 }), 500, UI), 'rgba(246,240,226,0.82)', u, 74.6, 0.05, { align });
    // CTA pill
    const pk = springU(u, 76, SPRING.bouncy);
    if (pk > 0) {
      const pf = font(pick({ '16x9': 36, '9x16': 34 }), 800, UI);
      ctx.font = pf; ctx.letterSpacing = '5px'; const tw = ctx.measureText('GET IT NOW').width; ctx.letterSpacing = '0px';
      const pw = tw + 110, phh = pick({ '16x9': 88, '9x16': 84 });
      const px = align === 'center' ? x : x + pw / 2, py = y0 + sp[2];
      ctx.save(); ctx.translate(px, py); ctx.scale(pk * pulse, pk * pulse);
      rrect(ctx, -pw / 2, -phh / 2, pw, phh, phh / 2); ctx.fillStyle = C.gold; ctx.fill();
      text(ctx, 'GET IT NOW', 0, 13, pf, C.forest, 'center', 5);
      ctx.restore();
    }
    // the link, typed on, then underlined
    const url = 'nestuge.com/nongmomastercookbook';
    const uf = font(pick({ '16x9': 50, '9x16': 46 }), 650, UI);
    const n = Math.round(url.length * E.outCubic(prog(u, 76.5, 77.6)));
    if (n > 0) {
      ctx.font = uf; const fw = ctx.measureText(url).width;
      const ux = align === 'center' ? x - fw / 2 : x;
      const uy = y0 + sp[3];
      text(ctx, url.slice(0, n), ux, uy, uf, C.cream, 'left');
      const lp = E.outCubic(prog(u, 77.6, 78.4));
      ctx.fillStyle = C.gold; ctx.fillRect(ux, uy + 16, fw * lp, 3);
    }
    // second store: Leaftin (full link, sized to fit the column)
    const url2 = 'leaftin.com/book/c5fa9c9c-2fb7-4834-8c2b-7375d4d46c8b';
    const lk = E.outCubic(prog(u, 78.2, 78.8));
    if (lk > 0) {
      const colW = P ? S.w : 1920 - 96 - x;
      const lab = 'OR BUY IT ON LEAFTIN:';
      const lsz = Math.min(pick({ '16x9': 34, '9x16': 34 }), M.fitSize(ctx, url2, 600, UI, colW, 60));
      ctx.save(); ctx.globalAlpha = lk;
      text(ctx, lab, x, y0 + sp[5] - lsz * 1.25, font(pick({ '16x9': 22, '9x16': 23 }), 700, UI), C.gold, align, 3);
      text(ctx, url2, x, y0 + sp[5] + (1 - lk) * 12, font(lsz, 600, UI), C.cream, align);
      ctx.restore();
    }
    const mk = E.outCubic(prog(u, 78.8, 79.4));
    if (mk > 0) {
      ctx.save(); ctx.globalAlpha = mk;
      text(ctx, '120 PAGES  ·  42 RECIPES  ·  INSTANT PDF', x, y0 + sp[6], font(pick({ '16x9': 26, '9x16': 27 }), 700, UI), C.gold, align, 4);
      ctx.restore();
    }
  };
  if (P) block(W / 2, 'center', S.y + 20 + ch + 96, [80, 138, 222, 318, 0, 408, 462]);
  else block(960, 'left', 300, [92, 160, 262, 380, 0, 476, 540]);
}

// ------------------------------------------------------------------ film
let grain = null;
M.film({
  fonts: [font(100, 700, D), font(100, 800, D), font(100, 600, D), font(40, 500, UI), font(40, 700, UI), font(40, 800, UI)],
  images: {
    w_shakshuka: 'assets/photos/w_shakshuka.jpg', n_jollof: 'assets/photos/n_jollof.jpg',
    ...Object.fromEntries(DISHES.map((d) => [d[0], `assets/photos/${d[0]}.jpg`])),
    p96: 'assets/pages/p96.jpg', p97: 'assets/pages/p97.jpg', cover: 'assets/pages/p1.jpg',
  },
  hits: HITS,
  init() {
    // seeded grain tile
    grain = document.createElement('canvas'); grain.width = grain.height = 256;
    const g = grain.getContext('2d'); const im = g.createImageData(256, 256);
    const r = M.mulberry32(42);
    for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0);
  },
  draw(ctx, u, t, IMG) {
    if (u < 10) sceneReceipt(ctx, u);
    else if (u < CHOP) sceneFacts(ctx, u);
    else if (u < MONTAGE0 - 0.4) sceneKitchens(ctx, u, IMG);
    else if (u < MONTAGE0 + 0.2) {   // whip: kitchens out left, table in from the right, both on screen
      const p = E.inOutCubic(prog(u, MONTAGE0 - 0.4, MONTAGE0 + 0.2));
      ctx.save(); ctx.translate(-p * W, 0); sceneKitchens(ctx, u, IMG); ctx.restore();
      ctx.save(); ctx.translate((1 - p) * W, 0); sceneMontage(ctx, u, IMG); ctx.restore();
    } else if (u < PAGES0 - 0.4) sceneMontage(ctx, u, IMG);
    else if (u < PAGES0 + 0.2) {
      const p = E.inOutCubic(prog(u, PAGES0 - 0.4, PAGES0 + 0.2));
      ctx.save(); ctx.translate(-p * W, 0); sceneMontage(ctx, u, IMG); ctx.restore();
      ctx.save(); ctx.translate((1 - p) * W, 0); scenePages(ctx, u, IMG); ctx.restore();
    } else if (u < R2U - 0.6) scenePages(ctx, u, IMG);
    else if (u < R2U) {
      const p = E.inOutCubic(prog(u, R2U - 0.6, R2U));
      ctx.save(); ctx.translate(0, -p * H); scenePages(ctx, u, IMG); ctx.restore();
      ctx.save(); ctx.translate(0, (1 - p) * H); sceneHonest(ctx, u); ctx.restore();
    } else if (u < END0 - 0.5) sceneHonest(ctx, u);
    else if (u < END0) { sceneHonest(ctx, u); }
    else sceneEnd(ctx, u, IMG);
  },
  post(ctx, u, t) {
    // film grain + vignette in act 1, lighter after the knife
    const amt = u < CHOP ? 0.07 : 0.035;
    if (grain) {
      ctx.save(); ctx.globalAlpha = amt; ctx.globalCompositeOperation = 'overlay';
      const f = Math.floor(t * 24);
      ctx.translate(-((f * 97) % 256), -((f * 61) % 256));
      ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, W + 256, H + 256);
      ctx.restore();
    }
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.6);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${u < CHOP ? 0.55 : 0.28})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  },
});
