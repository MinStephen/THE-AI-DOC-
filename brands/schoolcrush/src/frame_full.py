# crop every photo to 4:5 around the product; plain studio backgrounds are continued where the crop needs more room
import cv2,numpy as np,sys
R='raw/'; 
def ext(im,t,b,slope=0,mode='edge'):
    h,w=im.shape[:2]
    if mode=='reflect':
        S=270; f=lambda k:(k%(2*S)) if (k%(2*S))<S else 2*S-1-(k%(2*S)); return im[[f(k) for k in range(t,0,-1)]+list(range(h))+[h-1-f(k) for k in range(1,b+1)]]
    rng=np.random.default_rng(3)
    def side(rows,n,sgn):
        row=cv2.GaussianBlur(rows.mean(0,keepdims=True).astype(np.float32),(0,0),6); o=np.zeros((n,w,3),np.float32)
        for k in range(n): x=np.clip(np.arange(w)-sgn*slope*(k+1),0,w-1).astype(int); o[k]=row[0,x]
        return o+rng.normal(0,1.1,(n,w,1)).astype(np.float32)
    T=side(im[:8],t,-1)[::-1] if t else im[:0]; Bm=side(im[-8:],b,1) if b else im[:0]
    return np.clip(np.concatenate([T.astype(np.float32),im.astype(np.float32),Bm.astype(np.float32)]),0,255).astype(np.uint8)
# name: centre x, centre y, crop height (source px), slope/mode
F={'courier':(2380,2230,4100,0),'shop':(1500,1000,1950,0),'handle1':(1911,1083,2130,0),'handle2':(1975,1050,2900,0),'gift':(2000,1560,2950,0),'sticker':(2003,1589,2600,0),'delivery':(2496,1950,4350,0),'box':(2490,1870,3700,0),
'thanks':(2490,1740,4700,1.1),'cards':(2460,1830,3700,0),'tags':(1465,1010,2600,0),'badge':(2020,1500,3000,0),'tee':(1500,1000,2250,0),'hoodie':(3000,2250,4500,0),'mug':(2270,1540,3000,0),'bottle':(2490,1870,3500,0),'flyer':(2010,1490,4000,'reflect'),'phone':(2500,1830,3600,0)}
for k in (sys.argv[1:] or F):
    cx,cy,h,sl=F[k]; im=cv2.imread(R+k+'.png'); H,W=im.shape[:2]; w=int(h*.8); y=int(cy-h/2); x=int(cx-w/2)
    t,b=max(0,-y),max(0,y+h-H)
    if t or b: im=ext(im,t,b,0 if sl=='reflect' else sl,'reflect' if sl=='reflect' else 'edge'); y+=t
    assert x>=0 and x+w<=W,(k,x,w,W); k5=max(405,h//5); c=cv2.resize(im[y:y+h,x:x+w],(k5*4,k5*5),interpolation=cv2.INTER_AREA if k5*5<h else cv2.INTER_CUBIC); cv2.imwrite('crop2/'+k+'.png',c); print(k,k5*4,k5*5)
