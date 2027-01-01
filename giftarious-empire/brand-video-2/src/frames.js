// node frames.js <outdir> <from_s> <to_s> [fps] [credit] [end]  -> JPEG frames of video.html
// node frames.js --stills <outdir> t1,t2,...  [credit]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const a = process.argv.slice(2);
const stills = a[0] === '--stills'; if (stills) a.shift();
const [dir, A1, A2, A3, A4, A5] = a;
(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  const credit = stills ? (A2 || '') : (A4 || ''); const end = stills ? (A3 || '61.5') : (A5 || '61.5');
  await p.goto('file://' + path.join(__dirname, 'video.html') + `?credit=${encodeURIComponent(credit)}&end=${end}`);
  await p.evaluate(() => window.ready); await p.waitForTimeout(500); const bad = await p.evaluate(() => window.bad); if (bad) console.log('MISSING', bad);
  const times = stills ? A1.split(',').map(Number) : null;
  const fps = +(A3 || 60), f0 = stills ? 0 : Math.round(+A1 * fps), f1 = stills ? times.length : Math.round(+A2 * fps);
  for (let f = f0; f < f1; f++) {
    const t = stills ? times[f] : f / fps;
    await p.evaluate(t => window.seek(t), t);
    await p.screenshot({ path: path.join(dir, stills ? `t${t.toFixed(2)}.jpg` : `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 96 });
    if (!stills && f % 300 === 0) console.log(dir, 'frame', f);
  }
  await b.close();
})();
