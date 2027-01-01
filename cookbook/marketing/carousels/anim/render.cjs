// Render Sibi onto the carousel slides.  NODE_PATH=/opt/node-tools/node_modules node anim/render.cjs <mode> [names] [opts]
//   contact  : frames every --every s (default .5) -> <scratch>/<name>_NN.jpg (then sheet.py tiles them)
//   at       : one frame per name at --t seconds -> <out>/<name>_t.png
//   video    : 6 s seamless loop, 30 fps -> out/anim/<name>.mp4 (1080x1350, H.264 yuv420p, CRF 17)
//   stills   : the scene's `still` time at 2x -> out/anim_stills/<name>.png
// names: comma list, or omitted = all 18.  --workers N (default 3)  --out DIR
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..'), HTML = path.join(ROOT, 'html');
const argv = process.argv.slice(2), mode = argv[0];
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i > 0 ? argv[i + 1] : d; };
const all = fs.readdirSync(HTML).filter((f) => /^[AB]\d\d\.html$/.test(f)).map((f) => f.slice(0, 3)).sort();
const names = argv[1] && !argv[1].startsWith('--') ? argv[1].split(',') : all;
const FPS = 30, T = 6, workers = +opt('workers', 3), every = +opt('every', 0.5);
const GLYPHS = fs.readFileSync(path.join(__dirname, 'glyphs.json'), 'utf8');
const SRC = ['sibi.js', 'scenes.js'].map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n;\n');

async function open(browser, name, dsf = 1) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: dsf });
  const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await page.goto('file://' + path.join(HTML, name + '.html'));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
  await page.addScriptTag({ content: `window.GLYPHS=${GLYPHS};\n${SRC}` });
  await page.evaluate(([n, d]) => { SIBI_RUN.setup(n, d); SIBI_RUN.seek(0); }, [name, dsf]);
  if (errs.length) throw new Error(name + ': ' + errs.join(' | '));
  page._errs = errs; return page;
}
const seek = async (page, t) => { await page.evaluate((x) => SIBI_RUN.seek(x), t); if (page._errs.length) throw new Error(page._errs.join(' | ')); };

async function job(browser, name) {
  if (mode === 'contact') {
    const dir = opt('out', path.join(ROOT, '_contact')); fs.mkdirSync(dir, { recursive: true });
    const page = await open(browser, name);
    for (let i = 0, t = 0; t < T - 1e-6; i++, t += every) { await seek(page, t);
      await page.screenshot({ path: path.join(dir, `${name}_${String(i).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 82 }); }
    await page.close();
  } else if (mode === 'at') {
    const dir = opt('out', path.join(ROOT, '_contact')); fs.mkdirSync(dir, { recursive: true });
    const page = await open(browser, name, +opt('dsf', 1));
    for (const t of opt('t', '0').split(',').map(Number)) { await seek(page, t); await page.screenshot({ path: path.join(dir, `${name}_${t.toFixed(2)}.png`) }); }
    await page.close();
  } else if (mode === 'stills') {
    const dir = opt('out', path.join(ROOT, 'out', 'anim_stills')); fs.mkdirSync(dir, { recursive: true });
    const page = await open(browser, name, 2);
    const t = await page.evaluate(() => SIBI_RUN.scene.still || 0); await seek(page, t);
    await page.screenshot({ path: path.join(dir, name + '.png') }); await page.close();
  } else if (mode === 'video') {
    const dir = path.join(ROOT, 'out', 'anim'); fs.mkdirSync(dir, { recursive: true });
    const page = await open(browser, name);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', opt('crf', '17'), '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-tune', 'animation',
      '-g', String(FPS), '-r', String(FPS), '-movflags', '+faststart', path.join(dir, name + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((res, rej) => ff.on('close', (c) => (c ? rej(new Error('ffmpeg ' + c)) : res())));
    for (let f = 0; f < FPS * T; f++) { await seek(page, f / FPS); const buf = await page.screenshot({ type: 'png' });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await done; await page.close();
  }
  console.log('done', mode, name);
}

(async () => {
  const browser = await chromium.launch(); const q = names.slice(); let fail = 0;
  await Promise.all(Array.from({ length: Math.min(workers, q.length) }, async () => {
    while (q.length) { const n = q.shift(); try { await job(browser, n); } catch (e) { fail++; console.error('FAIL', n, e.message.slice(0, 600)); } }
  }));
  await browser.close(); if (fail) process.exit(1);
})();
