// Render one clean 4K (2160x3840) still per section, at the moment it is fully settled (hold point).
// Everything vector/type is re-drawn at 2x, not upscaled from the 1080p video.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const BROWSER = process.env.BROWSER || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const SECTIONS = [
  ['01-hook', 0.7], ['02-swap-options', 0.75], ['03-founder', 0.8], ['04-new-chapter', 0.8], ['05-crypto-to-cash', 0.75],
  ['06-crypto-to-airtime', 0.75], ['07-crypto-to-crypto', 0.75], ['08-how-it-works', 0.85], ['09-no-kyc', 0.4],
  ['10-payment-received', 0.8], ['11-swap-with-bread', 0.85], ['12-end-card', 0.8], ['13-credit', 0.65],
];
const out = path.resolve(process.argv[2] || 'deliverables/sections-4k');
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'BreadAd', inputProps: {}, browserExecutable: BROWSER});
const {CUTS} = await import(path.resolve('scripts/cuts.json.mjs'));
for (let i = 0; i < SECTIONS.length; i++) {
  const [name, at] = SECTIONS[i];
  const [a, b] = CUTS[i];
  const frame = Math.round(a + (b - a) * at);
  const file = path.join(out, `${name}.png`);
  await renderStill({serveUrl, composition, frame, output: file, scale: 2, imageFormat: 'png', browserExecutable: BROWSER, chromiumOptions: {gl: 'swangle'}});
  console.log('4K', name, 'frame', frame);
}
