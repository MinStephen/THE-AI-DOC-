// Print the brand book HTML to PDF (A4 landscape) and a PNG preview of each page.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const html = path.resolve(process.argv[2]);
  const pdf = path.resolve(process.argv[3]);
  const prev = process.argv[4];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1123, height: 794 } });
  await p.goto('file://' + html, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: pdf, width: '297mm', height: '210mm', printBackground: true, preferCSSPageSize: true });
  if (prev) {
    const n = await p.$$eval('.page', e => e.length);
    for (let i = 0; i < n; i++) {
      const el = (await p.$$('.page'))[i];
      await el.screenshot({ path: `${prev}/page-${String(i + 1).padStart(2, '0')}.png` });
    }
  }
  await b.close();
  console.log('pdf', pdf);
})();
