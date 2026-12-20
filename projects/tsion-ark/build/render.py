import json, sys, math, subprocess, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S, FMT, WID, NW = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
FPS=30
tl=json.load(open(f"{S}/build/timeline.json"))
TOTAL=tl['total']; NF=int(round(TOTAL*FPS))
if FMT=="16x9": W,H=1920,1080
else: W,H=1080,1920
rng=np.random.default_rng(7)
# ---------- fonts
F_SER=f"{S}/fonts/CormorantGaramond.ttf"; F_INT="/usr/share/fonts/opentype/inter/"
def ser(sz,w=500):
    f=ImageFont.truetype(F_SER,sz)
    try: f.set_variation_by_axes([w])
    except Exception: pass
    return f
def inter(sz,st="Regular"): return ImageFont.truetype(F_INT+f"Inter-{st}.otf",sz)
K = 1.0 if FMT=="16x9" else 1.0
CAP = inter(36 if FMT=="16x9" else 44, "Regular")
LAB = inter(26 if FMT=="16x9" else 30, "Medium")
SMALL = inter(24 if FMT=="16x9" else 28, "Light")
TITLE = ser(128 if FMT=="16x9" else 112, 500)
WORD = ser(96 if FMT=="16x9" else 104, 500)
BIG = ser(200 if FMT=="16x9" else 190, 400)
# ---------- image band geometry
if FMT=="16x9":
    BX,BY,BW,BH = 0,0,W,H
    BAR=int((H - W/2.39)/2)
else:
    BH=1240; BW=W; BX=0; BY=(H-BH)//2-60; BAR=0
# ---------- stills: base + bloom (precomputed), graded mono with cool shadows
stills={}
def load(i):
    if i in stills: return stills[i]
    im=Image.open(f"{S}/dl/site/w{i}.jpg").convert("RGB")
    up=im.resize((im.width*2, im.height*2), Image.LANCZOS)
    a=np.asarray(up).astype(np.float32)/255.0
    lum=a@np.array([0.299,0.587,0.114],np.float32)
    hi=np.clip((lum-0.55)/0.45,0,1)
    bl=np.asarray(Image.fromarray((hi*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(28))).astype(np.float32)/255.0
    stills[i]=(Image.fromarray(np.clip(a*255,0,255).astype(np.uint8)), Image.fromarray((bl*255).astype(np.uint8)))
    return stills[i]
# ---------- static layers
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
cx,cy=W/2,H/2
vig=1.0-0.55*np.clip(((xx-cx)/(W*0.62))**2+((yy-cy)/(H*0.62))**2,0,1)**1.4
vig=vig[...,None].astype(np.float32)
grains=[rng.normal(0,1,(H//2,W//2)).astype(np.float32) for _ in range(10)]
grains=[np.asarray(Image.fromarray(((g*40)+128).clip(0,255).astype(np.uint8)).resize((W,H),Image.BILINEAR)).astype(np.float32)-128 for g in grains]
# band mask for 9:16 (soft fade top/bottom)
bandmask=None
if FMT!="16x9":
    m=np.zeros((H,W),np.float32); f=220
    for y in range(BY,BY+BH):
        d=min(y-BY,BY+BH-1-y); m[y,:]=min(1.0,d/f)**1.6
    bandmask=m[...,None]
# dust particles
NP=70
P=dict(x=rng.uniform(0,W,NP), y=rng.uniform(0,H,NP), vx=rng.normal(0,6,NP), vy=rng.uniform(-14,-3,NP),
       r=rng.uniform(0.8,2.6,NP), a=rng.uniform(0.15,0.6,NP), ph=rng.uniform(0,6.28,NP))
def dust(t, strength):
    lay=Image.new("L",(W,H),0); dr=ImageDraw.Draw(lay)
    x=(P['x']+P['vx']*t)%W; y=(P['y']+P['vy']*t)%H
    al=P['a']*(0.6+0.4*np.sin(P['ph']+t*1.3))*strength
    for i in range(NP):
        r=P['r'][i]; dr.ellipse([x[i]-r,y[i]-r,x[i]+r,y[i]+r], fill=int(255*al[i]))
    return np.asarray(lay.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)[...,None]/255.0
def ease(u): u=min(max(u,0),1); return u*u*(3-2*u)
def env(t, start, dur, fin=0.45, fout=0.45):
    lt=t-start; return ease(lt/fin)*ease((dur-lt)/fout)
# ---------- text helpers
def tracked(draw, xy, text, font, fill, track=0.0, anchor="mm"):
    # draw with letter spacing, centred at xy
    widths=[draw.textlength(c,font=font) for c in text]
    sp=font.size*track; total=sum(widths)+sp*(len(text)-1)
    x=xy[0]-total/2 if anchor[0]=="m" else xy[0]
    for c,w in zip(text,widths):
        draw.text((x,xy[1]),c,font=font,fill=fill,anchor="lm"); x+=w+sp
    return total
def wrap(draw, text, font, maxw):
    words=text.split(); lines=[]; cur=""
    for w in words:
        t2=(cur+" "+w).strip()
        if draw.textlength(t2,font=font)<=maxw: cur=t2
        else: lines.append(cur); cur=w
    if cur: lines.append(cur)
    return lines
logo=Image.open(f"{S}/build/ark-logo.png").convert("RGBA")
def paste_logo(img, cxp, cyp, width, alpha, glow=0.0):
    lw=int(width); lh=int(logo.height*lw/logo.width)
    L=logo.resize((lw,lh),Image.LANCZOS)
    if glow>0:
        g=L.split()[3].filter(ImageFilter.GaussianBlur(lw*0.03))
        gl=Image.new("RGBA",L.size,(220,230,255,0)); gl.putalpha(g.point(lambda v:int(v*glow*alpha)))
        img.alpha_composite(gl,(int(cxp-lw/2),int(cyp-lh/2)))
    a=L.split()[3].point(lambda v:int(v*alpha)); L.putalpha(a)
    img.alpha_composite(L,(int(cxp-lw/2),int(cyp-lh/2)))
CAPY = H-BAR//2 if FMT=="16x9" else BY+BH+90
def draw_caps(img, sc, t):
    dr=ImageDraw.Draw(img)
    for a,b,txt in sc.get('caps',[]):
        if a-0.05<=t<=b+0.15:
            al=ease((t-a+0.05)/0.18)*ease((b+0.15-t)/0.18)
            maxw=W*0.78 if FMT=="16x9" else W*0.84
            ls=wrap(dr,txt,CAP,maxw); lh=CAP.size*1.32
            if FMT=="16x9" and len(ls)>1: y0=CAPY-lh*(len(ls)-1)/2- (lh*0.5 if len(ls)>1 else 0)
            else: y0=CAPY-lh*(len(ls)-1)/2
            for k,l in enumerate(ls):
                y=y0+k*lh
                dr.text((W/2+2,y+2),l,font=CAP,fill=(0,0,0,int(160*al)),anchor="mm")
                dr.text((W/2,y),l,font=CAP,fill=(236,236,240,int(255*al)),anchor="mm")
# ---------- frame
def frame(n):
    t=n/FPS
    sc=None
    for s in tl['scenes']:
        if s['start']<=t<s['start']+s['dur']: sc=s; break
    if sc is None: sc=tl['scenes'][-1]
    lt=t-sc['start']; u=lt/sc['dur']; E=env(t,sc['start'],sc['dur'])
    rgb=np.zeros((H,W,3),np.float32); txt=Image.new("RGBA",(W,H),(0,0,0,0)); dr=ImageDraw.Draw(txt)
    k=sc['kind']
    if k=="still":
        base,bloom=load(sc['img'])
        s0,s1,x0,y0,x1,y1=sc['kb']; e=ease(u*0.92+0.04); z=s0+(s1-s0)*e
        px=x0+(x1-x0)*e; py=y0+(y1-y0)*e
        iw,ih=base.size; ar=BW/BH
        if iw/ih>ar: ch=ih/z; cw=ch*ar
        else: cw=iw/z; ch=cw/ar
        cxs=px*iw; cys=py*ih
        cxs=min(max(cxs,cw/2),iw-cw/2); cys=min(max(cys,ch/2),ih-ch/2)
        box=(cxs-cw/2,cys-ch/2,cxs+cw/2,cys+ch/2)
        a=np.asarray(base.resize((BW,BH),Image.BICUBIC,box=box)).astype(np.float32)/255.0
        b=np.asarray(bloom.resize((BW,BH),Image.BILINEAR,box=box)).astype(np.float32)[...,None]/255.0
        pulse=0.55+0.25*math.sin(t*1.7)+0.1*math.sin(t*4.3)
        a=a+b*pulse*np.array([0.85,0.9,1.0],np.float32)*0.55
        # light sweep
        sp=(u*1.6-0.3)*BW
        sw=np.exp(-(((xx[:BH,:BW]*0.8+yy[:BH,:BW]*0.6)-sp)/(BW*0.12))**2)[...,None]*0.10
        a=a*(1+sw)
        # grade: contrast curve + cool shadows
        a=np.clip(a,0,1.4); a=a/(1+a*0.18)*1.18
        lum=a.mean(axis=2,keepdims=True)
        a=a+ (0.06*(1-lum))*np.array([-0.25,-0.05,0.35],np.float32)
        rgb[BY:BY+BH,BX:BX+BW]=a
        if bandmask is not None: rgb*=bandmask
        if 'logo_at' in sc and t>=sc['logo_at']:
            q=ease((t-sc['logo_at'])/1.2); lw=(W*0.30 if FMT=="16x9" else W*0.58)*(0.96+0.04*q)
            paste_logo(txt, W/2, BY+BH*0.42, lw, q, glow=0.9)
        if 'label' in sc and t>=sc['label'][1]:
            q=ease((t-sc['label'][1])/0.8)
            y=(BAR/2 if FMT=="16x9" else BY-10)
            tracked(dr,(W/2,y+(1-q)*12),sc['label'][0],LAB,(236,236,240,int(230*q*E)),track=0.32)
        def scrim(cy,rx,ry,q):
            m=np.exp(-(((xx-W/2)/rx)**2+((yy-cy)/ry)**2))[...,None]
            return 1-0.72*q*m
        if 'words' in sc and any(t>=w[1] for w in sc['words']):
            rgb*=scrim(BY+BH*0.5, W*0.32, BH*0.16, E)
        if 'counter' in sc and t>=sc['counter'][0]:
            rgb*=scrim(BY+BH*0.47, W*0.30 if FMT=="16x9" else W*0.5, BH*0.22, E*ease((t-sc['counter'][0])/0.8))
        if 'words' in sc:
            act=[w for w in sc['words'] if t>=w[1]]
            if act:
                w=act[-1]; q=ease((t-w[1])/0.35)
                y=BY+BH*0.5
                tracked(dr,(W/2,y),w[0],WORD,(245,245,248,int(255*q*E)),track=0.12+0.04*q)
        if 'counter' in sc and t>=sc['counter'][0]:
            q=ease((t-sc['counter'][0])/1.6); val=int(sc['counter'][1]*q)
            y=BY+BH*0.42
            s=f"{val:,}+"; 
            dr.text((W/2,y),s,font=BIG,fill=(245,245,248,int(245*E*min(1,q*3))),anchor="mm")
            tracked(dr,(W/2,y+BIG.size*0.62),"ON THE WAITLIST",LAB,(212,212,216,int(220*E*min(1,q*3))),track=0.32)
        dstr=0.7
    elif k=="cold":
        # one bulb in a dark room: warm glow that flickers, then the power dies
        fl=0.75+0.2*math.sin(t*9.1)*math.sin(t*2.3)
        if 3.4<lt<3.55 or 6.9<lt<7.0: fl*=0.25
        die=1.0-ease((lt-(sc['dur']-1.0))/0.15)
        g=np.exp(-(((xx-W/2)/(W*0.36))**2+((yy-H*0.34)/(H*0.30))**2))[...,None]
        rgb=g*np.array([0.62,0.47,0.30],np.float32)*fl*die*ease(lt/2.0)
        q=ease((lt-0.5)/1.0)*ease((4.0-lt)/0.8)
        yloc=H*0.46
        tracked(dr,(W/2,yloc),"LAGOS, NIGERIA",LAB,(230,226,220,int(230*q)),track=0.42)
        tracked(dr,(W/2,yloc+LAB.size*1.8),"2026",SMALL,(170,166,160,int(220*q)),track=0.42)
        dstr=0.35
    elif k=="card":
        q=E
        tracked(dr,(W/2,H/2-TITLE.size*0.72),"CHAPTER "+sc['num'],SMALL,(140,140,146,int(255*q)),track=0.5)
        tracked(dr,(W/2,H/2+6),sc['title'],TITLE,(244,244,246,int(255*q)),track=0.10+0.05*ease(u))
        lw=(W*0.16)*ease(u*1.6); dr.line([(W/2-lw,H/2+TITLE.size*0.62),(W/2+lw,H/2+TITLE.size*0.62)],fill=(200,200,206,int(200*q)),width=2)
        dstr=0.6
    elif k=="end":
        q=ease(lt/1.4)
        paste_logo(txt, W/2, H*0.45, (W*0.26 if FMT=="16x9" else W*0.52)*(0.97+0.03*ease(u)), q*E, glow=0.8)
        q2=ease((lt-1.6)/0.9)
        tracked(dr,(W/2,H*0.45+(W*0.26 if FMT=="16x9" else W*0.52)*0.2+70),"YOUR MONEY.  YOUR WORLD.  YOUR CALL.",LAB,(220,220,226,int(235*q2*E)),track=0.28)
        tracked(dr,(W/2,H*0.45+(W*0.26 if FMT=="16x9" else W*0.52)*0.2+70+LAB.size*2.0),"tsionark.com",SMALL,(150,150,156,int(220*q2*E)),track=0.2)
        dstr=0.5
    else: # legal + credit
        q=E; mw=W*0.7 if FMT=="16x9" else W*0.84
        msg="Not investment advice. Crypto and market products carry risk, including loss of principal. Regulatory status and launch dates had not been publicly detailed at the time of filming."
        ls=wrap(dr,msg,SMALL,mw); y=H*0.44-len(ls)*SMALL.size*0.75
        for l in ls: dr.text((W/2,y),l,font=SMALL,fill=(165,165,170,int(230*q)),anchor="mm"); y+=SMALL.size*1.5
        dr.text((W/2,y+30),"Sources: tsionark.com · LN24 · LN247",font=SMALL,fill=(120,120,126,int(220*q)),anchor="mm")
        tracked(dr,(W/2,H*0.68),"A FILM BY STEPHEN WISDOM",LAB,(225,225,230,int(235*q)),track=0.34)
        dstr=0.3
    if k=="still": rgb=rgb*(0.25+0.75*E) if False else rgb*E
    rgb=rgb+dust(t,dstr*E if k!="cold" else dstr)*np.array([0.9,0.92,1.0],np.float32)*0.55
    rgb=rgb*vig
    rgb=rgb*255.0+grains[n%len(grains)][...,None]*(0.32 if k=="still" else 0.28)
    if BAR: rgb[:BAR]=0; rgb[H-BAR:]=0
    img=Image.fromarray(np.clip(rgb,0,255).astype(np.uint8)).convert("RGBA")
    draw_caps(txt, sc, t)
    img.alpha_composite(txt)
    return img.convert("RGB").tobytes()
# ---------- worker
a=NF*WID//NW; b=NF*(WID+1)//NW
out=f"{S}/build/{FMT}_part{WID}.mp4"
p=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
    "-c:v","libx264","-preset","medium","-crf","17","-pix_fmt","yuv420p",out],stdin=subprocess.PIPE)
for n in range(a,b):
    p.stdin.write(frame(n))
    if (n-a)%300==0: print(FMT,WID,n-a,"/",b-a,flush=True)
p.stdin.close(); p.wait(); print("done",FMT,WID)
