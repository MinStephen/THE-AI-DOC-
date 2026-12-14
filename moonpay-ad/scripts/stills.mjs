// Renders stills at the given seconds (comma list) into out/stills, for checking frames.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const BROWSER = process.env.BROWSER || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const secs = (process.argv[2] || '2.5,5.8').split(',').map(Number);
const out = path.resolve('out/stills');
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'MoonPayAd', inputProps: {}, browserExecutable: BROWSER});
for (const s of secs) {
  const frame = Math.round(s * 30);
  const file = path.join(out, `t${s.toFixed(2).padStart(5, '0')}.jpg`);
  await renderStill({serveUrl, composition, frame, output: file, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5, browserExecutable: BROWSER, chromiumOptions: {gl: 'swangle'}});
  console.log('rendered', file);
}
