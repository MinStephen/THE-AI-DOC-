// The phone screen: InterLink's app (light UI, rebuilt from the app screens on interlinklabs.ai and @inter_link's own INS video)
// and @inter_link on X (dark UI, real posts and counts). Drawn on a 2D canvas each frame, authored in 390x844 points.
import {C, FONT, SC, S, E} from './theme';
import {clamp, ease, easeIO, icon, img, k01, lerp, pop, SCREEN} from './engine';

type X = CanvasRenderingContext2D;
const PW = 390, PH = 844, SCALE = SCREEN.w / 390;

// ---------------------------------------------------------------- toolkit
const fnt = (x: X, w: number, s: number) => { x.font = `${w} ${s}px ${FONT}`; };
const txt = (x: X, s: string, X0: number, Y0: number, size = 15, w = 500, col: string = C.ui, align: CanvasTextAlign = 'left') => {
  fnt(x, w, size); x.fillStyle = col; x.textAlign = align; x.fillText(s, X0, Y0); x.textAlign = 'left';
};
const rr = (x: X, X0: number, Y0: number, w: number, h: number, r: number, fill?: string | CanvasGradient, stroke?: string, lw = 1) => {
  x.beginPath(); x.roundRect(X0, Y0, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
};
const ic = (x: X, n: string, col: string, X0: number, Y0: number, s: number) => x.drawImage(icon(n, col), X0, Y0, s, s);
const pic = (x: X, src: string, X0: number, Y0: number, w: number, h: number, r = 0, cover = true) => {
  const i = img(src); x.save(); if (r) { x.beginPath(); x.roundRect(X0, Y0, w, h, r); x.clip(); }
  if (cover) { const s = Math.max(w / i.width, h / i.height); const iw = i.width * s, ih = i.height * s; x.drawImage(i, X0 + (w - iw) / 2, Y0 + (h - ih) / 2, iw, ih); }
  else x.drawImage(i, X0, Y0, w, h);
  x.restore();
};
const circ = (x: X, cx: number, cy: number, r: number, fill: string | CanvasGradient) => { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fillStyle = fill; x.fill(); };
const shadow = (x: X, b = 18, a = 0.08, oy = 6) => { x.shadowColor = `rgba(40,30,120,${a})`; x.shadowBlur = b * SCALE; x.shadowOffsetY = oy * SCALE; };
const noShadow = (x: X) => { x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0; };
const wrap = (x: X, s: string, maxW: number, size: number, w = 400) => {
  fnt(x, w, size); const out: string[] = [];
  for (const para of s.split('\n')) { if (!para) { out.push(''); continue; } let line = '';
    for (const word of para.split(' ')) { const tst = line ? line + ' ' + word : word; if (x.measureText(tst).width > maxW && line) { out.push(line); line = word; } else line = tst; }
    out.push(line); }
  return out;
};
const statusBar = (x: X, dark = false) => {
  const c = dark ? '#fff' : C.ui; txt(x, '9:41', 44, 32, 16, 600, c);
  // signal, wifi, battery
  x.fillStyle = c; [0, 1, 2, 3].forEach((i) => { x.beginPath(); x.roundRect(288 + i * 5, 28 - (i + 1) * 2.6, 3.4, (i + 1) * 2.6 + 1, 1); x.fill(); });
  x.strokeStyle = c; x.lineWidth = 1.8; [5, 9.5].forEach((r) => { x.beginPath(); x.arc(320, 31, r, -Math.PI * 0.75, -Math.PI * 0.25); x.stroke(); });
  circ(x, 320, 30, 1.6, c);
  rr(x, 334, 21, 25, 12, 3.5, undefined, c, 1.2); rr(x, 336, 23, 19, 8, 2, c); rr(x, 360, 25, 1.8, 4, 1, c);
  rr(x, 132, 11, 126, 36, 18, '#000'); // dynamic island
};
const tapRing = (x: X, X0: number, Y0: number, at: number, t: number) => {
  const a = t - at; if (a < -0.25 || a > 0.6) return;
  const press = a < 0 ? 1 - Math.abs(a) / 0.25 : 1;
  const k = clamp(a / 0.55);
  x.save(); x.globalAlpha = 0.22 * press * (1 - k * 0.6); circ(x, X0, Y0, 22, '#6962F1');
  x.globalAlpha = (1 - k) * 0.55; x.strokeStyle = '#6962F1'; x.lineWidth = 3; x.beginPath(); x.arc(X0, Y0, 22 + k * 34, 0, Math.PI * 2); x.stroke(); x.restore();
};
const tabBar = (x: X, active: number) => {
  rr(x, 0, 762, PW, 82, 0, '#fff'); x.fillStyle = C.line; x.fillRect(0, 762, PW, 1);
  const items: [string, string][] = [['house', 'Home'], ['compass', 'DApp'], ['', ''], ['credit-card', 'Card'], ['user', 'Profile']];
  items.forEach(([n, l], i) => {
    const cx = 39 + i * 78;
    if (!n) { const g = x.createLinearGradient(cx - 26, 770, cx + 26, 820); g.addColorStop(0, '#8B85FF'); g.addColorStop(1, '#5A52E8'); circ(x, cx, 790, 26, g); ic(x, 'arrow-left-right', '#FFFFFF', cx - 12, 778, 24); return; }
    const col = i === active ? C.ui : C.ui3; ic(x, n, col, cx - 12, 774, 24); txt(x, l, cx, 812, 11, i === active ? 600 : 500, col, 'center');
  });
  rr(x, 128, 830, 134, 5, 3, C.ui);
};
const header = (x: X, title: string, back = true) => { if (back) ic(x, 'chevron-left', C.ui, 14, 62, 26); txt(x, title, PW / 2, 82, 18, 600, C.ui, 'center'); };
const markPath = (x: X, X0: number, Y0: number, s: number, col: string) => {
  // the InterLink glyph drawn from the logo's own SVG paths (40-unit box)
  x.save(); x.translate(X0, Y0); x.scale(s / 40, s / 40); x.fillStyle = col;
  MARKP.forEach((p) => x.fill(p)); x.restore();
};
let MARKP: Path2D[] = [];
// ITLG / ITL coin drawn as vectors (the site's coin PNGs are only 67x72, too soft for 4K): tilted disc, rim, ring, embossed glyph
const coin = (x: X, X0: number, Y0: number, w: number, h: number, gold = true) => {
  const P = gold ? ['#FFF1B8', '#F9CF4F', '#E2A410', '#A96F00', '#FFF6D6'] : ['#F1EEFF', '#BDB6FF', '#8A83F5', '#4F47D6', '#FFFFFF'];
  const r = Math.min(w, h) * 0.5;
  x.save(); x.translate(X0 + w / 2, Y0 + h / 2); x.rotate(-0.42); x.scale(0.9, 1);
  circ(x, r * 0.09, r * 0.03, r * 0.97, P[3]);
  const g = x.createLinearGradient(-r, -r, r, r); g.addColorStop(0, P[0]); g.addColorStop(0.45, P[1]); g.addColorStop(1, P[2]); circ(x, 0, 0, r * 0.97, g);
  x.beginPath(); x.arc(0, 0, r * 0.8, 0, Math.PI * 2); x.lineWidth = r * 0.06; x.strokeStyle = 'rgba(255,255,255,.55)'; x.stroke();
  const g2 = x.createRadialGradient(-r * 0.3, -r * 0.35, 0, 0, 0, r * 0.8); g2.addColorStop(0, P[1]); g2.addColorStop(1, P[2]); circ(x, 0, 0, r * 0.77, g2);
  x.rotate(0.42); const s = r * 1.42;
  markPath(x, -s / 2 + r * 0.05, -s / 2 + r * 0.06, s, P[3]); markPath(x, -s / 2, -s / 2, s, P[4]);
  x.restore();
};
export const setMarkPaths = (svg: string) => { MARKP = [...svg.matchAll(/<path d="([^"]+)" fill="white"/g)].map((m) => new Path2D(m[1])); };
const coinP = (x: X, gold: boolean, X0: number, Y0: number, w: number, h: number, _r = 0, _c = false) => coin(x, X0, Y0, w, h, gold);
const logoTile = (x: X, X0: number, Y0: number, s: number) => {
  const g = x.createRadialGradient(X0 + s * 0.2, Y0 - s * 0.1, 0, X0 + s * 0.2, Y0 - s * 0.1, s * 1.25); g.addColorStop(0, '#D6B8F8'); g.addColorStop(0.78, '#6962F1');
  rr(x, X0, Y0, s, s, s * 0.3, g); markPath(x, X0, Y0, s, '#fff');
};
const avatarDisc = (x: X, cx: number, cy: number, r: number, hue: number, s: string) => {
  const g = x.createRadialGradient(cx - r * 0.4, cy - r * 0.5, 1, cx, cy, r * 1.3); g.addColorStop(0, `hsl(${hue},90%,75%)`); g.addColorStop(1, `hsl(${hue + 25},70%,48%)`);
  circ(x, cx, cy, r, g); txt(x, s, cx, cy + r * 0.36, r * 0.95, 700, '#fff', 'center');
};
const count = (v: number, d = 0) => v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});

// ---------------------------------------------------------------- InterLink screens
const scan = (x: X, t: number) => {
  const a = S('L04', 0) + 0.15, done = E('L04', 0) - 0.35; const k = ease(k01(t, a, done)); const ok = t >= done;
  rr(x, 0, 0, PW, PH, 0, '#fff'); statusBar(x); header(x, 'Verify human');
  txt(x, ok ? 'You are verified' : 'Position your face in the frame', PW / 2, 128, 15, 500, C.ui2, 'center');
  const cx = 195, cy = 330, R = 124;
  x.save(); x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.clip();
  const bg = x.createLinearGradient(0, cy - R, 0, cy + R); bg.addColorStop(0, '#F1EEFF'); bg.addColorStop(1, '#DCD6FF'); x.fillStyle = bg; x.fillRect(cx - R, cy - R, R * 2, R * 2);
  // an abstract person, then the face mesh while scanning
  const pg = x.createLinearGradient(0, cy - 90, 0, cy + R); pg.addColorStop(0, '#A9A3FF'); pg.addColorStop(1, '#7C75F5');
  x.fillStyle = pg; x.beginPath(); x.ellipse(cx, cy - 22, 52, 64, 0, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(cx, cy + 128, 112, 80, 0, Math.PI, 0); x.fill();
  if (!ok) { x.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = -5; i <= 5; i++) for (let j = -6; j <= 6; j++) { const px = cx + i * 9.5, py = cy - 22 + j * 10; if (((px - cx) / 50) ** 2 + ((py - cy + 22) / 62) ** 2 > 1) continue;
      const on = clamp((k * 14 - (j + 6)) * 0.6); if (on > 0) { x.globalAlpha = on * (0.5 + 0.5 * Math.sin(t * 9 + i + j)); circ(x, px, py, 1.6, '#fff'); } }
    x.globalAlpha = 1; const sy = cy - R + ((t * 1.6) % 1) * R * 2; const lg = x.createLinearGradient(0, sy - 18, 0, sy); lg.addColorStop(0, 'rgba(105,98,241,0)'); lg.addColorStop(1, 'rgba(105,98,241,.6)'); x.fillStyle = lg; x.fillRect(cx - R, sy - 18, R * 2, 18); x.fillStyle = '#fff'; x.fillRect(cx - R, sy, R * 2, 2);
  }
  x.restore();
  x.lineWidth = 7; x.lineCap = 'round'; x.strokeStyle = '#ECEBF5'; x.beginPath(); x.arc(cx, cy, R + 16, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = ok ? C.green : C.violet; x.beginPath(); x.arc(cx, cy, R + 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (ok ? 1 : k)); x.stroke(); x.lineCap = 'butt';
  if (ok) { const p = pop(t - done, 12, 0.45); x.save(); x.translate(cx + 92, cy + 92); x.scale(p, p); circ(x, 0, 0, 26, C.green); ic(x, 'check', '#FFFFFF', -15, -15, 30); x.restore(); }
  txt(x, ok ? 'Verified human' : `Scanning… ${Math.round(k * 100)}%`, PW / 2, 532, ok ? 26 : 20, 700, C.ui, 'center');
  txt(x, ok ? 'One person. One InterLink ID.' : 'Liveness check in progress', PW / 2, 562, 15, 500, C.ui2, 'center');
  const bk = ease(k01(t, done + 0.3, done + 0.7));
  if (bk > 0) { x.globalAlpha = bk; rr(x, 16, 690 + (1 - bk) * 20, 358, 54, 27, C.violet); txt(x, 'Continue', PW / 2, 723 + (1 - bk) * 20, 17, 600, '#fff', 'center'); x.globalAlpha = 1; }
};

const nodes = (x: X, t: number) => {
  const tap = S('L05', 1) + 0.05; const mined = t >= tap + 0.15; const kc = ease(k01(t, tap + 0.2, tap + 1.4));
  rr(x, 0, 0, PW, PH, 0, C.bg); statusBar(x); header(x, 'Human Nodes');
  shadow(x); rr(x, 16, 112, 358, 300, 22, '#fff'); noShadow(x);
  circ(x, 166, 146, 9, C.ui); ic(x, 'user', '#FFFFFF', 159, 139, 14); txt(x, 'Interlink@9999', 182, 152, 17, 600, C.ui);
  const bal = 205 + 20 * kc;
  coinP(x, true, 132, 186, 46, 50, 0, false); txt(x, count(bal), 186, 226, 40, 700, '#D99A06');
  txt(x, 'ITLG', 186 + (bal >= 1000 ? 98 : 78), 226, 16, 600, C.ui3);
  [['Base Reward', '20 $ITLG'], ['Base Rate', '~0.86 ↗'], ['Human Hash Power (HHP)', '13.2 ↗']].forEach(([a, b], i) => {
    const y = 262 + i * 44; rr(x, 32, y, 326, 36, 10, '#F7F7FB'); txt(x, a, 46, y + 24, 14, 500, C.ui2); txt(x, b, 344, y + 24, 14, 600, i ? C.violet : C.ui, 'right');
  });
  [['Active HHP Today', '10'], ['Mining sessions', mined ? '1 / 6' : '0 / 6']].forEach(([a, b], i) => {
    const X0 = 16 + i * 183; shadow(x); rr(x, X0, 428, 175, 112, 20, '#fff'); noShadow(x);
    ic(x, i ? 'pickaxe' : 'zap', C.violet, X0 + 16, 444, 26); txt(x, a, X0 + 16, 500, 13, 500, C.ui2); txt(x, b, X0 + 159, 500, 18, 700, C.ui, 'right');
  });
  // the mine button
  const press = t > tap - 0.08 && t < tap + 0.12 ? 0.95 : 1; const cx = 195, cy = 650;
  x.save(); x.translate(cx, cy); x.scale(press, press);
  const halo = mined ? 0 : 0.5 + 0.5 * Math.sin(t * 6); x.globalAlpha = 0.25 * halo; circ(x, 0, 0, 92, C.violet); x.globalAlpha = 1;
  const g = x.createLinearGradient(-80, -80, 80, 80); g.addColorStop(0, mined ? '#3BE08E' : '#9A94FF'); g.addColorStop(1, mined ? '#18B868' : '#5A52E8');
  shadow(x, 30, 0.35, 12); circ(x, 0, 0, 78, g); noShadow(x);
  ic(x, mined ? 'check' : 'pickaxe', '#FFFFFF', -26, -40, 52); txt(x, mined ? 'Mined' : 'Tap to mine', 0, 38, 16, 700, '#fff', 'center');
  x.restore();
  txt(x, mined ? '+20 ITLG · next session in 4h' : 'Free · No battery drain', PW / 2, 770, 15, 500, mined ? C.green : C.ui2, 'center');
  tapRing(x, cx, cy, tap, t);
};

const group = (x: X, t: number) => {
  const k = ease(k01(t, S('L06', 0) + 1.0, S('L06', 0) + 2.2)); const filled = Math.round(3 + 3 * k);
  rr(x, 0, 0, PW, PH, 0, C.bg); statusBar(x);
  txt(x, 'Security Group', 20, 92, 26, 700, C.ui); rr(x, 20, 104, 92, 24, 12, '#FFF1E0'); circ(x, 32, 116, 5, C.orange); txt(x, 'Core Team', 42, 121, 12, 600, '#B5651D');
  shadow(x); rr(x, 16, 142, 358, 112, 20, '#fff'); noShadow(x);
  avatarDisc(x, 46, 176, 18, 260, 'I'); txt(x, 'Interlink', 74, 174, 17, 700, C.ui); txt(x, '@9999', 74, 193, 13, 500, C.ui3);
  rr(x, 330, 160, 32, 32, 16, '#F2F2F7'); ic(x, 'plus', C.ui, 336, 166, 20);
  rr(x, 30, 208, 330, 36, 18, '#F5F5FA'); ic(x, 'search', C.ui3, 42, 216, 18); txt(x, 'Search by invite code', 66, 231, 13, 500, C.ui3);
  rr(x, 292, 212, 62, 28, 14, C.violet); txt(x, 'Search', 323, 231, 12, 600, '#fff', 'center');
  // join a group: friends around a shield
  const jg = x.createLinearGradient(16, 270, 374, 420); jg.addColorStop(0, '#EEF0FF'); jg.addColorStop(1, '#E3F4FF'); rr(x, 16, 270, 358, 150, 20, jg);
  txt(x, 'Join a group', 34, 318, 17, 700, C.violet); txt(x, 'start mining with friends', 34, 340, 14, 500, C.ui2);
  const cx = 292, cy = 345; x.strokeStyle = 'rgba(105,98,241,.25)'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, 52, 0, Math.PI * 2); x.stroke();
  circ(x, cx, cy, 22, C.violet); ic(x, 'shield-check', '#FFFFFF', cx - 13, cy - 13, 26);
  [[200, 'A'], [30, 'K'], [130, 'M'], [330, 'Z'], [60, 'T']].forEach(([h, s], i) => { const a = -Math.PI / 2 + i * (Math.PI * 2 / 5) + t * 0.6; avatarDisc(x, cx + Math.cos(a) * 52, cy + Math.sin(a) * 52, 13, h as number, s as string); });
  // mine rate meter
  shadow(x); rr(x, 16, 436, 358, 96, 20, '#fff'); noShadow(x);
  txt(x, 'Group mine rate', 34, 470, 15, 600, C.ui); txt(x, `${filled}/6`, 356, 470, 18, 700, filled === 6 ? C.green : C.violet, 'right');
  for (let i = 0; i < 6; i++) { const on = i < 3 ? 1 : clamp(k * 3 - (i - 3)); rr(x, 34 + i * 54, 488, 48, 12, 6, '#ECEBF5'); if (on > 0) rr(x, 34 + i * 54, 488, 48 * on, 12, 6, filled === 6 ? C.green : C.violet); }
  txt(x, filled === 6 ? 'Everyone\'s rate is up' : 'Invite friends to boost everyone', 34, 520, 12, 500, C.ui3);
  txt(x, 'My groups (5)', 20, 566, 17, 700, C.ui);
  shadow(x); rr(x, 16, 580, 358, 124, 20, '#fff'); noShadow(x);
  rr(x, 16, 580, 358, 28, 0, '#E6F8EE'); x.save(); x.beginPath(); x.roundRect(16, 580, 358, 124, 20); x.clip(); rr(x, 16, 580, 358, 28, 0, '#E3F7EC'); x.restore();
  txt(x, 'Ready to claim', PW / 2, 599, 12, 600, '#16A35A', 'center');
  txt(x, 'interlinkindo', 34, 640, 17, 700, C.ui);
  [210, 30, 120, 300].forEach((h, i) => avatarDisc(x, 46 + i * 18, 672, 12, h, ''));
  rr(x, 286, 624, 70, 24, 12, '#EAF2FF'); ic(x, 'shield-check', C.violet, 292, 628, 16); txt(x, 'Secure', 312, 641, 12, 600, C.violet);
  ic(x, 'users', C.ui2, 286, 660, 18); txt(x, String(filled > 3 ? 6 : 5), 308, 675, 13, 600, C.ui2);
  tabBar(x, 0);
};

const walletTop = (x: X, t: number, tapSend: number) => {
  rr(x, 0, 0, PW, PH, 0, C.bg);
  const g = x.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#6C63FF'); g.addColorStop(0.55, '#A9A4FF'); g.addColorStop(1, C.bg); x.fillStyle = g; x.fillRect(0, 0, PW, 330);
  statusBar(x, true);
  ic(x, 'scan-line', '#FFFFFF', 18, 64, 24); rr(x, 118, 58, 154, 36, 18, 'rgba(255,255,255,.18)'); rr(x, 196, 61, 73, 30, 15, '#fff');
  txt(x, 'App', 157, 82, 15, 500, 'rgba(255,255,255,.8)', 'center'); txt(x, 'Wallet', 232, 82, 15, 600, C.ui, 'center'); ic(x, 'settings', '#FFFFFF', 348, 64, 24);
  // account
  const ag = x.createLinearGradient(20, 118, 56, 154); ag.addColorStop(0, '#FFD44A'); ag.addColorStop(1, '#2EB34A'); circ(x, 38, 136, 18, ag);
  x.fillStyle = '#1E7A33'; x.fillRect(32, 124, 12, 24); x.fillRect(26, 130, 24, 12);
  txt(x, 'Wallet 1 - Account #1', 66, 132, 15, 500, '#fff'); txt(x, '0x8d3a...7a60', 66, 151, 14, 500, 'rgba(255,255,255,.85)'); ic(x, 'chevron-down', '#FFFFFF', 236, 128, 18);
  rr(x, 300, 120, 34, 34, 17, 'rgba(255,255,255,.22)'); ic(x, 'copy', '#FFFFFF', 308, 128, 18);
  [['arrow-up', 'Send'], ['arrow-down', 'Receive'], ['layers', 'Stake'], ['grid-2x2-plus', 'More']].forEach(([n, l], i) => {
    const cx = 60 + i * 90; const pr = i === 0 && t > tapSend - 0.08 && t < tapSend + 0.12 ? 0.9 : 1;
    x.save(); x.translate(cx, 214); x.scale(pr, pr); shadow(x, 14, 0.12, 4); circ(x, 0, 0, 26, '#fff'); noShadow(x); ic(x, n, C.ui, -12, -12, 24); x.restore();
    txt(x, l, cx, 262, 14, 500, C.ui, 'center');
  });
  tapRing(x, 60, 214, tapSend, t);
  rr(x, 16, 290, 358, 106, 20, '#fff'); txt(x, 'Transferable ITLG is here', 34, 326, 16, 700, C.ui); txt(x, 'Send it to a name, not an address', 34, 348, 13, 500, C.ui2);
  rr(x, 34, 360, 74, 26, 13, C.ui); txt(x, 'Explore', 71, 378, 12, 600, '#fff', 'center');
  [[300, 312], [326, 330], [282, 340]].forEach(([X0, Y0], i) => coinP(x, true, X0, Y0 + Math.sin(t * 2 + i) * 2, 38, 41, 0, false));
  shadow(x); rr(x, 16, 410, 358, 196, 20, '#fff'); noShadow(x);
  rr(x, 30, 424, 96, 34, 17, '#EEEDFF'); txt(x, 'Token', 78, 446, 15, 600, C.violet, 'center'); txt(x, 'NFT', 186, 446, 15, 500, C.ui3, 'center'); txt(x, 'History', 300, 446, 15, 500, C.ui3, 'center');
  coinP(x, false, 32, 478, 36, 39, 0, false); txt(x, 'InterLink Token', 80, 494, 15, 600, C.ui); txt(x, 'ITL', 80, 513, 13, 500, C.ui3); txt(x, '0.41372687 ITL', 358, 502, 15, 600, C.ui, 'right');
  coinP(x, true, 32, 540, 36, 39, 0, false); txt(x, 'InterLink Genesis Token', 80, 556, 15, 600, C.ui); txt(x, 'ITLG', 80, 575, 13, 500, C.ui3); txt(x, '8.09 ITLG', 358, 564, 15, 600, C.ui, 'right');
  shadow(x); rr(x, 16, 620, 358, 126, 20, '#fff'); noShadow(x); txt(x, 'Business Token Vaults', 34, 652, 16, 700, C.ui); txt(x, 'Trading pairs with ITL', 34, 673, 13, 500, C.ui2);
  pic(x, 'img/ITLCHAIN_Logo.png', 296, 640, 60, 60, 0, false);
  tabBar(x, 0);
};

const NAME = 'cybersec.itl';
const send = (x: X, t: number) => {
  const ty0 = S('L08', 1) - 0.1, ty1 = ty0 + 0.75; const n = Math.round(NAME.length * k01(t, ty0, ty1)); const typed = NAME.slice(0, n);
  const resolved = t > ty1 + 0.2; const amt = t > ty1 + 0.55;
  rr(x, 0, 0, PW, PH, 0, '#fff'); statusBar(x); header(x, 'Send ITLG');
  txt(x, 'Token & network', 20, 130, 14, 500, C.ui2);
  rr(x, 16, 142, 358, 54, 14, '#F7F7FB'); coinP(x, true, 30, 152, 32, 35, 0, false); txt(x, 'ITLG', 72, 175, 16, 600, C.ui); txt(x, 'InterLink', 358, 175, 14, 500, C.ui2, 'right');
  txt(x, 'To', 20, 232, 14, 500, C.ui2); ic(x, 'bookmark', C.ui2, 312, 216, 20); ic(x, 'scan', C.ui2, 344, 216, 20);
  rr(x, 16, 244, 358, 56, 14, '#fff', typed ? C.violet : '#E2E3EA', typed ? 2 : 1.2);
  fnt(x, 500, 18); x.fillStyle = C.ui; x.fillText(typed || '', 32, 279);
  if (!typed) txt(x, 'Address or name', 32, 279, 17, 400, C.ui3);
  if (t > ty0 - 0.3 && t < ty1 + 0.6 && Math.floor(t * 3) % 2 === 0) { const w = x.measureText(typed).width; x.fillStyle = C.violet; x.fillRect(33 + w, 262, 2, 24); }
  if (typed) { circ(x, 350, 272, 11, '#E9E9EF'); ic(x, 'x', C.ui2, 343, 265, 14); }
  if (resolved) { const p = ease(k01(t, ty1 + 0.2, ty1 + 0.45)); x.globalAlpha = p;
    rr(x, 16, 310, 358, 44, 12, '#E8F8EF'); circ(x, 36, 332, 9, C.green); ic(x, 'check', '#FFFFFF', 30, 326, 12);
    txt(x, 'InterLink Name Service', 54, 337, 14, 600, '#13804A'); txt(x, '0xE3a8F4...9bFd08', 358, 337, 13, 500, '#13804A', 'right'); x.globalAlpha = 1; }
  txt(x, 'Amount', 20, 392, 14, 500, C.ui2); rr(x, 236, 376, 138, 24, 12, '#F1F0FF'); txt(x, 'Balance: 8.09 ITLG', 246, 393, 12, 600, C.violet);
  rr(x, 16, 404, 358, 56, 14, '#fff', '#E2E3EA', 1.2); txt(x, amt ? '1' : '0.00', 32, 439, 18, 500, amt ? C.ui : C.ui3);
  txt(x, 'ITLG', 296, 439, 15, 500, C.ui2, 'right'); x.fillStyle = '#E2E3EA'; x.fillRect(306, 420, 1, 24); txt(x, 'Max', 340, 439, 15, 600, C.violet, 'center');
  txt(x, 'Gas Fee', 20, 498, 14, 500, C.ui2);
  rr(x, 16, 510, 358, 56, 14, '#F7F7FB'); txt(x, '0.001687 ITL', 32, 544, 15, 600, C.ui); txt(x, '1.25 GWEI', 336, 544, 15, 500, C.ui, 'right'); ic(x, 'chevron-right', C.ui2, 340, 530, 18);
  txt(x, 'Likely in 30 seconds', 20, 590, 13, 500, C.green); txt(x, 'Max fee: 0.001687 ITL', 370, 590, 13, 500, C.ui2, 'right');
  const ready = amt; rr(x, 16, 720, 358, 54, 27, ready ? C.violet : '#E9E9EF'); txt(x, 'Next', PW / 2, 753, 17, 600, ready ? '#fff' : C.ui3, 'center');
  tapRing(x, PW / 2, 747, NEXT(), t);
};
const NEXT = () => S('L08', 2) + 0.35, CONFIRM = () => S('L08', 2) + 1.2, SENT = () => S('L08', 2) + 1.45;
const confirm = (x: X, t: number) => {
  rr(x, 0, 0, PW, PH, 0, '#fff'); statusBar(x); header(x, 'Confirm');
  txt(x, 'You will send', 20, 136, 15, 500, C.ui2);
  rr(x, 16, 150, 358, 64, 16, '#FFF8E6'); coinP(x, true, 32, 162, 38, 41, 0, false); txt(x, '1 ITLG', 82, 190, 20, 700, C.ui);
  const row = (y: number, lab: string, hue: number, a: string, b: string) => {
    circ(x, 26, y - 6, 3, C.ui2); txt(x, lab, 36, y, 14, 500, C.ui2); avatarDisc(x, 44, y + 34, 18, hue, ''); txt(x, a, 74, y + 32, 15, 600, C.ui); txt(x, b, 74, y + 51, 12, 500, C.ui3);
  };
  row(254, 'From', 120, '0x8d3aE7...b47a60', 'Wallet 1 / Account #1'); row(338, 'To', 200, NAME, '0xE3a8F4...9bFd08');
  [['Estimated gas fee', '0.00168 ITL'], ['Estimated time', 'Immediately']].forEach(([a, b], i) => { txt(x, a, 20, 452 + i * 30, 14, 500, C.ui2); txt(x, b, 370, 452 + i * 30, 14, 600, C.ui, 'right'); });
  rr(x, 16, 720, 172, 54, 27, '#F2F2F6'); txt(x, 'Cancel', 102, 753, 17, 600, C.ui2, 'center');
  rr(x, 202, 720, 172, 54, 27, C.violet); txt(x, 'Confirm', 288, 753, 17, 600, '#fff', 'center');
  tapRing(x, 288, 747, CONFIRM(), t);
  const s = t - SENT(); if (s > 0) { // success sheet
    x.globalAlpha = clamp(s / 0.2) * 0.45; rr(x, 0, 0, PW, PH, 0, '#0E121B'); x.globalAlpha = 1;
    const p = ease(clamp(s / 0.35)); const y0 = lerp(PH, 430, p); rr(x, 0, y0, PW, PH - y0 + 40, 32, '#fff');
    const pk = pop(s - 0.15, 11, 0.45); x.save(); x.translate(PW / 2, y0 + 110); x.scale(pk, pk); circ(x, 0, 0, 46, C.green); ic(x, 'check', '#FFFFFF', -26, -26, 52); x.restore();
    txt(x, 'Sent', PW / 2, y0 + 205, 26, 700, C.ui, 'center'); txt(x, `1 ITLG to ${NAME}`, PW / 2, y0 + 236, 16, 500, C.ui2, 'center');
  }
};

const card = (x: X, t: number) => {
  rr(x, 0, 0, PW, PH, 0, C.bg); statusBar(x); txt(x, 'Card', 20, 92, 26, 700, C.ui);
  // the card slot (the 3D card lifts out of here)
  const out = ease(k01(t, S('L09', 0) + 0.25, S('L09', 0) + 0.9));
  rr(x, 20, 116, 350, 220, 18, '#ECEAF6'); x.setLineDash([6, 6]); rr(x, 20, 116, 350, 220, 18, undefined, '#C9C6E6', 1.5); x.setLineDash([]);
  if (out < 1) { x.globalAlpha = 1 - out; const g = x.createLinearGradient(20, 116, 370, 336); g.addColorStop(0, '#2a2a33'); g.addColorStop(1, '#050507'); rr(x, 20, 116, 350, 220, 18, g);
    txt(x, 'Virtual Card', 40, 150, 16, 500, '#eee'); fnt(x, 800, 26); x.fillStyle = '#eee'; x.textAlign = 'right'; x.font = `italic 800 26px ${FONT}`; x.fillText('VISA', 350, 152); x.textAlign = 'left';
    markPath(x, 34, 290, 30, '#fff'); txt(x, 'InterLink', 66, 312, 15, 600, '#fff'); x.globalAlpha = 1; }
  [['Visa', '#1A1F71'], ['Mastercard', '#EB001B']].forEach(([l, c], i) => { rr(x, 20 + i * 112, 352, 102, 30, 15, '#fff', '#E6E6EE'); circ(x, 36 + i * 112, 367, 5, c); txt(x, l, 48 + i * 112, 372, 13, 600, C.ui); });
  txt(x, '150+ countries', 370, 372, 13, 600, C.violet, 'right');
  const rows: [string, string, string, number][] = [['img/itl-card-icon.png', 'Virtual Card', 'Spend crypto like cash', S('L09', 0) + 0.1], ['img/mobile-top-up-icon.png', 'Mobile Top-up', 'Instant phone recharges', S('L09', 1)], ['img/gift-card-icon.png', 'Gift Cards', 'Buy and send gift cards', S('L09', 2)]];
  rows.forEach(([src, a, b, at], i) => {
    const y = 404 + i * 86; const hl = clamp(1 - Math.abs(t - at - 0.6) / 0.9);
    shadow(x); rr(x, 16, y, 358, 74, 18, '#fff', hl > 0 ? `rgba(105,98,241,${hl})` : undefined, 2); noShadow(x);
    pic(x, src, 30, y + 13, 48, 48, 12); txt(x, a, 92, y + 33, 16, 700, C.ui); txt(x, b, 92, y + 54, 13, 500, C.ui2); ic(x, 'chevron-right', C.ui3, 340, y + 26, 20);
    tapRing(x, 300, y + 37, at + 0.35, t);
  });
  tabBar(x, 3);
};

const discover = (x: X, t: number) => {
  const sc = 60 * easeIO(k01(t, SC.dapps[0] + 1.2, SC.dapps[0] + 3.2));
  rr(x, 0, 0, PW, PH, 0, '#fff'); x.save(); x.translate(0, -sc);
  txt(x, 'Discover', 20, 100, 26, 700, C.ui); circ(x, 356, 92, 16, '#F2F2F6'); ic(x, 'compass', C.ui, 346, 82, 20);
  txt(x, 'Core Team Apps', 20, 148, 16, 700, C.ui); ic(x, 'chevron-down', C.ui2, 350, 134, 18);
  [['img/explorer-icon.png', 'InterLink\nExplorer'], ['img/bitflip-icon.png', 'Bitflip'], ['img/lending-icon.png', 'Lending'], ['img/staking-icon.png', 'Staking']].forEach(([s, l], i) => {
    const X0 = 22 + i * 90; const p = pop(t - SC.dapps[0] - 0.2 - i * 0.08, 12, 0.5); x.save(); x.translate(X0 + 30, 194); x.scale(p, p); pic(x, s, -30, -30, 60, 60, 16); x.restore();
    l.split('\n').forEach((ln, j) => txt(x, ln, X0 + 30, 244 + j * 15, 12, 500, C.ui, 'center'));
  });
  txt(x, 'Explore Third-Party DApps', 20, 302, 16, 700, C.ui);
  rr(x, 16, 316, 358, 40, 20, '#F5F5FA'); ic(x, 'search', C.ui3, 30, 326, 20); txt(x, 'Search dApp by name', 58, 342, 14, 500, C.ui3);
  [['🔥 Hot', 1], ['GameFi', 0], ['NFT', 0], ['Finance', 0]].forEach(([l, a], i) => { const X0 = 16 + i * 88; rr(x, X0, 368, 80, 30, 15, a ? '#FFF1E6' : '#F5F5FA'); txt(x, l as string, X0 + 40, 388, 13, 600, a ? '#E2601B' : C.ui2, 'center'); });
  [['img/linker-map-icon.png', 'LinkersMap', 'Community marketplace'], ['img/lucky-linker-icon.png', 'Lucky Linker', 'Try your luck to win'], ['img/itl-card-icon.png', 'Virtual Card', 'Spend crypto like cash'],
    ['img/gift-card-icon.png', 'Gift Cards', 'Buy and send gift cards'], ['img/mobile-top-up-icon.png', 'Mobile Top-up', 'Instant phone recharges'], ['img/farm-game-icon.png', 'Farm Game', 'Play with Linkers']].forEach(([s, a, b], i) => {
    const y = 414 + i * 68; pic(x, s, 20, y, 48, 48, 12); txt(x, a, 80, y + 21, 16, 600, C.ui); txt(x, b, 80, y + 41, 13, 500, C.ui3);
    rr(x, 314, y + 10, 58, 28, 14, '#F1F0FF'); txt(x, 'Open', 343, y + 29, 13, 600, C.violet, 'center');
  });
  x.restore(); tabBar(x, 1);
};

const home = (x: X, t: number) => {
  const tapAt = S('L11', 1) + 0.25;
  rr(x, 0, 0, PW, PH, 0, C.bg); statusBar(x);
  logoTile(x, 20, 64, 30); txt(x, 'InterLink', 58, 87, 20, 700, C.violet); circ(x, 352, 79, 17, '#E9E9F1'); ic(x, 'user', C.ui2, 342, 69, 20);
  shadow(x); rr(x, 16, 118, 358, 250, 22, '#fff'); noShadow(x);
  const g = x.createRadialGradient(170, 190, 6, 195, 215, 70); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.5, '#C9C6FF'); g.addColorStop(1, '#6962F1');
  txt(x, '9M+', PW / 2, 172, 34, 700, C.ui, 'center'); txt(x, 'INTERLINK IDs', PW / 2, 194, 11, 600, C.ui3, 'center');
  circ(x, PW / 2, 266, 52, g); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 1; [0.3, 0.65].forEach((e) => { x.beginPath(); x.ellipse(PW / 2, 266, 52, 52 * e, 0, 0, Math.PI * 2); x.stroke(); });
  txt(x, 'Verified InterLink', 40, 300, 12, 500, C.ui3); txt(x, '7M+', 40, 324, 18, 700, C.ui);
  txt(x, 'Mined daily', 350, 300, 12, 500, C.ui3, 'right'); txt(x, '9M people', 350, 324, 18, 700, C.ui, 'right');
  txt(x, 'What\'s new today', 20, 410, 18, 700, C.ui);
  const hl = t > tapAt - 0.1; rr(x, 276, 392, 98, 28, 14, hl ? C.ui : '#fff', '#E2E3EA'); txt(x, 'X Official', 325, 411, 13, 600, hl ? '#fff' : C.ui2, 'center');
  shadow(x); rr(x, 16, 432, 358, 236, 20, '#fff'); noShadow(x);
  pic(x, 'x/avatar_inter_link.jpg', 30, 446, 36, 36, 18); txt(x, 'InterLink Labs', 76, 462, 15, 700, C.ui); txt(x, '@inter_link · Dec 11', 76, 480, 12, 500, C.ui3);
  wrap(x, '$ITLG SET TO EXPAND ITS UTILITY THROUGH ITL VAULT\nThe next chapter of @ITLvault is coming, with a vision that extends beyond $ITL to include $ITLG.', 326, 14, 500)
    .slice(0, 5).forEach((l, i) => txt(x, l, 30, 512 + i * 19, 14, 500, C.ui));
  pic(x, 'x/2131382353406603449_0.jpg', 30, 612, 330, 44, 10);
  tabBar(x, 0); tapRing(x, 325, 406, tapAt, t);
};

// ---------------------------------------------------------------- X (dark)
export type Post = {name: string; handle: string; av: string; badge: 'gold' | 'blue'; date: string; text: string; more?: boolean; media?: string; video?: boolean; c: [string, string, string, string]};
export const POSTS: Record<string, Post> = {
  alert: {name: 'InterLink Labs 👤 + 🌐', handle: 'inter_link', av: 'x/avatar_inter_link.jpg', badge: 'gold', date: 'Dec 12', c: ['564', '596', '1.3K', '47K'],
    text: '🚨 IMPORTANT SECURITY ALERT FOR ALL LINKERS\n\nYour security is our top priority.\n\n⚠️ Never click on suspicious links.\n⚠️ Never connect your wallet to unofficial websites.', more: true},
  vault: {name: 'InterLink Labs 👤 + 🌐', handle: 'inter_link', av: 'x/avatar_inter_link.jpg', badge: 'gold', date: 'Dec 11', c: ['611', '744', '2K', '65K'], media: 'x/2131382353406603449_0.jpg',
    text: '$ITLG SET TO EXPAND ITS UTILITY THROUGH ITL VAULT\n\nThe next chapter of @ITLvault is coming, with a vision that extends beyond $ITL to include $ITLG.', more: true},
  ins: {name: 'InterLink Labs 👤 + 🌐', handle: 'inter_link', av: 'x/avatar_inter_link.jpg', badge: 'gold', date: 'Dec 10', c: ['712', '736', '2K', '78K'], media: 'x/ins.jpg', video: true,
    text: 'TRANSFERABLE $ITLG ENTERS A NEW ERA OF SIMPLICITY WITH INS.\n\nWith transferable $ITLG now reaching eligible Linkers, sending it has become simpler, as users can now enter a short @InterLinkINS name instead of a full wallet address.', more: true},
  pqc: {name: 'InterLink Labs 👤 + 🌐', handle: 'inter_link', av: 'x/avatar_inter_link.jpg', badge: 'gold', date: 'Dec 9', c: ['652', '761', '1.9K', '57K'], media: 'x/pqc.jpg', video: true,
    text: 'BUILDING A MORE SECURE FUTURE FOR $ITLG 🛡️\n\nThe next generation of computing brings new challenges to blockchain security. InterLink is taking proactive steps to address these challenges through the development and upcoming implementation of post-quantum cryptography.', more: true},
  burn: {name: 'BSCN Decoded', handle: 'BSCNdecoded', av: 'x/avatar_BSCNdecoded.jpg', badge: 'blue', date: 'Dec 9', c: ['68', '44', '306', '12K'], media: 'x/2130784567519043621_0.jpg',
    text: 'Over 100 million tokens gone in the first few days. 🔥 That is how hard InterLink\'s burn hit when it went live.\n\nHere is how @inter_link uses it to shrink the $ITLG supply over time, and who it targets first.', more: true},
  qr: {name: 'BSCN', handle: 'BSCNews', av: 'x/avatar_BSCNews.jpg', badge: 'gold', date: 'Dec 9', c: ['60', '69', '534', '21K'], media: 'x/2130575427852972151_0.jpg',
    text: 'InterLink\'s ITLG Could Soon be Accepted at More Merchant Checkouts\n\nInterLink says (@inter_link) ATV is getting ready to accept both $ITL and $ITLG through its QR payment system.', more: true},
};
export const badge = (x: X, cx: number, cy: number, r: number, kind: 'gold' | 'blue') => {
  x.save(); x.translate(cx, cy); x.beginPath();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, rad = i % 2 ? r * 0.82 : r; x.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  x.closePath(); x.fillStyle = kind === 'gold' ? C.xgold : C.xblue; x.fill();
  x.strokeStyle = kind === 'gold' ? '#000' : '#fff'; x.lineWidth = r * 0.24; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-r * 0.4, 0); x.lineTo(-r * 0.1, r * 0.32); x.lineTo(r * 0.45, -r * 0.32); x.stroke(); x.restore();
};
const postH = (x: X, p: Post) => { const L = wrap(x, p.text, 306, 15, 400).length + (p.more ? 1 : 0); return 16 + 20 + L * 20 + (p.media ? 12 + 172 : 0) + 46; };
const drawPost = (x: X, p: Post, y: number, hl = 0) => {
  const h = postH(x, p); if (hl > 0) { x.globalAlpha = hl * 0.16; rr(x, 0, y, PW, h, 0, C.xblue); x.globalAlpha = 1; }
  pic(x, p.av, 14, y + 14, 40, 40, 20);
  fnt(x, 700, 15); x.fillStyle = C.xtext; x.fillText(p.name, 64, y + 30); let w = x.measureText(p.name).width; badge(x, 64 + w + 10, y + 25, 8, p.badge);
  txt(x, `@${p.handle} · ${p.date}`, 64 + w + 22, y + 30, 15, 400, C.xmute);
  const L = wrap(x, p.text, 306, 15, 400); L.forEach((l, i) => { fnt(x, 400, 15); x.fillStyle = C.xtext; x.fillText(l, 64, y + 52 + i * 20); });
  if (p.more) txt(x, 'Show more', 64, y + 52 + L.length * 20, 15, 400, C.xblue);
  let yy = y + 36 + (L.length + (p.more ? 1 : 0)) * 20;
  if (p.media) { pic(x, p.media, 64, yy + 4, 310, 172, 16); rr(x, 64, yy + 4, 310, 172, 16, undefined, C.xline, 1);
    if (p.video) { circ(x, 219, yy + 90, 22, 'rgba(29,155,240,.95)'); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(212, yy + 78); x.lineTo(212, yy + 102); x.lineTo(231, yy + 90); x.fill(); }
    yy += 184; }
  const acts: [string, string][] = [['message-circle', p.c[0]], ['repeat-2', p.c[1]], ['heart', p.c[2]], ['chart-no-axes-column', p.c[3]]];
  acts.forEach(([n, v], i) => { ic(x, n, C.xmute, 64 + i * 76, yy + 10, 18); txt(x, v, 88 + i * 76, yy + 24, 13, 400, C.xmute); });
  ic(x, 'share', C.xmute, 360, yy + 10, 18);
  x.fillStyle = C.xline; x.fillRect(0, y + h - 1, PW, 1);
  return h;
};
const xTabBar = (x: X, active: number) => {
  rr(x, 0, 784, PW, 60, 0, '#000'); x.fillStyle = C.xline; x.fillRect(0, 784, PW, 1);
  ['house', 'search', 'users', 'bell', 'message-circle'].forEach((n, i) => ic(x, n, i === active ? C.xtext : C.xmute, 28 + i * 78, 798, 24));
  rr(x, 128, 830, 134, 5, 3, '#fff');
};
const PROFILE_H = 394;
const profile = (x: X, t: number, scroll: number, hlKey: string) => {
  rr(x, 0, 0, PW, PH, 0, '#000');
  x.save(); x.translate(0, -scroll);
  pic(x, 'x/banner_inter_link.jpg', 0, 0, PW, 130);
  circ(x, 50, 140, 42, '#000'); pic(x, 'x/avatar_inter_link.jpg', 12, 102, 76, 76, 38);
  rr(x, 276, 146, 98, 34, 17, C.xtext); txt(x, 'Follow', 325, 168, 15, 700, '#000', 'center');
  fnt(x, 800, 21); x.fillStyle = C.xtext; x.fillText('InterLink Labs 👤 + 🌐', 16, 214); const w = x.measureText('InterLink Labs 👤 + 🌐').width; badge(x, 16 + w + 12, 208, 10, 'gold');
  txt(x, '@inter_link', 16, 236, 15, 400, C.xmute);
  wrap(x, 'Building Human Network In The Age Of AI. Become a Human Node and Start Mining 👉 interlinklabs.ai/download', 358, 15, 400)
    .forEach((l, i) => txt(x, l, 16, 264 + i * 20, 15, 400, C.xtext));
  ic(x, 'map-pin', C.xmute, 16, 318, 16); txt(x, 'California, USA', 36, 331, 14, 400, C.xmute); ic(x, 'link', C.xmute, 160, 318, 16); txt(x, 'linkvault.interlinklabs.ai', 180, 331, 14, 400, C.xblue);
  txt(x, '28', 16, 358, 15, 700, C.xtext); txt(x, 'Following', 40, 358, 15, 400, C.xmute); txt(x, '454.3K', 124, 358, 15, 700, C.xtext); txt(x, 'Followers', 180, 358, 15, 400, C.xmute);
  ['Posts', 'Replies', 'Highlights', 'Media'].forEach((l, i) => { txt(x, l, 48 + i * 98, 386 + 4, 15, i ? 500 : 700, i ? C.xmute : C.xtext, 'center'); });
  rr(x, 26, 394 + 6, 44, 4, 2, C.xblue); x.fillStyle = C.xline; x.fillRect(0, PROFILE_H + 10, PW, 1);
  let y = PROFILE_H + 11;
  for (const k of ['alert', 'vault', 'ins', 'pqc']) y += drawPost(x, POSTS[k], y, k === hlKey ? 1 : 0);
  x.restore();
  // sticky top bar once scrolled
  const sk = clamp((scroll - 120) / 60); if (sk > 0) { x.globalAlpha = sk; rr(x, 0, 0, PW, 96, 0, 'rgba(0,0,0,.92)'); txt(x, 'InterLink Labs', 64, 72, 17, 700, C.xtext); txt(x, '1,179 posts', 64, 90, 12, 400, C.xmute); x.globalAlpha = 1; }
  circ(x, 34, 74, 16, 'rgba(0,0,0,.55)'); ic(x, 'chevron-left', '#FFFFFF', 22, 62, 24);
  statusBar(x, true); xTabBar(x, 0);
};
// y of a post's top inside the profile
export const postTop = (key: string) => { let y = PROFILE_H + 11; for (const k of ['alert', 'vault', 'ins', 'pqc']) { if (k === key) return y; y += POST_HS[k]; } return y; };
const POST_HS: Record<string, number> = {};
const search = (x: X, t: number, scroll: number, hlKey: string) => {
  const q = '$ITLG'; const tq = k01(t, XS() + 0.1, XS() + 0.45); const typed = q.slice(0, Math.round(q.length * tq));
  rr(x, 0, 0, PW, PH, 0, '#000');
  x.save(); x.translate(0, -scroll);
  let y = 150; for (const k of ['burn', 'qr']) y += drawPost(x, POSTS[k], y, k === hlKey ? 1 : 0);
  x.restore();
  rr(x, 0, 0, PW, 150, 0, '#000'); statusBar(x, true);
  ic(x, 'chevron-left', C.xtext, 12, 62, 24); rr(x, 48, 56, 326, 38, 19, '#202327'); ic(x, 'search', C.xmute, 62, 65, 20); txt(x, typed, 92, 81, 16, 500, C.xtext);
  ['Top', 'Latest', 'People', 'Media'].forEach((l, i) => txt(x, l, 50 + i * 96, 132, 15, i === 1 ? 700 : 500, i === 1 ? C.xtext : C.xmute, 'center'));
  rr(x, 122, 140, 52, 4, 2, C.xblue); x.fillStyle = C.xline; x.fillRect(0, 145, PW, 1);
  xTabBar(x, 1);
};
const XS = () => S('L15', 0) - 0.55; // the switch from the profile to search

// ---------------------------------------------------------------- the director: which screen, for film time t
type Draw = (x: X, t: number) => void;
const XDRAW = (t: number): Draw => {
  if (t >= XS()) {
    const sc = 0 + (postHFor('burn') + 0) * easeIO(k01(t, S('L16', 0) - 0.5, S('L16', 0) + 0.2));
    return (x, tt) => search(x, tt, sc, tt < S('L16', 0) ? 'burn' : 'qr');
  }
  const key = t < S('L13', 0) - 0.3 ? 'vault' : t < S('L12', 0) - 0.3 ? 'ins' : 'pqc';
  const at = (k: string, a: number) => [a - 0.55, postTop(k) - 96] as [number, number];
  const K: [number, number][] = [[SC.x[0], 0], [S('L14', 0) + 0.15, 0], [S('L14', 0) + 0.85, postTop('vault') - 96], [S('L14', 0) + 2.2, postTop('vault') - 70], at('ins', S('L13', 0)), [S('L13', 0) + 1.6, postTop('ins') - 70], at('pqc', S('L12', 0)), [XS(), postTop('pqc') - 40]];
  let sc = K[0][1]; for (let i = 1; i < K.length; i++) { if (t >= K[i][0]) { sc = K[i][1]; continue; } sc = lerp(K[i - 1][1], K[i][1], easeIO((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); break; }
  const hl = t > SC.x[0] + 0.6 ? key : '';
  return (x, tt) => profile(x, tt, sc, hl);
};
const postHFor = (k: string) => POST_HS[k] ?? 300;
// app timeline: [start, screen] with push transitions
const APP = () => [
  [SC.verify[0], scan], [SC.earn[0], nodes], [SC.group[0], group],
  [SC.send[0], (x: X, t: number) => walletTop(x, t, SC.send[0] + 0.75)], [SC.send[0] + 1.05, send], [NEXT() + 0.2, confirm],
  [SC.spend[0], card], [SC.dapps[0], discover], [SC.tox[0], home],
] as [number, Draw][];
const TR = 0.42;
let inited = false;
export const drawPhone = (x: X, t: number) => {
  if (!inited) { fnt(x, 400, 15); for (const k of Object.keys(POSTS)) POST_HS[k] = postH(x, POSTS[k]); inited = true; }
  x.setTransform(SCALE, 0, 0, SCALE, 0, 0); x.globalAlpha = 1;
  if (t >= SC.x[0] - 0.05) { XDRAW(t)(x, t); return; }
  const A = APP(); let i = 0; for (let j = 0; j < A.length; j++) if (t >= A[j][0]) i = j;
  const [t0, cur] = A[i]; const k = easeIO(k01(t, t0, t0 + TR));
  if (i > 0 && k < 1) {
    const prev = A[i - 1][1];
    x.save(); x.translate(-PW * 0.28 * k, 0); prev(x, t); x.globalAlpha = 0.35 * k; x.fillStyle = '#000'; x.fillRect(0, 0, PW, PH); x.restore();
    x.save(); x.translate(PW * (1 - k), 0); cur(x, t);
    const sg = x.createLinearGradient(-24, 0, 0, 0); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(20,16,60,.22)'); x.fillStyle = sg; x.fillRect(-24, 0, 24, PH); x.restore();
  } else cur(x, t);
};
export const PHONE_SCREEN = {PW, PH};
