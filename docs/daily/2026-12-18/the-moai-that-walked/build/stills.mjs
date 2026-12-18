import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const times = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'Hybrid', browserExecutable: '/opt/pw-browsers/chromium'});
for (const t of times) {
  const f = Math.min(composition.durationInFrames - 1, Math.round(t * 30));
  await renderStill({composition, serveUrl, output: `out/stills/s_${t.toFixed(1).padStart(6, '0')}.png`, frame: f, scale: 0.4, browserExecutable: '/opt/pw-browsers/chromium'});
  process.stdout.write(t + ' ');
}
