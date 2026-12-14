// InterLink — The Human Network. A pure function of time: window.seek(t) paints frame t.
// Timing is in beats (u) on the measured 128 bpm grid; docs/shotlist.md is the plan this follows.
// Every product image is InterLink's own (assets/brand/, from interlinklabs.ai); the logomark is
// drawn from the site's own SVG; facts and copy come from the site and its @inter_link feed.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, springKeys, SPRING, wobble, font, layout, glyph,
  fill, rrect, hash01, noise1, hexRgb, shake, TAU } = M;

const P = FORMAT.portrait;
const S = FORMAT.safe;
const pk = FORMAT.pick;

// Brand tokens (assets/brand.json + logo SVG). One accent: InterLink purple.
const C = {
  ink: '#0e121b', paper: '#f6f6f5', white: '#ffffff', accent: '#6962f1', deep: '#4e46dd',
  tint: '#d6b8f8', grey: '#525866', grey2: '#99a0ae', line: '#cacfd8',
};
const D = 'Display', MONO = 'Mono';
const rgba = (hex, a) => { const [r, g, b] = hexRgb(hex); return `rgba(${r},${g},${b},${a})`; };

// Springs named by job
const ROLLS = { stiffness: 70, damping: 14 };
const WHIP = { stiffness: 260, damping: 28 };
const SOFT = { stiffness: 140, damping: 22 };

// ------------------------------------------------------------------ hits: every accent has a sound
const HITS = [
  [0, 'hook: counters already spinning', 'impact', { gain: 0.55 }],
  [0.05, 'label types', 'type', { len: 0.35, n: 8, gain: 0.12 }],
  [2, '9,000,000+ lands', 'thud', { pitch: 140, to: 60 }],
  [3.3, 'row 2 rolls', 'type', { len: 0.6, n: 9, gain: 0.1 }],
  [5, '7,000,000+ lands', 'thud', { pitch: 150, to: 70, gain: 0.35 }],
  [6.5, '99% lands', 'thud', { pitch: 170, to: 80, gain: 0.35 }],
  [8, 'dots rush into the mark', 'whoosh', { len: 1.0, from: 300, to: 3200 }],
  [8, 'squircle lands', 'thud', { pitch: 120, to: 50 }],
  [8.75, 'mark piece 1', 'click', { pitch: 2600 }],
  [9.05, 'mark piece 2', 'click', { pitch: 2900 }],
  [9.35, 'mark piece 3', 'click', { pitch: 3200 }],
  [9.65, 'mark piece 4', 'click', { pitch: 3600 }],
  [10.25, 'wordmark', 'bell', { pitch: 'A6' }],
  [12, 'tagline: Human', 'pop', { pitch: 'E5' }],
  [13.4, 'tagline: AI', 'pop', { pitch: 'A5' }],
  [16, 'push-through: the drop', 'riser', { len: 1.6 }],
  [16, 'P1 verify', 'impact'],
  [19, 'scan sweep', 'whoosh', { len: 1.2, from: 2400, to: 700, gain: 0.2 }],
  [20, 'verified badge', 'bell', { pitch: 'E6' }],
  [21, 'NIST credential', 'click'],
  [23.5, 'whip to mine', 'whoosh', { len: 0.5, from: 500, to: 3000 }],
  [26, 'tap', 'pop', { pitch: 'A5' }],
  [26.25, '+ $ITLG', 'coins', { gain: 0.25 }],
  [27.7, 'flip to group mining', 'click'],
  [28, 'x10 sticker', 'thud', { pitch: 200, to: 90 }],
  [31.5, 'whip to wallet', 'whoosh', { len: 0.5, from: 3000, to: 500, pan: 0.2 }],
  [34, 'chip BSC', 'blip', { pitch: 'A5' }],
  [34.5, 'chip Ethereum', 'blip', { pitch: 'C6' }],
  [35, 'chip Base', 'blip', { pitch: 'E6' }],
  [35.5, 'chip Sui', 'blip', { pitch: 'A6' }],
  [36.5, 'Genesis Token row lifts out', 'whoosh', { len: 0.45, from: 700, to: 2400, gain: 0.18 }],
  [37, 'ITLG row highlighted', 'bell', { pitch: 'A6', gain: 0.22 }],

  [39.5, 'whip to spend', 'whoosh', { len: 0.5, from: 500, to: 3000, pan: -0.2 }],
  [40.2, 'card swings in', 'thud', { pitch: 160, to: 70 }],
  [42.75, '150 rolls', 'type', { len: 0.5, n: 8, gain: 0.12 }],
  [44, '150+ lands', 'thud', { pitch: 150, to: 60 }],
  [47.5, 'whip to chain', 'whoosh', { len: 0.5, from: 3000, to: 500 }],
  [50, 'block 1', 'click', { pitch: 2200 }],
  [51, 'block 2', 'click', { pitch: 2500 }],
  [52, 'block 3', 'click', { pitch: 2800 }],
  [53, 'block 4', 'click', { pitch: 3100 }],
  [53, 'chain linked', 'thud', { pitch: 130, to: 60, gain: 0.3 }],
  [55.5, 'whip to ecosystem', 'whoosh', { len: 0.5, from: 500, to: 3000 }],
  [56.25, 'icons wave 1', 'pop', { pitch: 'A5', gain: 0.42 }],
  [56.75, 'icons wave 2', 'pop', { pitch: 'C6', gain: 0.42 }],
  [57.25, 'icons wave 3', 'pop', { pitch: 'E6', gain: 0.42 }],
  [57.75, 'icons wave 4', 'pop', { pitch: 'A6', gain: 0.42 }],
  [60, 'DApps link into one network', 'type', { len: 0.9, n: 15, gain: 0.1 }],
  [62.8, 'icons collapse into the globe',
 'whoosh', { len: 1.2, from: 400, to: 2800 }],
  [64, 'globe', 'impact'],
  [68, 'node: payments', 'blip', { pitch: 'A5' }],
  [67.75, 'card: payments', 'whoosh', { len: 0.35, from: 900, to: 2600, gain: 0.18 }],
  [72, 'node: capital markets', 'blip', { pitch: 'C6' }],
  [71.75, 'card: markets', 'whoosh', { len: 0.35, from: 900, to: 2600, gain: 0.18 }],
  [76, 'node: commerce', 'blip', { pitch: 'E6' }],
  [75.75, 'card: commerce', 'whoosh', { len: 0.35, from: 900, to: 2600, gain: 0.18 }],
  [80, 'node: telecom', 'blip', { pitch: 'G6' }],
  [79.75, 'card: telecom', 'whoosh', { len: 0.35, from: 900, to: 2600, gain: 0.18 }],
  [84, 'node: defi', 'blip', { pitch: 'A6' }],
  [83.75, 'card: defi', 'whoosh', { len: 0.35, from: 900, to: 2600, gain: 0.18 }],
  [88, 'node: gaming', 'blip', { pitch: 'C7' }],
  [87.75, 'card: gaming', 'whoosh', { len: 0.35, from: 900, to: 2600, gain: 0.18 }],
  [91.75, 'recap: arcs link every node', 'swell', { len: 1.2 }],
  [96, 'globe collapses -> $ITLG', 'riser', { len: 2.2 }],
  [96, '$ITLG', 'impact'],
  [96.75, 'token card', 'whoosh', { len: 0.4, from: 700, to: 2600, gain: 0.2 }],
  [100, 'fact: earned', 'thud', { pitch: 140, to: 60 }],
  [100.25, 'reward rows', 'coins', { gain: 0.36 }],
  [103.75, '100M rolls', 'type', { len: 0.8, n: 12, gain: 0.12 }],
  [106, '100,000,000+ lands', 'thud', { pitch: 120, to: 45 }],
  [108.1, 'address types', 'type', { len: 0.6, n: 16, gain: 0.14 }],
  [110, 'address scrambles', 'whoosh', { len: 0.5, from: 3000, to: 600, gain: 0.2 }],
  [110.75, '@name', 'pop', { pitch: 'A5' }],
  [112, 'chip QR checkout', 'blip', { pitch: 'A5', gain: 0.45 }],
  [112.75, 'chip ITL Vault', 'blip', { pitch: 'C6', gain: 0.45 }],
  [113.5, 'chip DAO', 'blip', { pitch: 'E6', gain: 0.45 }],
  [114.25, 'chip post-quantum', 'blip', { pitch: 'A6', gain: 0.45 }],
  [116.2, 'tile Google for Startups', 'click', { pitch: 2400 }],
  [116.55, 'tile NYSE', 'click', { pitch: 2700 }],
  [116.9, 'tile NIST', 'click', { pitch: 3000 }],
  [117.25, 'tile OKX', 'click', { pitch: 3300 }],

  [120, 'end card', 'impact'],
  [120.9, 'wordmark', 'bell', { pitch: 'A6', gain: 0.5 }],
];

// ------------------------------------------------------------------ text helpers
const wrapCache = new Map();
function wrapLines(ctx, str, f, maxW, trackPx) {
  const key = `${f}|${maxW}|${trackPx}|${str}`;
  if (wrapCache.has(key)) return wrapCache.get(key);
  ctx.font = f; ctx.letterSpacing = `${trackPx}px`;
  const out = [];
  for (const para of str.split('\n')) {
    let cur = '';
    for (const w of para.split(' ')) {
      const t = cur ? `${cur} ${w}` : w;
      if (cur && ctx.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t;
    }
    out.push(cur);
  }
  ctx.letterSpacing = '0px';
  wrapCache.set(key, out);
  return out;
}

// Masked per-glyph rise: glyphs spring up from under their line's baseline; `out` lifts them away.
function rise(ctx, str, x, y, o) {
  const { size, weight = 700, family = D, color = C.white, maxW = 1e9, lh = 1.04, track = -0.035,
    stagger = 0.014, lineGap = 0.12, u, u0, out = null, cfg = SPRING.snappy, align = 'left',
    hi = null, hiColor = C.accent } = o;
  const f = font(size, weight, family), tp = track * size;
  const lines = wrapLines(ctx, str, f, maxW, tp);
  lines.forEach((line, li) => {
    const L = layout(ctx, line, f, tp);
    const base = y + li * size * lh;
    const x0 = align === 'center' ? x - L.width / 2 : x;
    let hs = -1, he = -1;
    if (hi) { const k = line.indexOf(hi); if (k >= 0) { hs = k; he = k + hi.length; } }
    ctx.save();
    ctx.beginPath(); ctx.rect(x0 - size, base - size * 1.12, L.width + size * 2, size * 1.44); ctx.clip();
    L.glyphs.forEach((g, j) => {
      if (g.ch === ' ') return;
      const k = springU(u, u0 + li * lineGap + j * stagger, cfg);
      if (k <= 0) return;
      let dy = (1 - k) * size * 1.12;
      if (out !== null) {
        const a = out + li * 0.04 + j * stagger * 0.5;
        const q = prog(u, a, a + 0.42);
        if (q >= 1) return; // gone: no descender tips left hanging at the top of the mask
        dy -= E.inCubic(q) * size * 1.3;
      }
      glyph(ctx, g.ch, x0 + g.cx, base + dy, f, j >= hs && j < he ? hiColor : color);
    });
    ctx.restore();
  });
  return { n: lines.length, last: y + (lines.length - 1) * size * lh };
}

// Mono type-on with a block cursor; exits by fading (exits only).
function typed(ctx, str, x, y, o) {
  const { size, weight = 600, color, u, u0, cps = 36, out = null, align = 'left', track = 0.02, maxW = 1e9,
    lh = 1.4, cursor = true } = o;
  const f = font(size, weight, MONO);
  const lines = wrapLines(ctx, str, f, maxW, track * size);
  let left = Math.floor((u - u0) * cps);
  if (left <= 0) return lines.length;
  const a = out === null ? 1 : 1 - prog(u, out, out + 0.3);
  if (a <= 0) return lines.length;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = f; ctx.fillStyle = color; ctx.textAlign = align; ctx.letterSpacing = `${track * size}px`;
  let total = 0;
  lines.forEach((line, li) => {
    if (left <= 0) return;
    const s = line.slice(0, left);
    left -= line.length;
    total += s.length;
    const yy = y + li * size * lh;
    ctx.fillText(s, x, yy);
    const done = total >= lines.reduce((n, l) => n + l.length, 0);
    if (cursor && !done && left <= 0) {
      const w = ctx.measureText(s).width;
      ctx.fillRect(align === 'center' ? x + w / 2 + 4 : x + w + 4, yy - size * 0.78, size * 0.55, size * 0.9);
    }
  });
  ctx.letterSpacing = '0px';
  ctx.restore();
  return lines.length;
}

// Slot-machine numbers: every digit column spins down and lands at u1 with a small settle.
function roller(ctx, str, x, y, o) {
  const { size, weight = 700, color = C.white, u, u0, u1, stagger = 0.05, spins = 3, track = -0.03,
    hiTail = null, out = null, align = 'left' } = o;
  const f = font(size, weight, D);
  const L = layout(ctx, str, f, track * size);
  if (u < u0) return L.width;
  const x0 = align === 'center' ? x - L.width / 2 : x;
  ctx.save();
  let lift = 0;
  if (out !== null) lift = E.inCubic(prog(u, out, out + 0.45)) * size * 1.3;
  ctx.beginPath(); ctx.rect(x0 - 20, y - size * 0.98, L.width + 40, size * 1.2); ctx.clip();
  let di = 0;
  L.glyphs.forEach((g, j) => {
    const col = hiTail && j >= str.length - hiTail ? C.accent : color;
    const a = u0 + j * stagger * 0.4, b = u1 + j * stagger;
    if (/\d/.test(g.ch)) {
      const target = Number(g.ch);
      const total = (spins + di * 0.7) * 10;
      const p = E.outCubic(prog(u, a, b));
      const settle = 0.22 * wobble((u - b) * 1.0, 1.6, 4);
      const pos = target + total * (1 - p) - settle;
      const i0 = Math.floor(pos), fr = pos - i0;
      for (const d of [i0, i0 + 1]) {
        const dy = (d - pos) * size * 1.05;
        if (Math.abs(dy) > size * 1.2) continue;
        glyph(ctx, String(((d % 10) + 10) % 10), x0 + g.cx, y + dy - lift, f, col);
      }
      di++;
    } else {
      const k = springU(u, b - 0.15, SPRING.bouncy);
      if (k > 0) glyph(ctx, g.ch, x0 + g.cx, y + (1 - k) * size * 0.9 - lift, f, col);
    }
  });
  ctx.restore();
  return L.width;
}

// ------------------------------------------------------------------ shapes + images
let SHADOW = null;
function shadow(ctx, x, y, w, h, a = 0.3, spread = 0.12) {
  if (!SHADOW) return;
  const p = Math.max(w, h) * spread;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.drawImage(SHADOW, x - p, y - p * 0.6, w + 2 * p, h + 2 * p);
  ctx.restore();
}
// A real asset (or a source-pixel crop of it) cover-fit into a rounded box. Returns a mapper from
// image pixels to canvas pixels, for marking things inside the real UI.
function imgBox(ctx, img, src, x, y, w, h, { fx = 0.5, fy = 0.5, zoom = 1, r = 32, bg = null } = {}) {
  const [sx, sy, sw, sh] = src || [0, 0, img.width, img.height];
  const s = Math.max(w / sw, h / sh) * zoom;
  const vw = w / s, vh = h / s;
  const ox = sx + (sw - vw) * fx, oy = sy + (sh - vh) * fy;
  ctx.save();
  rrect(ctx, x, y, w, h, r); ctx.clip();
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(x, y, w, h); }
  ctx.drawImage(img, ox, oy, vw, vh, x, y, w, h);
  ctx.restore();
  return (px, py) => [x + (px - ox) * s, y + (py - oy) * s, s];
}
function pill(ctx, str, x, y, o) {
  const { size = 38, weight = 600, family = D, fg = C.white, bg = null, stroke = null, k = 1, padX = 0.75, hgt = 1.7,
    dot = null } = o;
  if (k <= 0) return 0;
  const f = font(size, weight, family);
  ctx.font = f;
  const tw = ctx.measureText(str).width;
  const dotW = dot ? size * 0.9 : 0;
  const w = tw + size * padX * 2 + dotW, h = size * hgt;
  ctx.save();
  ctx.translate(x, y + h / 2); ctx.scale(k, k); ctx.translate(0, -h / 2);
  rrect(ctx, 0, 0, w, h, h / 2);
  if (bg) { ctx.fillStyle = bg; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  if (dot) { ctx.fillStyle = dot; ctx.beginPath(); ctx.arc(size * padX + size * 0.25, h / 2, size * 0.2, 0, TAU); ctx.fill(); }
  ctx.fillStyle = fg; ctx.textAlign = 'left';
  ctx.fillText(str, size * padX + dotW, h / 2 + size * 0.36);
  ctx.restore();
  return w;
}
function check(ctx, cx, cy, s, color, p) {
  if (p <= 0) return;
  const pts = [[-0.32, 0.02], [-0.08, 0.26], [0.36, -0.22]];
  const l1 = Math.hypot(0.24, 0.24), l2 = Math.hypot(0.44, 0.48), tot = l1 + l2;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(cx + pts[0][0] * s, cy + pts[0][1] * s);
  const d = p * tot;
  if (d <= l1) { const q = d / l1; ctx.lineTo(cx + lerp(pts[0][0], pts[1][0], q) * s, cy + lerp(pts[0][1], pts[1][1], q) * s); } else {
    ctx.lineTo(cx + pts[1][0] * s, cy + pts[1][1] * s);
    const q = (d - l1) / l2; ctx.lineTo(cx + lerp(pts[1][0], pts[2][0], q) * s, cy + lerp(pts[1][1], pts[2][1], q) * s);
  }
  ctx.stroke(); ctx.restore();
}
function nodeDot(ctx, x, y, r, color, core = null) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  if (core) { ctx.fillStyle = core; ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, TAU); ctx.fill(); }
}
function pulseRing(ctx, x, y, r0, u, u0, color, len = 1.2, grow = 3.2) {
  const p = prog(u, u0, u0 + len);
  if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha *= (1 - p) ** 1.5; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r0 * (1 + (grow - 1) * E.outCubic(p)), 0, TAU); ctx.stroke(); ctx.restore();
}

// ------------------------------------------------------------------ the InterLink mark (from the site's SVG)
const MARK = {
  sq: new Path2D('M0 20C0 10.5719 0 5.85786 2.92893 2.92893C5.85786 0 10.5719 0 20 0C29.4281 0 34.1421 0 37.0711 2.92893C40 5.85786 40 10.5719 40 20C40 29.4281 40 34.1421 37.0711 37.0711C34.1421 40 29.4281 40 20 40C10.5719 40 5.85786 40 2.92893 37.0711C0 34.1421 0 29.4281 0 20Z'),
  parts: [
    new Path2D('M17.3607 14.4743C20.9241 16.5302 25.4905 19.0452 25.9273 22.2194C26.3048 24.9628 25.6166 27.5067 24.2276 29.3777C23.8836 29.8411 23.4966 30.2632 23.0721 30.6368C23.4986 30.3622 24.4986 29.7836 26.5726 28.6736C30.7385 26.4439 33.1442 23.3929 32.6748 19.3443C32.2992 16.1055 30.0931 14.1614 29.0369 13.5942C26.7291 12.2642 21.644 9.33443 19.7664 8.25482C17.4194 6.90531 16.5393 7.49205 13.6642 9.01759C11.3642 10.238 10.9066 11.9513 10.9653 12.6554C10.9653 12.2977 11.4393 11.7931 11.6693 11.7166C12.3823 11.4794 13.9003 12.4779 17.3607 14.4743Z'),
    new Path2D('M10.9653 25.6225C10.9653 25.6225 11.552 32.1354 17.7128 32.4874C19.6626 32.5988 21.4234 31.9767 22.8175 30.8515C22.7657 30.858 22.8133 30.8034 23.0721 30.6368C23.4966 30.2632 23.8836 29.8411 24.2276 29.3777C18.878 29.5654 17.3607 25.8819 17.3607 23.5349L17.3607 23.4147C17.3607 22.6025 16.9261 21.8516 16.2243 21.4428C13.5562 19.8889 12.2989 19.1349 11.6693 19.3443C11.4393 19.4208 10.9653 19.6096 10.9653 20.2831L10.9653 25.6225Z'),
    new Path2D('M9.10946 14.9224C9.67033 15.1529 10.2857 14.7405 10.2857 14.1341V12.8075C10.2857 12.5834 10.154 12.3803 9.9495 12.2888L8.70037 11.7302C8.13659 11.478 7.50016 11.8905 7.50014 12.5081L7.5001 13.8802C7.50009 14.1106 7.6392 14.3182 7.8523 14.4057L9.10946 14.9224Z'),
    new Path2D('M11.1903 16.729C11.1903 17.3598 11.5387 17.939 12.0959 18.2347L16.6219 20.6363C17.0003 20.8371 17.4564 20.5628 17.4564 20.1344V17.3966C17.4564 16.7588 17.1003 16.1744 16.5335 15.8819L12.4334 13.7661C11.8662 13.4734 11.1903 13.8852 11.1903 14.5235V16.729Z'),
  ],
  // where each piece flies in from (mark units) and how much it spins on the way
  from: [[46, -26, 0.9], [-18, 44, -0.7], [-44, -34, 1.4], [-50, 8, -1.0]],
};
function markGradient(ctx) {
  const g = ctx.createRadialGradient(4.14, -2.93, 0, 4.14, -2.93, 50.72);
  g.addColorStop(0, '#D6B8F8'); g.addColorStop(0.7785, '#6962F1'); g.addColorStop(1, '#6962F1');
  return g;
}
// size px; pieces assemble from u0 (squircle) with `gap` beats between pieces.
function drawMark(ctx, cx, cy, size, u, u0, { gap = 0.3, lead = 0.35, sq = null } = {}) {
  const ks = sq ?? springU(u, u0, SPRING.bouncy);
  if (ks <= 0) return;
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(ks, ks); ctx.translate(-size / 2, -size / 2); ctx.scale(size / 40, size / 40);
  ctx.fillStyle = markGradient(ctx); ctx.fill(MARK.sq);
  MARK.parts.forEach((p, i) => {
    const k = springU(u, u0 + lead + i * gap, SPRING.snappy);
    if (k <= 0) return;
    const [dx, dy, rot] = MARK.from[i];
    ctx.save();
    ctx.translate((1 - k) * dx, (1 - k) * dy);
    ctx.translate(20, 20); ctx.rotate((1 - k) * rot); ctx.translate(-20, -20);
    ctx.fillStyle = C.white; ctx.fill(p);
    ctx.restore();
  });
  ctx.restore();
}
const WM = [180, 40, 334, 80]; // the wordmark inside the logo PNGs (source px)
function wordmark(ctx, img, x, y, h, p = 1) {
  if (!img || p <= 0) return 0;
  const s = h / WM[3], w = WM[2] * s;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 4, y - 4, (w + 8) * p, h + 8); ctx.clip();
  ctx.drawImage(img, WM[0], WM[1], WM[2], WM[3], x - (1 - p) * 40, y, w, h);
  ctx.restore();
  return w;
}

// ------------------------------------------------------------------ shared layout
const LAY = pk({
  '16x9': { tx: S.x, tw: 820, lblY: 236, lbl: 30, headY: 380, head: 104, subGap: 88, sub: 36,
    card: { cx: 1420, cy: 540 }, thY: 1010 },
  '9x16': { tx: S.x, tw: 858, lblY: 300, lbl: 34, headY: 436, head: 92, subGap: 84, sub: 38,
    card: { cx: S.x + S.w / 2, cy: 1130 }, thY: 1560 },
});
const GLOBE = pk({ '16x9': { cx: 1330, cy: 560, R: 410 }, '9x16': { cx: 540, cy: 560, R: 330 } });

// panel text block: label (typed), headline (rise), sub (mono rise). Returns the y under the sub.
function panelText(ctx, u, b0, { lbl, head, sub = null, tone = 'dark', hi = null, out = null }) {
  const L = LAY;
  const col = tone === 'paper' ? C.ink : C.white;
  const lblCol = tone === 'accent' ? 'rgba(255,255,255,0.85)' : tone === 'paper' ? C.accent : C.tint;
  const subCol = tone === 'accent' ? 'rgba(255,255,255,0.88)' : tone === 'paper' ? C.grey : 'rgba(255,255,255,0.72)';
  typed(ctx, lbl, L.tx, L.lblY, { size: L.lbl, color: lblCol, u, u0: b0 + 0.05, cps: 40, out });
  const r = rise(ctx, head, L.tx, L.headY, { size: L.head, color: col, maxW: L.tw, u, u0: b0 + 0.2, hi, out });
  let y = r.last + L.subGap;
  if (sub) {
    const s = rise(ctx, sub, L.tx, y, { size: L.sub, weight: 600, family: MONO, color: subCol, track: 0, lh: 1.42,
      maxW: L.tw - 40, u, u0: b0 + 0.75, stagger: 0.004, lineGap: 0.08, out });
    y = s.last + L.sub * 0.6;
  }
  return y;
}

// ------------------------------------------------------------------ 1. hook: the human count (u 0..8)
const DOTS = (() => {
  const n = 230, pts = [];
  for (let i = 0; i < n; i++) {
    pts.push({ x: hash01(i, 11) * W, y: hash01(i, 12) * H, r: 2.2 + hash01(i, 14) * 2.6, a: -0.6 + 6.6 * (i / n) ** 0.85, s: hash01(i, 15) * 50 });
  }
  const pairs = [];
  pts.forEach((p, i) => {
    const near = pts.map((q, j) => [j, Math.hypot(q.x - p.x, q.y - p.y)]).filter(([j, d]) => j > i && d < (P ? 190 : 170))
      .sort((a, b) => a[1] - b[1]).slice(0, 2);
    near.forEach(([j]) => pairs.push([i, j]));
  });
  return { pts, pairs };
})();
const LOGO = pk({
  '16x9': { cx: 686, cy: 440, size: 210, wmH: 118, tagY: 690, tag: 66 },
  '9x16': { cx: 540, cy: 760, size: 270, wmH: 132, tagY: 1150, tag: 74 },
});
function dotPos(p, i, u) {
  let x = p.x + noise1(u * 0.35 + p.s, 3) * 14, y = p.y + noise1(u * 0.35 + p.s, 7) * 14;
  const c = E.inExpo(prog(u, 6.9 + hash01(i, 16) * 0.3, 8));
  if (c > 0) { x = lerp(x, LOGO.cx, c); y = lerp(y, LOGO.cy, c); }
  return [x, y, c];
}
function hook(ctx, u) {
  fill(ctx, C.ink);
  // the counters (site stats: 9M+ Interlink IDs, 7M+ verified, 99% daily active)
  const L = pk({
    '16x9': { x: S.x, rows: [[170, 380], [120, 650], [120, 890]], lbl: 30 },
    '9x16': { x: S.x, rows: [[128, 820], [104, 1100], [104, 1380]], lbl: 34 },
  });
  const out = 6.95;
  const rows = [
    ['INTERLINK IDS', '9,000,000+', -0.9, 2],
    ['VERIFIED HUMANS', '7,000,000+', 3.2, 5],
    ['DAILY ACTIVE', '99%', 4.9, 6.5],
  ];
  // the network of people
  const vis = DOTS.pts.map((p) => springU(u, p.a, SPRING.bouncy));
  const pos = DOTS.pts.map((p, i) => dotPos(p, i, u));
  // each count that lands sends a wave through the people it counts
  const waves = rows.map(([, num, , b], i) => {
    const [size, ny] = L.rows[i];
    return [b, L.x + layout(ctx, num, font(size, 700, D), -0.03 * size).width, ny - size * 0.35];
  });
  const wv = pos.map(([x, y]) => {
    let s = 0;
    for (const [b, sx, sy] of waves) {
      const dt = u - b;
      if (dt <= 0 || dt > 1.4) continue;
      s += Math.exp(-(((Math.hypot(x - sx, y - sy) - dt * 2200) / 170) ** 2)) * (1 - dt / 1.4);
    }
    return Math.min(1, s);
  });
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = rgba(C.accent, 0.32);
  ctx.beginPath();
  DOTS.pairs.forEach(([i, j]) => {
    if (vis[i] < 0.6 || vis[j] < 0.6) return;
    ctx.moveTo(pos[i][0], pos[i][1]); ctx.lineTo(pos[j][0], pos[j][1]);
  });
  ctx.stroke();
  ctx.fillStyle = rgba(C.tint, 0.75);
  ctx.beginPath();
  DOTS.pts.forEach((p, i) => {
    const k = vis[i]; if (k <= 0) return;
    const r = p.r * k * (1 - 0.6 * pos[i][2]);
    ctx.moveTo(pos[i][0] + r, pos[i][1]); ctx.arc(pos[i][0], pos[i][1], r, 0, TAU);
  });
  ctx.fill();
  // the wavefront: links and people light up as it passes
  ctx.lineWidth = 2.5;
  DOTS.pairs.forEach(([i, j]) => {
    const a = Math.min(wv[i], wv[j]);
    if (a < 0.05 || vis[i] < 0.6 || vis[j] < 0.6) return;
    ctx.strokeStyle = rgba(C.tint, 0.85 * a);
    ctx.beginPath(); ctx.moveTo(pos[i][0], pos[i][1]); ctx.lineTo(pos[j][0], pos[j][1]); ctx.stroke();
  });
  DOTS.pts.forEach((p, i) => {
    const a = wv[i];
    if (a < 0.05 || vis[i] <= 0) return;
    ctx.fillStyle = rgba(C.white, a);
    ctx.beginPath(); ctx.arc(pos[i][0], pos[i][1], p.r * vis[i] * (1 + 1.2 * a) * (1 - 0.6 * pos[i][2]), 0, TAU); ctx.fill();
  });

  rows.forEach(([lbl, num, a, b], i) => {
    const [size, ny] = L.rows[i];
    const ly = ny - size - 30; // the label sits clear of the roll window
    typed(ctx, lbl, L.x, ly, { size: L.lbl, color: C.tint, u, u0: a - 0.2, cps: 36, out: out + i * 0.05 });
    roller(ctx, num, L.x - size * 0.04, ny, { size, u, u0: a, u1: b, hiTail: 1, out: out + i * 0.06 });
  });
}

// ------------------------------------------------------------------ 2. logo + tagline (u 8..16)
function logoScene(ctx, u, IMG) {
  fill(ctx, C.ink);
  const Lg = LOGO;
  // dots still arriving into the squircle on the first frames
  if (u < 8.4) {
    ctx.fillStyle = rgba(C.tint, 0.75 * (1 - prog(u, 8, 8.4)));
    ctx.beginPath();
    DOTS.pts.forEach((p, i) => { const [x, y] = dotPos(p, i, u); ctx.moveTo(x + 2, y); ctx.arc(x, y, 2, 0, TAU); });
    ctx.fill();
  }
  // push-through: zoom (log space) into the purple of the squircle, lower-left of the mark
  const zp = E.inCubic(prog(u, 14.4, 16));
  const zx = Lg.cx + (7 / 40 - 0.5) * Lg.size, zy = Lg.cy + (33 / 40 - 0.5) * Lg.size;
  const z = 120 ** zp;
  ctx.save();
  ctx.translate(zx, zy); ctx.scale(z, z); ctx.translate(-zx, -zy);
  const wmX = P ? null : Lg.cx + Lg.size / 2 + 56;
  drawMark(ctx, Lg.cx, Lg.cy, Lg.size, u, 7.6, { gap: 0.3, lead: 0.8 });
  const wp = E.outQuint(prog(u, 10.2, 10.9));
  if (P) {
    const w = WM[2] * Lg.wmH / WM[3];
    wordmark(ctx, IMG.wm, Lg.cx - w / 2, Lg.cy + Lg.size / 2 + 60, Lg.wmH, wp);
  } else {
    wordmark(ctx, IMG.wm, wmX, Lg.cy - Lg.wmH / 2 - 6, Lg.wmH, wp);
  }
  // tagline in the brand's words
  const tagX = P ? W / 2 : Lg.cx + (56 + WM[2] * Lg.wmH / WM[3]) / 2;
  rise(ctx, P ? 'Human Network\nin the Age of AI' : 'Human Network in the Age of AI', tagX, Lg.tagY, { size: Lg.tag, weight: 600, color: C.white, u, u0: 12,
    stagger: 0.045, align: 'center', hi: 'AI', maxW: P ? 860 : 1600, lineGap: 0.35 });
  ctx.restore();
}

// ------------------------------------------------------------------ 3-8. the utility strip (u 16..64)
const PANEL_BG = [C.accent, C.paper, C.ink, C.paper, C.ink, C.paper];
const TONE = ['accent', 'paper', 'dark', 'paper', 'dark', 'paper'];
const CAM = [[16, 0], [23.5, 1], [31.5, 2], [39.5, 3], [47.5, 4], [55.5, 5]];

function pVerify(ctx, u, IMG, rel) {
  const y0 = panelText(ctx, u, 15.7, { lbl: '01 — VERIFY HUMAN', head: 'Verify human.', sub: 'Proof of personhood that eliminates bots.', tone: 'accent' });
  // NIST credential (site: "Top 51 global AI models, ranked by the U.S. NIST")
  const nk = springU(u, 21, SPRING.snappy);
  if (nk > 0 && IMG.nist) {
    const tw = pk({ '16x9': 250, '9x16': 230 }), th = tw * 0.4;
    const tx = LAY.tx - (1 - nk) * 60, ty = y0 + pk({ '16x9': 40, '9x16': 14 });
    ctx.save(); ctx.globalAlpha = clamp(nk);
    ctx.drawImage(IMG.nist, tx, ty, tw, th);
    ctx.restore();
    typed(ctx, 'Top 51 global AI models,\nranked by the U.S. NIST', tx + tw + 26, ty + th * 0.36, { size: pk({ '16x9': 30, '9x16': 32 }), color: C.white, u, u0: 21.1, cps: 60, cursor: false });
  }
  // the real Human Nodes screen
  const cw = pk({ '16x9': 600, '9x16': 600 }), ch = pk({ '16x9': 780, '9x16': 760 });
  const k = springU(u, 15.95, SOFT);
  const cx = LAY.card.cx + rel * W * 0.18 + pk({ '16x9': 40, '9x16': 0 }), cy = LAY.card.cy + (1 - k) * H * 0.8 + pk({ '16x9': 0, '9x16': -30 });
  const x = cx - cw / 2, y = cy - ch / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate((1 - k) * 0.12); ctx.translate(-cx, -cy);
  shadow(ctx, x, y, cw, ch, 0.45);
  imgBox(ctx, IMG.nodes, [430, 0, 1060, 1586], x, y, cw, ch, { fx: 0.5, fy: 0.1, zoom: 1, r: 40 });
  // scan sweep
  const sp = prog(u, 18, 20);
  if (sp > 0 && sp < 1) {
    const sy = y + E.inOutSine(sp) * ch;
    ctx.save(); rrect(ctx, x, y, cw, ch, 40); ctx.clip();
    const g = ctx.createLinearGradient(0, sy - 160, 0, sy);
    g.addColorStop(0, rgba(C.accent, 0)); g.addColorStop(1, rgba(C.accent, 0.38));
    ctx.fillStyle = g; ctx.fillRect(x, sy - 160, cw, 160);
    ctx.fillStyle = C.accent; ctx.fillRect(x, sy - 3, cw, 6);
    ctx.restore();
  }
  ctx.restore();
  // verified badge
  const bk = springU(u, 20, SPRING.bouncy);
  if (bk > 0) {
    const bx = x + cw - 24, by = y + 24, r = pk({ '16x9': 64, '9x16': 58 });
    ctx.save(); ctx.translate(bx, by); ctx.scale(bk, bk);
    shadow(ctx, -r, -r, 2 * r, 2 * r, 0.35, 0.2);
    nodeDot(ctx, 0, 0, r, C.white);
    check(ctx, 0, 0, r * 1.15, C.accent, E.outCubic(prog(u, 20.1, 20.6)));
    ctx.restore();
  }
}

function pMine(ctx, u, IMG, rel) {
  const y0 = panelText(ctx, u, 23.55, { lbl: '02 — MINE', head: 'One tap to mine.', sub: 'Free. No battery drain.\nSix times per day.', tone: 'paper' });
  // the swap to group mining: the sub gets the site's line
  if (u > 27.85) rise(ctx, 'Mine in a group and everyone’s rate goes up.', LAY.tx, y0 + 30, { size: LAY.sub, weight: 600, family: MONO, color: C.accent, track: 0, lh: 1.42, maxW: LAY.tw - 60, u, u0: 27.9, stagger: 0.004 });
  const cw = pk({ '16x9': 640, '9x16': 620 }), ch = pk({ '16x9': 780, '9x16': 680 });
  const k = springU(u, 23.7, SOFT);
  const cx = LAY.card.cx + rel * W * 0.2 + pk({ '16x9': 30, '9x16': 0 }), cy = LAY.card.cy + (1 - k) * 120 + pk({ '16x9': 0, '9x16': 30 });
  const flip = prog(u, 27.45, 27.95);
  const sx = Math.abs(Math.cos(Math.PI * flip));
  const img = flip < 0.5 ? IMG.home : IMG.group;
  const src = flip < 0.5 ? [430, 0, 1060, 1586] : [330, 0, 1260, 1586];
  const x = cx - cw / 2, y = cy - ch / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(Math.max(sx, 0.02), 1); ctx.translate(-cx, -cy);
  shadow(ctx, x, y, cw, ch, 0.3);
  imgBox(ctx, img, src, x, y, cw, ch, { fx: 0.5, fy: 0.15, zoom: 1, r: 40 });
  ctx.restore();
  // tap: ripple on the globe + the token rising
  const tx = cx, ty = y + ch * pk({ '16x9': 0.4, '9x16': 0.44 });
  if (u > 25.9 && u < 28) {
    for (let i = 0; i < 3; i++) pulseRing(ctx, tx, ty, 40, u, 26 + i * 0.18, C.accent, 1.1, 4.5);
    const fp = prog(u, 26.15, 27.6);
    if (fp > 0) {
      ctx.save(); ctx.globalAlpha = 1 - prog(u, 27.2, 27.7);
      const sz = pk({ '16x9': 76, '9x16': 70 });
      pill(ctx, '+ $ITLG', tx - sz * 2.1, ty - 60 - E.outCubic(fp) * 150, { size: sz, weight: 700, fg: C.white, bg: C.accent, k: springU(u, 26.15, SPRING.bouncy) });
      ctx.restore();
    }
  }
  // x10 sticker: "Collaborate to X10 reward."
  const sk = springU(u, 27.95, SPRING.bouncy);
  if (sk > 0) {
    const r = pk({ '16x9': 120, '9x16': 110 });
    const bx = x + pk({ '16x9': 10, '9x16': 30 }), by = y + ch - pk({ '16x9': 40, '9x16': 30 });
    ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.12 + 0.1 * wobble(u - 27.95, 1.8, 4)); ctx.scale(sk, sk);
    shadow(ctx, -r, -r, 2 * r, 2 * r, 0.4, 0.2);
    nodeDot(ctx, 0, 0, r, C.accent);
    ctx.font = font(r * 0.78, 700, D); ctx.fillStyle = C.white; ctx.textAlign = 'center';
    ctx.letterSpacing = `${-0.03 * r}px`; ctx.fillText('×10', 0, r * 0.18); ctx.letterSpacing = '0px';
    ctx.font = font(r * 0.17, 600, MONO); ctx.fillText('REWARD', 0, r * 0.5);
    ctx.restore();
  }
}

function pWallet(ctx, u, IMG, rel) {
  const y0 = panelText(ctx, u, 31.55, { lbl: '03 — ITLX WALLET', head: 'Crypto made simple, secure, and seamless.', tone: 'dark' });
  typed(ctx, 'TRANSFER ACROSS CHAINS', LAY.tx, y0 + 10, { size: pk({ '16x9': 28, '9x16': 30 }), color: C.grey2, u, u0: 33.3, cps: 50, cursor: false });
  let cx0 = LAY.tx;
  ['BSC', 'Ethereum', 'Base', 'Sui'].forEach((c, i) => {
    const k = springU(u, 34 + i * 0.5 - 0.05, SPRING.bouncy);
    const w = pill(ctx, c, cx0, y0 + 40, { size: pk({ '16x9': 36, '9x16': 34 }), fg: C.white, bg: rgba(C.white, 0.08), stroke: rgba(C.tint, 0.45), k, dot: C.accent });
    cx0 += (w || 0) + 14;
  });
  const cw = pk({ '16x9': 600, '9x16': 600 }), ch = pk({ '16x9': 800, '9x16': 640 });
  const k = springU(u, 31.75, SOFT);
  const cx = LAY.card.cx + rel * W * 0.2 + pk({ '16x9': 40, '9x16': 0 }), cy = LAY.card.cy + (1 - k) * H * 0.7 + pk({ '16x9': 0, '9x16': 40 });
  const x = cx - cw / 2, y = cy - ch / 2;
  shadow(ctx, x, y, cw, ch, 0.6);
  const map = imgBox(ctx, IMG.wallet, [300, 0, 990, 1440], x, y, cw, ch, { fx: 0.5, fy: pk({ '16x9': 0.2, '9x16': 0.42 }), zoom: 1, r: 40 });
  // plant for act 4: the InterLink Genesis Token row lifts out of the real screen, grows, gets ringed
  const [rx, ry, rs] = map(440, 684);
  const rw = 720 * rs, rh = 104 * rs;
  const lk = springU(u, 36.5, SOFT);
  if (lk > 0) {
    ctx.save(); ctx.globalAlpha = 0.5 * clamp(lk); rrect(ctx, x, y, cw, ch, 40); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
    const Z = Math.exp(Math.log(1.6) * clamp(lk, 0, 1.2)); // scale in log space
    const pcx = lerp(rx + rw / 2, cx, lk), pcy = lerp(ry + rh / 2, y + ch * pk({ '16x9': 0.62, '9x16': 0.58 }), lk);
    const w2 = rw * Z, h2 = rh * Z, x2 = pcx - w2 / 2, y2 = pcy - h2 / 2;
    shadow(ctx, x2, y2, w2, h2, 0.6 * clamp(lk), 0.22);
    imgBox(ctx, IMG.wallet, [440, 684, 720, 104], x2, y2, w2, h2, { r: 16 * Z, bg: C.white });
    const hk = springU(u, 37, SPRING.snappy);
    if (hk > 0) {
      ctx.save(); ctx.translate(pcx, pcy); const sc = lerp(1.2, 1, hk); ctx.scale(sc, sc);
      ctx.globalAlpha = clamp(hk);
      rrect(ctx, -w2 / 2 - 10, -h2 / 2 - 10, w2 + 20, h2 + 20, 16 * Z + 10);
      ctx.strokeStyle = C.accent; ctx.lineWidth = 6; ctx.stroke();
      ctx.restore();
      const ps = pk({ '16x9': 40, '9x16': 38 });
      pill(ctx, '$ITLG', x2 + w2 - ps * 3.6, y2 - ps * 1.7 - 22, { size: ps, weight: 700, fg: C.white, bg: C.accent, k: springU(u, 37.15, SPRING.bouncy) });
    }
  }
}

function pSpend(ctx, u, IMG, rel) {
  const y0 = panelText(ctx, u, 39.55, { lbl: '04 — SPEND', head: 'Spend crypto like cash.', sub: 'Global payment cards, powered by Visa & Mastercard.', tone: 'paper' });
  const ns = pk({ '16x9': 190, '9x16': 150 });
  const ny = y0 + ns * 0.95;
  const w = roller(ctx, '150+', LAY.tx - ns * 0.04, ny, { size: ns, color: C.ink, u, u0: 42.7, u1: 44, hiTail: 1, spins: 2 });
  if (u > 43.6) typed(ctx, 'COUNTRIES', LAY.tx + w + 26, ny - 12, { size: 30, color: C.accent, u, u0: 43.9, cps: 40, cursor: false });
  const cw = pk({ '16x9': 640, '9x16': 620 }), ch = pk({ '16x9': 700, '9x16': 540 });
  const k = springU(u, 39.85, SPRING.bouncy);
  const cx = LAY.card.cx + rel * W * 0.2 + (1 - k) * 420 + pk({ '16x9': 20, '9x16': 0 }), cy = LAY.card.cy + pk({ '16x9': 0, '9x16': 90 });
  const x = cx - cw / 2, y = cy - ch / 2;
  ctx.save(); ctx.translate(cx, cy + ch / 2); ctx.rotate((1 - k) * 0.35); ctx.translate(-cx, -cy - ch / 2);
  // slow push on the real card render
  const z = 1.08 + 0.1 * prog(u, 40, 48);
  shadow(ctx, x, y, cw, ch, 0.3);
  imgBox(ctx, IMG.card, [0, 60, 1920, 1874], x, y, cw, ch, { fx: 0.55, fy: 0.45, zoom: z, r: 40, bg: '#ece9ff' });
  ctx.restore();
}

const BLOCKS = ['EVM compatible', 'Instant settlement', 'Plug into RWA', 'Quantum resistant'];
function pChain(ctx, u, IMG, rel) {
  panelText(ctx, u, 47.55, { lbl: '05 — INTERLINKCHAIN', head: 'Infrastructure for the next billion users.', sub: 'An EVM Layer 1 for real-world payments and tokenized assets.', tone: 'dark' });
  const L = pk({
    '16x9': { x: 1090, y: 200, w: 700, h: 132, gap: 172, size: 46 },
    '9x16': { x: S.x + 70, y: 900, w: S.w - 70, h: 118, gap: 146, size: 42 },
  });
  const bx = L.x + rel * W * 0.2;
  // the thread that links the blocks
  const lx = bx - 40;
  const lp = clamp((u - 50) / 3.2);
  if (lp > 0) {
    ctx.strokeStyle = C.accent; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(lx, L.y + L.h / 2); ctx.lineTo(lx, L.y + L.h / 2 + lp * 3 * L.gap); ctx.stroke();
  }
  BLOCKS.forEach((b, i) => {
    const k = springU(u, 50 + i - 0.32, SPRING.bouncy);
    if (k <= 0) return;
    const y = L.y + i * L.gap - (1 - k) * 260;
    ctx.save(); ctx.globalAlpha = clamp(k * 1.5);
    rrect(ctx, bx, y, L.w, L.h, 26);
    ctx.fillStyle = '#171c2a'; ctx.fill();
    ctx.strokeStyle = rgba(C.accent, 0.7); ctx.lineWidth = 2; ctx.stroke();
    ctx.font = font(26, 600, MONO); ctx.fillStyle = C.grey2; ctx.textAlign = 'left';
    ctx.fillText(`BLOCK 0${i + 1}`, bx + 34, y + 42);
    ctx.font = font(L.size, 600, D); ctx.fillStyle = C.white; ctx.letterSpacing = `${-0.02 * L.size}px`;
    ctx.fillText(b, bx + 34, y + L.h - 30); ctx.letterSpacing = '0px';
    ctx.restore();
    nodeDot(ctx, lx, y + L.h / 2, 13, C.accent, C.white);
    pulseRing(ctx, lx, y + L.h / 2, 13, u, 50 + i, C.accent, 1.0, 3);
  });
}

const ICONS = ['explorer', 'staking', 'lucky', 'linkersmap', 'itlcard', 'giftcard', 'topup', 'lending', 'nft', 'farm', 'bitflip'];
function iconSlots() {
  return pk({
    '16x9': { cols: 4, s: 158, gap: 36, x0: 1076, y0: 250 },
    '9x16': { cols: 4, s: 176, gap: 51, x0: S.x, y0: 840 },
  });
}
function pEco(ctx, u, IMG, rel) {
  panelText(ctx, u, 55.55, { lbl: '06 — ECOSYSTEM', head: 'Everything you need inside one app.', sub: 'A growing range of DApps on ITLX.', tone: 'paper', out: 61.9 });
  const G = iconSlots();
  const pts = ICONS.map((name, i) => {
    const c = i % G.cols, r = Math.floor(i / G.cols);
    const k = springU(u, 56.15 + (c + r) * 0.5 - 0.05, SPRING.bouncy);
    let x = G.x0 + c * (G.s + G.gap) + G.s / 2 + rel * W * (0.15 + 0.05 * c);
    let y = G.y0 + r * (G.s + G.gap) + G.s / 2 + Math.sin(u * 0.9 + i * 1.3) * 6;
    let s = G.s * k;
    // collapse into the globe's centre (the next shot)
    const cp = E.inExpo(prog(u, 62 + hash01(i, 21) * 0.5, 63.95));
    if (cp > 0) { x = lerp(x, GLOBE.cx, cp); y = lerp(y, GLOBE.cy, cp); s *= 1 - 0.92 * cp; }
    return { name, c, r, k, x, y, s };
  });
  // on beat 60 the DApps link into one network, edge by edge, before they fall into the globe
  const fade = 1 - prog(u, 61.9, 62.5);
  if (u > 60 && fade > 0) {
    const edges = [];
    pts.forEach((p, i) => {
      const right = pts[i + 1], down = pts[i + G.cols];
      if (right && right.r === p.r) edges.push([p, right]);
      if (down) edges.push([p, down]);
    });
    ctx.save(); ctx.strokeStyle = rgba(C.accent, 0.6 * fade); ctx.lineWidth = 4; ctx.lineCap = 'round';
    edges.forEach(([a, b], e) => {
      const q = E.outCubic(prog(u, 60 + e * 0.06, 60.35 + e * 0.06));
      if (q <= 0) return;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(lerp(a.x, b.x, q), lerp(a.y, b.y, q)); ctx.stroke();
    });
    ctx.restore();
    // a pulse runs the first row once the links are in
    const pp = prog(u, 60.9, 61.7);
    if (pp > 0 && pp < 1) {
      const row = pts.filter((p) => p.r === 1);
      const f = pp * (row.length - 1), i0 = Math.min(row.length - 2, Math.floor(f));
      nodeDot(ctx, lerp(row[i0].x, row[i0 + 1].x, f - i0), lerp(row[i0].y, row[i0 + 1].y, f - i0), 12 * fade, C.accent, C.white);
    }
  }
  pts.forEach(({ name, k, x, y, s }) => {
    const img = IMG[`i_${name}`]; if (!img || k <= 0) return;
    shadow(ctx, x - s / 2, y - s / 2, s, s, 0.22, 0.14);
    ctx.drawImage(img, x - s / 2, y - s / 2, s, s);
  });
}
const PANELS = [pVerify, pMine, pWallet, pSpend, pChain, pEco];

function strip(ctx, u, IMG) {
  const cam = springKeys(u, CAM, WHIP);
  for (let i = 0; i < 6; i++) {
    const rel = i - cam;
    const off = rel * W;
    if (off <= -W || off >= W) continue;
    ctx.save();
    ctx.translate(off, 0);
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    ctx.fillStyle = PANEL_BG[i]; ctx.fillRect(0, 0, W, H);
    // the link thread runs through every panel; this panel's node pulses when it arrives
    const thCol = TONE[i] === 'accent' ? rgba(C.white, 0.55) : TONE[i] === 'paper' ? rgba(C.accent, 0.5) : rgba(C.accent, 0.8);
    ctx.strokeStyle = thCol; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, LAY.thY); ctx.lineTo(W, LAY.thY); ctx.stroke();
    const nx = LAY.tx + 8;
    const nodeCol = TONE[i] === 'accent' ? C.white : C.accent;
    nodeDot(ctx, nx, LAY.thY, 12, nodeCol, TONE[i] === 'accent' ? C.accent : C.white);
    pulseRing(ctx, nx, LAY.thY, 12, u, 16 + i * 8, nodeCol, 1.2, 3.5);
    // a pulse runs along the thread toward the next node before each whip
    const pe = 16 + i * 8 + 7.5;
    const pp = prog(u, pe - 1.4, pe + 0.2);
    if (i < 5 && pp > 0 && pp < 1) {
      const px = lerp(nx, W + nx, E.inOutCubic(pp));
      nodeDot(ctx, px, LAY.thY, 7, nodeCol);
    }
    PANELS[i](ctx, u, IMG, rel);
    ctx.restore();
  }
}

// ------------------------------------------------------------------ 9-11. sectors on the globe (u 64..96)
let LAND = [];
const SECTORS = [
  { name: 'Payments', line: 'Cards accepted in 150+ countries. QR checkout at merchants.', lat: 40.7, lon: -74.0 },
  { name: 'Capital markets', line: 'Tokenized real-world assets. Swap and perps.', lat: 51.5, lon: -0.1 },
  { name: 'Commerce', line: 'LinkersMap: a community marketplace of payment points.', lat: 6.5, lon: 3.4 },
  { name: 'Telecom', line: 'Instant mobile top-ups.', lat: 19.1, lon: 72.9 },
  { name: 'DeFi', line: 'Lend, borrow and stake.', lat: 1.35, lon: 103.8 },
  { name: 'Gaming', line: 'Mini apps for games, social and entertainment.', lat: 37.6, lon: 127.0 },
];
const YAW = [[64, 10], ...SECTORS.map((s, i) => [67.55 + 4 * i, -s.lon - 28]), [92, -170]];
const TILT = 0.42;
function globeView(u) {
  const yaw = (springKeys(u, YAW, { stiffness: 110, damping: 19 }) + (u - 64) * 1.2) * Math.PI / 180;
  const grow = springU(u, 63.55, SOFT);
  const col = 1 - E.inExpo(prog(u, 95, 96));
  const pull = E.inOutCubic(prog(u, 91.6, 93.2));
  const cx = lerp(GLOBE.cx, P ? GLOBE.cx : W * 0.62, pull), cy = lerp(GLOBE.cy, P ? GLOBE.cy + 120 : GLOBE.cy, pull);
  return { yaw, R: GLOBE.R * grow * col, cx, cy };
}
function project(lat, lon, v) {
  const phi = lat * Math.PI / 180, lam = lon * Math.PI / 180 + v.yaw;
  const x = Math.cos(phi) * Math.sin(lam), y = Math.sin(phi), z = Math.cos(phi) * Math.cos(lam);
  const y2 = y * Math.cos(TILT) - z * Math.sin(TILT), z2 = y * Math.sin(TILT) + z * Math.cos(TILT);
  return [v.cx + v.R * x, v.cy - v.R * y2, z2];
}
function vec(lat, lon) {
  const phi = lat * Math.PI / 180, lam = lon * Math.PI / 180;
  return [Math.cos(phi) * Math.sin(lam), Math.sin(phi), Math.cos(phi) * Math.cos(lam)];
}
function arcPoint(a, b, t) { // slerp between two sector vectors -> lat/lon
  const A = vec(a.lat, a.lon), B = vec(b.lat, b.lon);
  const d = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1));
  const s0 = Math.sin((1 - t) * d) / Math.sin(d), s1 = Math.sin(t * d) / Math.sin(d);
  const V = A.map((x, i) => x * s0 + B[i] * s1);
  const lift = 1 + 0.12 * Math.sin(Math.PI * t);
  return [Math.asin(clamp(V[1])) * 180 / Math.PI, Math.atan2(V[0], V[2]) * 180 / Math.PI, lift];
}
function drawGlobe(ctx, u, v) {
  if (v.R < 1) return;
  // rim
  ctx.strokeStyle = rgba(C.accent, 0.35); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(v.cx, v.cy, v.R, 0, TAU); ctx.stroke();
  const back = new Path2D(), mid = new Path2D(), front = new Path2D();
  const r = Math.max(1.2, v.R * 0.0075);
  for (const [lat, lon] of LAND) {
    const [x, y, z] = project(lat, lon, v);
    const p = z < 0 ? back : z < 0.45 ? mid : front;
    const rr = z < 0 ? r * 0.8 : r;
    p.moveTo(x + rr, y); p.arc(x, y, rr, 0, TAU);
  }
  ctx.fillStyle = rgba(C.accent, 0.22); ctx.fill(back);
  ctx.fillStyle = rgba(C.tint, 0.55); ctx.fill(mid);
  ctx.fillStyle = rgba(C.tint, 0.95); ctx.fill(front);
}
// A card of real InterLink DApps: the app's own icon and its name, as rows (landscape) or columns (portrait).
function appCard(ctx, apps, IMG, x, y, w, h) {
  rrect(ctx, x, y, w, h, 30); ctx.fillStyle = C.paper; ctx.fill();
  const n = apps.length, vert = !P && n > 1;
  apps.forEach(([key, name], i) => {
    const img = IMG[`i_${key}`];
    const cw = vert ? w : w / n, chh = vert ? h / n : h;
    const cx0 = x + (vert ? 0 : i * cw), cy0 = y + (vert ? i * chh : 0);
    const s = Math.min(chh * 0.62, P ? 120 : 150);
    const ix = cx0 + (P ? 28 : 40), iy = cy0 + (chh - s) / 2;
    if (img) { shadow(ctx, ix, iy, s, s, 0.22, 0.12); ctx.drawImage(img, ix, iy, s, s); }
    const fs = P ? 34 : 44;
    ctx.font = font(fs, 600, D); ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.letterSpacing = `${-0.02 * fs}px`;
    ctx.fillText(name, ix + s + 24, cy0 + chh / 2 - 2); ctx.letterSpacing = '0px';
    ctx.font = font(P ? 24 : 26, 600, MONO); ctx.fillStyle = C.accent;
    ctx.fillText('INTERLINK DAPP', ix + s + 24, cy0 + chh / 2 + (P ? 34 : 40));
  });
}
function sectorAsset(ctx, i, IMG, x, y, w, h) {
  if (i === 0) { appCard(ctx, [['itlcard', 'Virtual Card'], ['giftcard', 'Gift Cards']], IMG, x, y, w, h); return; }
  if (i === 1) { imgBox(ctx, IMG.trade, [40, 60, 1290, 1100], x, y, w, h, { fx: 0.5, fy: 0.1, zoom: 1, r: 30 }); return; }
  if (i === 2) { imgBox(ctx, IMG.map, [380, 160, 940, 1000], x, y, w, h, { fx: 0.55, fy: 0.25, zoom: 1, r: 30 }); return; }
  if (i === 3) { appCard(ctx, [['topup', 'Mobile Top-up']], IMG, x, y, w, h); return; }
  if (i === 4) { appCard(ctx, [['lending', 'Lending'], ['staking', 'Staking']], IMG, x, y, w, h); return; }
  if (i === 5) { imgBox(ctx, IMG.mini, [300, 300, 1320, 900], x, y, w, h, { fx: 0.5, fy: 0.5, zoom: 1, r: 30 }); }
}
function sectors(ctx, u, IMG) {
  fill(ctx, C.ink);
  const v = globeView(u);
  drawGlobe(ctx, u, v);
  const L = pk({
    '16x9': { x: S.x, idxY: 236, nameY: 360, name: 104, line: 34, lw: 660, aw: 600, ah: 330 },
    '9x16': { x: S.x, idxY: 1250, nameY: 1350, name: 92, line: 36, lw: 858, aw: S.w, ah: 220, cardY: 960 },
  });
  // title (u 64..68)
  if (u < 68.2) {
    typed(ctx, 'SECTORS', L.x, L.idxY, { size: 30, color: C.tint, u, u0: 64.2, cps: 30, out: 67.0 });
    rise(ctx, 'Connecting blockchain with the global economy.', L.x, L.nameY, { size: pk({ '16x9': 84, '9x16': 76 }), maxW: pk({ '16x9': 760, '9x16': 858 }), u, u0: 64.4, out: 67.0 });
  }
  // nodes + arcs + cards
  SECTORS.forEach((s, i) => {
    const sb = 68 + 4 * i; // the node's beat
    const tb = sb - 0.3;   // the text and card lead it so the downbeat frame already shows them
    if (u < tb) return;
    const [nx, ny, nz] = project(s.lat, s.lon, v);
    const active = u < tb + 4 && u < 91.7;
    if (nz > -0.05 && v.R > 4) {
      nodeDot(ctx, nx, ny, active ? 13 : 8, C.accent, C.white);
      pulseRing(ctx, nx, ny, 12, u, sb, C.tint, 1.4, 4.5);
      if (active) pulseRing(ctx, nx, ny, 12, u, sb + 2, C.accent, 1.4, 3.5);
    }
    if (!active) return;
    const out = tb + 3.62;
    const ek = springU(u, tb + 0.05, SPRING.snappy);
    const ex = E.inCubic(prog(u, out, out + 0.4));
    // text block flows by measured height: index, name, the line that says what powers it
    typed(ctx, `0${i + 1} / 06`, L.x, L.idxY, { size: 30, color: C.tint, u, u0: tb, cps: 40, out, cursor: false });
    const rn = rise(ctx, s.name, L.x, L.nameY, { size: L.name, maxW: pk({ '16x9': 820, '9x16': 858 }), u, u0: tb + 0.02, out, stagger: 0.02 });
    const rl = rise(ctx, s.line, L.x, rn.last + pk({ '16x9': 76, '9x16': 68 }), { size: L.line, weight: 600, family: MONO, color: 'rgba(255,255,255,0.75)', track: 0, lh: 1.42, maxW: L.lw, u, u0: tb + 0.25, stagger: 0.004, out });
    // the card (real asset), slides in from the right, leaves upward
    // portrait puts the card between globe and text, so the arc never crosses the words
    const ax = L.x + (1 - ek) * 160, ay = (P ? L.cardY : rl.last + 56) - ex * 120;
    ctx.save(); ctx.globalAlpha = clamp(ek * 1.4) * (1 - ex);
    shadow(ctx, ax, ay, L.aw, L.ah, 0.5);
    sectorAsset(ctx, i, IMG, ax, ay, L.aw, L.ah);
    ctx.restore();
    // arc from the node to the card
    const ap = E.outCubic(prog(u, sb - 0.1, sb + 0.7)) * (1 - ex);
    if (ap > 0 && nz > 0) {
      const tx = P ? ax + L.aw * 0.72 : ax + L.aw, ty = P ? ay : ay + L.ah * 0.5;
      const mx = P ? Math.max(nx, tx) + 90 : (nx + tx) / 2, my = P ? (ny + ty) / 2 : Math.min(ny, ty) - 120;
      ctx.save(); ctx.strokeStyle = C.accent; ctx.lineWidth = 3; ctx.setLineDash([2000]); ctx.lineDashOffset = 2000 * (1 - ap);
      ctx.beginPath(); ctx.moveTo(nx, ny); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke(); ctx.restore();
      if (ap > 0.95) nodeDot(ctx, tx, ty, 8, C.accent, C.white);
    }
  });
  // recap (u 92..96): every node linked
  if (u >= 91.6) {
    const ap = prog(u, 91.75, 93.75);
    ctx.save(); ctx.strokeStyle = C.accent; ctx.lineWidth = 3;
    for (let i = 0; i < SECTORS.length - 1; i++) {
      const segP = clamp(ap * (SECTORS.length - 1) - i);
      if (segP <= 0) break;
      ctx.beginPath();
      let pen = false;
      for (let k = 0; k <= 32 * segP; k++) {
        const [la, lo, lift] = arcPoint(SECTORS[i], SECTORS[i + 1], k / 32);
        const vv = { ...v, R: v.R * lift };
        const [x, y, z] = project(la, lo, vv);
        if (z < -0.1) { pen = false; continue; }
        if (!pen) { ctx.moveTo(x, y); pen = true; } else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    const ry = pk({ '16x9': 520, '9x16': 1290 });
    rise(ctx, 'One human network.', P ? W / 2 : L.x, ry, { size: pk({ '16x9': 110, '9x16': 92 }), maxW: pk({ '16x9': 640, '9x16': 900 }), u, u0: 91.75, out: 95.1, align: P ? 'center' : 'left', hi: 'human' });
  }
}

// ------------------------------------------------------------------ 12-17. $ITLG (u 96..120)
function itlgBg(ctx) {
  fill(ctx, C.ink);
  const g = ctx.createRadialGradient(W * 0.85, H * 0.12, 0, W * 0.85, H * 0.12, Math.max(W, H) * 0.8);
  g.addColorStop(0, rgba(C.accent, 0.26)); g.addColorStop(1, rgba(C.accent, 0));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function itlgHeader(ctx, u, IMG) {
  const big = pk({ '16x9': { size: 300, x: S.x, y: 560 }, '9x16': { size: 230, x: S.x, y: 860 } });
  const small = pk({ '16x9': { size: 104, x: S.x, y: 170 }, '9x16': { size: 96, x: S.x, y: 360 } });
  const k = springU(u, 99.4, SOFT);
  const size = big.size;
  const sc = lerp(1, small.size / big.size, k);
  const bx = lerp(big.x, small.x, k), by = lerp(big.y, small.y, k);
  const f = font(size, 700, D);
  const Lt = layout(ctx, '$ITLG', f, -0.04 * size);
  // glyphs burst from where the globe collapsed
  ctx.save(); shake(ctx, u, 96, 14, 5, 0.25);
  Lt.glyphs.forEach((g, j) => {
    const gk = springU(u, 95.7 + j * 0.05, SPRING.bouncy);
    if (gk <= 0) return;
    const fx = bx + g.cx * sc, fy = by;
    const x = lerp(GLOBE.cx, fx, gk), y = lerp(GLOBE.cy, fy, gk);
    const s = sc * clamp(gk, 0, 1.4);
    glyph(ctx, g.ch, x, y, f, j === 0 ? C.accent : C.white, s, s);
  });
  ctx.restore();
  // label + promise
  if (P) {
    // portrait: the label rides above the word as it shrinks
    const lblY = lerp(big.y - big.size * 0.92, small.y - small.size * 0.85, k);
    typed(ctx, 'INTERLINK GENESIS TOKEN', S.x, lblY, { size: 30, color: C.tint, u, u0: 96.4, cps: 40, cursor: false });
  } else {
    // landscape: the label fades before the shrink and re-types beside the small word
    typed(ctx, 'INTERLINK GENESIS TOKEN', S.x, big.y - big.size * 0.92, { size: 30, color: C.tint, u, u0: 96.4, cps: 40, cursor: false, out: 99.1 });
    typed(ctx, 'INTERLINK GENESIS TOKEN', S.x + Lt.width * small.size / big.size + 36, small.y - 22, { size: 30, color: C.tint, u, u0: 99.95, cps: 50, cursor: false });
  }

  if (u < 100) {
    rise(ctx, 'Why it’s one to watch.', S.x, big.y + pk({ '16x9': 130, '9x16': 120 }), { size: pk({ '16x9': 64, '9x16': 60 }), weight: 600, color: rgba(C.white, 0.8), u, u0: 96.6, out: 99.2, maxW: 900 });
    // the real wallet row: InterLink Genesis Token
    const tk = springU(u, 96.75, SOFT);
    const ex = E.inCubic(prog(u, 99.15, 99.65));
    const cw = pk({ '16x9': 700, '9x16': S.w }), chh = cw * 300 / 800;
    const cx = pk({ '16x9': W - S.x - cw, '9x16': S.x }) + (1 - tk) * 500, cy = pk({ '16x9': 300, '9x16': 1120 }) - ex * 200;
    ctx.save(); ctx.globalAlpha = clamp(tk * 1.5) * (1 - ex);
    shadow(ctx, cx, cy, cw, chh, 0.5);
    const map = imgBox(ctx, IMG.wallet, [400, 560, 800, 300], cx, cy, cw, chh, { r: 30 });
    const [ax, ay, s] = map(440, 684);
    rrect(ctx, ax - 6, ay - 4, 720 * s + 12, 104 * s + 8, 18);
    ctx.strokeStyle = C.accent; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }
}
const FACT = pk({
  '16x9': { x: S.x, headY: 420, head: 92, tw: 880, vis: { x: 1060, y: 300, w: 764, h: 560 } },
  '9x16': { x: S.x, headY: 700, head: 84, tw: 858, vis: { x: S.x, y: 960, w: S.w, h: 520 } },
});
function factHead(ctx, u, b, head, sub, hi = null) {
  const out = b + 3.62;
  const r = rise(ctx, head, FACT.x, FACT.headY, { size: FACT.head, maxW: FACT.tw, u, u0: b + 0.05, out, hi });
  let y = r.last + 80;
  if (sub) {
    const s = rise(ctx, sub, FACT.x, y, { size: pk({ '16x9': 34, '9x16': 36 }), weight: 600, family: MONO, color: 'rgba(255,255,255,0.72)', track: 0, lh: 1.42, maxW: pk({ '16x9': 840, '9x16': 858 }), u, u0: b + 0.5, stagger: 0.004, out });
    y = s.last + 40;
  }
  return y;
}
function visIn(u, b) { return { k: springU(u, b + 0.1, SOFT), ex: E.inCubic(prog(u, b + 3.6, b + 4)) }; }
function itlg(ctx, u, IMG) {
  itlgBg(ctx);
  itlgHeader(ctx, u, IMG);
  const V = FACT.vis;
  // Each fact leads its downbeat by 0.3 beats, so the beat's first frame already shows it.
  // F1 earned (99.7..103.7)
  if (u >= 99.7 && u < 103.7) {
    factHead(ctx, u, 99.7, 'Earned by verified humans.', 'Mined free in the app. InterLink never charges mining fees or sells tokens.', 'verified humans');
    const { k, ex } = visIn(u, 99.7);
    const w = V.w, h = w * 480 / 980;
    const x = V.x + (1 - k) * 300, y = (P ? V.y + 60 : V.y + 60) - ex * 160;
    ctx.save(); ctx.globalAlpha = clamp(k * 1.5) * (1 - ex);
    shadow(ctx, x, y, w, h, 0.5);
    imgBox(ctx, IMG.nodes, [470, 820, 980, 480], x, y, w, h, { zoom: 1 + 0.06 * prog(u, 99.7, 103.7), r: 32 });
    ctx.restore();
  }
  // F2 burned (103.7..107.7)
  if (u >= 103.7 && u < 107.7) {
    const sz = pk({ '16x9': 186, '9x16': 118 });
    const ny = pk({ '16x9': 560, '9x16': 900 });
    roller(ctx, '100,000,000+', S.x - sz * 0.04, ny, { size: sz, u, u0: 103.72, u1: 106, hiTail: 1, spins: 2, stagger: 0.04, out: 107.32 });
    rise(ctx, '$ITLG burned in the first few days.', S.x, ny + pk({ '16x9': 130, '9x16': 120 }), { size: pk({ '16x9': 68, '9x16': 64 }), weight: 600, maxW: pk({ '16x9': 1500, '9x16': 858 }), u, u0: 104.2, out: 107.32, hi: '$ITLG' });
    typed(ctx, 'THE BURN SHRINKS SUPPLY OVER TIME', S.x, ny + pk({ '16x9': 220, '9x16': 310 }), { size: pk({ '16x9': 30, '9x16': 32 }), color: C.tint, u, u0: 104.9, cps: 50, out: 107.3, cursor: false });
  }
  // F3 send to a name (107.7..111.7)
  if (u >= 107.7 && u < 111.7) {
    const y = factHead(ctx, u, 107.7, 'Send $ITLG to a name.', 'InterLink Name Service (INS) replaces 42-character wallet addresses.', '$ITLG');
    const addr = '0x7f3a9c21e4b8d05a6f19c3e7b2d48a90c15e6f3b';
    const asz = pk({ '16x9': 40, '9x16': 30 });
    const ay = y + pk({ '16x9': 70, '9x16': 90 });
    const f = font(asz, 300, MONO);
    const n = Math.floor(clamp((u - 108.1) * 30, 0, 42));
    const col = prog(u, 110.4, 110.85);
    const ex = E.inCubic(prog(u, 111.32, 111.7));
    ctx.save(); ctx.globalAlpha = 1 - ex;
    if (n > 0 && col < 1) {
      ctx.font = f; ctx.textAlign = 'left';
      const adv = asz * 0.6;
      for (let i = 0; i < n; i++) {
        let ch = addr[i];
        if (u > 110 && u < 110.85) ch = '0123456789abcdef'[Math.floor(hash01(i * 31 + Math.floor(u * 24), 9) * 16)];
        const cx = lerp(S.x + i * adv, S.x + 20, E.inCubic(col));
        ctx.fillStyle = rgba(C.white, 0.85 * (1 - col));
        ctx.fillText(ch, cx, ay);
      }
      if (u < 110) {
        ctx.font = font(28, 600, MONO); ctx.fillStyle = C.grey2;
        ctx.fillText(`${n} CHARACTERS`, S.x, ay + 58);
      }
    }
    const pkk = springU(u, 110.7, SPRING.bouncy);
    if (pkk > 0) {
      const w = pill(ctx, '@yourname', S.x, ay - pk({ '16x9': 70, '9x16': 64 }), { size: pk({ '16x9': 76, '9x16': 70 }), weight: 700, fg: C.white, bg: C.accent, k: pkk });
      check(ctx, S.x + w + 70, ay - pk({ '16x9': 6, '9x16': 4 }), 80, C.tint, E.outCubic(prog(u, 111, 111.4)));
    }
    ctx.restore();
  }
  // F4 real utility (111.7..115.7)
  if (u >= 111.7 && u < 115.7) {
    const y = factHead(ctx, u, 111.7, 'Real utility, built in.', null);
    const chips = ['QR checkout at merchants', 'ITL Vault collateral', 'DAO governance', 'Post-quantum security'];
    const G = pk({ '16x9': { cols: 2, w: 820, h: 120, gx: 40, gy: 34, y0: y + 10 }, '9x16': { cols: 1, w: S.w, h: 116, gx: 0, gy: 28, y0: y + 30 } });
    chips.forEach((c, i) => {
      const col = i % G.cols, row = Math.floor(i / G.cols);
      const k = springU(u, 111.95 + i * 0.75, SPRING.bouncy);
      if (k <= 0) return;
      const ex = E.inCubic(prog(u, 115.32 + i * 0.03, 115.7));
      const x = S.x + col * (G.w + G.gx), yy = G.y0 + row * (G.h + G.gy) - ex * 140;
      ctx.save(); ctx.globalAlpha = clamp(k * 1.5) * (1 - ex);
      ctx.translate(x, yy + G.h / 2); ctx.scale(k, k); ctx.translate(-x, -yy - G.h / 2);
      rrect(ctx, x, yy, G.w, G.h, 28); ctx.fillStyle = '#171c2a'; ctx.fill();
      ctx.strokeStyle = rgba(C.accent, 0.75); ctx.lineWidth = 2; ctx.stroke();
      nodeDot(ctx, x + 50, yy + G.h / 2, 14, C.accent, C.white);
      ctx.font = font(pk({ '16x9': 44, '9x16': 42 }), 600, D); ctx.fillStyle = C.white; ctx.textAlign = 'left';
      ctx.letterSpacing = '-0.8px'; ctx.fillText(c, x + 92, yy + G.h / 2 + 15); ctx.letterSpacing = '0px';
      ctx.restore();
    });
  }
  // F5 backed & recognized (115.7..120): holds to the cut
  if (u >= 115.7 && u < 120) {
    const y = factHead(ctx, u, 115.7, 'Backed & recognized.', null);
    const tiles = ['g4s', 'nyse', 'nist', 'okx'];
    const G = pk({ '16x9': { cols: 4, w: 392, gx: 30, y0: y + 20 }, '9x16': { cols: 2, w: 414, gx: 30, y0: y + 40 } });
    const th = G.w * 0.4;
    tiles.forEach((t, i) => {
      const img = IMG[`t_${t}`]; if (!img) return;
      const k = springU(u, 116.2 + i * 0.35 - 0.05, SPRING.snappy);
      if (k <= 0) return;
      const col = i % G.cols, row = Math.floor(i / G.cols);
      const x = S.x + col * (G.w + G.gx), yy = G.y0 + row * (th + 30);
      ctx.save(); ctx.translate(x + G.w / 2, yy + th); ctx.scale(1, clamp(k, 0, 1.2)); ctx.translate(-x - G.w / 2, -yy - th);
      ctx.drawImage(img, x, yy, G.w, th);
      ctx.restore();
    });
    const cy = G.y0 + (P ? 2 : 1) * (th + 30) + 50;
    rise(ctx, 'Led by investment from Google for Startups. Recognized by the NYSE. Partnered with OKX.', S.x, cy, { size: pk({ '16x9': 32, '9x16': 34 }), weight: 600, family: MONO, color: 'rgba(255,255,255,0.72)', track: 0, lh: 1.42, maxW: pk({ '16x9': 1400, '9x16': 858 }), u, u0: 118, stagger: 0.003 });
  }
}

// ------------------------------------------------------------------ 18. end card (u 120..128)
function endCard(ctx, u, IMG) {
  fill(ctx, C.paper);
  const L = pk({
    '16x9': { cx: 710, cy: 420, size: 190, wmH: 108, tagY: 650, tag: 72, urlY: 750, discY: 1000 },
    '9x16': { cx: 540, cy: 700, size: 250, wmH: 124, tagY: 1110, tag: 76, urlY: 1290, discY: 1460 },
  });
  drawMark(ctx, L.cx, L.cy, L.size, u, 119.7, { gap: 0.16, lead: 0.5 });
  const wp = E.outQuint(prog(u, 120.85, 121.5));
  let wmW = WM[2] * L.wmH / WM[3];
  if (P) wordmark(ctx, IMG.wmP, L.cx - wmW / 2, L.cy + L.size / 2 + 50, L.wmH, wp);
  else wordmark(ctx, IMG.wmP, L.cx + L.size / 2 + 50, L.cy - L.wmH / 2 - 6, L.wmH, wp);
  const midX = P ? W / 2 : (L.cx - L.size / 2 + L.cx + L.size / 2 + 50 + wmW) / 2;
  rise(ctx, P ? 'Human Network\nin the Age of AI' : 'Human Network in the Age of AI', midX, L.tagY, { size: L.tag, weight: 600, color: C.ink, u, u0: 121.2, stagger: 0.03, align: 'center', hi: 'AI', maxW: P ? 860 : 1700 });
  typed(ctx, 'interlinklabs.ai  ·  @inter_link', midX, L.urlY, { size: pk({ '16x9': 38, '9x16': 36 }), color: C.accent, u, u0: 122, cps: 40, align: 'center', cursor: false });
  typed(ctx, 'Not financial advice. Do your own research.', midX, L.discY, { size: 26, weight: 300, color: C.grey, u, u0: 122.6, cps: 70, align: 'center', cursor: false });
}

// ------------------------------------------------------------------ post: fine grain (after the blur)
let GRAIN = null;
function post(ctx, u, t) {
  if (!GRAIN) return;
  const f = Math.floor(t * 60);
  const ox = Math.floor(hash01(f, 41) * 256), oy = Math.floor(hash01(f, 42) * 256);
  ctx.save(); ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat');
  ctx.translate(-ox, -oy); ctx.fillRect(0, 0, W + 256, H + 256);
  ctx.restore();
}

const B = 'assets/brand/';
M.film({
  fonts: [font(100, 700, D), font(100, 600, D), font(40, 600, MONO), font(40, 300, MONO)],
  images: {
    wm: `${B}Logo_InterLink.png`, wmP: `${B}logo-interlink-purple.png`,
    nodes: `${B}human-nodes-img.png`, home: `${B}home-img.png`, group: `${B}security-group-img.png`,
    wallet: `${B}top-on-chain.png`, card: `${B}Interlink_card.png`, trade: `${B}token-transfer.png`,
    map: `${B}linker-map.png`, mini: `${B}miniapp-img.png`, nist: `${B}nist-new.png`,
    i_explorer: `${B}explorer-icon.png`, i_staking: `${B}staking-icon.png`, i_lucky: `${B}lucky-linker-icon.png`,
    i_linkersmap: `${B}linker-map-icon.png`, i_itlcard: `${B}itl-card-icon.png`, i_giftcard: `${B}gift-card-icon.png`,
    i_topup: `${B}mobile-top-up-icon.png`, i_lending: `${B}lending-icon.png`, i_nft: `${B}itl-nft-icon.png`,
    i_farm: `${B}farm-game-icon.png`, i_bitflip: `${B}bitflip-icon.png`,
    t_g4s: `${B}google-startup-new.png`, t_nyse: `${B}nyse-new.png`, t_nist: `${B}nist-new.png`, t_okx: `${B}okx-logo.png`,
  },
  hits: HITS,
  samples: 12,
  async init() {
    LAND = await fetch('assets/globe.json').then((r) => r.json());
    // a soft shadow sprite (drawn stretched; cheaper than shadowBlur per sub-frame)
    SHADOW = document.createElement('canvas'); SHADOW.width = SHADOW.height = 256;
    const s = SHADOW.getContext('2d');
    s.filter = 'blur(26px)'; s.fillStyle = 'rgba(14,18,27,0.9)';
    rrect(s, 56, 70, 144, 144, 26); s.fill();
    // grain tile, seeded
    GRAIN = document.createElement('canvas'); GRAIN.width = GRAIN.height = 256;
    const g = GRAIN.getContext('2d'); const id = g.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) { const v = Math.floor(hash01(i, 77) * 255); id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
    g.putImageData(id, 0, 0);
  },
  post,
  draw(ctx, u, t, IMG) {
    if (u < 8) {
      hook(ctx, u);
      // the squircle opens where the dots converge, so the downbeat frame already holds it
      if (u >= 7.6) drawMark(ctx, LOGO.cx, LOGO.cy, LOGO.size, u, 7.6, { gap: 0.3, lead: 0.8 });
    }
    else if (u < 15.8) logoScene(ctx, u, IMG); // by 15.8 the zoom fills the frame with the mark's purple
    else if (u < 64) strip(ctx, u, IMG);
    else if (u < 96) sectors(ctx, u, IMG);
    else if (u < 120) itlg(ctx, u, IMG);
    else endCard(ctx, u, IMG);
  },
});
