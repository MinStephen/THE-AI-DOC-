const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const f of fs.readdirSync(path.join(__dirname, '../html')).sort()) {
    await p.goto('file://' + path.join(__dirname, '../html', f)); await p.evaluate(() => document.fonts.ready);
    const o = await p.evaluate(() => {
      const lines = (el) => { const r = document.createRange(); r.selectNodeContents(el); const m = {};
        for (const b of r.getClientRects()) { const k = Math.round(b.y); m[k] = m[k] ? [Math.min(m[k][0], b.x), Math.max(m[k][1], b.x + b.width), b.height] : [b.x, b.x + b.width, b.height]; }
        return Object.entries(m).map(([y, v]) => [Math.round(v[0]), +y, Math.round(v[1]), Math.round(v[2])]); };
      const g = (s) => [...document.querySelectorAll(s)].map(lines);
      return { h: g('h1,h2')[0], sup: g('.txt .sup')[0], big: g('.big')[0], lab: g('.lab')[0] };
    });
    console.log(f.slice(0, 3), JSON.stringify(o));
  }
  await b.close();
})();
