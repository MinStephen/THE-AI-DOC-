const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const out = {};
  for (const f of fs.readdirSync(path.join(__dirname, '../html')).sort()) {
    await p.goto('file://' + path.join(__dirname, '../html', f)); await p.evaluate(() => document.fonts.ready);
    out[f.slice(0, 3)] = await p.evaluate(() => {
      const r = (el) => { const b = el.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(Math.round); };
      const q = (s) => [...document.querySelectorAll(s)].map(r);
      return { vis: q('.vis'), big: q('.big'), lab: q('.lab'), h2: q('h2,h1'), em: q('h2 em,h1 em'), sup: q('.sup'), arrow: q('.foot .a'), src: q('.foot .src'),
        mark: q('.mark'), rct: q('.rc'), tot: q('.rc .t span:last-child'), book: q('.book'), pg: q('.pg'), ph: q('.ph'), img: q('.vis img') };
    });
  }
  fs.writeFileSync(path.join(__dirname, 'rects.json'), JSON.stringify(out));
  for (const k in out) console.log(k, JSON.stringify(out[k]).replace(/"(\w+)":\[\]/g, '').replace(/,+/g, ','));
  await b.close();
})();
