#!/usr/bin/env node
/*
 * Witty Clicks — brand renderer
 *
 *   node render.js <brand.json> [outDir] [--only scene1,scene2] [--scale 1|2]
 *
 * Reads a brand file (name, palette, fonts, a one-colour SVG mark) and renders
 * a clean, consistent brand reveal: logo pack, reveal slides, construction,
 * palette, typography and product mockups (bottle, tote, cap, tee, cards,
 * flyer, poster, car, helmet, cup, phone), plus a contact-sheet board and
 * an index.html that shows everything in order.
 *
 * Every slide is 1080x1350 (Instagram 4:5). See ../SKILL.md for the workflow
 * and ../references/brand-json.md for every field.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

// ---------------------------------------------------------------- args
const argv = process.argv.slice(2);
if (!argv[0] || argv[0] === '-h' || argv[0] === '--help') {
  console.log('usage: node render.js <brand.json> [outDir] [--only a,b] [--scale 1|2]');
  process.exit(argv[0] ? 0 : 1);
}
const flag = (n, d) => { const i = argv.indexOf(n); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const ONLY = (flag('--only', '') || '').split(',').filter(Boolean);
const SCALE = Number(flag('--scale', '1')) || 1;
const brandPath = path.resolve(argv[0]);
const brandDir = path.dirname(brandPath);
const B = JSON.parse(fs.readFileSync(brandPath, 'utf8'));
const OUT = path.resolve(argv[1] || path.join(brandDir, 'out'));
fs.mkdirSync(path.join(OUT, 'logo'), { recursive: true });

const W = 1080, H = 1350;

// ---------------------------------------------------------------- palette
const C = Object.assign({ primary: '#111111', secondary: '#E8E2D6', accent: '#E85D3F', dark: '#111111', light: '#F5F3EE' }, B.colors || {});
const col = (v, d) => (v == null ? d : (C[v] || v));
function rgb(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h.split('').map(x => x + x).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function lum(hex) {
  const a = rgb(hex).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// best readable ink from the palette on a given background
function ink(bg, prefer) {
  const cands = [prefer, C.light, C.dark, '#FFFFFF', '#111111'].filter(Boolean).map(v => col(v));
  for (const c of cands) if (contrast(bg, c) >= 3) return c;
  return lum(bg) > 0.4 ? '#111111' : '#FFFFFF';
}
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const P = (k) => Object.assign({}, (B.products || {})[k] || {});

// ---------------------------------------------------------------- fonts
function parseFont(s, dw) {
  const [fam, w] = String(s || '').split(':');
  return { family: fam || 'Inter', weight: Number(w) || dw };
}
const FD = parseFont((B.fonts || {}).display, 700);
const FB = parseFont((B.fonts || {}).body, 400);
const LOCAL = ['Inter', 'Inter Display', 'JetBrains Mono', 'DejaVu Sans', 'Liberation Sans', 'Liberation Serif', 'Carlito', 'Caladea'];
function fontLink() {
  const fams = {};
  for (const f of [FD, FB]) {
    if (LOCAL.includes(f.family)) continue;
    (fams[f.family] = fams[f.family] || new Set()).add(f.weight);
  }
  if (FB.family === FD.family) fams[FD.family] && fams[FD.family].add(400);
  const q = Object.entries(fams).map(([f, ws]) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@${[...ws].sort((a, b) => a - b).join(';')}`);
  return q.length ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${q.join('&')}&display=block">` : '';
}
const DISP = `'${FD.family}', 'Inter Display', Inter, sans-serif`;
const BODY = `'${FB.family}', Inter, sans-serif`;
const MONO = `'JetBrains Mono', monospace`;

// ---------------------------------------------------------------- mark
const markSrc = fs.readFileSync(path.resolve(brandDir, B.mark || 'mark.svg'), 'utf8');
const VB = ((markSrc.match(/viewBox\s*=\s*"([^"]+)"/) || [])[1] || '0 0 100 100').trim();
const [, , VW, VH] = VB.split(/[\s,]+/).map(Number);
const AR = VH / VW; // height / width
const INNER = markSrc.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// mark inside an outer SVG, fitted into the box (x,y,w,h)
const markIn = (x, y, w, h, c, extra = '') =>
  `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${VB}" overflow="visible" style="color:${c}" fill="${c}" ${extra}>${INNER}</svg>`;
// mark as an HTML element of width w
const markEl = (w, c, style = '') =>
  `<svg viewBox="${VB}" width="${w}" height="${(w * AR).toFixed(2)}" style="color:${c};display:block;${style}" fill="${c}" xmlns="http://www.w3.org/2000/svg">${INNER}</svg>`;

const WM = Object.assign({ text: B.name, case: 'none', letterSpacing: '0.02em' }, B.wordmark || {});
const wmText = (() => { const t = WM.text || B.name || ''; return WM.case === 'upper' ? t.toUpperCase() : WM.case === 'lower' ? t.toLowerCase() : t; })();
const LS = WM.letterSpacing;
const LSEM = /em$/.test(String(LS)) ? parseFloat(LS) || 0 : 0; // trailing tracking to compensate when centring
let WMR = 0.62; // wordmark width / font-size, measured at startup

const wordEl = (size, c, style = '') =>
  `<div style="font-family:${DISP};font-weight:${FD.weight};font-size:${size}px;letter-spacing:${LS};margin-right:${-LSEM}em;line-height:1;color:${c};white-space:nowrap;${style}">${esc(wmText)}</div>`;
const wordIn = (x, y, size, c, anchor = 'middle') =>
  `<text x="${anchor === 'middle' ? x + LSEM * size / 2 : x}" y="${y}" text-anchor="${anchor}" dominant-baseline="central" style="font-family:${DISP};font-weight:${FD.weight};font-size:${size}px;letter-spacing:${LS};fill:${c}">${esc(wmText)}</text>`;

// lockups (HTML)
const LOCKUP = B.lockup || 'stacked';
function lockupEl(markW, c, layout = LOCKUP, wordC) {
  wordC = wordC || c;
  if (layout === 'horizontal') {
    const fs_ = markW * AR * 0.62;
    return `<div style="display:flex;align-items:center;gap:${markW * 0.28}px">${markEl(markW, c)}${wordEl(fs_, wordC)}</div>`;
  }
  if (layout === 'mark') return markEl(markW, c);
  if (layout === 'word') return wordEl(markW * 0.42, wordC);
  return `<div style="display:flex;flex-direction:column;align-items:center;gap:${markW * 0.16}px">${markEl(markW, c)}${wordEl(markW * 0.34, wordC)}</div>`;
}
// lockup inside an outer SVG, centred on (cx,cy) within a box of width bw
function lockupIn(cx, cy, bw, c, layout = LOCKUP, wordC) {
  wordC = wordC || c;
  if (layout === 'mark') { const w = bw, h = bw * AR; return markIn(cx - w / 2, cy - h / 2, w, h, c); }
  if (layout === 'word') { const fsz = bw / WMR; return wordIn(cx, cy, fsz, wordC); }
  if (layout === 'horizontal') {
    // markW + gap + textW = bw ; text size = markH*0.62
    const k = AR * 0.62 * WMR; // textW per markW
    const mw = bw / (1 + 0.28 + k), mh = mw * AR, fsz = mh * 0.62, tw = fsz * WMR;
    const x0 = cx - bw / 2;
    return markIn(x0, cy - mh / 2, mw, mh, c) + wordIn(x0 + mw * 1.28, cy + fsz * 0.04, fsz, wordC, 'start');
  }
  // stacked: mark width = bw*0.55, text under
  let mw = bw * 0.55, fsz = mw * 0.34;
  if (fsz * WMR > bw) { fsz = bw / WMR; }
  const mh = mw * AR, gap = mw * 0.16, total = mh + gap + fsz;
  const y0 = cy - total / 2;
  return markIn(cx - mw / 2, y0, mw, mh, c) + wordIn(cx, y0 + mh + gap + fsz / 2, fsz, wordC);
}

// ---------------------------------------------------------------- page shell
const LABELS = B.labels !== false;
function page(body, bg, label, labelColor) {
  const lc = labelColor || ink(bg);
  const lab = LABELS && label ? `
    <div style="position:absolute;left:64px;right:64px;bottom:46px;display:flex;justify-content:space-between;font:500 17px/1 ${BODY};letter-spacing:.14em;text-transform:uppercase;color:${lc};opacity:.55">
      <span>${esc(B.name)}</span><span>${esc(label)}</span></div>` : '';
  return `<!doctype html><html><head><meta charset="utf-8">${fontLink()}
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:${bg};font-family:${BODY};-webkit-font-smoothing:antialiased}
#stage{position:relative;width:${W}px;height:${H}px;overflow:hidden}
.abs{position:absolute}.cx{left:50%;transform:translateX(-50%)}
[data-fit]{overflow:hidden}
</style></head><body><div id="stage">${body}${lab}</div>
<script>
document.fonts.ready.then(()=>{document.querySelectorAll('[data-fit]').forEach(el=>{let s=parseFloat(getComputedStyle(el).fontSize);let g=0;while((el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)&&s>8&&g++<200){s-=1;el.style.fontSize=s+'px';}});document.body.dataset.ready=1;});
</script></body></html>`;
}
const svgWrap = (inner, defs = '') => `<svg class="abs" style="left:0;top:0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
<defs>
 <filter id="blur30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
 <filter id="blur14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
 <filter id="blur6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
 <linearGradient id="cyl" x1="0" x2="1" y1="0" y2="0">
  <stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".1" stop-color="#000" stop-opacity=".12"/>
  <stop offset=".24" stop-color="#fff" stop-opacity=".28"/><stop offset=".34" stop-color="#fff" stop-opacity=".04"/>
  <stop offset=".7" stop-color="#000" stop-opacity=".02"/><stop offset=".9" stop-color="#000" stop-opacity=".22"/>
  <stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
 <linearGradient id="vshade" x1="0" x2="0" y1="0" y2="1">
  <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
  <stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
 <radialGradient id="dome" cx=".38" cy=".3" r=".8">
  <stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
  <stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>
 <linearGradient id="glass" x1="0" x2="1" y1="0" y2="1">
  <stop offset="0" stop-color="#3a4654"/><stop offset=".5" stop-color="#0f141b"/><stop offset="1" stop-color="#1d2630"/></linearGradient>
 <linearGradient id="fabric" x1="0" x2="0" y1="0" y2="1">
  <stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".08" stop-color="#000" stop-opacity="0"/>
  <stop offset=".85" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
 ${defs}
</defs>${inner}</svg>`;
const shadow = (cx, cy, rx, ry, o = 0.35) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity="${o}" filter="url(#blur14)"/>`;
// soft backdrop: subtle vignette so product scenes don't look flat
const backdrop = (bg) => `<div class="abs" style="inset:0;background:radial-gradient(120% 80% at 50% 38%, ${mix(bg, '#ffffff', 0.10)} 0%, ${bg} 55%, ${mix(bg, '#000000', 0.10)} 100%)"></div>`;

// ---------------------------------------------------------------- scenes
const S = {};

S.reveal = () => {
  const bg = col(P('reveal').bg, C.primary), fg = col(P('reveal').logo, ink(bg, 'light'));
  return page(`
  <div class="abs" style="inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:56px;padding-bottom:40px">
    ${markEl(640, fg)}
    ${B.tagline ? `<div style="font:500 22px/1.3 ${BODY};letter-spacing:.32em;text-transform:uppercase;color:${fg};opacity:.75;margin-top:-18px">${esc(B.tagline)}</div>` : ''}
  </div>`, bg, 'Primary logo');
};

S.reveal_light = () => {
  const bg = col(P('reveal_light').bg, C.light), fg = col(P('reveal_light').logo, contrast(bg, C.primary) >= 3 ? C.primary : ink(bg));
  const wc = col(P('reveal_light').word, contrast(bg, C.dark) >= 3 ? C.dark : fg);
  return page(`
  <div class="abs" style="inset:0;display:flex;align-items:center;justify-content:center;padding-bottom:40px">
    ${lockupEl(LOCKUP === 'horizontal' ? 220 : LOCKUP === 'mark' ? 640 : 340, fg, LOCKUP, wc)}
  </div>`, bg, 'Logo lockup');
};

S.construction = () => {
  const bg = col(P('construction').bg, '#F4F4F2'), line = col(P('construction').line, C.primary), fg = col(P('construction').logo, C.dark);
  const box = 720, x0 = (W - box) / 2, y0 = 250, step = box / 12;
  let g = '';
  for (let i = 0; i <= 12; i++) {
    const p = i * step;
    g += `<line x1="${x0 + p}" y1="${y0}" x2="${x0 + p}" y2="${y0 + box}"/><line x1="${x0}" y1="${y0 + p}" x2="${x0 + box}" y2="${y0 + p}"/>`;
  }
  const cx = W / 2, cy = y0 + box / 2;
  const mw = box * 0.78 / Math.max(1, AR), mh = mw * AR;
  const custom = B.construction ? fs.readFileSync(path.resolve(brandDir, B.construction), 'utf8') : '';
  const cInner = custom.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const overlay = custom
    ? `<svg x="${cx - mw / 2}" y="${cy - mh / 2}" width="${mw}" height="${mh}" viewBox="${VB}" overflow="visible" fill="none" stroke="${line}" stroke-width="${VW / 400}">${cInner}</svg>`
    : `<g fill="none" stroke="${line}" stroke-width="1.6" opacity=".75">
        <circle cx="${cx}" cy="${cy}" r="${box / 2}"/><circle cx="${cx}" cy="${cy}" r="${box / 3}"/>
        <line x1="${x0}" y1="${y0}" x2="${x0 + box}" y2="${y0 + box}"/><line x1="${x0 + box}" y1="${y0}" x2="${x0}" y2="${y0 + box}"/>
        <rect x="${cx - mw / 2}" y="${cy - mh / 2}" width="${mw}" height="${mh}" stroke-dasharray="8 8"/></g>`;
  const svg = svgWrap(`
    <g stroke="${line}" stroke-width="1" opacity=".16">${g}</g>
    ${markIn(cx - mw / 2, cy - mh / 2, mw, mh, fg, 'opacity=".92"')}
    ${overlay}
    <g style="font-family:${MONO};font-size:15px;letter-spacing:.08em" fill="${line}" opacity=".8">
      <text x="${x0}" y="${y0 - 22}">GRID 12 × 12</text>
      <text x="${x0 + box}" y="${y0 - 22}" text-anchor="end">1 UNIT = ${Math.round(VW / 12 * 100) / 100}</text>
      <text x="${x0}" y="${y0 + box + 40}">${esc(wmText)} / MARK CONSTRUCTION</text>
      <text x="${x0 + box}" y="${y0 + box + 40}" text-anchor="end">CLEARSPACE = 1 UNIT</text>
    </g>`);
  return page(svg, bg, 'Construction');
};

S.palette = () => {
  const bg = col(P('palette').bg, '#FAFAF8');
  const keys = ['primary', 'secondary', 'accent', 'dark', 'light'].filter(k => B.colors && B.colors[k]);
  const names = B.colorNames || {};
  const tile = (k, h, big) => {
    const c = C[k], t = ink(c), r = rgb(c);
    return `<div style="background:${c};height:${h}px;border-radius:28px;padding:34px 38px;display:flex;flex-direction:column;justify-content:space-between;color:${t};${lum(c) > 0.85 ? 'box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.08)' : ''}">
      <div style="font:${FD.weight} ${big ? 44 : 26}px/1.05 ${DISP};letter-spacing:${LS}">${esc(names[k] || k[0].toUpperCase() + k.slice(1))}</div>
      <div style="font:500 ${big ? 20 : 16}px/1.5 ${MONO};opacity:.85">${c.toUpperCase()}<br>RGB ${r.join(' ')}</div></div>`;
  };
  const rest = keys.slice(1);
  return page(`
   <div class="abs" style="left:64px;right:64px;top:72px;font:600 18px/1 ${BODY};letter-spacing:.22em;text-transform:uppercase;color:${ink(bg)};opacity:.6">Colour palette</div>
   <div class="abs" style="left:64px;right:64px;top:126px;display:grid;gap:22px;grid-template-columns:repeat(${Math.max(1, Math.min(2, rest.length))},1fr)">
     <div style="grid-column:1/-1">${tile(keys[0], 470, true)}</div>
     ${rest.map(k => tile(k, rest.length > 2 ? 290 : 400)).join('')}
   </div>`, bg, 'Colour');
};

S.type = () => {
  const bg = col(P('type').bg, C.dark), fg = ink(bg, 'light'), ac = contrast(bg, C.secondary) >= 3 ? C.secondary : fg;
  return page(`
   <div class="abs" style="left:72px;right:72px;top:72px;font:600 18px/1 ${BODY};letter-spacing:.22em;text-transform:uppercase;color:${fg};opacity:.6">Typography</div>
   <div class="abs" style="left:72px;top:140px;font:${FD.weight} 300px/1 ${DISP};color:${ac};letter-spacing:-.01em">Aa</div>
   <div class="abs" style="left:72px;right:72px;top:500px;color:${fg}">
     <div style="font:${FD.weight} 46px/1.1 ${DISP}">${esc(FD.family)}</div>
     <div style="font:500 18px/1 ${MONO};opacity:.6;margin-top:12px">DISPLAY · ${FD.weight}</div>
     <div style="font:${FD.weight} 40px/1.25 ${DISP};margin-top:28px;opacity:.95;word-break:break-all">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz 0123456789</div>
   </div>
   <div class="abs" style="left:72px;right:72px;top:930px;color:${fg};border-top:1.5px solid ${fg}33;padding-top:36px">
     <div style="font:600 30px/1.1 ${BODY}">${esc(FB.family)} <span style="font:500 16px ${MONO};opacity:.6;margin-left:12px">BODY · ${FB.weight}</span></div>
     <div style="font:${FB.weight} 24px/1.5 ${BODY};margin-top:18px;opacity:.8;max-width:860px">${esc(B.about || B.tagline || 'Clear, simple and confident: the voice of the brand in every line of text.')}</div>
   </div>`, bg, 'Type');
};

S.bottle = () => {
  const p = P('bottle'), bg = col(p.bg, C.light), body = col(p.body, C.primary), cap = col(p.cap, C.dark), fg = col(p.logo, ink(body, 'light'));
  const bp = 'M470 330 L610 330 L610 362 Q610 384 642 398 Q690 424 690 480 L690 1100 Q690 1170 620 1170 L460 1170 Q390 1170 390 1100 L390 480 Q390 424 438 398 Q470 384 470 362 Z';
  const svg = svgWrap(`
   ${shadow(540, 1172, 210, 26, .45)}
   <path d="${bp}" fill="${body}"/>
   <clipPath id="bc"><path d="${bp}"/></clipPath>
   <g clip-path="url(#bc)">${lockupIn(540, 790, 220, fg, p.layout || 'stacked')}</g>
   <path d="${bp}" fill="url(#cyl)"/>
   <rect x="452" y="214" width="176" height="128" rx="26" fill="${cap}"/>
   <rect x="452" y="214" width="176" height="128" rx="26" fill="url(#cyl)"/>
   <path d="M492 214 Q540 150 588 214" fill="none" stroke="${cap}" stroke-width="20" stroke-linecap="round"/>
   <g stroke="#000" stroke-opacity=".18" stroke-width="2">${[0, 1, 2, 3].map(i => `<line x1="452" x2="628" y1="${300 + i * 10}" y2="${300 + i * 10}"/>`).join('')}</g>`);
  return page(backdrop(bg) + svg, bg, 'Water bottle');
};

S.tote = () => {
  const p = P('tote'), bg = col(p.bg, C.primary), body = col(p.body, '#ECE6D9'), fg = col(p.logo, contrast(body, C.primary) >= 3 ? C.primary : ink(body));
  const bp = 'M300 520 L780 520 L800 1160 L280 1160 Z';
  const svg = svgWrap(`
   ${shadow(540, 1168, 290, 26, .5)}
   <path d="M405 540 C405 300 675 300 675 540" fill="none" stroke="${mix(body, '#000', .16)}" stroke-width="34"/>
   <path d="M405 540 C405 318 675 318 675 540" fill="none" stroke="${body}" stroke-width="26"/>
   <path d="${bp}" fill="${body}"/>
   <clipPath id="tc"><path d="${bp}"/></clipPath>
   <g clip-path="url(#tc)">${lockupIn(540, 850, 300, fg, p.layout || LOCKUP)}</g>
   <path d="${bp}" fill="url(#fabric)"/>
   <path d="M300 520 L780 520 L781 552 L299 552 Z" fill="#000" opacity=".06"/>
   <g stroke="#000" stroke-opacity=".12" stroke-width="2" stroke-dasharray="7 6" fill="none">
     <path d="M302 545 L778 545"/><path d="M386 524 L386 560"/><path d="M424 524 L424 560"/><path d="M656 524 L656 560"/><path d="M694 524 L694 560"/></g>`);
  return page(backdrop(bg) + svg, bg, 'Tote bag');
};

S.cap = () => {
  const p = P('cap'), bg = col(p.bg, C.secondary), body = col(p.body, C.dark), fg = col(p.logo, ink(body, 'light'));
  const crown = 'M270 800 C262 520 380 420 540 420 C700 420 818 520 810 800 Z';
  const brim = 'M236 792 Q540 748 844 792 Q884 826 842 866 Q540 1012 238 866 Q196 826 236 792 Z';
  const svg = svgWrap(`
   ${shadow(540, 985, 320, 28, .45)}
   <path d="${crown}" fill="${body}"/>
   <clipPath id="cc"><path d="${crown}"/></clipPath>
   <g clip-path="url(#cc)">
     <g stroke="#000" stroke-opacity=".22" stroke-width="3" fill="none">
       <path d="M540 422 L540 800"/><path d="M540 422 C440 480 400 640 410 800"/><path d="M540 422 C640 480 680 640 670 800"/></g>
     ${lockupIn(540, 640, 200, fg, p.layout || 'mark')}
   </g>
   <path d="${crown}" fill="url(#dome)"/>
   <circle cx="540" cy="424" r="16" fill="${body}"/><circle cx="540" cy="424" r="16" fill="url(#dome)"/>
   <path d="${brim}" fill="${mix(body, '#000', .12)}"/>
   <path d="${brim}" fill="url(#vshade)"/>
   <path d="M236 792 Q540 748 844 792 Q700 790 540 800 Q380 790 236 792 Z" fill="#000" opacity=".35"/>
   <path d="M262 830 Q540 960 818 830" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2" stroke-dasharray="6 6"/>
   <g fill="#000" opacity=".25">${[-1, 1].map(s => `<ellipse cx="${540 + s * 205}" cy="${560}" rx="7" ry="5"/>`).join('')}</g>`);
  return page(backdrop(bg) + svg, bg, 'Cap');
};

S.tee = () => {
  const p = P('tee'), bg = col(p.bg, C.light), body = col(p.body, C.dark), fg = col(p.logo, contrast(body, C.secondary) >= 3 ? C.secondary : ink(body, 'light'));
  const tp = 'M430 270 Q540 360 650 270 L820 322 L960 560 L838 628 L790 548 L790 1190 L290 1190 L290 548 L242 628 L120 560 L260 322 Z';
  const svg = svgWrap(`
   ${shadow(540, 1196, 280, 22, .35)}
   <path d="${tp}" fill="${body}"/>
   <clipPath id="ec"><path d="${tp}"/></clipPath>
   <g clip-path="url(#ec)">${lockupIn(540, 560, 250, fg, p.layout || LOCKUP)}</g>
   <path d="${tp}" fill="url(#fabric)"/>
   <path d="M430 270 Q540 360 650 270" fill="none" stroke="${mix(body, '#000', .25)}" stroke-width="22"/>
   <path d="M430 270 Q540 344 650 270" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>
   <g stroke="#000" stroke-opacity=".18" stroke-width="2" fill="none"><path d="M290 548 L290 640"/><path d="M790 548 L790 640"/>
     <path d="M248 618 L840 618" stroke-opacity="0"/><path d="M250 612 L125 552" stroke-opacity=".12"/><path d="M830 612 L955 552" stroke-opacity=".12"/></g>`);
  return page(backdrop(bg) + svg, bg, 'T-shirt');
};

S.cards = () => {
  const p = P('cards'), bg = col(p.bg, C.secondary), back = col(p.back, C.primary), front = col(p.front, '#FFFFFF');
  const fgB = ink(back, 'light'), fgF = contrast(front, C.dark) >= 3 ? C.dark : ink(front), ac = contrast(front, C.primary) >= 3 ? C.primary : fgF;
  const cd = B.card || {};
  const card = (inner, bgc, rot, x, y) => `<div class="abs" style="left:${x}px;top:${y}px;width:640px;height:366px;border-radius:14px;background:${bgc};transform:rotate(${rot}deg);
     box-shadow:0 30px 60px -20px rgba(0,0,0,.45),0 8px 18px rgba(0,0,0,.18)">${inner}</div>`;
  return page(backdrop(bg) +
    card(`<div style="height:100%;display:flex;align-items:center;justify-content:center">${lockupEl(130, fgB, p.backLayout || 'mark')}</div>`, back, -7, 190, 240) +
    card(`<div style="position:absolute;left:52px;top:48px">${lockupEl(60, ac, 'horizontal', fgF)}</div>
      <div style="position:absolute;left:52px;bottom:48px;color:${fgF}">
        <div style="font:${FD.weight} 30px/1.1 ${DISP}">${esc(cd.person || 'Your Name')}</div>
        <div style="font:500 17px/1 ${BODY};opacity:.65;margin-top:8px;letter-spacing:.06em;text-transform:uppercase">${esc(cd.role || 'Founder')}</div></div>
      <div style="position:absolute;right:52px;bottom:48px;text-align:right;color:${fgF};font:500 17px/1.7 ${BODY};opacity:.85">
        ${[cd.phone, cd.email || B.email, B.website].filter(Boolean).map(esc).join('<br>')}</div>
      <div style="position:absolute;right:0;top:0;bottom:0;width:14px;border-radius:0 14px 14px 0;background:${C.accent || C.primary}"></div>`, front, 5, 250, 700),
    bg, 'Business cards');
};

S.flyer = () => {
  const p = P('flyer'), bg = col(p.bg, C.dark), top = col(p.top, C.primary), paper = col(p.paper, C.light);
  const f = Object.assign({ kicker: B.industry || '', headline: B.tagline || B.name, body: B.about || '', cta: B.website || '', details: [] }, B.flyer || {});
  const tfg = ink(top, 'light'), pfg = contrast(paper, C.dark) >= 3 ? C.dark : ink(paper);
  const ctaBg = contrast(paper, C.accent) >= 2 ? C.accent : C.primary;
  return page(backdrop(bg) + `
   <div class="abs" style="left:240px;top:150px;width:600px;height:848px;background:${paper};transform:rotate(-3deg);overflow:hidden;
      box-shadow:0 40px 80px -24px rgba(0,0,0,.6),0 10px 20px rgba(0,0,0,.25)">
     <div style="position:absolute;left:0;right:0;top:0;height:470px;background:${top};overflow:hidden">
       <div style="position:absolute;right:-110px;top:-60px;opacity:.14">${markEl(520, tfg)}</div>
       <div style="position:absolute;left:44px;top:42px">${lockupEl(44, tfg, 'horizontal')}</div>
       ${f.kicker ? `<div style="position:absolute;left:44px;top:176px;font:600 15px/1 ${BODY};letter-spacing:.24em;text-transform:uppercase;color:${tfg};opacity:.8">${esc(f.kicker)}</div>` : ''}
       <div data-fit style="position:absolute;left:44px;right:44px;top:208px;height:230px;font:${FD.weight} 66px/1.02 ${DISP};color:${tfg};letter-spacing:-.01em">${esc(f.headline)}</div>
     </div>
     <div data-fit style="position:absolute;left:44px;right:44px;top:504px;height:150px;font:${FB.weight} 20px/1.5 ${BODY};color:${pfg};opacity:.85">${esc(f.body)}</div>
     <div style="position:absolute;left:44px;right:44px;top:672px;display:flex;gap:10px;flex-wrap:wrap">${(f.details || []).map(d => `<span style="border:1.5px solid ${pfg}33;border-radius:999px;padding:8px 16px;font:600 15px/1 ${BODY};color:${pfg}">${esc(d)}</span>`).join('')}</div>
     ${f.cta ? `<div style="position:absolute;left:44px;bottom:40px;background:${ctaBg};color:${ink(ctaBg)};border-radius:999px;padding:16px 28px;font:700 18px/1 ${BODY};letter-spacing:.04em">${esc(f.cta)}</div>` : ''}
   </div>`, bg, 'Flyer');
};

S.poster = () => {
  const p = P('poster'), wall = col(p.bg, '#E9E7E2'), paper = col(p.paper, C.primary), fg = ink(paper, 'light');
  const ac = contrast(paper, C.secondary) >= 2.2 ? C.secondary : fg;
  const po = Object.assign({ headline: B.tagline || B.name, sub: B.website || '' }, B.poster || {});
  return page(`<div class="abs" style="inset:0;background:linear-gradient(180deg, ${mix(wall, '#fff', .2)} 0%, ${wall} 70%, ${mix(wall, '#000', .1)} 100%)"></div>
   <div class="abs" style="left:0;right:0;top:1180px;bottom:0;background:${mix(wall, '#000', .18)}"></div>
   <div class="abs" style="left:230px;top:130px;width:620px;height:877px;background:${paper};overflow:hidden;
     box-shadow:0 24px 44px -14px rgba(0,0,0,.45),0 4px 10px rgba(0,0,0,.18)">
     <div style="position:absolute;left:-170px;bottom:-150px;opacity:.16">${markEl(760, fg)}</div>
     <div style="position:absolute;left:48px;top:48px">${markEl(84, ac)}</div>
     <div data-fit style="position:absolute;left:48px;right:48px;top:330px;height:340px;font:${FD.weight} 92px/.98 ${DISP};color:${fg};letter-spacing:-.015em">${esc(po.headline)}</div>
     <div style="position:absolute;left:48px;right:48px;bottom:46px;display:flex;justify-content:space-between;align-items:end;color:${fg}">
       ${wordEl(34, fg)}<span style="font:500 17px/1 ${BODY};opacity:.75;letter-spacing:.08em">${esc(po.sub)}</span></div>
     <div style="position:absolute;inset:0;background:linear-gradient(120deg, rgba(255,255,255,.10), rgba(255,255,255,0) 40%)"></div>
   </div>`, wall, 'Poster');
};

S.car = () => {
  const p = P('car'), bg = col(p.bg, C.light), body = col(p.body, C.primary), fg = col(p.logo, ink(body, 'light')), stripe = col(p.stripe, C.secondary);
  const cp = 'M88 870 L88 800 Q92 758 140 744 L262 718 Q338 618 430 592 L648 586 Q728 590 800 662 L912 700 Q988 716 996 772 L1000 862 Q1000 892 968 896 L882 896 A92 92 0 0 0 698 896 L392 896 A92 92 0 0 0 208 896 L116 896 Q88 896 88 870 Z';
  const wheel = (x) => `<circle cx="${x}" cy="896" r="80" fill="#15181c"/><circle cx="${x}" cy="896" r="50" fill="#9aa1a9"/><circle cx="${x}" cy="896" r="50" fill="url(#dome)"/>
     <g stroke="#6b7179" stroke-width="7">${[0, 72, 144, 216, 288].map(a => `<line x1="${x}" y1="896" x2="${x + 44 * Math.cos(a * Math.PI / 180)}" y2="${896 + 44 * Math.sin(a * Math.PI / 180)}"/>`).join('')}</g><circle cx="${x}" cy="896" r="12" fill="#3a3f45"/>`;
  const svg = svgWrap(`
   <g transform="translate(0,-40)">
   ${shadow(545, 978, 470, 22, .5)}
   <path d="${cp}" fill="${body}"/>
   <clipPath id="carc"><path d="${cp}"/></clipPath>
   <g clip-path="url(#carc)">
     <rect x="80" y="838" width="930" height="22" fill="${stripe}"/>
     ${lockupIn(651, 797, 152, fg, p.layout || 'horizontal')}
   </g>
   <path d="${cp}" fill="url(#vshade)"/>
   <path d="M292 722 Q352 640 428 614 L530 610 L530 722 Z" fill="url(#glass)"/>
   <path d="M552 610 L642 608 Q706 612 770 690 L774 722 L552 722 Z" fill="url(#glass)"/>
   <path d="M541 610 L541 880" stroke="#000" stroke-opacity=".25" stroke-width="2.5"/>
   <path d="M760 724 L760 860" stroke="#000" stroke-opacity=".18" stroke-width="2.5"/>
   <rect x="482" y="742" width="34" height="8" rx="4" fill="#000" opacity=".3"/><rect x="700" y="742" width="34" height="8" rx="4" fill="#000" opacity=".3"/>
   <path d="M952 742 Q986 748 992 780 L956 774 Z" fill="#fff4cf"/>
   <path d="M94 790 L118 784 L118 818 L92 818 Z" fill="#d94040"/>
   ${wheel(300)}${wheel(790)}
   </g>`);
  return page(backdrop(bg) + svg, bg, 'Vehicle');
};

S.helmet = () => {
  const p = P('helmet'), bg = col(p.bg, C.dark), shell = col(p.body, C.primary), fg = col(p.logo, ink(shell, 'light')), stripe = col(p.stripe, C.secondary);
  const hp = 'M286 836 C252 600 392 430 600 430 C800 430 890 572 890 726 L890 806 Q890 864 838 874 L648 884 Q604 934 520 938 L380 934 Q300 922 286 836 Z';
  const svg = svgWrap(`
   ${shadow(590, 960, 320, 26, .55)}
   <path d="${hp}" fill="${shell}"/>
   <clipPath id="hc"><path d="${hp}"/></clipPath>
   <g clip-path="url(#hc)">
     <path d="M300 560 C420 470 610 452 760 500 L770 540 C620 494 430 512 300 600 Z" fill="${stripe}"/>
     ${lockupIn(470, 720, 210, fg, p.layout || 'mark')}
   </g>
   <path d="${hp}" fill="url(#dome)"/>
   <path d="M646 600 Q790 588 884 640 L890 764 Q770 776 646 764 Q614 682 646 600 Z" fill="url(#glass)"/>
   <path d="M668 618 Q780 610 860 646" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/>
   <path d="M600 884 Q610 900 648 884" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="3"/>
   <circle cx="640" cy="682" r="15" fill="${mix(shell, '#000', .35)}"/>
`);
  return page(backdrop(bg) + svg, bg, 'Helmet');
};

S.cup = () => {
  const p = P('cup'), bg = col(p.bg, C.secondary), body = col(p.body, '#FFFFFF'), sleeve = col(p.sleeve, C.primary), fg = col(p.logo, ink(sleeve, 'light')), lid = col(p.lid, C.dark);
  const cp = 'M392 470 L688 470 L652 1130 L428 1130 Z';
  const sp = 'M404 690 L676 690 L662 940 L418 940 Z';
  const svg = svgWrap(`
   ${shadow(540, 1136, 170, 18, .45)}
   <path d="${cp}" fill="${body}"/>
   <path d="${sp}" fill="${sleeve}"/>
   <clipPath id="uc"><path d="${sp}"/></clipPath>
   <g clip-path="url(#uc)">${lockupIn(540, 815, 160, fg, p.layout || 'mark')}</g>
   <path d="${cp}" fill="url(#cyl)"/>
   <path d="M370 430 L710 430 Q722 430 722 446 L722 474 Q722 486 708 486 L372 486 Q358 486 358 474 L358 446 Q358 430 370 430 Z" fill="${lid}"/>
   <path d="M404 380 L676 380 Q698 382 706 430 L374 430 Q382 382 404 380 Z" fill="${lid}"/>
   <path d="M404 380 L676 380 Q698 382 706 430 L374 430 Q382 382 404 380 Z" fill="url(#cyl)"/>
   <rect x="358" y="430" width="364" height="56" rx="14" fill="url(#cyl)"/>`);
  return page(backdrop(bg) + svg, bg, 'Cup');
};

S.phone = () => {
  const p = P('phone'), bg = col(p.bg, C.secondary), scr = '#FFFFFF', dk = C.dark;
  const tiles = [C.primary, C.light, C.secondary, C.dark, C.primary, C.accent, C.light, C.secondary, C.primary];
  const tile = (c, i) => {
    const f = ink(c, 'light');
    const inner = i % 3 === 0 ? markEl(52, f) : i % 3 === 1 ? `<div style="font:${FD.weight} 15px/1 ${DISP};color:${f};letter-spacing:${LS}">${esc(wmText)}</div>` : markEl(34, f, 'opacity:.9');
    return `<div style="aspect-ratio:1;background:${c};display:flex;align-items:center;justify-content:center;${lum(c) > .85 ? 'box-shadow:inset 0 0 0 1px #0001' : ''}">${inner}</div>`;
  };
  return page(backdrop(bg) + `
   <div class="abs" style="left:300px;top:150px;width:480px;height:980px;border-radius:72px;background:#0e0f11;padding:16px;
     box-shadow:0 50px 90px -30px rgba(0,0,0,.6),inset 0 0 0 3px #2a2c30">
     <div style="width:100%;height:100%;border-radius:58px;background:${scr};overflow:hidden;position:relative">
       <div style="position:absolute;left:50%;top:14px;width:120px;height:34px;border-radius:20px;background:#0e0f11;transform:translateX(-50%)"></div>
       <div style="padding:76px 26px 0">
         <div style="font:700 19px/1 ${BODY};color:${dk}">${esc((B.handle || '@' + (B.name || '').toLowerCase().replace(/\s+/g, '')).replace(/^@/, ''))}</div>
         <div style="display:flex;align-items:center;gap:22px;margin-top:24px">
           <div style="width:100px;height:100px;border-radius:50%;background:${C.primary};display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 0 0 3px #fff,0 0 0 5px ${C.accent}">${markEl(54, ink(C.primary, 'light'))}</div>
           <div style="display:flex;gap:22px;font:400 13px/1.3 ${BODY};color:#555;text-align:center">${[['128', 'posts'], ['24.6k', 'followers'], ['310', 'following']].map(([a, b]) => `<div><b style="display:block;font:700 18px ${BODY};color:${dk}">${a}</b>${b}</div>`).join('')}</div>
         </div>
         <div style="font:700 16px/1.3 ${BODY};color:${dk};margin-top:16px">${esc(B.name)}</div>
         <div style="font:400 14px/1.4 ${BODY};color:#444;margin-top:4px">${esc(B.tagline || '')}</div>
         <div style="display:flex;gap:8px;margin-top:16px">${['Follow', 'Message'].map((t, i) => `<div style="flex:1;text-align:center;padding:10px 0;border-radius:10px;font:600 14px ${BODY};background:${i ? '#EFEFEF' : C.primary};color:${i ? dk : ink(C.primary, 'light')}">${t}</div>`).join('')}</div>
       </div>
       <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin-top:22px">${tiles.map(tile).join('')}</div>
     </div></div>`, bg, 'Social');
};

S.board = null; // built after renders

const ORDER = ['reveal', 'reveal_light', 'construction', 'palette', 'type', 'bottle', 'tote', 'cap', 'tee', 'cards', 'flyer', 'poster', 'car', 'helmet', 'cup', 'phone'];
const LABEL = { reveal: 'Primary logo', reveal_light: 'Logo lockup', construction: 'Construction', palette: 'Colour palette', type: 'Typography', bottle: 'Water bottle', tote: 'Tote bag', cap: 'Cap', tee: 'T-shirt', cards: 'Business cards', flyer: 'Flyer', poster: 'Poster', car: 'Vehicle wrap', helmet: 'Helmet', cup: 'Coffee cup', phone: 'Social profile' };

// ---------------------------------------------------------------- run
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
  const pg = await ctx.newPage();
  const tmp = path.join(OUT, '.html'); fs.mkdirSync(tmp, { recursive: true });
  const load = async (html, name) => {
    const f = path.join(tmp, name + '.html'); fs.writeFileSync(f, html);
    await pg.goto('file://' + f);
    await pg.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 20000 }).catch(() => {});
    await pg.waitForTimeout(80);
  };

  // measure wordmark width ratio with the real font
  await load(page(`<span id="m" style="font-family:${DISP};font-weight:${FD.weight};font-size:100px;letter-spacing:${LS};white-space:nowrap">${esc(wmText)}</span>`, '#fff'), '_measure');
  WMR = (await pg.$eval('#m', e => e.getBoundingClientRect().width)) / 100 || 0.62;
  const fontOk = await pg.evaluate(f => document.fonts.check(`700 20px '${f}'`), FD.family);
  if (!fontOk && !LOCAL.includes(FD.family)) console.warn(`! display font "${FD.family}" did not load — fell back to Inter`);

  // logo pack: transparent PNGs + recoloured SVGs
  const svgFile = (c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB}" fill="${c}" style="color:${c}">${INNER}</svg>`;
  const pack = { primary: C.primary, dark: C.dark, white: '#FFFFFF', black: '#000000' };
  for (const [k, c] of Object.entries(pack)) fs.writeFileSync(path.join(OUT, 'logo', `mark-${k}.svg`), svgFile(c));
  const shot = async (html, file, clip) => {
    await load(html, path.basename(file, '.png'));
    await pg.screenshot({ path: file, omitBackground: true, clip });
  };
  const lk = (inner) => `<!doctype html><html><head><meta charset="utf-8">${fontLink()}<style>*{margin:0}html,body{background:transparent}#w{display:inline-block;padding:40px}</style></head><body><div id="w">${inner}</div><script>document.fonts.ready.then(()=>document.body.dataset.ready=1)</script></body></html>`;
  const packItems = [
    ['mark-primary', markEl(800, C.primary)], ['mark-white', markEl(800, '#FFFFFF')], ['mark-dark', markEl(800, C.dark)],
    ['lockup-horizontal', lockupEl(300, C.primary, 'horizontal', C.dark)], ['lockup-horizontal-white', lockupEl(300, '#FFFFFF', 'horizontal')],
    ['lockup-stacked', lockupEl(500, C.primary, 'stacked', C.dark)], ['lockup-stacked-white', lockupEl(500, '#FFFFFF', 'stacked')],
    ['wordmark', wordEl(220, C.dark)],
  ];
  if (!ONLY.length || ONLY.includes('logo')) {
    await pg.setViewportSize({ width: 2400, height: 1600 });
    for (const [n, h] of packItems) {
      await load(lk(h), 'logo-' + n);
      const el = await pg.$('#w');
      await el.screenshot({ path: path.join(OUT, 'logo', n + '.png'), omitBackground: true });
    }
    await pg.setViewportSize({ width: W, height: H });
  }

  // slides
  const scenes = (B.scenes && B.scenes.length ? B.scenes : ORDER).filter(s => S[s] && (!ONLY.length || ONLY.includes(s)));
  const done = [];
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    const idx = (B.scenes && B.scenes.length ? B.scenes : ORDER).indexOf(s) + 1;
    const file = `${String(idx).padStart(2, '0')}-${s.replace('_', '-')}.png`;
    await load(S[s](), s);
    await pg.screenshot({ path: path.join(OUT, file) });
    done.push([s, file]);
    console.log('✓', file);
  }

  // board + index (only on full runs)
  if (!ONLY.length) {
    const files = done.map(d => d[1]);
    const cols = 4, tw = 540, th = 675, gap = 24, pad = 64, rows = Math.ceil(files.length / cols);
    const bw = pad * 2 + cols * tw + (cols - 1) * gap, bh = pad * 2 + 140 + rows * th + (rows - 1) * gap;
    await pg.setViewportSize({ width: bw, height: bh });
    const html = `<!doctype html><html><head><meta charset="utf-8">${fontLink()}<style>*{margin:0;box-sizing:border-box}body{background:${C.light};width:${bw}px;height:${bh}px;padding:${pad}px;font-family:${BODY}}
      .g{display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:${gap}px}.g img{width:${tw}px;height:${th}px;display:block;border-radius:14px}</style></head><body>
      <div style="height:140px;display:flex;align-items:center;justify-content:space-between">${lockupEl(70, C.primary, 'horizontal', C.dark)}
      <div style="font:600 18px ${BODY};letter-spacing:.22em;text-transform:uppercase;color:${C.dark};opacity:.6">Brand identity · ${new Date().getFullYear()}</div></div>
      <div class="g">${files.map(f => `<img src="${f}">`).join('')}</div><script>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>0))]).then(()=>document.body.dataset.ready=1)</script></body></html>`;
    fs.writeFileSync(path.join(OUT, '_board.html'), html);
    await pg.goto('file://' + path.join(OUT, '_board.html'));
    await pg.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 20000 }).catch(() => {});
    await pg.screenshot({ path: path.join(OUT, 'board.png') });
    fs.unlinkSync(path.join(OUT, '_board.html'));

    const idx = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(B.name)} — Brand identity</title>${fontLink()}
<style>*{margin:0;box-sizing:border-box}body{background:${C.light};color:${C.dark};font-family:${BODY};line-height:1.55}
.w{max-width:1120px;margin:0 auto;padding:56px 24px}h1{font:${FD.weight} clamp(40px,7vw,84px)/1 ${DISP};letter-spacing:${LS};color:${C.primary}}
.k{font:600 13px/1 ${BODY};letter-spacing:.22em;text-transform:uppercase;opacity:.6;margin:48px 0 14px}
.story{font-size:19px;max-width:760px;white-space:pre-line}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}
figure img{width:100%;border-radius:14px;display:block}figcaption{font-size:14px;opacity:.65;margin-top:8px}
.pk{display:flex;flex-wrap:wrap;gap:12px}.pk a{display:block;padding:14px;border-radius:12px;background:#0000000d}.pk img{height:80px;display:block}</style></head>
<body><div class="w"><div style="margin-bottom:28px">${lockupEl(64, C.primary, 'horizontal', C.dark)}</div><h1>${esc(B.name)}</h1>
<p style="font-size:20px;margin-top:14px;opacity:.75">${esc(B.tagline || '')}</p>
${B.story ? `<div class="k">The idea behind the logo</div><div class="story">${esc(B.story)}</div>` : ''}
<div class="k">Brand reveal</div><div class="g">${done.map(([s, f]) => `<figure><img src="${f}" alt="${esc(B.name)} ${esc(LABEL[s] || s)}"><figcaption>${esc(LABEL[s] || s)}</figcaption></figure>`).join('')}</div>
<div class="k">Logo files</div><div class="pk">${packItems.map(([n]) => `<a href="logo/${n}.png" style="${n.includes('white') ? 'background:' + C.dark : ''}"><img src="logo/${n}.png" alt="${n}"></a>`).join('')}</div>
<div class="k">Board</div><img src="board.png" alt="${esc(B.name)} brand board" style="width:100%;border-radius:14px">
</div></body></html>`;
    fs.writeFileSync(path.join(OUT, 'index.html'), idx);
    console.log('✓ board.png, index.html, logo/');
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
