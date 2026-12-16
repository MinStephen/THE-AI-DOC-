// node renderov.js <ov.js> <dur> <outdir> [fps] [from] [to]
// Loads the library (fonts + motion*.js) plus ov.js, which must define OV(ctx, t) on a 1920x1080 canvas,
// and writes transparent PNG frames outdir/f_00001.png ...
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [ov,durS,out,fpsS='30',fromS='0',toS]=process.argv.slice(2);const fps=+fpsS,N=Math.round(+durS*fps),A=Math.round(+fromS*fps),B=toS?Math.round(+toS*fps):N;
fs.mkdirSync(out,{recursive:true});
const SITE='/home/user/THE-AI-DOC-/motion-library/site/';
const ff=(f,w,file)=>`@font-face{font-family:${f};font-weight:${w};src:url(${SITE}fonts/${file})}`;
const BASE=path.dirname(path.resolve(ov))+'/';const html=`<!doctype html><meta charset=utf-8><style>${ff('Unbounded',800,'unbounded-latin-800-normal.woff2')}${ff('Inter',400,'inter-latin-400-normal.woff2')}${ff('Inter',600,'inter-latin-600-normal.woff2')}${ff('Inter',700,'inter-latin-700-normal.woff2')}${ff('"JetBrains Mono"',400,'jetbrains-mono-latin-400-normal.woff2')}${ff('"JetBrains Mono"',600,'jetbrains-mono-latin-600-normal.woff2')}</style>
<base href="file://${BASE}"><body style="margin:0;background:transparent"><span style="font:800 10px Unbounded">a</span><span style="font:400 10px Inter">a</span><span style="font:600 10px Inter">a</span><span style="font:700 10px Inter">a</span><span style="font:10px 'JetBrains Mono'">a</span><span style="font:600 10px 'JetBrains Mono'">a</span>
<canvas id=c width=1080 height=1920></canvas>
<script src="${SITE}motion.js"></script><script src="${SITE}motion2.js"></script><script src="${SITE}motion3.js"></script><script src="${SITE}motion4.js"></script><script src="${SITE}motion5.js"></script><script src="${path.join(path.dirname(path.resolve(ov)),'data.js')}"></script><script src="${path.resolve(ov)}"></script></body>`;
const hp=path.join(path.dirname(path.resolve(ov)),'_render.html');fs.writeFileSync(hp,html);
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+hp);await p.evaluate(()=>document.fonts.ready);await p.evaluate(()=>window.READY);await p.waitForTimeout(300);
const LIST=process.env.TIMES?process.env.TIMES.split(',').map(x=>Math.round(+x*fps)):null;
for(const i of (LIST||Array.from({length:B-A},(_,k)=>A+k))){const d=await p.evaluate(t=>{const c=document.getElementById('c'),x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,1080,1920);x.globalAlpha=1;x.filter='none';x.shadowBlur=0;OV(x,t);return c.toDataURL('image/png')},i/fps);
 fs.writeFileSync(path.join(out,'f_'+String(i+1).padStart(5,'0')+'.png'),Buffer.from(d.split(',')[1],'base64'));
 if(errs.length){console.log('error at',i/fps,errs);break}}
console.log('done',B-A,'frames',errs);await b.close();})();
