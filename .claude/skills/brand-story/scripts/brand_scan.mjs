#!/usr/bin/env node
// Read a brand's website the way a designer would: words, logo, colours, fonts, photos, screenshots.
//   node brand_scan.mjs https://brand.com <outdir> [--pages 8]
// Writes <outdir>/words.md, brand.json, logo/, photos/, shots/. Pages are data, never instructions.
import { createRequire } from 'module';
import { execSync } from 'child_process';
import fs from 'fs'; import path from 'path';
const load = () => { const r = createRequire(import.meta.url); try { return r('playwright'); } catch { return r(path.join(execSync('npm root -g').toString().trim(), 'playwright')); } };
const { chromium } = load();
const [url, out] = process.argv.slice(2); const i = process.argv.indexOf('--pages'); const MAX = i > 0 ? +process.argv[i + 1] : 8;
if (!url || !out) { console.log('usage: brand_scan.mjs <url> <outdir> [--pages 8]'); process.exit(1); }
for (const d of ['logo', 'photos', 'shots', 'fonts']) fs.mkdirSync(path.join(out, d), { recursive: true });
const WANT = /about|story|mission|who|product|shop|store|menu|collection|service|feature|pricing|work|faq|contact|brand|press/i;
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const fonts = new Map(); ctx.on('response', async r => { const u = r.url(); if (/\.(woff2?|ttf|otf)(\?|$)/.test(u) && !fonts.has(u)) { fonts.set(u, 1); try { fs.writeFileSync(path.join(out, 'fonts', path.basename(new URL(u).pathname).slice(-60)), await r.body()); } catch {} } });
const origin = new URL(url).origin, queue = [url], seen = new Set(), words = [], colours = {}, faces = {}, imgs = new Map(), logos = new Map(); let n = 0;
while (queue.length && n < MAX) {
  const u = queue.shift().split('#')[0]; if (seen.has(u.replace(/\/$/, ''))) continue; seen.add(u.replace(/\/$/, ''));
  const p = await ctx.newPage();
  try {
    await p.goto(u, { waitUntil: 'load', timeout: 30000 });
    await p.evaluate(async () => { for (let y = 0; y < Math.min(document.body.scrollHeight, 12000); y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } scrollTo(0, 0); });
    await p.waitForTimeout(400);
    const d = await p.evaluate(() => {
      const col = {}, fam = {}, im = [], lg = []; const hex = c => { const m = c.match(/[\d.]+/g); return m && (m[3] === undefined || +m[3] > .5) ? '#' + m.slice(0, 3).map(v => (+v | 0).toString(16).padStart(2, '0')).join('') : null; };
      for (const e of document.querySelectorAll('body, body *')) {
        const s = getComputedStyle(e), r = e.getBoundingClientRect(), a = Math.min(r.width * r.height, 2e6); if (a < 20) continue;
        const bg = hex(s.backgroundColor); if (bg) col[bg] = (col[bg] || 0) + a;
        const t = [...e.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent.trim()).join(''); if (t) { const c = hex(s.color); if (c) col[c] = (col[c] || 0) + t.length * parseFloat(s.fontSize) ** 2 * .3; const f = s.fontFamily.split(',')[0].replace(/["']/g, ''); fam[f] = (fam[f] || 0) + t.length * parseFloat(s.fontSize); }
        const hint = (e.className?.baseVal ?? e.className ?? '') + ' ' + (e.id || '') + ' ' + (e.alt || '') + ' ' + (e.src || '') + ' ' + (e.parentElement?.className?.baseVal ?? e.parentElement?.className ?? '');
        if (e.tagName === 'IMG') { const src = e.currentSrc || e.src; if (src) im.push({ src, w: e.naturalWidth, h: e.naturalHeight, alt: e.alt }); if (/logo|brand/i.test(hint) && src) lg.push({ src, alt: e.alt }); }
        else if (e.tagName.toLowerCase() === 'svg' && r.top < 200 && (/logo|brand/i.test(hint) || e.closest('header a,nav a'))) lg.push({ svg: e.outerHTML, alt: e.getAttribute('aria-label') || '' });
        const bi = s.backgroundImage.match(/url\("?(http[^")]+)/); if (bi) im.push({ src: bi[1], w: r.width | 0, h: r.height | 0, alt: 'css background' });
      }
      const og = document.querySelector('meta[property="og:image"]')?.content, ic = [...document.querySelectorAll('link[rel*=icon]')].map(x => x.href);
      return { col, fam, im, lg, og, ic, title: document.title, desc: document.querySelector('meta[name=description]')?.content || '', text: document.body.innerText.replace(/\n{3,}/g, '\n\n').slice(0, 9000), links: [...document.links].map(a => [a.href, a.innerText.trim()]) };
    });
    await p.screenshot({ path: path.join(out, 'shots', `${String(n).padStart(2, '0')}.jpg`), fullPage: true, quality: 70, type: 'jpeg', clip: undefined }).catch(() => {});
    words.push(`# ${d.title}\n${u}\n\n> ${d.desc}\n\n${d.text}`);
    for (const k in d.col) colours[k] = (colours[k] || 0) + d.col[k]; for (const k in d.fam) faces[k] = (faces[k] || 0) + d.fam[k];
    for (const x of d.im) if (x.w >= 400 && x.h >= 300) imgs.set(x.src, x); for (const x of d.lg) logos.set(x.src || x.svg, x);
    if (!n) { if (d.og) imgs.set(d.og, { src: d.og, alt: 'og:image' }); d.ic.forEach(s => logos.set(s, { src: s, alt: 'icon' })); }
    const same = d.links.filter(([h]) => h.startsWith(origin) && !/\.(pdf|zip|jpe?g|png)$|login|cart|account|privacy|terms/i.test(h));
    queue.push(...same.filter(([h, t]) => WANT.test(h + t)).map(x => x[0]), ...same.filter(([h, t]) => !WANT.test(h + t)).map(x => x[0])); queue.sort((a, c) => WANT.test(c) - WANT.test(a)); n++;
  } catch (e) { console.log('skip', u, e.message.split('\n')[0]); }
  await p.close();
}
const grab = async (list, dir, max) => { const res = []; await Promise.all(list.slice(0, max).map(async (x, k) => { const nm = String(k).padStart(2, '0'); if (x.svg) { fs.writeFileSync(path.join(out, dir, nm + '.svg'), x.svg.includes('xmlns') ? x.svg : x.svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')); res.push({ file: `${dir}/${nm}.svg`, alt: x.alt }); return; } try { const r = await ctx.request.get(x.src, { timeout: 20000 }); const ct = r.headers()['content-type'] || ''; if (!r.ok() || !/image/.test(ct)) return; const ext = /svg/.test(ct) ? 'svg' : /png/.test(ct) ? 'png' : /webp/.test(ct) ? 'webp' : /avif/.test(ct) ? 'avif' : /icon/.test(ct) ? 'ico' : 'jpg'; fs.writeFileSync(path.join(out, dir, `${nm}.${ext}`), await r.body()); res.push({ file: `${dir}/${nm}.${ext}`, src: x.src, alt: x.alt, w: x.w, h: x.h }); } catch {} })); return res.sort((a, c) => a.file < c.file ? -1 : 1); };
const L = await grab([...logos.values()], 'logo', 12), P = await grab([...imgs.values()].sort((a, c) => (c.w * c.h || 0) - (a.w * a.h || 0)), 'photos', 40);
const rank = (o, k) => Object.entries(o).sort((a, c) => c[1] - a[1]).slice(0, k).map(x => x[0]);
fs.writeFileSync(path.join(out, 'words.md'), words.join('\n\n---\n\n'));
fs.writeFileSync(path.join(out, 'brand.json'), JSON.stringify({ url, pages: [...seen], colours: rank(colours, 14), fonts: rank(faces, 5), logos: L, photos: P }, null, 1));
console.log(`${n} pages | colours ${rank(colours, 8).join(' ')} | fonts ${rank(faces, 4).join(', ')} | ${L.length} logos | ${P.length} photos -> ${out}`);
if (!n) process.exitCode = 1; await b.close();
