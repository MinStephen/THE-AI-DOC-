// Builds brand/out/preview-sheet.png: each colour option as seen on a phone (banner crop) and as the small round icon.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, 'out');
const b64 = f => 'data:image/png;base64,' + fs.readFileSync(path.join(out, f)).toString('base64');
const rows = ['amber', 'coral', 'lime'].map(n => `
  <div class="row"><div class="lbl">${n.toUpperCase()}</div>
   <div class="phone"><img src="${b64(`banner-${n}-2560x1440.png`)}"></div>
   <img class="av big" src="${b64(`profile-${n}-800x800.png`)}">
   <img class="av small" src="${b64(`profile-${n}-800x800.png`)}">
  </div>`).join('');
const html = `<!DOCTYPE html><html><head><style>
 body{margin:0;background:#fff;font-family:Inter,sans-serif;padding:28px}
 h1{font-size:22px;margin:0 0 4px} p{margin:0 0 20px;color:#555;font-size:14px}
 .row{display:flex;align-items:center;gap:28px;margin-bottom:22px}
 .lbl{width:80px;font-weight:800;font-size:14px;letter-spacing:.1em}
 .phone{width:773px;height:212px;overflow:hidden;position:relative;border-radius:10px}
 .phone img{position:absolute;width:2560px;left:-507px;top:-508px;transform:scale(.5);transform-origin:507px 508px}
 .av{border-radius:50%} .big{width:160px;height:160px} .small{width:48px;height:48px}
</style></head><body><h1>Steph Dfilms — colour options</h1>
<p>Left: banner as it appears on a phone (safe area). Right: profile picture as a large and a small circle.</p>${rows}</body></html>`;
(async () => {
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
  await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, 'preview-sheet.png'), fullPage: true }); await br.close(); console.log('ok');
})();
