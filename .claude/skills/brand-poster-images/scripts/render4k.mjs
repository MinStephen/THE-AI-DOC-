// Render brand images at true 4K from a Remotion project (vector/type re-drawn at `scale`, never upscaled).
// Usage (from the Remotion project root):
//   node render4k.mjs <CompositionId> <sections.json> [outDir] [scale]
// sections.json: [{"name":"01-hook","frame":73}, ...]  (pick each section's settled HOLD frame, not an entrance)
// For <Still> compositions use frame 0. Base 1080x1920 x scale 2 = 2160x3840 (4K UHD, 9:16);
// 1080x1350 x2 = 2160x2700 (4:5 feed); 1080x1080 x2 = 2160x2160 (square); 1920x1080 x2 = 3840x2160 (16:9 UHD).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const [id, sectionsFile, outDir = 'deliverables/images-4k', scaleArg = '2'] = process.argv.slice(2);
const BROWSER = process.env.BROWSER || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const sections = JSON.parse(fs.readFileSync(sectionsFile, 'utf8'));
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id, inputProps: {}, browserExecutable: BROWSER});
for (const s of sections) {
  const output = path.join(outDir, `${s.name}.png`);
  await renderStill({serveUrl, composition, frame: s.frame ?? 0, output, scale: Number(scaleArg), imageFormat: 'png',
    browserExecutable: BROWSER, chromiumOptions: {gl: 'swangle'}});
  console.log('rendered', output);
}
