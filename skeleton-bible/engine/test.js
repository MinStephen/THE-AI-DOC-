const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const P=JSON.parse(fs.readFileSync('plan.json'));const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/anim.html');await p.evaluate(()=>document.fonts.load('100px Anton').then(()=>document.fonts.load('40px Cinzel')));
await p.evaluate(([a,b2,c])=>setup(a,b2,c),[P.shots,P.caps,P.tags]);
const ts=process.argv.slice(2).map(Number);
for(const t of ts){const d=await p.evaluate(t=>frame(t,0.85),t);fs.writeFileSync(`t_${t}.jpg`,Buffer.from(d.split(',')[1],'base64'));}
console.log(errs.slice(0,5).join('\n')||'no errors');await b.close();})();
