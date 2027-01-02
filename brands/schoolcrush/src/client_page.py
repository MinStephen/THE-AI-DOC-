# one self-contained HTML file: light previews to look at, full-size originals inside for the download buttons
import glob,base64,io,os,html,sys
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image
B='/home/user/THE-AI-DOC-/brands/schoolcrush/'; b64=lambda b:base64.b64encode(b).decode(); ft=lambda n:b64(open('/home/user/schoolcrush/fonts/'+n,'rb').read())
SEC=[('Five bags,','one purple',['07-courier-nylon|Courier nylon','08-shop-nylon|Shop nylon','09-market-nylon-white|Carrier nylon, white','10-market-nylon-purple|Carrier nylon, purple','11-gift-bag|Gift bag']),
('Then they','open it',['14-tissue-and-sticker|Tissue paper and sticker','12-delivery-box|Delivery box','13-product-box|Gift box','15-thank-you-card|Thank you card','17-tags|Product tags']),
('Worn, carried,','handed out',['19-tee|T-shirt','20-hoodie|Hoodie','21-mug|Mug','22-bottle|Water bottle','23-staff-badge|Staff badge','16-business-cards|Business cards','18-flyer|Flyer']),
('On the road,','on the phone',['24-van|Delivery van','25-website|Website','26-instagram|Instagram']),
('Same logo,','sharper rules',['01-logo|Logo','02-logo-versions|Logo versions','03-idea|The idea','04-colours|Colours','05-type|Type','06-pattern|Pattern'])]
def one(f):
    im=Image.open(f'full/{f}.png').convert('RGB'); o=io.BytesIO(); im.save(o,'JPEG',quality=92,subsampling=0,optimize=True); p=io.BytesIO(); q=im.copy(); q.thumbnail((1000,1250),3); q.save(p,'WEBP',quality=84,method=5)
    open(f'full/{f}.jpg','wb').write(o.getvalue()); return f,(im.size,o.getvalue(),p.getvalue())
names=[x.split('|')[0] for s in SEC for x in s[2]]; assert len(set(names))==26; D=dict(T(4).map(one,names))
dl='<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3v10M5.5 9L10 13.5 14.5 9M4 17h12"/></svg>'
ar=lambda d:f'<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{d}"/></svg>'
def fig(x):
    f,t=x.split('|'); (w,h),full,pv=D[f]
    return f'<figure><button class="see" type="button" aria-label="Open {html.escape(t)} full size"><img src="data:image/webp;base64,{b64(pv)}" alt="SchoolCrush {html.escape(t)}" width="{w}" height="{h}"></button><figcaption><b>{html.escape(t)}</b><span>{w} × {h}, {len(full)/1e6:.1f} MB</span></figcaption><a class="get" download="SchoolCrush-{f}.jpg" href="data:image/jpeg;base64,{b64(full)}">{dl}Download photo</a></figure>'
rows=''.join(f'<section><div class="in hd"><h2><i>{a}</i>{b}</h2><div class="nav"><button type="button" data-d="-1" aria-label="Previous photo">{ar("M12 4L6 10l6 6")}</button><button type="button" data-d="1" aria-label="Next photo">{ar("M8 4l6 6-6 6")}</button></div></div><div class="row" tabindex="0" role="region" aria-label="{a} {b}">{"".join(map(fig,l))}</div></section>' for a,b,l in SEC)
tot=sum(len(d[1]) for d in D.values())/1e6
logo=open(B+'out/logo/logo-white.svg').read()
out='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SchoolCrush — Brand identity</title>
<style>
@font-face{font-family:Cor;src:url(data:font/woff2;base64,@COR) format("woff2");font-style:italic;font-weight:300 700}
@font-face{font-family:Out;src:url(data:font/woff2;base64,@OUT) format("woff2");font-weight:100 900}
:root{--purple:#9106B7;--petal:#DD92ED;--ink:#1A0094;--blush:#FDF5FF}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--blush);color:var(--ink);font:17px/1.55 Out,system-ui,sans-serif;overflow-x:clip;color-scheme:light}
img{display:block;max-width:100%;height:auto}a{color:inherit}button{font:inherit;cursor:pointer}svg{flex:none}
.in{max-width:1240px;margin:0 auto;padding-inline:20px}
header{background:var(--purple);color:#fff}header .in{display:grid;grid-template-columns:1.05fr .95fr;align-items:end;gap:40px;padding-top:48px}
header .logo svg{display:block;width:min(300px,72vw);height:auto}h1{font:800 clamp(38px,5.4vw,64px)/1.02 Out;letter-spacing:-.02em;margin:40px 0 20px}h1 i,h2 i{display:block;font:italic 500 1.12em/1 Cor;letter-spacing:0}
header p{max-width:44ch;margin:0 0 24px}header .pic{border-radius:28px 28px 0 0;overflow:hidden;aspect-ratio:1/1.05}header .pic img{width:100%;height:100%;object-fit:cover}
.all{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:0 24px;border:0;border-radius:26px;background:#fff;color:var(--purple);font-weight:700;margin-bottom:56px}.all:hover{background:var(--petal);color:var(--ink)}
section{padding:60px 0}section:nth-of-type(even){background:#F3DDF8}
.hd{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:24px}h2{font:800 clamp(28px,3.6vw,42px)/1.04 Out;letter-spacing:-.015em;margin:0}
.nav{display:none;gap:10px;flex:none}.js .nav{display:flex}.nav button{width:46px;height:46px;border-radius:50%;border:2px solid var(--purple);background:#fff;color:var(--purple);display:grid;place-items:center;padding:0}.nav button:hover{background:var(--purple);color:#fff}
:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.row{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px max(20px,calc((100vw - 1200px)/2)) 14px;scroll-padding-inline:max(20px,calc((100vw - 1200px)/2));scrollbar-color:var(--petal) transparent}
figure{flex:0 0 min(78vw,390px);margin:0;scroll-snap-align:start}.see{display:block;width:100%;padding:0;border:0;background:var(--petal);border-radius:20px;overflow:hidden}.see img{width:100%;aspect-ratio:4/5;object-fit:cover}
figcaption{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:12px 4px 10px;line-height:1.3}figcaption b{font-weight:700}figcaption span{font-size:13px;white-space:nowrap}
.get{display:flex;align-items:center;justify-content:center;gap:10px;min-height:50px;border-radius:25px;background:var(--purple);color:#fff;font-weight:700;text-decoration:none}.get:hover{background:var(--ink)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:24px 64px}.two p{margin:0 0 14px;max-width:62ch}.story{background:var(--petal)}
footer{background:var(--ink);color:#fff;padding:44px 0;font-size:15px}footer p{margin:0 0 10px;max-width:80ch}
dialog{border:0;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:var(--ink);color:#fff}dialog[open]{display:grid;grid-template-rows:1fr auto}dialog::backdrop{background:var(--ink)}
.big{display:grid;place-items:center;overflow:auto;padding:12px}.big img{max-width:100%;max-height:calc(100dvh - 130px);object-fit:contain}.bar{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px;padding:10px 16px 20px}.bar .get{background:#fff;color:var(--purple);padding:0 24px}.bar button{min-height:50px;padding:0 24px;border-radius:25px;border:2px solid #fff;background:none;color:#fff;font-weight:700}.bar p{flex-basis:100%;margin:0;text-align:center;font-size:14px}
@media(max-width:760px){header .in,.two{grid-template-columns:1fr}header .in{gap:0;padding-top:30px}.all{margin-bottom:34px}h1{margin-top:30px}section{padding:46px 0}}
@media(prefers-reduced-motion:no-preference){.row{scroll-behavior:smooth}}
</style></head><body>
<header><div class="in"><div><div class="logo">@LOGO</div><h1><i>Dear crush,</i>it’s here.</h1><p>The full SchoolCrush brand: the logo, the colours and every nylon, box, tag and T-shirt a customer might hold. Swipe through, and download any photo in full quality.</p><button class="all" type="button" hidden>@DL<span>Download all 26 photos (@TOT MB)</span></button></div><div class="pic"><img src="data:image/webp;base64,@HERO" alt="Purple SchoolCrush courier nylon"></div></div></header>
<main>@ROWS</main>
<section class="story"><div class="in two"><h2><i>One flower,</i>four petals</h2><div><p>SchoolCrush speaks to its customers like a crush would: “Dear crushes”. The flower on the logo has four petals for the four things students come for: to study, to create, to look good and to feel at home. They all meet at one point, and that point is SchoolCrush.</p><p>So the parcel does the talking. The nylon says “Dear crush, it’s here.” The sticker says “Dear crush, open me.” The thank you card asks to see you again.</p></div></div></section>
<footer><div class="in"><p>These are previews on free stock photos, not photos of printed items. Photos from <a href="https://graphicgoogle.com/">Graphic Google</a>, <a href="https://mockups-design.com/">Mockups Design</a>, <a href="https://www.pixpine.com/">Pixpine</a> and <a href="https://country4k.com/">Country4k</a>.</p><p>When you post these pictures online, please include a link to graphicgoogle.com. It is their condition for free use.</p></div></footer>
<dialog aria-label="Photo"><div class="big"><img alt=""></div><div class="bar"><p>On iPhone, press and hold the photo to save it to Photos.</p><a class="get" href="#">@DLDownload photo</a><button type="button">Close</button></div></dialog>
<script>{
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],root=document.documentElement,all=$('.all'),box=$('dialog'),big=$('.big img'),G=$$('figure .get');
root.classList.add('js');all.hidden=false;
const bytes=a=>{const s=atob(a.getAttribute('href').split(',')[1]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
const save=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
const grab=a=>save(new Blob([bytes(a)],{type:'image/jpeg'}),a.download);
G.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();grab(a)}));
// plain zip, no compression: the photos go in exactly as they are
const tab=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0}),crc=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=tab[(c^u[i])&255]^c>>>8;return(c^0xFFFFFFFF)>>>0};
const rec=(sig,f)=>{const n=sig===0x04034b50?30:46,v=new DataView(new ArrayBuffer(n)),o=n===30?0:2;v.setUint32(0,sig,true);if(o)v.setUint16(4,20,true);v.setUint16(4+o,20,true);v.setUint16(12+o,0x5C21,true);v.setUint32(14+o,f.crc,true);v.setUint32(18+o,f.len,true);v.setUint32(22+o,f.len,true);v.setUint16(26+o,f.name.length,true);if(o)v.setUint32(42,f.at,true);return v.buffer};
all.addEventListener('click',async()=>{const t=$('span',all),was=t.textContent;all.disabled=true;try{const parts=[],F=[],enc=new TextEncoder();let at=0;for(const[i,a]of G.entries()){t.textContent=`Getting photo ${i+1} of ${G.length}`;await new Promise(r=>setTimeout(r));const u=bytes(a),f={name:enc.encode(a.download),crc:crc(u),len:u.length,at};F.push(f);parts.push(rec(0x04034b50,f),f.name,new Blob([u]));at+=30+f.name.length+u.length}
let cd=0;for(const f of F){parts.push(rec(0x02014b50,f),f.name);cd+=46+f.name.length}const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,F.length,true);e.setUint16(10,F.length,true);e.setUint32(12,cd,true);e.setUint32(16,at,true);parts.push(e.buffer);save(new Blob(parts,{type:'application/zip'}),'SchoolCrush-photos.zip');t.textContent='Done. Check your downloads'}catch{t.textContent='That didn’t work. Use the buttons under each photo'}setTimeout(()=>{t.textContent=was;all.disabled=false},5000)});
const go=(r,d)=>r.scrollBy({left:d*(r.firstElementChild.offsetWidth+16)});
$$('.nav button').forEach(b=>b.addEventListener('click',()=>go($('.row',b.closest('section')),+b.dataset.d)));
$$('.row').forEach(r=>r.addEventListener('keydown',e=>{if(e.target===r&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();go(r,e.key==='ArrowRight'?1:-1)}}));
let url,now;$$('.see').forEach(b=>b.addEventListener('click',()=>{now=$('.get',b.parentNode);url=URL.createObjectURL(new Blob([bytes(now)],{type:'image/jpeg'}));big.src=url;big.alt=$('img',b).alt;box.showModal()}));
$('.bar .get').addEventListener('click',e=>{e.preventDefault();grab(now)});$('.bar button').addEventListener('click',()=>box.close());box.addEventListener('close',()=>{big.removeAttribute('src');URL.revokeObjectURL(url)});
}</script></body></html>'''
for k,v in {'@LOGO':logo.replace('<svg ','<svg role="img" aria-label="SchoolCrush" ',1),'@DL':dl,'@TOT':f'{tot:.0f}','@HERO':b64(D['07-courier-nylon'][2]),'@COR':ft('cormorant-italic.woff2'),'@OUT':ft('outfit.woff2'),'@ROWS':rows}.items(): out=out.replace(k,v)
p=B+'SchoolCrush-brand-identity.html'; open(p,'w').write(out); print(p,round(os.path.getsize(p)/1e6,1),'MB; photos',round(tot,1),'MB')
