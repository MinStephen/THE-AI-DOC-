#!/usr/bin/env node
/*
 * Witty Clicks — mark preview
 *
 *   node preview_mark.js <mark.svg> <out.png> [primaryHex] [darkHex] [lightHex]
 *
 * Renders the mark large, medium and tiny (512 / 128 / 48 / 24 / 16 px) on a
 * light and a dark background in one image, so you can judge it the way a
 * designer does: does it still read as the idea at favicon size, is the
 * negative space open enough, is it optically centred?
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const [src, out, pri = '#111111', dark = '#111111', light = '#F5F3EE'] = process.argv.slice(2);
if (!src || !out) { console.log('usage: node preview_mark.js <mark.svg> <out.png> [primary] [dark] [light]'); process.exit(1); }
const svg = fs.readFileSync(path.resolve(src), 'utf8');
const VB = ((svg.match(/viewBox\s*=\s*"([^"]+)"/) || [])[1] || '0 0 100 100');
const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const m = (w, c) => `<svg viewBox="${VB}" width="${w}" style="color:${c};height:auto;display:block" fill="${c}">${inner}</svg>`;
const row = (bg, c) => `<div style="background:${bg};display:flex;align-items:center;gap:56px;padding:56px">
  <div style="width:520px;display:flex;justify-content:center;outline:1px dashed ${c}33">${m(512, c)}</div>
  ${[128, 48, 24, 16].map(s => `<div style="display:flex;flex-direction:column;align-items:center;gap:12px">${m(s, c)}<span style="font:12px monospace;color:${c};opacity:.6">${s}px</span></div>`).join('')}
</div>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
  await p.setContent(`<body style="margin:0">${row(light, pri)}${row(dark, light)}</body>`);
  const h = await p.evaluate(() => document.body.scrollHeight);
  await p.setViewportSize({ width: 1200, height: h });
  await p.screenshot({ path: out });
  await b.close();
  console.log('✓', out);
})();
