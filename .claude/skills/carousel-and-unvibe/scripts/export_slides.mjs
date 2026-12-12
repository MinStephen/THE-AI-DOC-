// Render every .slide in a carousel HTML file to a 1080x1350 PNG with Playwright,
// and report text that sits closer than 60px to an edge (4px tolerance for glyph overhang).
// Usage: node export_slides.mjs <carousel.html> <outdir>
// Files are named 01-<data-name>.png, 02-... in posting order.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = await import('playwright')); }

const [, , file, outdir = 'carousel-png'] = process.argv;
if (!file) { console.error('usage: node export_slides.mjs <carousel.html> <outdir>'); process.exit(1); }
fs.mkdirSync(outdir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1600 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.resolve(file)).href, { waitUntil: 'networkidle' }).catch(() => {});
await page.evaluate(() => document.fonts.ready);

// Show slides at full size: drop the preview scale.
await page.addStyleTag({ content: '.cell{width:1080px!important;height:1350px!important}.cell .slide{transform:none!important}' });

const slides = await page.$$('.slide');
const warnings = [];
for (let i = 0; i < slides.length; i++) {
  const s = slides[i];
  const name = await s.evaluate(el => el.dataset.name || 'slide');
  const fname = `${String(i + 1).padStart(2, '0')}-${name}.png`;
  await s.screenshot({ path: path.join(outdir, fname) });
  const close = await s.evaluate(el => {
    const box = el.getBoundingClientRect(); const bad = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const t = walker.currentNode; if (!t.textContent.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(t); const b = r.getBoundingClientRect();
      const m = Math.min(b.left - box.left, b.top - box.top, box.right - b.right, box.bottom - b.bottom);
      if (m < 56) bad.push(`"${t.textContent.trim().slice(0, 30)}" ${Math.round(m)}px from edge`);
    }
    return bad;
  });
  if (close.length) warnings.push(`${fname}: ${close.join('; ')}`);
  console.log('wrote', path.join(outdir, fname));
}
await browser.close();
if (warnings.length) { console.log('\nSafe-margin warnings (<60px):'); warnings.forEach(w => console.log(' -', w)); }
else console.log('\nAll text sits at least 60px inside the edges.');
