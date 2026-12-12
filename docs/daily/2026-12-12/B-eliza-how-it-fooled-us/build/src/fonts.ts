// Load the bundled OFL fonts (from @fontsource) before the first frame renders.
import {continueRender, delayRender, staticFile} from 'remotion';

const FACES: [string, string, string][] = [
  ['Playfair Display', 'fonts/playfair-display-latin-400-normal.woff2', '400'],
  ['Playfair Display', 'fonts/playfair-display-latin-700-normal.woff2', '700'],
  ['Playfair Display', 'fonts/playfair-display-latin-900-normal.woff2', '900'],
  ['Libre Baskerville', 'fonts/libre-baskerville-latin-400-normal.woff2', '400'],
  ['Libre Baskerville', 'fonts/libre-baskerville-latin-700-normal.woff2', '700'],
  ['Special Elite', 'fonts/special-elite-latin-400-normal.woff2', '400'],
  ['Archivo Black', 'fonts/archivo-black-latin-400-normal.woff2', '400'],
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
