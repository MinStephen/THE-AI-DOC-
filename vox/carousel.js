// X carousel: one long newsprint panorama (9 x 1080 wide, 1350 tall) sliced into 9 posts.
// Things cross the seams on purpose so every image pulls the eye into the next one.
import { sticker } from './lib/food.js';

const PW = 1080, PH = 1350, N = 9, W = PW * N;
const C = { paper: '#E9E5DB', clip: '#F6F4EE', ink: '#141414', grey: '#8C877D', bar: '#C9C4B8', hi: '#F4DF3A' };
const D = 'Display', UI = 'UI';
const f = (s, w, fam) => `${w} ${s}px ${fam}`;
const cv = document.getElementById('c'); cv.width = W; cv.height = PH;
const ctx = cv.getContext('2d');
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function txt(s, x, y, font, col, align = 'left', track = 0) {
  ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align; ctx.letterSpacing = `${track}px`; ctx.fillText(s, x, y); ctx.letterSpacing = '0px';
}
function wrap(s, font, maxw) {
  ctx.font = font; const out = []; let cur = [];
  for (const w of s.split(' ')) { const t = [...cur, w].join(' '); if (cur.length && ctx.measureText(t).width > maxw) { out.push(cur); cur = [w]; } else cur.push(w); }
  out.push(cur); const sp = ctx.measureText(' ').width;
  return out.map((ws) => { let x = 0; return ws.map((w) => { const o = { w, x, wd: ctx.measureText(w).width }; x += o.wd + sp; return o; }); });
}
function bars(x, y, w, rows, lh = 22, h = 9) {
  ctx.fillStyle = C.bar;
  for (let r = 0; r < rows; r++) ctx.fillRect(x, y + r * lh, r === rows - 1 ? w * (0.3 + 0.4 * rnd()) : w * (0.88 + 0.12 * rnd()), h);
}
function tape(x, y, rot, w = 150) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = 'rgba(225,220,200,0.85)'; ctx.fillRect(-w / 2, -22, w, 44); ctx.restore(); }

function page() {
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, PH);
  for (let col = 0; col * 300 < W; col++) {
    ctx.fillStyle = '#D9D4C8'; ctx.fillRect(col * 300, 0, 1.5, PH);
    for (let r = 0; r < 60; r++) { if (rnd() < 0.07) continue; ctx.fillRect(col * 300 + 20, r * 23 + 8, 255 * (0.8 + 0.2 * rnd()), 8); }
  }
}

// clipping: centre x,y; returns nothing. hi = words to highlight; circle = word to ring.
function clip({ x, y, w, rot, kicker, head, hi = [], deck, src, circle, stamp, hs = 76 }) {
  const pad = 56, inner = w - pad * 2, hf = f(hs, 900, D), df = f(36, 450, UI);
  const lines = wrap(head, hf, inner), dl = deck ? wrap(deck, df, inner) : [];
  const h = pad + 34 + 28 + 24 + hs * 0.95 + (lines.length - 1) * hs * 1.08 + 30 + (dl.length ? 52 + (dl.length - 1) * 48 : 0) + 40 + 66 + 46 + pad - 10;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot * Math.PI / 180);
  const x0 = -w / 2, y0 = -h / 2;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.33)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
  ctx.beginPath(); const n = 28;
  for (let i = 0; i <= n; i++) ctx.lineTo(x0 + (w * i) / n, y0 + (rnd() - 0.5) * 14);
  for (let i = n; i >= 0; i--) ctx.lineTo(x0 + (w * i) / n, y0 + h + (rnd() - 0.5) * 14);
  ctx.closePath(); ctx.fillStyle = C.clip; ctx.fill(); ctx.restore();
  const px = x0 + pad; let yy = y0 + pad + 34;
  txt(kicker, px, yy, f(24, 700, UI), C.ink, 'left', 3); yy += 28;
  ctx.fillStyle = C.ink; ctx.fillRect(px, yy, inner, 3); yy += 24 + hs * 0.95;
  const set = new Set(hi);
  lines.forEach((ln, li) => {
    const sel = ln.filter((o) => set.has(o.w.replace(/[.,]$/, '')));
    if (sel.length) { const a = sel[0].x, b = sel[sel.length - 1].x + sel[sel.length - 1].wd; ctx.fillStyle = C.hi; ctx.fillRect(px + a - 8, yy + li * hs * 1.08 - hs * 0.66, b - a + 16, hs * 0.8); }
  });
  lines.forEach((ln, li) => ln.forEach((o) => txt(o.w, px + o.x, yy + li * hs * 1.08, hf, C.ink)));
  yy += (lines.length - 1) * hs * 1.08 + 30; ctx.fillStyle = C.ink; ctx.fillRect(px, yy, inner, 1.5);
  if (dl.length) {
    yy += 52;
    dl.forEach((ln, li) => ln.forEach((o) => {
      txt(o.w, px + o.x, yy + li * 48, df, '#2B2B2B');
      if (circle && o.w.startsWith(circle)) { ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(px + o.x + o.wd / 2 - 6, yy + li * 48 - 12, o.wd * 0.7, 38, -0.05, 0, Math.PI * 2); ctx.stroke(); }
    }));
    yy += (dl.length - 1) * 48;
  }
  yy += 40; bars(px, yy, inner * 0.47, 3); bars(px + inner * 0.53, yy, inner * 0.47, 3); yy += 66 + 46;
  txt(src, px, yy, f(21, 650, UI), C.grey, 'left', 2);
  if (stamp) { ctx.save(); ctx.translate(x0 + w - 230, y0 + h + 70); ctx.rotate(-0.08); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.strokeRect(-190, -42, 380, 84); txt(stamp, 0, 12, f(30, 800, UI), C.ink, 'center', 2); ctx.restore(); }
  tape(x0 + 70, y0 + 4, -0.5); tape(x0 + w - 70, y0 + h - 4, -0.45);
  ctx.restore();
}

// the thread: an ink line with arrows running through every panel, so the eye keeps moving right
function thread() {
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.setLineDash([22, 16]);
  ctx.beginPath(); ctx.moveTo(60, 1250);
  for (let x = 60; x < W - 60; x += 40) ctx.lineTo(x, 1250 + Math.sin(x / 260) * 18);
  ctx.stroke(); ctx.setLineDash([]);
}
function chrome(i) {
  const x = i * PW;
  // page counter
  txt(`${i + 1}/10`, x + PW - 60, 92, f(30, 800, UI), C.ink, 'right', 2);
  // arrow on the thread near the right edge
  {
    const ax = x + PW - 70, ay = 1250 + Math.sin((ax) / 260) * 18;
    ctx.fillStyle = C.hi; ctx.beginPath(); ctx.arc(ax, ay, 46, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(ax - 18, ay); ctx.lineTo(ax + 18, ay); ctx.moveTo(ax + 4, ay - 16); ctx.lineTo(ax + 20, ay); ctx.lineTo(ax + 4, ay + 16); ctx.stroke();
  }
}

function render(IMG) {
  page(); thread();
  const X = (i) => i * PW;
  // 1 — hook
  txt('THE COMMANDMENTS GAZETTE', X(0) + 540, 200, f(60, 900, D), C.ink, 'center', -1);
  ctx.fillStyle = C.ink; ctx.fillRect(60, 230, 960, 5); ctx.fillRect(60, 244, 960, 2);
  txt('SPECIAL EDITION', 60, 286, f(24, 700, UI), C.ink, 'left', 4); txt('NOVEMBER 2026', 1020, 286, f(24, 700, UI), C.ink, 'right', 4);
  ctx.fillRect(60, 306, 960, 2);
  ['THE RULES', 'ON YOUR', 'HEALTH JUST', 'CHANGED.'].forEach((l, i) => {
    if (i === 3) { ctx.font = f(140, 900, D); const w = ctx.measureText(l).width; ctx.fillStyle = C.hi; ctx.fillRect(50, 450 + i * 150 - 106, w + 20, 122); }
    txt(l, 60, 450 + i * 150, f(140, 900, D), C.ink);
  });
  txt('6 headlines. 1 question.', 60, 1060, f(46, 700, UI), C.ink);
  txt('Keep swiping →', 60, 1120, f(46, 500, UI), C.ink);
  sticker(ctx, 'apple', X(1) - 10, 1090, 220, -0.2);
  // 2 — WHO
  clip({ x: X(1) + 560, y: 640, w: 940, rot: -2.2, kicker: 'WORLD  ·  JANUARY 22, 2026', head: 'The United States officially leaves the WHO', hi: ['officially', 'leaves'],
    deck: 'One year to the day after President Trump\'s executive order, the U.S. exit is complete.', src: 'SOURCE: U.S. DEPT. OF HEALTH & HUMAN SERVICES', stamp: 'EFFECTIVE JAN 22, 2026', hs: 84 });
  txt('That was just the start.', X(1) + 160, 1185, f(48, 800, D), C.ink);
  // 3 — CDC
  clip({ x: X(2) + 540, y: 620, w: 950, rot: 1.6, kicker: 'HEALTH  ·  MAY 2025', head: 'CDC drops COVID shot recommendation for healthy kids and pregnant women', hi: ['healthy', 'kids', 'pregnant', 'women'],
    deck: 'Announced by HHS Secretary Robert F. Kennedy Jr.', src: 'SOURCE: HHS · ABC NEWS', hs: 74 });
  sticker(ctx, 'syringe', X(3) - 20, 250, 300, -0.6);
  // 4 — FDA heart
  clip({ x: X(3) + 540, y: 640, w: 950, rot: -1.4, kicker: 'SAFETY  ·  2025', head: 'FDA expands heart-risk warning on Pfizer & Moderna COVID shots', hi: ['heart-risk', 'warning'],
    deck: 'Highest estimated risk of myocarditis: males aged 16–25.', circle: '16–25', src: 'SOURCE: U.S. FOOD & DRUG ADMINISTRATION', hs: 76 });
  sticker(ctx, 'heart', X(3) + 930, 270, 230, 0.15);
  // 5 — mRNA + ACIP
  clip({ x: X(4) + 520, y: 370, w: 900, rot: 2.0, kicker: 'POLICY  ·  AUGUST 2025', head: '$500 million in mRNA vaccine projects cancelled', hi: ['$500', 'million'],
    deck: '22 federal BARDA projects terminated.', src: 'SOURCE: HHS · CBS NEWS', hs: 76 });
  clip({ x: X(4) + 600, y: 960, w: 840, rot: -2.6, kicker: 'POLICY  ·  JUNE 2025', head: 'All 17 CDC vaccine advisers removed', hi: ['All', '17'], src: 'SOURCE: HHS · CBS NEWS', hs: 74 });
  // 6 — dyes
  clip({ x: X(5) + 540, y: 620, w: 950, rot: 1.8, kicker: 'FOOD  ·  APRIL 2025', head: 'FDA moves to phase out Red 40 and other petroleum-based dyes', hi: ['Red', '40'],
    deck: 'Six synthetic dyes targeted for removal from the U.S. food supply.', src: 'SOURCE: HHS · FDA', hs: 78 });
  sticker(ctx, 'soda', X(5) + 150, 1110, 240, -0.2); sticker(ctx, 'candy', X(5) + 900, 220, 220, 0.4);
  sticker(ctx, 'donut', X(6) + 0, 1080, 240, 0.1);
  // 7 — the question
  ['WHO DECIDES', 'WHAT GOES INTO', 'YOUR BODY?'].forEach((l, i) => {
    ctx.fillStyle = C.ink; ctx.fillRect(X(6), 250 + i * 150 - 112, PW, 140);
    txt(l, X(6) + 540, 250 + i * 150, f(104, 900, D), C.clip, 'center', -1);
  });
  ['WHO.', 'WEF.', 'GATES.'].forEach((w, i) => {
    ctx.save(); ctx.translate(X(6) + 540, 760 + i * 140); ctx.rotate((i - 1) * -0.03);
    ctx.font = f(120, 900, D); const ww = ctx.measureText(w).width; ctx.fillStyle = C.hi; ctx.fillRect(-ww / 2 - 26, -100, ww + 52, 126);
    txt(w, 0, 0, f(120, 900, D), C.ink, 'center'); ctx.restore();
  });
  // 8 — God's answer
  txt('But the answer', X(7) + 540, 220, f(88, 900, D), C.ink, 'center');
  txt('was never theirs.', X(7) + 540, 320, f(88, 900, D), C.ink, 'center');
  ctx.fillStyle = C.clip; ctx.save(); ctx.translate(X(7) + 540, 560); ctx.rotate(-0.015);
  ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; ctx.fillRect(-460, -150, 920, 300); ctx.restore();
  ['"Behold, I have given you every herb', 'bearing seed… and every tree, in the', 'which is the fruit of a tree yielding', 'seed; to you it shall be for meat."'].forEach((l, i) => txt(l, X(7) + 540, 485 + i * 48, f(38, 600, D), C.ink, 'center'));
  txt('GENESIS 1:29', X(7) + 540, 690, f(24, 800, UI), C.grey, 'center', 5);
  [['apple', 170, 880, 200, -0.2], ['orange', 420, 860, 190, 0.1], ['grapes', 660, 880, 200, 0.05], ['strawberry', 900, 870, 180, 0.2],
    ['banana', 240, 1080, 210, 0.3], ['watermelon', 540, 1070, 220, -0.1], ['avocado', 820, 1070, 190, 0.2]].forEach(([k, x, y, s, r]) => sticker(ctx, k, X(7) + x, y, s, r));
  // 9 — book → video
  if (IMG.cover) {
    const ch = 780, cw = ch * IMG.cover.width / IMG.cover.height;
    ctx.save(); ctx.translate(X(8) + 540, 120 + ch / 2); ctx.rotate(-0.03);
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 26; ctx.drawImage(IMG.cover, -cw / 2, -ch / 2, cw, ch); ctx.restore();
    tape(X(8) + 540 - cw / 2 + 40, 130, -0.7, 170); tape(X(8) + 540 + cw / 2 - 40, 130, 0.7, 170);
  }
  txt('COMMANDMENTS OF HEALTH', X(8) + 540, 990, f(66, 900, D), C.ink, 'center', -1);
  txt('BY STEPHEN WISDOM', X(8) + 540, 1045, f(26, 700, UI), C.ink, 'center', 6);
  ctx.font = f(54, 800, D); const ww = ctx.measureText('Watch the full story').width + 70;
  ctx.fillStyle = C.ink; ctx.fillRect(X(8) + 540 - ww / 2 - 30, 1095, ww + 60, 90);
  txt('Watch the full story', X(8) + 540 - 35, 1158, f(54, 800, D), C.hi, 'center'); txt('→', X(8) + 540 + ww / 2 - 40, 1156, f(54, 800, UI), C.hi, 'center');
  sticker(ctx, 'orange', X(8) + 130, 820, 170, 0.2); sticker(ctx, 'strawberry', X(8) + 950, 780, 160, -0.2);
  for (let i = 0; i < N; i++) chrome(i);
}

(async () => {
  await Promise.all([f(100, 900, D), f(40, 700, UI), f(40, 500, UI), f(40, 600, D)].map((x) => document.fonts.load(x)));
  const im = new Image(); im.src = 'assets/cover.png'; await im.decode();
  render({ cover: im });
  window.done = true;
})();
