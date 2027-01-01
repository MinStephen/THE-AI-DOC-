// usage: node snap.cjs <html> <out.png> [width] [scale]  — full-page screenshot of a local HTML file
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [html, out, w = '1340', sc = '1'] = process.argv.slice(2);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: +w, height: 800 }, deviceScaleFactor: +sc });
  pg.on('pageerror', (e) => console.log('err:', e.message));
  await pg.goto('file://' + path.resolve(html)); await pg.waitForTimeout(400);
  await pg.screenshot({ path: out, fullPage: true }); await b.close();
})();
