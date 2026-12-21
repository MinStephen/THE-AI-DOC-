// Brand guide board + brand page from out/ (logo slides + real-photo mockups). node photo-mockups/src/board.js
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const out = path.join(__dirname, '../../out'); const B = JSON.parse(fs.readFileSync(path.join(__dirname, '../../brand.json')));
const files = fs.readdirSync(out).filter(f => /^\d\d-.*\.(png|jpg)$/.test(f)).sort();
const label = f => f.replace(/^\d\d-/, '').replace(/\.(png|jpg)$/, '').replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());
const FONT = `<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,500&family=Figtree:wght@400;600;700&display=block" rel="stylesheet">`;
const tw = 540, th = 675, gap = 24, pad = 64, cols = 4, rows = Math.ceil((files.length + 1) / cols);
const bw = pad * 2 + cols * tw + (cols - 1) * gap, bh = pad * 2 + 170 + rows * th + (rows - 1) * gap;
const board = `<!doctype html><html><head><meta charset="utf-8">${FONT}<style>*{margin:0;box-sizing:border-box}
body{background:#FFFAEB;width:${bw}px;height:${bh}px;padding:${pad}px;font-family:Figtree,sans-serif;color:#4A0614}
.h{height:170px;display:flex;align-items:center;justify-content:space-between}.h img{height:120px}
.n{font:600 64px Fraunces,serif;color:#A3122B;letter-spacing:-.02em;margin-left:26px}.g{display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:${gap}px}
.g img{width:${tw}px;height:${th}px;object-fit:cover;display:block;border-radius:14px}
.s{background:#A3122B;color:#F3E2A6;border-radius:14px;padding:48px;display:flex;flex-direction:column;justify-content:flex-end}
.s b{font:600 44px/1.05 Fraunces,serif}.s p{font-size:19px;line-height:1.5;margin-top:18px;color:#FFFAEB}</style></head><body>
<div class="h"><div style="display:flex;align-items:center"><img src="../../assets/logo-raspberry.png"><span class="n">${B.name}</span></div>
<div style="font:600 18px Figtree;letter-spacing:.22em;text-transform:uppercase;opacity:.6">Brand guide · ${new Date().getFullYear()}</div></div>
<div class="g">${files.map(f => `<img src="${f}">`).join('')}<div class="s"><b>Made with love,<br>packed with care.</b><p>${B.story}</p></div></div>
<script>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>0))]).then(()=>document.body.dataset.ready=1)</script></body></html>`;
const C = B.colors, N = B.colorNames;
const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${B.name} — Brand guide</title>${FONT}<style>*{margin:0;box-sizing:border-box}body{background:#FFFAEB;color:#4A0614;font-family:Figtree,sans-serif;line-height:1.55}
.w{max-width:1180px;margin:0 auto;padding:56px 24px}h1{font:600 clamp(40px,7vw,84px)/1 Fraunces,serif;color:#A3122B;letter-spacing:-.02em}
.k{font:700 13px/1 Figtree;letter-spacing:.22em;text-transform:uppercase;opacity:.6;margin:52px 0 16px}.story{font-size:19px;max-width:780px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:18px}figure img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:14px;display:block}
figcaption{font-size:14px;opacity:.7;margin-top:8px}.pal{display:flex;flex-wrap:wrap;gap:12px}.pal div{width:170px;height:120px;border-radius:12px;padding:14px;font-size:13px;display:flex;flex-direction:column;justify-content:flex-end}
.pk{display:flex;flex-wrap:wrap;gap:12px}.pk a{display:block;padding:14px;border-radius:12px;background:#0000000d}.pk img{height:90px;display:block}</style></head>
<body><div class="w"><img src="../../assets/logo-raspberry.png" alt="${B.name} logo" style="width:180px;display:block;margin-bottom:22px"><h1>${B.name}</h1>
<p style="font-size:20px;margin-top:12px;opacity:.75">${B.tagline}</p>
<div class="k">The idea behind the logo</div><div class="story">${B.story}</div>
<div class="k">Colours</div><div class="pal">${Object.keys(C).map(k => `<div style="background:${C[k]};color:${['primary','dark'].includes(k) ? '#FFFAEB' : '#4A0614'};${k === 'light' ? 'outline:1px solid #0002' : ''}"><b>${N[k]}</b>${C[k]}</div>`).join('')}</div>
<div class="k">Fonts</div><p>Fraunces for headlines and the wordmark. Figtree for everything else.</p>
<div class="k">The brand in real life</div><div class="g">${files.map(f => `<figure><a href="${f}"><img src="${f}" alt="${label(f)}" loading="lazy"></a><figcaption>${label(f)}</figcaption></figure>`).join('')}</div>
<div class="k">Logo files</div><div class="pk">${['mark-primary','mark-dark','mark-white','lockup-horizontal','lockup-stacked'].map(n => `<a href="logo/${n}.png" style="${n.includes('white') ? 'background:#4A0614' : ''}"><img src="logo/${n}.png" alt="${n}"></a>`).join('')}</div>
<div class="k">Board</div><img src="board.png" alt="Brand board" style="width:100%;border-radius:14px"></div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: bw, height: bh }, deviceScaleFactor: 1.5 });
  fs.writeFileSync(path.join(out, '_board.html'), board); await p.goto('file://' + path.join(out, '_board.html'));
  await p.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 30000 }).catch(() => {});
  await p.screenshot({ path: path.join(out, 'board.png') }); fs.unlinkSync(path.join(out, '_board.html'));
  fs.writeFileSync(path.join(out, 'index.html'), page.replace(/\.\.\/\.\.\/assets\/logo-raspberry\.png/g, 'logo/logo-original.png')); await b.close(); console.log('board + page');
})();
