import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import fs from 'fs';
const serveUrl = await bundle({entryPoint: './src/index.ts'});
let browser = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium'});
const composition = await selectComposition({serveUrl, id: 'Gate', puppeteerInstance: browser});
fs.mkdirSync('all', {recursive: true});
for (let f = 0; f < composition.durationInFrames; f++) {
  const out = `all/${String(f).padStart(5, '0')}.jpg`;
  if (fs.existsSync(out)) continue;
  await renderStill({composition, serveUrl, frame: f, output: out, imageFormat: 'jpeg', jpegQuality: 94, puppeteerInstance: browser, browserExecutable: '/opt/pw-browsers/chromium'});
  if (f % 300 === 299) { await browser.close({silent: true}); browser = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium'}); console.log('at', f); }
}
await browser.close({silent: true});
console.log('done', composition.durationInFrames);
