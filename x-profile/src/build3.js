// v3: AI-painted luxury background (Seedream 5.5, native 3840x1280) + the real portrait + exact type set in code.
// Usage: node src/build3.js <background.png> [outDir]
const fs = require('fs');
const path = require('path');
const {chromium} = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const BG = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3] || path.join(ROOT, 'out3'));
fs.mkdirSync(OUT, {recursive: true});
const file = (p) => 'file://' + p;

const css = `
@font-face{font-family:Cinzel;font-weight:900;src:url(${file(path.join(ROOT, 'fonts', 'cinzel-latin-900-normal.woff2'))})}
*{margin:0;padding:0;box-sizing:border-box}
.foil{background:linear-gradient(180deg,#FFF6D2 0%,#F3D27A 20%,#D9A936 42%,#8F6513 52%,#C4932A 60%,#EBC96C 80%,#FFF1BE 100%);
      -webkit-background-clip:text;background-clip:text;color:transparent}`;

// ---- cover 1500x500 CSS px, rendered at 2.56x = 3840x1280 (the background's native size, so no resampling) ----
const W = 1500, H = 500;
const cover = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
body{width:${W}px;height:${H}px;overflow:hidden}
.bg{position:absolute;inset:0;background:url(${file(BG)}) center/cover no-repeat}
.halo{position:absolute;left:${process.env.CX - 330}px;width:660px;top:70px;height:360px;background:radial-gradient(ellipse at center,rgba(255,253,246,.8) 0%,rgba(255,253,246,.5) 42%,rgba(255,253,246,0) 70%)}
.wm{position:absolute;left:${process.env.CX - 260}px;width:520px;top:0;height:${H}px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.ln{display:block;text-align:center;margin:3px 0;padding-left:.29em}
.sep{display:flex;align-items:center;justify-content:center;gap:10px;margin:7px 0}
.sep i{display:block;height:1.1px;width:70px;background:#0B0A09}
.sep b{display:block;width:6px;height:6px;transform:rotate(45deg);background:linear-gradient(135deg,#FFF0B3,#B8862A)}
.t{font-family:Cinzel;font-weight:900;white-space:nowrap;letter-spacing:.09em;line-height:1;
   filter:drop-shadow(0 1.4px 0 rgba(60,40,5,.55)) drop-shadow(0 10px 22px rgba(120,85,15,.22))}
.d{display:inline-block;width:.19em;height:.19em;background:#0B0A09;transform:rotate(45deg);margin:0 .05em 0 .07em;box-shadow:0 1px 2px rgba(0,0,0,.25)}
.rule{display:flex;align-items:center;gap:12px;margin-top:22px}
.rule i{display:block;height:1.3px;width:190px;background:linear-gradient(90deg,transparent,#0B0A09 30%)}
.rule i:last-child{background:linear-gradient(90deg,#0B0A09 70%,transparent)}
.rule b{display:block;width:9px;height:9px;transform:rotate(45deg);background:linear-gradient(135deg,#FFF0B3,#B8862A)}
.rule s{display:block;width:5px;height:5px;transform:rotate(45deg);background:#0B0A09}
</style></head><body>
<div class="bg"></div><div class="halo"></div>
<div class="wm" id="t">
<div class="t ln foil">FAITH<span class="d"></span></div><div class="sep"><i></i><b></b><i></i></div>
<div class="t ln foil">HEALTH<span class="d"></span></div><div class="sep"><i></i><b></b><i></i></div>
<div class="t ln foil">WEALTH<span class="d"></span></div></div>
<script>Promise.all([document.fonts.ready,new Promise(r=>{const i=new Image();i.onload=r;i.src='${file(BG)}'})]).then(()=>{
const ls=[...document.querySelectorAll('.ln')];let s=Number('${process.env.FS || 74}');ls.forEach(l=>l.style.fontSize=s+'px');
while(Math.max(...ls.map(l=>l.scrollWidth))>500&&s>30){s--;ls.forEach(l=>l.style.fontSize=s+'px')}
document.body.dataset.ready='1'})</script></body></html>`;

// ---- profile photo 400 CSS px at 4x = 1600: a crop of the same painted background + the real HD portrait ----
const A = 400;
const avatar = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
body{width:${A}px;height:${A}px;overflow:hidden}
.bg{position:absolute;inset:0;background:url(${file(BG)}) no-repeat;background-size:auto 520px;background-position:${process.env.AV_X || '92%'} 50%}
.ring{position:absolute;left:50%;top:50%;width:356px;height:356px;margin:-178px 0 0 -178px;border-radius:50%;
      background:conic-gradient(from 210deg,#8F6513,#F3D27A,#FFF6D2,#C4932A,#8F6513,#EBC96C,#FFF1BE,#B8862A,#8F6513);
      box-shadow:0 0 0 1.6px #0B0A09, 0 14px 40px rgba(90,60,10,.28)}
.ph{position:absolute;left:50%;top:50%;width:334px;height:334px;margin:-167px 0 0 -167px;border-radius:50%;overflow:hidden;
    background:linear-gradient(rgba(255,253,248,.42),rgba(255,253,248,.42)),url(${file(BG)}) no-repeat;background-size:auto 900px;background-position:58% 30%;box-shadow:inset 0 0 0 1px rgba(11,10,9,.55)}
.ph img{position:absolute;left:-33px;top:-5px;width:400px;height:400px}
</style></head><body>
<div class="bg"></div><div class="ring"></div><div class="ph"><img id="p" src="${file(path.join(ROOT, 'src', 'portrait_hd.png'))}"></div>
<script>Promise.all([document.getElementById('p').decode(),new Promise(r=>{const i=new Image();i.onload=r;i.src='${file(BG)}'})]).then(()=>document.body.dataset.ready='1')</script>
</body></html>`;

(async () => {
  fs.writeFileSync(path.join(OUT, 'cover.html'), cover);
  fs.writeFileSync(path.join(OUT, 'avatar.html'), avatar);
  const b = await chromium.launch();
  const shoot = async (html, w, h, dpr, out) => {
    const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: dpr});
    await p.goto(file(path.join(OUT, html)));
    await p.waitForFunction(() => document.body.dataset.ready === '1', null, {timeout: 60000});
    await p.waitForTimeout(400);
    await p.screenshot({path: path.join(OUT, out)});
    await p.close();
  };
  await shoot('cover.html', W, H, 2.56, 'x-cover-3840x1280.png');
  await shoot('avatar.html', A, A, 4, 'x-profile-1600x1600.png');
  await b.close();
  console.log('rendered', OUT);
})();
