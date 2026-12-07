// Map geometry for the film, from Natural Earth via world-atlas (public domain).
// Writes src/geo.json: Africa outline (+ Madagascar) for the strings-to-Africa morph and the logo,
// an evenly resampled outline for the morph, and Nigeria with Calabar for the impact scene.
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const topo = require('topojson-client');
const world = require('world-atlas/countries-50m.json');

const AFRICA = new Set(['012','024','204','072','854','108','132','120','140','148','174','178','180','384','262','818','226','232','748','231','266','270','288','324','624','404','426','430','434','454','466','478','504','508','516','562','566','646','686','694','706','710','728','729','834','768','788','800','732','894','716']);
const G = world.objects.countries.geometries;
const pick = (f) => topo.merge(world, G.filter(f));
const biggest = (mp) => mp.coordinates.map((p) => p[0]).sort((a, b) => b.length - a.length)[0];

const rdp = (pts, eps) => {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1];
  let dmax = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i]; const L = Math.hypot(bx - ax, by - ay) || 1e-9;
    const d = Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / L;
    if (d > dmax) { dmax = d; idx = i; }
  }
  if (dmax <= eps) return [pts[0], pts[pts.length - 1]];
  return rdp(pts.slice(0, idx + 1), eps).slice(0, -1).concat(rdp(pts.slice(idx), eps));
};
const ring = (P, eps) => {
  let far = 0, fd = 0; P.forEach(([x, y], i) => { const d = Math.hypot(x - P[0][0], y - P[0][1]); if (d > fd) { fd = d; far = i; } });
  return rdp(P.slice(0, far + 1), eps).slice(0, -1).concat(rdp(P.slice(far), eps));
};
const d = (pts) => 'M' + pts.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L') + 'Z';
// resample a closed ring to n points evenly spaced by arc length
const resample = (P, n) => {
  const pts = P.concat([P[0]]); const seg = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
  const out = []; let i = 0, acc = 0;
  for (let k = 0; k < n; k++) {
    const target = (k / n) * tot;
    while (acc + seg[i] < target) { acc += seg[i]; i++; }
    const u = (target - acc) / (seg[i] || 1);
    out.push([+(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u).toFixed(1), +(pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u).toFixed(1)]);
  }
  return out;
};

// ---------------- Africa (+ Madagascar), equirectangular with cos(2 deg), fitted to a 1000 box
const k = Math.cos((2 * Math.PI) / 180);
const proj = ([lon, lat]) => [lon * k, -lat];
const main = biggest(pick((g) => AFRICA.has(g.id) || ['Somaliland', 'W. Sahara', 'S. Sudan'].includes(g.properties.name))).map(proj);
const mada = biggest(pick((g) => g.id === '450')).map(proj);
const all = main.concat(mada);
const x0 = Math.min(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1]));
const x1 = Math.max(...all.map((p) => p[0])), y1 = Math.max(...all.map((p) => p[1]));
const s = 1000 / Math.max(x1 - x0, y1 - y0);
const fit = (P) => P.map(([x, y]) => [(x - x0) * s, (y - y0) * s]);
const A = ring(fit(main), 2.5), M = ring(fit(mada), 2.5);

// ---------------- Nigeria, fitted to a 1000-wide box, plus Calabar (8.33 E, 4.95 N)
const ng = biggest(pick((g) => g.id === '566')).map(proj);
const nx0 = Math.min(...ng.map((p) => p[0])), ny0 = Math.min(...ng.map((p) => p[1]));
const nx1 = Math.max(...ng.map((p) => p[0])), ny1 = Math.max(...ng.map((p) => p[1]));
const ns = 1000 / (nx1 - nx0);
const nfit = ([x, y]) => [+((x - nx0) * ns).toFixed(1), +((y - ny0) * ns).toFixed(1)];
const N = ring(ng.map(nfit), 1.2);
const calabar = nfit(proj([8.33, 4.95]));

const out = {
  africa: {w: +((x1 - x0) * s).toFixed(1), h: +((y1 - y0) * s).toFixed(1), d: d(A), mada: d(M), pts: resample(A, 600)},
  nigeria: {w: 1000, h: +((ny1 - ny0) * ns).toFixed(1), d: d(N), calabar},
  source: 'Natural Earth 1:50m via world-atlas 2.0.2 (public domain)',
};
fs.writeFileSync(new URL('../src/geo.json', import.meta.url), JSON.stringify(out));
console.log('africa', out.africa.w, out.africa.h, A.length, 'pts | nigeria', out.nigeria.h, N.length, 'calabar', calabar);
