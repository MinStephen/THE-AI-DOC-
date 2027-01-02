#!/usr/bin/env node
// Usage: node check_page.js <file-or-url> [output-folder]
// Saves screenshots and prints likely design problems. Exit 1 only if the page could not be checked.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
let chromium;
try { ({ chromium } = require('playwright')); }
catch { console.error('Playwright is missing. Install it with: npm i -D playwright && npx playwright install chromium'); process.exit(1); }
const [target, out = 'design-check'] = process.argv.slice(2);
if (!target) { console.error('Usage: node check_page.js <file-or-url> [output-folder]'); process.exit(1); }
const url = /^https?:/.test(target) ? target : pathToFileURL(path.resolve(target)).href;
fs.mkdirSync(out, { recursive: true });

function inspect(mobile) {
  const flags = [], seen = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const all = [...document.body.querySelectorAll('*')].filter(seen).slice(0, 5000);
  const txt = e => (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 50);
  const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const add = (m, els = []) => flags.push(m + (els.length ? ' e.g. ' + els.slice(0, 3).map(e => `"${txt(e) || e.tagName.toLowerCase()}"`).join(', ') : ''));
  const W = mobile ? 390 : document.documentElement.clientWidth;
  if (mobile && !document.querySelector('meta[name=viewport]')) add('No viewport tag, so phones show a shrunken computer page.');
  else if (document.documentElement.scrollWidth > W + 1) {
    const clipped = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return true; };
    add(`Page scrolls sideways (${document.documentElement.scrollWidth}px wide on a ${W}px screen).`, all.filter(e => e.getBoundingClientRect().right > W + 1 && !clipped(e)));
  }
  const small = all.filter(e => own(e) && parseFloat(getComputedStyle(e).fontSize) < 12);
  if (small.length) add(`${small.length} pieces of text under 12px.`, small);
  const ctl = all.filter(e => e.matches('a,button,input,select,textarea,[role=button]'));
  if (mobile) {
    const inline = e => e.tagName === 'A' && getComputedStyle(e).display === 'inline' && e.closest('p,li');
    const t = ctl.filter(e => !inline(e) && !e.matches('input[type=checkbox],input[type=radio],input[type=hidden]') && e.getBoundingClientRect().height < 40);
    if (t.length) add(`${t.length} tap targets shorter than 40px (aim for 44px).`, t);
    const z = ctl.filter(e => e.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]),select,textarea') && parseFloat(getComputedStyle(e).fontSize) < 16);
    if (z.length) add(`${z.length} form fields under 16px, so iPhones will zoom in.`);
    return flags;
  }
  const h1 = document.querySelectorAll('h1').length;
  if (h1 !== 1) add(`${h1} main headings (h1). Use one.`);
  // contrast, flat backgrounds only
  const rgb = c => { const m = c.match(/^rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).map(Number); return v.length < 4 ? [...v, 1] : v; };
  const lum = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const bgOf = e => { for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage !== 'none' || (p !== e && s.position !== 'static' && p.querySelector(':scope > img, :scope > video, :scope > canvas, :scope > picture'))) return null; const c = rgb(s.backgroundColor); if (!c) return null; if (c[3] === 1) return c; if (c[3] > 0) return null; } return [255, 255, 255, 1]; };
  const low = all.filter(e => { if (!own(e)) return false; const s = getComputedStyle(e), c = rgb(s.color), b = bgOf(e); if (!c || !b || c[3] < 1) return false; const a = lum(c), d = lum(b), r = (Math.max(a, d) + .05) / (Math.min(a, d) + .05), z = parseFloat(s.fontSize); return r < (z >= 24 || (z >= 18.66 && s.fontWeight >= 700) ? 3 : 4.5); });
  if (low.length) add(`${low.length} pieces of text with weak contrast.`, low);
  const grad = all.filter(e => getComputedStyle(e).webkitBackgroundClip === 'text' && getComputedStyle(e).backgroundImage !== 'none');
  if (grad.length) add('Gradient text.', grad);
  const hue = (r, g, b) => { const M = Math.max(r, g, b), d = M - Math.min(r, g, b); if (d < 60) return -1; const h = M === r ? (g - b) / d : M === g ? 2 + (b - r) / d : 4 + (r - g) / d; return (h * 60 + 360) % 360; };
  const pur = all.filter(e => { const i = getComputedStyle(e).backgroundImage; return i.includes('gradient') && (i.match(/rgba?\([^)]+\)/g) || []).some(c => { const h = hue(...rgb(c)); return h >= 245 && h <= 295; }); });
  if (pur.length) add('Purple or indigo gradient.', pur);
  const em = all.filter(e => own(e) && /\p{Extended_Pictographic}/u.test([...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/[©®™↗↔↩↪]/g, '')));
  if (em.length) add(`${em.length} emoji used in the interface.`, em);
  const eye = all.filter(e => { if (!own(e)) return false; const s = getComputedStyle(e), t = txt(e); return parseFloat(s.fontSize) <= 14 && t.length > 3 && (s.textTransform === 'uppercase' || (t === t.toUpperCase() && /[A-Z]{3}/.test(t))) && parseFloat(s.letterSpacing) > .4; });
  if (eye.length > 3) add(`${eye.length} small spaced capital labels.`, eye);
  const words = (document.body.innerText.match(/\b(seamless(ly)?|elevate|unlock|empower(ing)?|effortless(ly)?|next-level|cutting-edge|game-chang(er|ing)|revolutioni[sz]\w*|supercharge|unleash|streamline|get started|learn more|trusted by)\b/gi) || []).map(w => w.toLowerCase());
  if (words.length) add('Tired words: ' + [...new Set(words)].join(', ') + '.');
  const box = all.filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 120 && r.height > 80 && s.borderRadius !== '0px'; }), count = (a, f) => a.reduce((m, e) => (m[f(e)] = (m[f(e)] || 0) + 1, m), {});
  const top = Object.entries(count(box, e => getComputedStyle(e).borderRadius)).sort((a, b) => b[1] - a[1])[0];
  if (top && box.length >= 8 && top[1] / box.length > .85) add(`${top[1]} of ${box.length} boxes share the same ${top[0]} corner.`);
  const sh = all.filter(e => e.getBoundingClientRect().height > 80 && /\d+px \d+px [1-9]\d*px/.test(getComputedStyle(e).boxShadow));
  if (sh.length > 8) add(`${sh.length} large boxes have a soft shadow. Save it for what should lift.`);
  const tr = all.filter(e => { const s = getComputedStyle(e); return s.transitionProperty === 'all' && parseFloat(s.transitionDuration) > 0; });
  if (tr.length) add(`${tr.length} elements use "transition: all".`, tr);
  const heads = [...document.querySelectorAll('h1,h2')].filter(seen), cen = heads.filter(e => getComputedStyle(e).textAlign === 'center');
  if (heads.length >= 5 && cen.length === heads.length) add('Every main heading is centred. Vary the layout.');
  const hid = all.filter(e => { const r = e.getBoundingClientRect(); return r.height > 60 && getComputedStyle(e).opacity === '0' && txt(e); });
  if (hid.length) add(`${hid.length} blocks with text are still invisible after scrolling.`, hid);
  const noalt = [...document.images].filter(i => !i.hasAttribute('alt')).length;
  if (noalt) add(`${noalt} images without alt text.`);
  const bad = [...document.images].filter(i => i.complete && !i.naturalWidth && i.src).length;
  if (bad) add(`${bad} images failed to load.`);
  const nm = ctl.filter(e => e.matches('a,button') && !txt(e) && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.title && !e.querySelector('img[alt]:not([alt=""]),svg title'));
  if (nm.length) add(`${nm.length} icon buttons or links with no name for screen readers.`);
  const dead = [...document.querySelectorAll('a')].filter(a => seen(a) && ['#', '', null].includes(a.getAttribute('href')));
  if (dead.length) add(`${dead.length} links that go nowhere.`, dead);
  let motion = false, rm = false, unread = false;
  const walk = rs => { for (const r of rs) { if (/prefers-reduced-motion/.test(r.conditionText || '')) rm = true; if (r.type === 7) motion = true; if (r.cssRules) walk(r.cssRules); } };
  for (const s of document.styleSheets) { try { walk(s.cssRules); } catch { unread = true; } }
  if (motion && !rm && !unread) add('Animations exist but there is no reduced-motion version.');
  return flags;
}

(async () => {
  const browser = await chromium.launch();
  const run = async (name, opts, mobile) => {
    const ctx = await browser.newContext(opts), page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message.split('\n')[0]));
    const res = await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    if (res && res.status() >= 400) throw new Error('The page answered with error ' + res.status());
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(out, name + '-first-screen.png') });
    const vh = opts.viewport.height; let y = 0, n = 0;
    while (n < 12) {
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      if (y + vh >= h) break;
      y = Math.min(y + Math.round(vh * .85), h - vh); n++;
      await page.evaluate(v => window.scrollTo({ top: v, behavior: 'instant' }), y);
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(out, `${name}-scroll-${String(n).padStart(2, '0')}.png`) });
    }
    const flags = await page.evaluate(inspect, mobile);
    if (n === 12) flags.push('Very long page: only the first 12 screens were captured.');
    if (errors.length) flags.push('Script errors: ' + [...new Set(errors)].slice(0, 3).join(' | '));
    await ctx.close();
    return flags;
  };
  try {
    const [d, m] = await Promise.all([
      run('computer', { viewport: { width: 1440, height: 900 } }, false),
      run('phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, true)]);
    const show = (t, f) => console.log(`\n${t}\n` + (f.length ? f.map(x => '  - ' + x).join('\n') : '  nothing flagged'));
    show('COMPUTER', d); show('PHONE', m);
    console.log(`\nScreenshots: ${path.resolve(out)}\nNow open them. This list cannot judge beauty.`);
  } catch (e) { console.error('Could not check the page: ' + e.message.split('\n')[0]); process.exitCode = 1; }
  await browser.close();
})();
