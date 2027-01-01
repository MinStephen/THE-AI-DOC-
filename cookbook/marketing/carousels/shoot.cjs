// Render every html/*.html slide at 2x, then make_jpgs downsamples to 1080x1350 JPEG (supersampled, crisp type).
// usage: NODE_PATH=/opt/node-tools/node_modules node shoot.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const dir = path.join(__dirname, 'html'), out = path.join(__dirname, 'png2x');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html')).sort()) {
    await page.goto('file://' + path.join(dir, f));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].every((i) => i.complete));
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(out, f.replace('.html', '.png')) });
  }
  await browser.close();
  console.log('shot', fs.readdirSync(out).length);
})();
