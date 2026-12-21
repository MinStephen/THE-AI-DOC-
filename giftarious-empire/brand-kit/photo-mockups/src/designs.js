// Renders the flat artwork that gets printed onto the real photos (posters, cards, signs, van text)
// and a phone screenshot of the live website. node src/designs.js
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..'), out = path.join(root, 'designs');
const A = 'file://' + path.resolve(root, '../../assets') + '/';
const PH = 'file://' + path.join(root, 'photos') + '/';
const FONT = `<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,500&family=Figtree:wght@500;600;700&display=block" rel="stylesheet">`;
const base = (w, h, body, bg) => `<!doctype html><html><head><meta charset="utf-8">${FONT}<style>
*{margin:0;box-sizing:border-box}body{width:${w}px;height:${h}px;overflow:hidden;background:${bg};font-family:Figtree,sans-serif;position:relative}
.f{font-family:Fraunces,serif;font-weight:600;letter-spacing:-.02em;font-variation-settings:'opsz' 144}.f i{font-weight:500}
.k{font-weight:700;letter-spacing:.24em;text-transform:uppercase}</style></head><body>${body}</body></html>`;
const R = '#A3122B', B = '#F3E2A6', D = '#4A0614', C = '#FFFAEB';
const WA = '0705 115 7935';

const designs = {
  // portrait billboard, ratio ~0.66
  billboard: [1320, 2000, base(1320, 2000, `
    <img src="${A}logo-butter.png" style="position:absolute;left:310px;top:150px;width:700px">
    <div class="f" style="position:absolute;left:110px;right:110px;top:900px;text-align:center;color:${B};font-size:200px;line-height:.95">Surprise<br>them <i>royally.</i></div>
    <div class="k" style="position:absolute;left:0;right:0;top:1430px;text-align:center;color:${C};font-size:40px">Cakes · Small chops · Surprise packages</div>
    <div style="position:absolute;left:120px;right:120px;top:1580px;height:190px;border-radius:999px;background:${B};color:${R};display:grid;place-items:center;font-weight:700;font-size:76px;white-space:nowrap">WhatsApp ${WA}</div>
    <div class="k" style="position:absolute;left:0;right:0;top:1840px;text-align:center;color:${B};font-size:34px;opacity:.85">Calabar</div>`, R)],
  // bus shelter poster, ratio ~0.6
  shelter: [1200, 2000, base(1200, 2000, `
    <div style="position:absolute;inset:0 0 760px 0;background:url(${PH}28538039.jpg) center 38%/cover"></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:780px;background:${R}"></div>
    <img src="${A}logo-butter.png" style="position:absolute;left:470px;top:1110px;width:260px">
    <div class="f" style="position:absolute;left:80px;right:80px;top:1400px;text-align:center;color:${B};font-size:112px;line-height:1">Made with <i>love.</i><br>Packed with <i>care.</i></div>
    <div class="k" style="position:absolute;left:0;right:0;top:1680px;text-align:center;color:${C};font-size:30px">Birthday cakes · Small chops · Surprises</div>
    <div style="position:absolute;left:0;right:0;top:1790px;text-align:center;color:${B};font-weight:700;font-size:62px">WhatsApp ${WA}</div>`, R)],
  // wide wall banner, ratio ~2.35
  banner: [2350, 1000, base(2350, 1000, `
    <img src="${A}logo-raspberry.png" style="position:absolute;left:120px;top:130px;width:780px">
    <div style="position:absolute;left:1000px;top:190px;color:${R}">
      <div class="k" style="font-size:40px;color:${D}">Calabar's surprise kitchen</div>
      <div class="f" style="font-size:170px;line-height:1;margin-top:24px">Cakes, treats<br>&amp; <i>surprises.</i></div>
      <div style="font-weight:700;font-size:64px;margin-top:40px;color:${D}">WhatsApp ${WA}</div></div>`, B)],
  // cafe easel board, ratio ~0.72
  easel: [1080, 1500, base(1080, 1500, `
    <div style="position:absolute;inset:34px;border:6px solid ${R};border-radius:8px"></div>
    <img src="${A}logo-raspberry.png" style="position:absolute;left:340px;top:90px;width:400px">
    <div class="k" style="position:absolute;left:0;right:0;top:530px;text-align:center;color:${D};font-size:30px">Fresh today</div>
    <div class="f" style="position:absolute;left:90px;right:90px;top:600px;text-align:center;color:${R};font-size:88px;line-height:1.2">Meat pies<br>Puff-puff<br>Doughnuts<br><i>Cake parfait</i></div>
    <div style="position:absolute;left:150px;right:150px;top:1190px;height:3px;background:${R};opacity:.5"></div>
    <div style="position:absolute;left:0;right:0;top:1240px;text-align:center;color:${D};font-weight:600;font-size:40px">Order a surprise box</div>
    <div style="position:absolute;left:0;right:0;top:1310px;text-align:center;color:${R};font-weight:700;font-size:58px">${WA}</div>`, C)],
  card_back: [640, 1050, base(640, 1050, `<img src="${A}logo-butter.png" style="position:absolute;left:120px;top:400px;width:400px">`, R)],
  card_front: [640, 1050, base(640, 1050, `
    <img src="${A}logo-raspberry.png" style="position:absolute;left:200px;top:110px;width:240px">
    <div style="position:absolute;left:0;right:0;top:420px;text-align:center;color:${D}">
      <div class="f" style="font-size:66px;color:${R}">Giftarious Empire</div>
      <div class="k" style="font-size:21px;margin-top:14px">Cakes · Treats · Surprises</div></div>
    <div style="position:absolute;left:150px;right:150px;top:640px;height:2px;background:${R};opacity:.4"></div>
    <div style="position:absolute;left:0;right:0;top:700px;text-align:center;color:${D};font-size:28px;line-height:1.75;font-weight:600">
      WhatsApp ${WA}<br>giftarious-empire.vercel.app<br>Calabar, Nigeria</div>`, C)],
  van_text: [1400, 300, base(1400, 300, `
    <div class="k" style="text-align:center;color:${R};font-size:44px;letter-spacing:.16em;padding-top:36px;white-space:nowrap">Cakes · Small chops · Surprises</div>
    <div style="text-align:center;color:${D};font-weight:700;font-size:92px;margin-top:18px;white-space:nowrap">WhatsApp ${WA}</div>`, 'transparent')],
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  for (const [name, [w, h, html]] of Object.entries(designs)) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const f = path.join(out, '_' + name + '.html'); fs.writeFileSync(f, html);
    await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(out, name + '.png'), omitBackground: name === 'van_text' });
    fs.unlinkSync(f); await p.close(); console.log('design', name);
  }
  // the live website on a phone
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.goto('https://giftarious-empire.vercel.app', { waitUntil: 'networkidle' }).catch(() => {});
  await p.waitForTimeout(4500);
  await p.screenshot({ path: path.join(out, 'site-phone.png') });
  console.log('design site-phone');
  await b.close();
})();
