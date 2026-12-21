// Cuts each carousel strip into 1080x1350 PNG slides: node render.js [name ...]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const here = __dirname, outRoot = path.join(here, '..');
const names = process.argv.slice(2).length ? process.argv.slice(2)
  : fs.readdirSync(here).filter(f => f.endsWith('.html')).map(f => f.replace('.html', ''));
(async () => {
  const b = await chromium.launch();
  for (const name of names) {
    const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
    await p.goto('file://' + path.join(here, name + '.html'));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(600);
    const n = await p.$eval('.strip', e => +e.dataset.n);
    await p.setViewportSize({ width: 1080 * n, height: 1350 });
    await p.waitForTimeout(300);
    const dir = path.join(outRoot, name); fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i < n; i++)
      await p.screenshot({ path: path.join(dir, String(i + 1).padStart(2, '0') + '.png'), clip: { x: i * 1080, y: 0, width: 1080, height: 1350 } });
    console.log(name, n, 'slides');
    await p.close();
  }
  await b.close();
})();
