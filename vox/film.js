// Commandments of Health — The Facts: pure function of time. window.seek(t) paints frame t.
// Newsprint explainer: one big newspaper sheet in world space, a camera whips between clippings,
// then pulls back to show the whole page before the book lands on top. Plan: docs/shotlist.md.
import * as M from './lib/motion.js';
import { pop, sticker } from './lib/food.js';

const { W, H, E, prog, lerp, clamp, springU, springKeys, SPRING, wobble, font, text, fill, hash01, shake } = M;

const C = { paper: '#E9E5DB', clip: '#F6F4EE', ink: '#141414', grey: '#8C877D', bar: '#C9C4B8', hi: '#F4DF3A' };
const D = 'Display', UI = 'UI';

// food stickers (screen space): [kind, x, y, size, rot, in-beat, out-beat]
const STICKERS = [
  ['apple', 175, 1660, 190, -0.15, 1.75, 3.3], ['orange', 410, 1675, 180, 0.1, 2.0, 3.3],
  ['grapes', 660, 1655, 190, 0.05, 2.25, 3.3], ['strawberry', 900, 1665, 180, 0.2, 2.5, 3.3],
  ['syringe', 860, 560, 250, -0.6, 12.5, 15.3],
  ['syringe', 880, 380, 230, 0.5, 23.25, 27.3],
  ['soda', 170, 1420, 230, -0.2, 30.25, 33.4], ['candy', 880, 560, 200, 0.4, 30.75, 33.4], ['donut', 870, 1420, 210, 0.1, 31.25, 33.4],
  ['apple', 150, 330, 190, -0.2, 40.75], ['orange', 940, 320, 190, 0.15, 41.0], ['strawberry', 120, 880, 170, -0.25, 41.25],
  ['grapes', 960, 880, 190, 0.1, 41.5], ['banana', 175, 1660, 200, 0.3, 41.75], ['watermelon', 905, 1650, 210, -0.15, 42.0],
];
const HITS = [
  [0, 'masthead + headline', 'impact'],
  [0.5, 'word', 'tick'], [1, 'word', 'tick'], [1.5, 'word', 'tick'],
  [3, 'subhead', 'tick'],
  [2.25, 'highlight CHANGED', 'whoosh', { len: 0.35, from: 3000, to: 5000 }],
  [3.6, 'whip to WHO', 'whoosh', { len: 0.45 }],
  [4, 'WHO clipping lands', 'thud'],
  [5.5, 'date stamp', 'impact', { gain: 0.35 }],
  [9.6, 'whip to CDC', 'whoosh', { len: 0.45, pan: -0.3 }],
  [10, 'CDC clipping lands', 'thud'],
  [11.5, 'highlight', 'whoosh', { len: 0.3, from: 3000, to: 5000 }],
  [15.6, 'whip to FDA', 'whoosh', { len: 0.45, pan: 0.3 }],
  [16, 'FDA clipping lands', 'thud'],
  [16.5, 'heart', 'pop', { pitch: 'A3', gain: 0.18 }],
  [17.75, 'marker circle', 'whoosh', { len: 0.4, from: 1800, to: 4200 }],
  [21.6, 'whip to mRNA', 'whoosh', { len: 0.45, pan: -0.3 }],
  [22, 'mRNA clipping lands', 'thud'],
  [24.5, 'ACIP clipping lands', 'thud', { pitch: 'A1' }],
  [27.6, 'whip to dyes', 'whoosh', { len: 0.45, pan: 0.3 }],
  [28, 'dyes clipping lands', 'thud'],
  [29.5, 'highlight Red 40', 'whoosh', { len: 0.3, from: 3000, to: 5000 }],
  [33.6, 'pull back', 'riser', { len: 1.2 }],
  [35, 'question band', 'impact'],
  [37, 'WHO.', 'thud'], [37.75, 'WEF.', 'thud'], [38.5, 'GATES.', 'thud', { pitch: 'A1' }],
  [40, 'book lands', 'impact'],
  [42, 'title', 'tick'],
  [44, 'know the facts', 'sub', { len: 1.2, gain: 0.5 }],
  ...STICKERS.filter((x) => x[6] !== false).map((x) => [x[5], 'pop ' + x[0], 'pop', { pitch: 'D4', gain: 0.16 }]),
];

// ---------------------------------------------------------------- the clippings (world coords)
// x, y = centre. hi = [lineSub, ...] words to highlight; circle = word to ring in marker.
const CLIPS = [
  { id: 'who', x: 1900, y: 1100, w: 900, rot: -2.2, b: 3.75,
    kicker: 'WORLD  ·  JANUARY 22, 2026', head: 'The United States officially leaves the WHO',
    hiWords: ['officially', 'leaves'], hiAt: 1.25,
    deck: 'One year to the day after President Trump\'s executive order, the U.S. exit is complete.',
    src: 'SOURCE: U.S. DEPT. OF HEALTH & HUMAN SERVICES', stamp: 'EFFECTIVE JAN 22, 2026', stampAt: 1.75 },
  { id: 'cdc', x: 540, y: 2900, w: 920, rot: 1.6, b: 9.75,
    kicker: 'HEALTH  ·  MAY 2025', head: 'CDC drops COVID shot recommendation for healthy kids and pregnant women',
    hiWords: ['healthy', 'kids', 'pregnant', 'women'], hiAt: 1.75,
    deck: 'Announced by HHS Secretary Robert F. Kennedy Jr.',
    src: 'SOURCE: HHS · ABC NEWS' },
  { id: 'fda', x: 1900, y: 3100, w: 920, rot: -1.4, b: 15.75,
    kicker: 'SAFETY  ·  2025', head: 'FDA expands heart-risk warning on Pfizer & Moderna COVID shots',
    hiWords: ['heart-risk', 'warning'], hiAt: 1.25,
    deck: 'Highest estimated risk of myocarditis: males aged 16–25.', circle: '16–25', circleAt: 2,
    src: 'SOURCE: U.S. FOOD & DRUG ADMINISTRATION' },
  { id: 'mrna', x: 470, y: 4750, w: 860, rot: 2.0, b: 21.75,
    kicker: 'POLICY  ·  AUGUST 2025', head: '$500 million in mRNA vaccine projects cancelled',
    hiWords: ['$500', 'million'], hiAt: 1.25,
    deck: '22 federal BARDA projects terminated.', src: 'SOURCE: HHS · CBS NEWS' },
  { id: 'acip', x: 640, y: 5420, w: 820, rot: -2.6, b: 24.25,
    kicker: 'POLICY  ·  JUNE 2025', head: 'All 17 CDC vaccine advisers removed',
    hiWords: ['All', '17'], hiAt: 0.75, deck: null, src: 'SOURCE: HHS · CBS NEWS' },
  { id: 'dye', x: 1900, y: 5100, w: 900, rot: 1.8, b: 27.75,
    kicker: 'FOOD  ·  APRIL 2025', head: 'FDA moves to phase out Red 40 and other petroleum-based dyes',
    hiWords: ['Red', '40'], hiAt: 1.75,
    deck: 'Six synthetic dyes targeted for removal from the U.S. food supply.',
    src: 'SOURCE: HHS · FDA' },
];
const CAM_KEYS = [
  [0, [540, 860, 0]],
  [3.4, [1900, 1100, Math.log(1.08)]],
  [9.4, [540, 2900, Math.log(1.08)]],
  [15.4, [1900, 3100, Math.log(1.08)]],
  [21.4, [560, 5050, Math.log(0.85)]],
  [27.4, [1900, 5100, Math.log(1.08)]],
  [33.6, [1220, 3150, Math.log(0.29)]],
];
const WHIP = { stiffness: 150, damping: 21 };

// ---------------------------------------------------------------- helpers
function wrap(ctx, str, f, maxw) {
  ctx.font = f;
  const words = str.split(' '), lines = [];
  let cur = [];
  for (const w of words) {
    const t = [...cur, w].join(' ');
    if (cur.length && ctx.measureText(t).width > maxw) { lines.push(cur); cur = [w]; } else cur.push(w);
  }
  lines.push(cur);
  const sp = ctx.measureText(' ').width;
  return lines.map((ws) => { let x = 0; return ws.map((w) => { const o = { w, x, wd: ctx.measureText(w).width }; x += o.wd + sp; return o; }); });
}

// torn paper: jagged top + bottom edges, seeded per clipping
function tornPath(ctx, x, y, w, h, seed) {
  const n = 28;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) ctx.lineTo(x + (w * i) / n, y + (hash01(i, seed) - 0.5) * 14);
  ctx.lineTo(x + w, y + h);
  for (let i = n; i >= 0; i--) ctx.lineTo(x + (w * i) / n, y + h + (hash01(i + 50, seed) - 0.5) * 14);
  ctx.closePath();
}

function tape(ctx, x, y, rot, w = 150) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(225,220,200,0.82)'; ctx.fillRect(-w / 2, -22, w, 44);
  ctx.restore();
}

// fake body copy: grey bars, never readable text
function bars(ctx, x, y, w, rows, seed, lh = 22, hgt = 9) {
  ctx.fillStyle = C.bar;
  for (let r = 0; r < rows; r++) {
    const ww = r === rows - 1 ? w * (0.3 + 0.4 * hash01(r, seed)) : w * (0.88 + 0.12 * hash01(r, seed));
    ctx.fillRect(x, y + r * lh, ww, hgt);
  }
}

const layoutCache = new Map();
function clipLayout(ctx, c) {
  if (layoutCache.has(c.id)) return layoutCache.get(c.id);
  const pad = 56, inner = c.w - pad * 2;
  const hf = font(c.head.length > 50 ? 70 : 80, 900, D);
  const lines = wrap(ctx, c.head, hf, inner);
  const hsize = parseInt(hf.split(' ')[1]);
  const df = font(34, 450, UI);
  const dlines = c.deck ? wrap(ctx, c.deck, df, inner) : [];
  let y = pad + 34;                     // kicker baseline
  const L = { pad, inner, hf, hsize, df, lines, dlines, kickY: y };
  y += 28; L.rule1 = y;
  y += 24 + hsize * 0.95; L.headY = y; y += (lines.length - 1) * hsize * 1.08;
  y += 30; L.rule2 = y;
  y += 52; L.deckY = y; y += Math.max(0, dlines.length - 1) * 46;
  if (!dlines.length) y -= 52;
  y += 40; L.barsY = y; y += 3 * 22;
  y += 46; L.srcY = y; y += pad - 10;
  L.h = y;
  layoutCache.set(c.id, L);
  return L;
}

function drawClip(ctx, c, u) {
  const k = springU(u, c.b, { stiffness: 320, damping: 19 });
  if (k <= 0) return;
  const L = clipLayout(ctx, c);
  const lift = 1 - k;                                  // 1 = held above the page, 0 = slapped down
  const s = 1 + lift * 0.22;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate((c.rot + lift * 6) * Math.PI / 180);
  ctx.scale(s, s);
  const x0 = -c.w / 2, y0 = -L.h / 2;
  // shadow grows with the lift
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18 + lift * 60; ctx.shadowOffsetY = 8 + lift * 50;
  tornPath(ctx, x0, y0, c.w, L.h, c.id.length * 7 + c.b * 3); ctx.fillStyle = C.clip; ctx.fill();
  ctx.restore();

  const px = x0 + L.pad;
  text(ctx, c.kicker, px, y0 + L.kickY, font(24, 700, UI), C.ink, 'left', 3);
  ctx.fillStyle = C.ink; ctx.fillRect(px, y0 + L.rule1, L.inner, 3);
  // highlighter behind the chosen words, sweeping left to right line by line
  const hp = c.hiWords ? E.outCubic(prog(u, c.b + c.hiAt, c.b + c.hiAt + 0.7)) : 0;
  const hiSet = new Set(c.hiWords || []);
  const runs = [];
  L.lines.forEach((ln, li) => {
    const sel = ln.filter((o) => hiSet.has(o.w.replace(/[.,]$/, '')));
    if (sel.length) runs.push({ li, x: sel[0].x, x1: sel[sel.length - 1].x + sel[sel.length - 1].wd });
  });
  const total = runs.reduce((a, r) => a + (r.x1 - r.x), 0);
  let budget = hp * total;
  for (const r of runs) {
    const len = Math.min(budget, r.x1 - r.x); budget -= len;
    if (len <= 0) break;
    const by = y0 + L.headY + r.li * L.hsize * 1.08;
    ctx.fillStyle = C.hi; ctx.fillRect(px + r.x - 8, by - L.hsize * 0.66, len + 16, L.hsize * 0.8);
  }
  L.lines.forEach((ln, li) => {
    ctx.font = L.hf; ctx.fillStyle = C.ink; ctx.textAlign = 'left';
    ln.forEach((o) => ctx.fillText(o.w, px + o.x, y0 + L.headY + li * L.hsize * 1.08));
  });
  ctx.fillStyle = C.ink; ctx.fillRect(px, y0 + L.rule2, L.inner, 1.5);
  L.dlines.forEach((ln, li) => {
    ctx.font = L.df; ctx.fillStyle = '#2B2B2B';
    ln.forEach((o) => ctx.fillText(o.w, px + o.x, y0 + L.deckY + li * 46));
  });
  // marker ring around one word of the deck
  if (c.circle) {
    const cp = E.inOutSine(prog(u, c.b + c.circleAt, c.b + c.circleAt + 0.8));
    L.dlines.forEach((ln, li) => ln.forEach((o) => {
      if (cp <= 0 || !o.w.startsWith(c.circle)) return;
      const cx = px + o.x + o.wd / 2 - 6, cy = y0 + L.deckY + li * 46 - 12;
      ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 60 * cp; i++) {
        const a = -2.2 + (i / 60) * Math.PI * 2.25, r = 1 + 0.06 * Math.sin(i * 0.5);
        ctx.lineTo(cx + Math.cos(a) * (o.wd * 0.68) * r, cy + Math.sin(a) * 38 * r);
      }
      ctx.stroke(); ctx.restore();
    }));
  }
  bars(ctx, px, y0 + L.barsY, L.inner * 0.47, 3, c.b + 1);
  bars(ctx, px + L.inner * 0.53, y0 + L.barsY, L.inner * 0.47, 3, c.b + 2);
  text(ctx, c.src, px, y0 + L.srcY, font(21, 650, UI), C.grey, 'left', 2);
  // rubber stamp
  if (c.stamp) {
    const sp = springU(u, c.b + c.stampAt, { stiffness: 500, damping: 22 });
    if (sp > 0) {
      ctx.save(); ctx.translate(x0 + c.w - 230, y0 + L.h - 60); ctx.rotate(-0.16);
      const ss = 1 + (1 - sp) * 0.9; ctx.scale(ss, ss);
      ctx.globalAlpha = clamp(sp * 1.4) * 0.9;
      ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.strokeRect(-190, -42, 380, 84);
      text(ctx, c.stamp, 0, 12, font(30, 800, UI), C.ink, 'center', 2);
      ctx.restore();
    }
  }
  tape(ctx, x0 + 70, y0 + 4, -0.5); tape(ctx, x0 + c.w - 70, y0 + L.h - 4, -0.45);
  ctx.restore();
}

// ---------------------------------------------------------------- masthead + hook (world 0..1080)
const HOOK = [['THE', 'RULES'], ['ON', 'YOUR'], ['HEALTH', 'JUST'], ['CHANGED.']];
function drawMasthead(ctx, u) {
  const x = 60, w = 960;
  text(ctx, 'THE COMMANDMENTS GAZETTE', 540, 380, font(60, 900, D), C.ink, 'center', -1);
  ctx.fillStyle = C.ink; ctx.fillRect(x, 410, w, 5); ctx.fillRect(x, 424, w, 2);
  text(ctx, 'SPECIAL EDITION', x, 466, font(24, 700, UI), C.ink, 'left', 4);
  text(ctx, 'NOVEMBER 2026', x + w, 466, font(24, 700, UI), C.ink, 'right', 4);
  ctx.fillRect(x, 486, w, 2);
  // headline words drop in on the beat, two per line
  const hf = font(132, 900, D);
  let n = 0;
  HOOK.forEach((ln, li) => {
    let cx = x;
    ln.forEach((wd) => {
      const t0 = n * 0.25 - 0.15; n++;
      const k = springU(u, t0, SPRING.snappy);
      ctx.font = hf; const ww = ctx.measureText(wd).width;
      if (k > 0) {
        const by = 660 + li * 150;
        if (wd === 'CHANGED.') {
          const hp = E.outCubic(prog(u, 2.25, 2.9));
          if (hp > 0) { ctx.fillStyle = C.hi; ctx.fillRect(cx - 10, by - 100, (ww + 20) * hp, 116); }
        }
        ctx.save(); ctx.translate(0, (1 - k) * -70); ctx.globalAlpha = clamp(k * 3);
        text(ctx, wd, cx, by, hf, C.ink); ctx.restore();
      }
      cx += ww + 30;
    });
  });
  const sk = springU(u, 3, SPRING.snappy);
  if (sk > 0) {
    ctx.save(); ctx.globalAlpha = clamp(sk * 2); ctx.translate((1 - sk) * -60, 0);
    text(ctx, 'Six health headlines from Washington', x, 1300, font(44, 600, UI), C.ink);
    text(ctx, 'you need to read.', x, 1356, font(44, 600, UI), C.ink);
    ctx.restore();
  }
  ctx.fillStyle = C.ink; ctx.fillRect(x, 1230, w, 2);
  bars(ctx, x, 1420, 460, 6, 11, 26, 10);
  bars(ctx, x + 500, 1420, 460, 6, 12, 26, 10);
}

// ---------------------------------------------------------------- page texture (pattern tile)
let PAGE = null;
function makePage() {
  const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 1200;
  const c = cv.getContext('2d');
  c.fillStyle = C.paper; c.fillRect(0, 0, 1200, 1200);
  for (let col = 0; col < 4; col++) {
    const x = col * 300 + 20;
    c.fillStyle = '#D9D4C8'; c.fillRect(col * 300, 0, 1.5, 1200);
    for (let r = 0; r < 52; r++) {
      if (hash01(r + col * 99, 4) < 0.07) continue;
      c.fillRect(x, r * 23 + 8, 255 * (0.8 + 0.2 * hash01(r * 7 + col, 5)), 8);
    }
  }
  return cv;
}

// ---------------------------------------------------------------- question + names (screen space)
function drawQuestion(ctx, u) {
  if (u < 34.8 || u >= 40.5) return;
  const lines = ['WHO DECIDES', 'WHAT GOES INTO', 'YOUR BODY?'];
  lines.forEach((ln, i) => {
    const t0 = 35 + i * 0.35;
    const k = springU(u, t0, { stiffness: 260, damping: 24 });
    if (k <= 0) return;
    const dir = i % 2 ? 1 : -1;
    const y = 520 + i * 150;
    const bx = dir * (1 - k) * W;
    ctx.fillStyle = C.ink; ctx.fillRect(bx, y - 112, W, 140);
    text(ctx, ln, W / 2 + bx, y, font(108, 900, D), C.clip, 'center', -1);
  });
  ['WHO.', 'WEF.', 'GATES.'].forEach((wd, i) => {
    const t0 = 37 + i * 0.75;
    const k = springU(u, t0, { stiffness: 520, damping: 20 });
    if (k <= 0) return;
    const y = 1080 + i * 130, s = 1 + (1 - k) * 1.2;
    ctx.save(); ctx.translate(W / 2, y); ctx.rotate((i - 1) * -0.03); ctx.scale(s, s);
    ctx.font = font(112, 900, D); const ww = ctx.measureText(wd).width;
    ctx.fillStyle = C.hi; ctx.fillRect(-ww / 2 - 26, -96, ww + 52, 120);
    text(ctx, wd, 0, 0, font(112, 900, D), C.ink, 'center');
    ctx.restore();
  });
}

// ---------------------------------------------------------------- end card (screen space)
function drawEnd(ctx, u, IMG) {
  if (u < 39.6) return;
  const d = E.outCubic(prog(u, 39.6, 40.4));
  ctx.fillStyle = `rgba(233,229,219,${0.86 * d})`; ctx.fillRect(0, 0, W, H);
  const k = springU(u, 39.8, { stiffness: 230, damping: 17 });
  const img = IMG.cover;
  if (img && k > 0) {
    const ch = 860, cw = ch * img.width / img.height;
    ctx.save(); ctx.translate(W / 2, 260 + ch / 2 + (1 - k) * -1500); ctx.rotate(-0.035 + (1 - k) * 0.2);
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 26;
    ctx.drawImage(img, -cw / 2, -ch / 2, cw, ch);
    ctx.shadowColor = 'transparent';
    tape(ctx, -cw / 2 + 40, -ch / 2 + 10, -0.7, 170); tape(ctx, cw / 2 - 40, -ch / 2 + 10, 0.7, 170);
    ctx.restore();
  }
  const tp = springU(u, 42, SPRING.snappy);
  if (tp > 0) {
    ctx.save(); ctx.globalAlpha = clamp(tp * 2); ctx.translate(0, (1 - tp) * 40);
    text(ctx, 'COMMANDMENTS OF HEALTH', W / 2, 1265, font(64, 900, D), C.ink, 'center', -1);
    text(ctx, 'BY STEPHEN WISDOM', W / 2, 1325, font(28, 700, UI), C.ink, 'center', 6);
    ctx.restore();
  }
  const kp = E.outCubic(prog(u, 44, 44.6));
  if (kp > 0) {
    ctx.font = font(64, 800, D); const ww = ctx.measureText('Know the facts.').width;
    ctx.fillStyle = C.hi; ctx.fillRect(W / 2 - ww / 2 - 16, 1400, (ww + 32) * kp, 84);
    text(ctx, 'Know the facts.', W / 2, 1462, font(64, 800, D), C.ink, 'center');
    const op = clamp((u - 44.6) * 3);
    if (op > 0) { ctx.globalAlpha = op; text(ctx, 'OUT NOW', W / 2, 1540, font(30, 800, UI), C.ink, 'center', 8); ctx.globalAlpha = 1; }
  }
}

M.film({
  fonts: [font(100, 900, D), font(40, 500, UI), font(40, 700, UI)],
  images: { cover: 'assets/cover.png' },
  hits: HITS,
  samples: 10,
  init() { PAGE = makePage(); },
  draw(ctx, u, t, IMG) {
    fill(ctx, C.paper);
    const [cx, cy, lz] = springKeys(u, CAM_KEYS, WHIP);
    const z = Math.exp(lz);
    ctx.save();
    shake(ctx, u, 35, 10); shake(ctx, u, 37, 7, 5); shake(ctx, u, 38.5, 9, 7);
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.fillStyle = ctx.createPattern(PAGE, 'repeat');
    ctx.fillRect(cx - W / z, cy - H / z, (2 * W) / z, (2 * H) / z);
    drawMasthead(ctx, u);
    CLIPS.forEach((c) => drawClip(ctx, c, u));
    ctx.restore();
    // dim the page under the question
    const q = E.outCubic(prog(u, 34.8, 35.4));
    if (q > 0 && u < 40.5) { ctx.fillStyle = `rgba(233,229,219,${0.55 * q})`; ctx.fillRect(0, 0, W, H); }
    STICKERS.filter((x) => x[5] < 40).forEach(([k, x, y, sz, r, a, b], i) => pop(ctx, u, k, x, y, sz, a, b, r, i));
    // beating heart on the heart-risk clipping, pulsing with the score's heartbeat
    if (u > 16.4 && u < 21.9) {
      const k = springU(u, 16.5, { stiffness: 300, damping: 11 });
      const out = E.inBack(prog(u, 21.3, 21.8), 1.6);
      const ph = (u - 16) % 1, beat = Math.exp(-ph * 9) + 0.7 * Math.exp(-Math.max(0, ph - 0.35) * 9) * (ph > 0.35);
      sticker(ctx, 'heart', 890, 620, 210, 0.15, k * (1 - out) * (1 + 0.09 * beat));
    }
    drawQuestion(ctx, u);
    drawEnd(ctx, u, IMG);
    STICKERS.filter((x) => x[5] >= 40).forEach(([k, x, y, sz, r, a], i) => pop(ctx, u, k, x, y, sz, a, 1e9, r, i + 20));
  },
  post(ctx, u) {
    // newsprint grain: a seeded speckle that changes every frame
    const f = Math.floor(u * 8);
    ctx.fillStyle = 'rgba(20,20,20,0.05)';
    for (let i = 0; i < 900; i++) {
      const x = hash01(i, f + 1) * W, y = hash01(i + 7777, f + 1) * H;
      ctx.fillRect(x, y, 2, 2);
    }
    // soft vignette
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,30,10,0.18)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  },
});
