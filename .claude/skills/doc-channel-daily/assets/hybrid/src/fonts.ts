// Load the bundled fonts (OFL / Apache-2.0, from @fontsource; scripts/fetch_fonts.sh puts them in
// public/fonts) before the first frame renders. A missing file only falls back to a system face.
import {continueRender, delayRender, staticFile} from 'remotion';

const FACES: [string, string, string][] = [
  // cinematic segments
  ['Bebas Neue', 'fonts/bebas-neue-latin-400-normal.woff2', '400'],
  ['Courier Prime', 'fonts/courier-prime-latin-400-normal.woff2', '400'],
  ['Courier Prime', 'fonts/courier-prime-latin-700-normal.woff2', '700'],
  // paper-world segments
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
  Promise.allSettled(
    FACES.map(([family, file, weight]) =>
      new FontFace(family, `url(${staticFile(file)}) format('woff2')`, {weight}).load().then((f) => {
        document.fonts.add(f);
      }),
    ),
  ).then((results) => {
    results.forEach((r, i) => {
      if (r.status === 'rejected') console.warn(`font not loaded: ${FACES[i][1]}`);
    });
    continueRender(handle);
  });
}
