// Render chosen seconds as stills (silent composition) and time each one. Usage: node scripts/stills.mjs 1.5,9,16 [tag]
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const B = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const secs = (process.argv[2] || '3').split(',').map(Number); const tag = process.argv[3] || 's';
const out = path.resolve('out/stills'); fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable: B, chromiumOptions: {gl: 'swangle'}});
const composition = await selectComposition({serveUrl, id: 'InterLinkSilent', inputProps: {}, puppeteerInstance: browser});
for (const s of secs) {
  const frame = Math.round(s * 30); const file = path.join(out, `${tag}_${String(frame).padStart(4, '0')}.png`);
  const t0 = Date.now();
  await renderStill({serveUrl, composition, frame, output: file, puppeteerInstance: browser, scale: Number(process.env.SCALE || 1), chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 240000,
    onBrowserLog: (l) => { if (l.type === 'error') console.log('  browser:', l.text.slice(0, 300)); }});
  console.log('rendered', s, 's', file, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
await browser.close({silent: true});
