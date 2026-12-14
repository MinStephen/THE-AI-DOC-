// Renders the Steph Dfilms YouTube banner (2560x1440) and profile picture (800x800).
// Usage: node brand/render.js        -> writes PNGs to brand/out/
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const PALETTES = {
  amber: { bg: '#0F1012', bg2: '#1A1612', main: '#FF7A1A', glow: '#FFC23D', text: '#F6F1EA', muted: '#A89F94' },
  coral: { bg: '#0E1014', bg2: '#1C1216', main: '#FF4D5E', glow: '#FFB199', text: '#F7F2F2', muted: '#A79A9C' },
  lime:  { bg: '#0B0F0C', bg2: '#121A12', main: '#B6F23A', glow: '#F2FF7A', text: '#F2F6EE', muted: '#98A491' },
};

// Simple line icons (24x24 viewBox) for the banner sides
const ICONS = {
  atom: '<circle cx="12" cy="12" r="1.8"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
  planet: '<circle cx="12" cy="12" r="5.5"/><ellipse cx="12" cy="12" rx="11" ry="3.2" transform="rotate(-20 12 12)"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/><path d="M5 12h3l1.5-3 2 6 1.5-3h6"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/>',
  dna: '<path d="M7 2c0 6 10 6 10 10S7 16 7 22"/><path d="M17 2c0 6-10 6-10 10s10 4 10 10"/><path d="M8.5 5h7M9.5 8.5h5M9.5 15.5h5M8.5 19h7"/>',
  bolt: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2z"/>',
  brain: '<path d="M9 4.5a3 3 0 0 0-5 2.2 3 3 0 0 0-1 5 3 3 0 0 0 2 4.8A3 3 0 0 0 9 19.5zM15 4.5a3 3 0 0 1 5 2.2 3 3 0 0 1 1 5 3 3 0 0 1-2 4.8 3 3 0 0 1-4 3z"/><path d="M12 4v16"/>',
  rocket: '<path d="M12 2c3 2.5 4.5 6 4.5 10L14 17h-4l-2.5-5C7.5 8 9 4.5 12 2z"/><circle cx="12" cy="9" r="1.6"/><path d="M8 13l-3 3 3 1M16 13l3 3-3 1M11 19.5 12 22l1-2.5"/>',
};

function icon(name, x, y, size, color, op) {
  return `<svg class="ic" style="left:${x}px;top:${y}px;width:${size}px;height:${size}px;opacity:${op}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
}

const FONTS = `
  body{margin:0}
  *{box-sizing:border-box}
  .wm{font-family:"Inter Display","Inter",sans-serif;font-weight:900;letter-spacing:-0.02em;line-height:.9}
  .mono{font-family:"JetBrains Mono",monospace}
  .ic{position:absolute}
`;

function banner(p) {
  // Safe area for all devices: 1546 x 423, centered -> x 507..2053, y 508.5..931.5
  const iconsLeft = [
    ['atom', 140, 560, 150, .55], ['heart', 300, 780, 110, .4], ['dna', 70, 820, 90, .3],
    ['planet', 290, 500, 80, .3],
  ];
  const iconsRight = [
    ['rocket', 2270, 560, 150, .55], ['brain', 2150, 780, 110, .4], ['gear', 2420, 820, 90, .3],
    ['bolt', 2190, 500, 80, .3],
  ];
  const icons = [...iconsLeft, ...iconsRight].map(([n, x, y, s, o]) => icon(n, x, y, s, p.main, o)).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${FONTS}
  .b{position:relative;width:2560px;height:1440px;overflow:hidden;
     background:radial-gradient(ellipse 1300px 520px at 50% 50%, ${p.bg2} 0%, ${p.bg} 70%);}
  .grid{position:absolute;inset:0;
     background-image:linear-gradient(${p.main}14 1px,transparent 1px),linear-gradient(90deg,${p.main}14 1px,transparent 1px);
     background-size:64px 64px;
     mask-image:radial-gradient(ellipse 1400px 560px at 50% 50%,#000 30%,transparent 80%);
     -webkit-mask-image:radial-gradient(ellipse 1400px 560px at 50% 50%,#000 30%,transparent 80%);}
  .beam{position:absolute;left:0;right:0;top:0;height:6px;
     background:linear-gradient(90deg,transparent 0%,${p.main}00 8%,${p.main} 30%,${p.glow} 50%,${p.main} 70%,${p.main}00 92%,transparent 100%);
     box-shadow:0 0 40px 10px ${p.main}55,0 0 140px 40px ${p.main}22;opacity:.9}
  .content{position:absolute;left:507px;top:508px;width:1546px;height:424px;
     display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  .name{font-size:178px;color:${p.text};white-space:nowrap;position:relative;z-index:2}
  .name span{color:${p.main}}
  .tag{margin-top:64px;font-size:34px;letter-spacing:.2em;color:${p.text};text-transform:uppercase;font-weight:500;z-index:2;white-space:nowrap}
  .tag b{color:${p.main};font-weight:700}
  .corner{position:absolute;width:46px;height:46px;border-color:${p.main};border-style:solid;opacity:.85}
  </style></head><body><div class="b">
   <div class="grid"></div>${icons}<div class="beam"></div>
   <div class="corner" style="left:470px;top:500px;border-width:5px 0 0 5px"></div>
   <div class="corner" style="right:470px;top:500px;border-width:5px 5px 0 0"></div>
   <div class="corner" style="left:470px;bottom:500px;border-width:0 0 5px 5px"></div>
   <div class="corner" style="right:470px;bottom:500px;border-width:0 5px 5px 0"></div>
   <div class="content">
     <div class="wm name">STEPH <span>DFILMS</span></div>
     <div class="mono tag">How the world <b>really</b> works · New Shorts daily</div>
   </div>

  </div></body></html>`;
}

function profile(p) {
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const long = i % 5 === 0;
    return `<line x1="400" y1="${long ? 58 : 66}" x2="400" y2="84" transform="rotate(${i * 6} 400 400)" stroke="${p.main}" stroke-width="${long ? 6 : 3}" opacity="${long ? .9 : .45}"/>`;
  }).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${FONTS}
  .p{position:relative;width:800px;height:800px;overflow:hidden;
     background:radial-gradient(circle at 50% 45%, ${p.bg2} 0%, ${p.bg} 72%)}
  svg.ring{position:absolute;inset:0}
  .mono-wrap{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
  .sd{font-size:350px;color:${p.text};letter-spacing:0.03em;position:relative;z-index:2;margin-top:-10px;margin-left:0.03em}
  .sd span{color:${p.main}}
  .beam{position:absolute;left:110px;right:110px;top:393px;height:14px;border-radius:7px;z-index:3;
     background:linear-gradient(90deg,${p.main}00,${p.main} 25%,${p.glow} 50%,${p.main} 75%,${p.main}00);
     box-shadow:0 0 30px 8px ${p.main}66}
  </style></head><body><div class="p">
    <svg class="ring" viewBox="0 0 800 800">
      <circle cx="400" cy="400" r="330" fill="none" stroke="${p.main}" stroke-width="10"/>
      ${ticks}
    </svg>
    <div class="mono-wrap"><div class="wm sd">S<span>D</span></div></div>
    <div class="beam"></div>
  </div></body></html>`;
}

(async () => {
  const out = path.join(__dirname, 'out');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const [name, p] of Object.entries(PALETTES)) {
    await page.setViewportSize({ width: 2560, height: 1440 });
    await page.setContent(banner(p)); await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => { const r = document.querySelector('.name').getBoundingClientRect();
      document.querySelector('.beam').style.top = (r.bottom + 24) + 'px'; });
    await page.screenshot({ path: path.join(out, `banner-${name}-2560x1440.png`) });
    await page.setViewportSize({ width: 800, height: 800 });
    await page.setContent(profile(p)); await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(out, `profile-${name}-800x800.png`) });
  }
  await browser.close();
  console.log('done');
})();
