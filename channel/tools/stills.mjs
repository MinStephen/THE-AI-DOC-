// usage: node stills.mjs <projectDir> <compId> <outDir> t1 t2 ...   (times in seconds)
import path from 'node:path';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const [proj, comp, out, ...ts] = process.argv.slice(2);
const req = createRequire(path.join(proj, 'package.json'));
const {bundle} = req('@remotion/bundler');
const {selectComposition, renderStill} = req('@remotion/renderer');
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(proj, 'src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium';
const composition = await selectComposition({serveUrl, id: comp, browserExecutable});
for (const t of ts) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(parseFloat(t) * composition.fps));
  const output = path.join(out, `t${parseFloat(t).toFixed(2).padStart(6, '0')}.jpg`);
  await renderStill({serveUrl, composition, frame, output, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5, browserExecutable});
  console.log(output);
}
