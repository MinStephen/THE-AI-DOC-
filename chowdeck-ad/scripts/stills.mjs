// Renders one representative still per cut (plus contact sheet via ffmpeg afterwards).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const frames = (process.argv[2] || '73,152,270,372,459,545,632,803,962,1040,1116,1215,1307').split(',').map(Number);
const out = path.resolve('out/stills');
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'ChowdeckAd', inputProps: {}, browserExecutable: process.env.BROWSER || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'});
let i = 0;
for (const frame of frames) {
  i++;
  const file = path.join(out, `still_${String(frame).padStart(3, '0')}.png`);
  await renderStill({serveUrl, composition, frame, output: file, browserExecutable: process.env.BROWSER || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions: {gl: 'swangle'}});
  console.log('rendered', file);
}
