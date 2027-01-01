# Puts the real Giftarious crest over the old gold badge on the bottled-drinks photo, and remakes the heart tiles that showed other logos.
import math
from PIL import Image,ImageDraw,ImageFilter
R,C=(163,18,43),(255,250,235)
logo=Image.open('media/logo-raspberry.png').convert('RGBA')
def seal(r,S=3):
    n=int(r*2.1)*S; im=Image.new('RGBA',(n,n),(0,0,0,0)); d=ImageDraw.Draw(im); c=n/2; rr=r*S
    pts=[(c+math.cos(a)*(rr*(.978+.022*math.cos(a*44))),c+math.sin(a)*(rr*(.978+.022*math.cos(a*44)))) for a in [i/2880*2*math.pi for i in range(2880)]]
    d.polygon(pts,fill=R+(255,)); 
    for k,f in ((.925,C),(.905,R),(.895,C)): d.ellipse([c-rr*k,c-rr*k,c+rr*k,c+rr*k],fill=f+(255,))
    im=im.resize((n//S,n//S),Image.LANCZOS); w=int(r*1.37); l=logo.resize((w,round(w*604/640)),Image.LANCZOS)
    im.alpha_composite(l,(im.width//2-w//2,im.height//2-l.height//2-int(r*.035))); return im
def put(bg,cx,cy,r):
    s=seal(r); sh=Image.new('RGBA',bg.size,(0,0,0,0)); a=s.split()[3].point(lambda v:int(v*.55)); k=Image.new('RGBA',s.size,(40,4,12,255)); k.putalpha(a)
    sh.paste(k,(cx-s.width//2,cy-s.height//2+int(r*.05)),k); bg=Image.alpha_composite(bg,sh.filter(ImageFilter.GaussianBlur(r*.05))); bg.alpha_composite(s,(cx-s.width//2,cy-s.height//2)); return bg
z=Image.open('media/zobo.jpg').convert('RGBA'); z=put(z,762,1345,505).convert('RGB'); z.save('media/zobo-crest.jpg',quality=96,subsampling=0)
x0,y0,w=180,700,1164; z.crop((x0,y0,x0+w,y0+round(w*375/340))).resize((340,375),Image.LANCZOS).save('media/th/zobo.jpg',quality=95)
t=Image.new('RGBA',(340,375),C+(255,)); l=logo.resize((310,round(310*604/640)),Image.LANCZOS); t.alpha_composite(l,(15,(375-l.height)//2)); t.convert('RGB').save('media/th/crest.jpg',quality=95)
L=Image.open('media/lady.png').convert('RGBA'); print(L.size,L.getbbox()); b=L.getbbox(); s=b[2]-b[0]; h=round(s*375/340); g=Image.new('RGBA',(s,h),R+(255,)); q=L.crop((b[0],b[1],b[2],min(b[3],b[1]+h-int(s*.06)))); g.alpha_composite(q,(0,int(s*.06))); g.convert('RGB').resize((340,375),Image.LANCZOS).save('media/th/lady-t.jpg',quality=95)
