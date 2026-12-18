const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
(async()=>{const P=JSON.parse(fs.readFileSync('plan.json'));const FPS=30,NF=Math.round(P.end*FPS);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/anim.html');await p.evaluate(()=>document.fonts.load('100px Anton').then(()=>document.fonts.load('40px Cinzel')));
await p.evaluate(([a,b2,c])=>setup(a,b2,c),[P.shots,P.caps,P.tags]);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-i','mix.wav','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','noah.mp4'],{stdio:['pipe','inherit','inherit']});
const t0=Date.now();
for(let f=0;f<NF;f++){const d=await p.evaluate(t=>frame(t,0.92),f/FPS);const buf=Buffer.from(d.slice(d.indexOf(',')+1),'base64');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%300===0)console.log('frame',f,'/',NF,((Date.now()-t0)/1000).toFixed(0)+'s');}
ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(errs.length?errs.slice(0,3):'done',((Date.now()-t0)/1000).toFixed(0)+'s');await b.close();})();
