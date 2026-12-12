// Load the bundled OFL fonts (from @fontsource) before the first frame renders.
import {continueRender, delayRender, staticFile} from 'remotion';

const FACES: [string, string, string][] = [
  ['Bebas Neue', 'fonts/bebas-neue-latin-400-normal.woff2', '400'],
  ['Courier Prime', 'fonts/courier-prime-latin-400-normal.woff2', '400'],
  ['Courier Prime', 'fonts/courier-prime-latin-700-normal.woff2', '700'],
];

if (typeof document !== 'undefined') {
  const handle = delayRender('Loading fonts');
  Promise.all(
    FACES.map(([family, file, weight]) =>
      new FontFace(family, `url(${staticFile(file)}) format('woff2')`, {weight}).load().then((f) => {
        document.fonts.add(f);
      }),
    ),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}
