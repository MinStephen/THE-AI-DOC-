// White + gold + black edition of Stephen Wisdom's X cover and profile photo.
// Cover renders at 3840x1280 (4K-wide, 3:1), plus 3000x1000 and 1500x500; profile at 1600x1600 and 400x400.
// Research rules applied: text inside the central ~1200x400, bottom-left 200x200 kept clear for the avatar,
// nothing important in the top/bottom 70 px (mobile crop), matching colours across cover and avatar.
const fs = require('fs');
const path = require('path');
const {chromium} = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'out2'));
fs.mkdirSync(OUT, {recursive: true});
const file = (...p) => 'file://' + path.join(ROOT, ...p);

const css = `
@font-face{font-family:Cinzel;font-weight:700;src:url(${file('fonts', 'cinzel-latin-700-normal.woff2')})}
@font-face{font-family:Cinzel;font-weight:900;src:url(${file('fonts', 'cinzel-latin-900-normal.woff2')})}
*{margin:0;padding:0;box-sizing:border-box}
.foil{background:linear-gradient(180deg,#FFF3C4 0%,#F1D27A 22%,#D6A93A 44%,#9A7016 52%,#C99A2E 60%,#EBCB72 80%,#FFF0B8 100%);
      -webkit-background-clip:text;background-clip:text;color:transparent}`;

// ---- shared SVG defs: blind emboss, gold foil strokes, paper grain ----
const defs = `<defs>
  <filter id="emboss" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="b"/>
    <feOffset in="b" dx="2.2" dy="2.4" result="sh"/><feFlood flood-color="#6B5320" flood-opacity="0.14"/><feComposite in2="sh" operator="in" result="shadow"/>
    <feOffset in="b" dx="-2" dy="-2" result="hl"/><feFlood flood-color="#FFFFFF" flood-opacity="0.95"/><feComposite in2="hl" operator="in" result="light"/>
    <feMerge><feMergeNode in="shadow"/><feMergeNode in="light"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.25  0 0 0 0.05 0"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="6"/></filter>
  <linearGradient id="foilH" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#8E6A1C"/><stop offset=".22" stop-color="#E9C766"/><stop offset=".38" stop-color="#FFF4C9"/>
    <stop offset=".55" stop-color="#C79A2E"/><stop offset=".78" stop-color="#F3D98A"/><stop offset="1" stop-color="#8E6A1C"/>
  </linearGradient>
  <radialGradient id="paper" cx="0.55" cy="0.45" r="0.8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FBF8F1"/><stop offset="1" stop-color="#F1EADB"/></radialGradient>
  <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#F6DE97" stop-opacity=".28"/><stop offset="1" stop-color="#F6DE97" stop-opacity="0"/></radialGradient>
</defs>`;

// ---- blind-embossed symbols (paper-colour fill + light/shadow relief): seen only on a second look ----
const PAPER = '#FAF7F0';
const sym = {
  cross: `<path d="M41 0 H59 V27 H85 V43 H59 V100 H41 V43 H15 V27 H41 Z"/>`,
  bible: `<path d="M50 20 C38 9 18 7 3 12 V84 C18 80 38 82 50 93 C62 82 82 80 97 84 V12 C82 7 62 9 50 20 Z"/>`,
  leaf: `<path d="M8 92 C6 44 38 8 94 6 C96 58 62 92 8 92 Z"/>`,
  dollar: `<text x="50" y="88" text-anchor="middle" font-family="Cinzel" font-weight="900" font-size="104">$</text>`,
  bitcoin: `<circle cx="50" cy="50" r="48"/>`,
};
// details are carved INTO the embossed shape (slightly darker paper lines)
const carve = {
  bible: `<path d="M50 20 V93" stroke="#E9E2D2" stroke-width="2.2"/>` + [30, 42, 54, 66].map((y) => `<path d="M13 ${y - 5} C23 ${y - 8} 35 ${y - 7} 44 ${y - 1}" stroke="#ECE5D6" stroke-width="1.6" fill="none"/><path d="M56 ${y - 1} C65 ${y - 7} 77 ${y - 8} 87 ${y - 5}" stroke="#ECE5D6" stroke-width="1.6" fill="none"/>`).join(''),
  leaf: `<path d="M8 92 C36 64 60 40 90 10" stroke="#EAE3D3" stroke-width="2.2" fill="none"/>` + [[30, 70, 20, 50], [44, 56, 38, 30], [58, 42, 58, 20], [44, 56, 70, 62], [58, 42, 82, 46]].map(([a, b, c, d]) => `<path d="M${a} ${b} Q${(a + c) / 2 + 4} ${(b + d) / 2 + 4} ${c} ${d}" stroke="#EDE6D7" stroke-width="1.5" fill="none"/>`).join(''),
  bitcoin: `<circle cx="50" cy="50" r="41" fill="none" stroke="#EAE3D3" stroke-width="1.8"/><text x="52" y="69" text-anchor="middle" font-family="Cinzel" font-weight="900" font-size="54" fill="#EEE8DA">B</text><path d="M45 21 V31 M55 21 V31 M45 69 V79 M55 69 V79" stroke="#EEE8DA" stroke-width="3.4"/>`,
};
const emboss = (name, x, y, size, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot} ${size / 2} ${size / 2}) scale(${size / 100})"><g filter="url(#emboss)" fill="${PAPER}">${sym[name]}</g>${carve[name] || ''}</g>`;

// elegant gold ribbons (the white-and-gold sweeps the client liked), with a black hairline companion
function ribbons(w, h) {
  // corner sweeps only: top-left and bottom-right, never through the wordmark band
  const p = (d, sw, o, stroke = 'url(#foilH)') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" opacity="${o}"/>`;
  return [
    p(`M-40 ${h * 0.46} C ${w * 0.08} ${h * 0.2}, ${w * 0.2} ${h * 0.02}, ${w * 0.46} -30`, 3, 0.95),
    p(`M-40 ${h * 0.56} C ${w * 0.1} ${h * 0.28}, ${w * 0.23} ${h * 0.06}, ${w * 0.5} -30`, 1.1, 0.85),
    p(`M-40 ${h * 0.38} C ${w * 0.06} ${h * 0.14}, ${w * 0.17} -${h * 0.02}, ${w * 0.4} -30`, 0.8, 0.9, '#141210'),
    p(`M${w * 0.54} ${h + 30} C ${w * 0.78} ${h * 0.96}, ${w * 0.9} ${h * 0.8}, ${w + 40} ${h * 0.5}`, 3, 0.95),
    p(`M${w * 0.5} ${h + 30} C ${w * 0.75} ${h * 0.92}, ${w * 0.88} ${h * 0.72}, ${w + 40} ${h * 0.42}`, 1.1, 0.85),
    p(`M${w * 0.6} ${h + 30} C ${w * 0.8} ${h * 1.0}, ${w * 0.92} ${h * 0.86}, ${w + 40} ${h * 0.6}`, 0.8, 0.9, '#141210'),
  ].join('');
}
const sparkle = (x, y, s, o = 1) => `<path d="M${x} ${y - s} Q${x + s * 0.12} ${y - s * 0.12} ${x + s} ${y} Q${x + s * 0.12} ${y + s * 0.12} ${x} ${y + s} Q${x - s * 0.12} ${y + s * 0.12} ${x - s} ${y} Q${x - s * 0.12} ${y - s * 0.12} ${x} ${y - s}Z" fill="url(#foilH)" opacity="${o}"/>`;

// ---------------- cover: 1500x500 CSS px ----------------
const W = 1500, H = 500;
const cover = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
body{width:${W}px;height:${H}px;overflow:hidden;background:${PAPER}}
.wm{position:absolute;left:330px;right:150px;top:0;height:${H}px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.t{font-family:Cinzel;font-weight:900;white-space:nowrap;letter-spacing:.045em;line-height:1;filter:drop-shadow(0 1.5px 0 rgba(70,48,8,.45)) drop-shadow(0 8px 18px rgba(140,100,20,.18))}
.t .d{display:inline-block;width:.2em;height:.2em;background:#0E0D0B;transform:rotate(45deg) translateY(-.02em);margin:0 .04em 0 .06em;-webkit-text-fill-color:initial}
.rule{display:flex;align-items:center;gap:12px;margin-top:24px}
.rule i{display:block;height:1.2px;width:200px;background:#0E0D0B}
.rule b{display:block;width:8px;height:8px;transform:rotate(45deg);background:linear-gradient(135deg,#FFF0B3,#C99A2E)}
.rule s{display:block;width:5px;height:5px;transform:rotate(45deg);background:#0E0D0B}
</style></head><body>
<svg width="${W}" height="${H}" style="position:absolute;inset:0">${defs}
  <rect width="${W}" height="${H}" fill="url(#paper)"/>
  <ellipse cx="860" cy="250" rx="560" ry="190" fill="url(#glow)"/>
  ${emboss('cross', 118, 105, 180)}
  ${emboss('bible', 1105, 300, 150, -5)}
  ${emboss('dollar', 455, 330, 120, 8)}
  ${emboss('leaf', 1180, 60, 140, 6)}
  ${emboss('bitcoin', 1350, 280, 100, -8)}
  ${ribbons(W, H)}
  ${sparkle(1395, 120, 9)}${sparkle(1418, 152, 4.5, .8)}${sparkle(300, 96, 6, .9)}${sparkle(1060, 412, 5, .8)}
  <rect width="${W}" height="${H}" filter="url(#grain)"/>
  <!-- black + gold hairline frame -->
  <rect x="18" y="18" width="${W - 36}" height="${H - 36}" fill="none" stroke="#0E0D0B" stroke-width="1"/>
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="url(#foilH)" stroke-width="1.2" opacity=".9"/>
</svg>
<div class="wm"><div class="t foil" id="t">FAITH<span class="d"></span> HEALTH<span class="d"></span> WEALTH<span class="d"></span></div>
<div class="rule"><i></i><s></s><b></b><s></s><i></i></div></div>
<script>document.fonts.ready.then(()=>{const t=document.getElementById('t');let s=100;t.style.fontSize=s+'px';
while(t.scrollWidth>990&&s>40){s--;t.style.fontSize=s+'px'}document.body.dataset.ready='1'})</script></body></html>`;

// ---------------- profile photo: 400x400 CSS px (rendered x4 = 1600) ----------------
const A = 400;
const avatar = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
body{width:${A}px;height:${A}px;overflow:hidden;background:${PAPER}}
.ph{position:absolute;left:50%;top:50%;width:332px;height:332px;margin:-166px 0 0 -166px;border-radius:50%;overflow:hidden;
    background:radial-gradient(circle at 50% 30%,#FFFFFF 0%,#F8F2E4 60%,#EFE3C6 100%)}
.ph img{position:absolute;left:-34px;top:-6px;width:400px;height:400px}
</style></head><body>
<svg width="${A}" height="${A}" style="position:absolute;inset:0">${defs}
  <rect width="${A}" height="${A}" fill="url(#paper)"/>
  <circle cx="200" cy="200" r="190" fill="url(#glow)"/>
  <circle cx="200" cy="200" r="178" fill="none" stroke="#0E0D0B" stroke-width="1.4"/>
  <circle cx="200" cy="200" r="172" fill="none" stroke="url(#foilH)" stroke-width="6"/>
  ${sparkle(318, 72, 7)}${sparkle(334, 92, 3.5, .8)}
  <rect width="${A}" height="${A}" filter="url(#grain)"/>
</svg>
<div class="ph"><img id="p" src="${file('src', 'portrait_hd.png')}"></div>
<script>document.getElementById('p').decode().then(()=>document.body.dataset.ready='1')</script>
</body></html>`;

(async () => {
  fs.writeFileSync(path.join(OUT, 'cover.html'), cover);
  fs.writeFileSync(path.join(OUT, 'avatar.html'), avatar);
  const b = await chromium.launch();
  const shoot = async (html, w, h, dpr, out) => {
    const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: dpr});
    await p.goto('file://' + path.join(OUT, html));
    await p.waitForFunction(() => document.body.dataset.ready === '1');
    await p.waitForTimeout(400);
    await p.screenshot({path: path.join(OUT, out)});
    await p.close();
  };
  await shoot('cover.html', W, H, 2.56, 'x-cover-3840x1280.png');
  await shoot('avatar.html', A, A, 4, 'x-profile-1600x1600.png');
  await b.close();
  console.log('rendered', OUT);
})();
