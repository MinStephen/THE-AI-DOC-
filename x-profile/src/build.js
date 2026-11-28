// Builds banner.html (1500x500) and avatar.html (400x400) and renders them with Playwright.
// Usage: node src/build.js [outDir]
const fs = require('fs');
const path = require('path');
const {chromium} = require('playwright');
const {guilloche, rosette} = require('./common');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'out'));
fs.mkdirSync(OUT, {recursive: true});
const font = (f) => 'file://' + path.join(ROOT, 'fonts', f);

const fonts = `
@font-face{font-family:Cinzel;font-weight:700;src:url(${font('cinzel-latin-700-normal.woff2')})}
@font-face{font-family:Cinzel;font-weight:900;src:url(${font('cinzel-latin-900-normal.woff2')})}
*{margin:0;padding:0;box-sizing:border-box}`;

// ---- the five "second-look" symbols, engraved: hatch-filled + hairline outline ----
// SYM_O controls how visible they are: present, but not the first thing you see.
const SYM_O = 0.115;
const defs = `
<defs>
  <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
    <line x1="0" y1="0" x2="0" y2="5" stroke="#E9CF86" stroke-width="1.1"/>
  </pattern>
  <pattern id="hatch2" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
    <line x1="0" y1="0" x2="0" y2="5" stroke="#E9CF86" stroke-width="1.1"/>
  </pattern>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F8E9B8"/><stop offset="0.45" stop-color="#E2C276"/><stop offset="0.55" stop-color="#C79A3E"/><stop offset="1" stop-color="#F1D98F"/>
  </linearGradient>
  <radialGradient id="bg" cx="0.6" cy="0.45" r="0.75">
    <stop offset="0" stop-color="#123329"/><stop offset="0.55" stop-color="#071712"/><stop offset="1" stop-color="#020806"/>
  </radialGradient>
</defs>`;
const engrave = (d, hatch = 'hatch', sw = 1.4) =>
  `<path d="${d}" fill="url(#${hatch})" opacity="0.55"/><path d="${d}" fill="none" stroke="#E9CF86" stroke-width="${sw}"/>`;
const SYM = {
  cross: engrave('M42 0 H58 V27 H84 V41 H58 V100 H42 V41 H16 V27 H42 Z'),
  bible: engrave('M50 20 C38 9 18 7 3 12 V84 C18 80 38 82 50 93 C62 82 82 80 97 84 V12 C82 7 62 9 50 20 Z', 'hatch2') +
    '<path d="M50 20 V93" stroke="#E9CF86" stroke-width="1.4"/>' +
    [30, 40, 50, 60, 70].map((y) => `<path d="M12 ${y - 6} C22 ${y - 9} 34 ${y - 8} 43 ${y - 2}" stroke="#E9CF86" stroke-width="0.9" fill="none"/><path d="M57 ${y - 2} C66 ${y - 8} 78 ${y - 9} 88 ${y - 6}" stroke="#E9CF86" stroke-width="0.9" fill="none"/>`).join('') +
    '<path d="M70 24 V40 M64 29 H76" stroke="#E9CF86" stroke-width="1.3"/>',
  leaf: engrave('M8 92 C6 44 38 8 94 6 C96 58 62 92 8 92 Z') +
    '<path d="M8 92 C36 64 60 40 90 10" stroke="#E9CF86" stroke-width="1.4" fill="none"/>' +
    [[30, 70, 22, 52], [42, 58, 38, 34], [56, 44, 56, 22], [42, 58, 68, 62], [56, 44, 80, 46]].map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + 4} ${(y1 + y2) / 2 + 4} ${x2} ${y2}" stroke="#E9CF86" stroke-width="0.9" fill="none"/>`).join(''),
  dollar: `<text x="50" y="86" text-anchor="middle" font-family="Cinzel" font-weight="900" font-size="100" fill="url(#hatch)" opacity="0.55">$</text>
           <text x="50" y="86" text-anchor="middle" font-family="Cinzel" font-weight="900" font-size="100" fill="none" stroke="#E9CF86" stroke-width="1.2">$</text>`,
  bitcoin: `<circle cx="50" cy="50" r="47" fill="none" stroke="#E9CF86" stroke-width="1.4"/><circle cx="50" cy="50" r="41" fill="none" stroke="#E9CF86" stroke-width="0.8"/>` +
    Array.from({length: 60}, (_, i) => { const a = (i / 60) * Math.PI * 2; return `<line x1="${50 + Math.cos(a) * 43}" y1="${50 + Math.sin(a) * 43}" x2="${50 + Math.cos(a) * 46}" y2="${50 + Math.sin(a) * 46}" stroke="#E9CF86" stroke-width="0.7"/>`; }).join('') +
    `<text x="52" y="68" text-anchor="middle" font-family="Cinzel" font-weight="900" font-size="52" fill="url(#hatch2)" opacity="0.55">B</text>
     <text x="52" y="68" text-anchor="middle" font-family="Cinzel" font-weight="900" font-size="52" fill="none" stroke="#E9CF86" stroke-width="1.1">B</text>
     <path d="M45 22 V31 M55 22 V31 M45 69 V78 M55 69 V78" stroke="#E9CF86" stroke-width="2.6"/>`,
};
const place = (name, x, y, size, rot = 0, o = SYM_O) =>
  `<g transform="translate(${x} ${y}) rotate(${rot} ${size / 2} ${size / 2}) scale(${size / 100})" opacity="${o}">${SYM[name]}</g>`;

// ---------------- banner 1500x500 ----------------
const W = 1500, H = 500;
const banner = `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}
body{width:${W}px;height:${H}px;overflow:hidden;background:#030A08}
.word{position:absolute;left:330px;right:60px;top:0;height:${H}px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.t{font-family:Cinzel;font-weight:900;white-space:nowrap;letter-spacing:.05em;line-height:1;
   background:linear-gradient(180deg,#FBEFC6 0%,#E8C978 42%,#B8862F 56%,#E9CC80 78%,#F6E3A6 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
   filter:drop-shadow(0 2px 0 rgba(0,0,0,.55)) drop-shadow(0 0 18px rgba(233,207,134,.18))}
.dot{color:#C79A3E;-webkit-text-fill-color:#C79A3E}
.rule{display:flex;align-items:center;gap:14px;margin-top:26px}
.rule i{display:block;height:1.5px;width:180px;background:linear-gradient(90deg,transparent,#C79A3E)}
.rule i:last-child{background:linear-gradient(90deg,#C79A3E,transparent)}
.rule b{display:block;width:9px;height:9px;transform:rotate(45deg);border:1.5px solid #E2C276}
</style></head><body>
<svg width="${W}" height="${H}" style="position:absolute;inset:0">${defs}
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${guilloche(W, H, {bands: 6, lines: 10, amp: 30, period: 420, o: 0.075})}
  ${rosette(1275, 250, 250, {o: 0.07})}
  ${rosette(250, 230, 210, {o: 0.05, petals: 14})}
  ${place('cross', 190, 40, 250)}
  ${place('bible', 470, 318, 170, -6)}
  ${place('dollar', 735, 4, 150, 8)}
  ${place('leaf', 1290, 28, 165, 4)}
  ${place('bitcoin', 1215, 318, 150, -10)}
  <rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#C79A3E" stroke-opacity="0.35" stroke-width="2"/>
</svg>
<div class="word"><div class="t" id="t">FAITH<span class="dot">.</span> HEALTH<span class="dot">.</span> WEALTH<span class="dot">.</span></div>
<div class="rule"><i></i><b></b><i></i></div></div>
<script>
  // auto-fit the wordmark to the safe width (clear of the avatar on the left, margins on the right)
  document.fonts.ready.then(()=>{const t=document.getElementById('t');let s=96;t.style.fontSize=s+'px';
    while(t.scrollWidth>1020&&s>40){s--;t.style.fontSize=s+'px'} document.body.dataset.ready='1'});
</script></body></html>`;

// ---------------- avatar 400x400 ----------------
const A = 400;
const avatar = `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}
body{width:${A}px;height:${A}px;overflow:hidden;background:#030A08}
.ph{position:absolute;left:50%;top:50%;width:330px;height:330px;margin:-165px 0 0 -165px;border-radius:50%;overflow:hidden;
    background:radial-gradient(circle at 50% 35%,#1A4236 0%,#0B2219 55%,#061510 100%)}
.ph img{position:absolute;left:-35px;top:-8px;width:400px;height:400px}
</style></head><body data-ready="1">
<svg width="${A}" height="${A}" style="position:absolute;inset:0">${defs}
  <rect width="${A}" height="${A}" fill="url(#bg)"/>
  ${guilloche(A, A, {bands: 5, lines: 8, amp: 14, period: 160, o: 0.08})}
  ${rosette(200, 200, 196, {o: 0.12, rings: 10, petals: 24})}
  <circle cx="200" cy="200" r="172" fill="none" stroke="url(#gold)" stroke-width="5"/>
  <circle cx="200" cy="200" r="181" fill="none" stroke="#C79A3E" stroke-opacity=".45" stroke-width="1"/>
</svg>
<div class="ph"><img src="${'file://' + path.join(ROOT, 'src', 'portrait.png')}"></div>
</body></html>`;

(async () => {
  fs.writeFileSync(path.join(OUT, 'banner.html'), banner);
  fs.writeFileSync(path.join(OUT, 'avatar.html'), avatar);
  const b = await chromium.launch();
  const shoot = async (file, w, h, dpr, out) => {
    const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: dpr});
    await p.goto('file://' + path.join(OUT, file));
    await p.waitForFunction(() => document.body.dataset.ready === '1');
    await p.waitForTimeout(300);
    await p.screenshot({path: path.join(OUT, out)});
    await p.close();
  };
  await shoot('banner.html', W, H, 1, 'x-cover-1500x500.png');
  await shoot('banner.html', W, H, 2, 'x-cover-3000x1000.png');
  await shoot('avatar.html', A, A, 1, 'x-profile-400x400.png');
  await b.close();
  console.log('rendered to', OUT);
})();
