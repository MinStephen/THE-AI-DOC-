const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const p = await b.newPage({viewport: {width: 1080, height: 1920}});
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  for (const f of [1, 2, 3]) {
    await p.goto('http://127.0.0.1:4190/frame.html?f=' + f);
    await p.waitForFunction(() => document.body.dataset.ready === '1', null, {timeout: 120000});
    await p.waitForTimeout(500);
    await p.screenshot({path: `style${f}.png`});
    console.log('frame', f);
  }
  await b.close();
})();
