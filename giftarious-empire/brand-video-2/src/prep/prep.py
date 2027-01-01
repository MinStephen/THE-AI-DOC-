import cv2,numpy as np,os
M='/home/user/THE-AI-DOC-/giftarious-empire/brand-video-2/media/';A='/home/user/THE-AI-DOC-/giftarious-empire/assets/';PX='../px/';U='/root/.claude/uploads/c22b73e0-64c7-5831-822c-183d3f45da4f/'
os.makedirs(M+'th',exist_ok=True)
def rs(i,w): return cv2.resize(i,(w,round(i.shape[0]*w/i.shape[1])),interpolation=cv2.INTER_AREA if w<i.shape[1] else cv2.INTER_LANCZOS4)
def sv(n,i,w=None): cv2.imwrite(M+n+'.jpg',rs(i,w) if w else i,[1,95])
up=lambda n:cv2.imread(f'up/{n}.png'); own=lambda n:cv2.imread(f'../own/{n}.jpg')
def cr(i,x0,y0,x1,y1): h,w=i.shape[:2]; return i[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]
def lan(i,k=4):
    j=cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4); return cv2.addWeighted(j,1.5,cv2.GaussianBlur(j,(0,0),5),-.5,0)
def txt(n,src,el,k=1.0): # true lettering back in the printed topper
    a=up(n).astype(np.float32); b=lan(own(src)).astype(np.float32); m=np.zeros(a.shape[:2],np.float32); h,w=m.shape
    cv2.ellipse(m,(int(el[0]*w),int(el[1]*h)),(int(el[2]*w),int(el[3]*h)),el[4],0,360,1,-1); m=cv2.GaussianBlur(m,(0,0),10)[:,:,None]*k; return (a*(1-m)+b*m).clip(0,255).astype(np.uint8)
sv('blue',up('blue'),2300); p=up('pink'); sv('pink',p,2000)
sv('esther',up('esther')); G=txt('grad','grad-cake',(.645,.33,.31,.18,12)); sv('grad',cr(G,.13,0,.87,1)); P=txt('pinkrose','pink-cake',(.35,.195,.155,.085,5)); sv('pinkrose',cr(P,0,0,.93,1))
sv('chops',cr(up('chops'),0,.08,1,1)); sv('samtray',cr(up('samtray'),.10,0,.86,1)); sv('trays',cr(up('trays'),.085,.02,1,1)); sv('chinpile',cr(up('chinpile'),.05,0,1,1))
sv('jars',lan(own('peanut-jars'))); sv('bags',lan(own('chinchin-bags')))
z=cv2.imread(U+'23a499fc-image.jpg'); sv('zobo',lan(z,2),1500)
for a,b in {'meat-pie':'6535195','doughnuts':'3779937','parfait-jars':'15100260','buns':'31972201','samosas':'36170557','puff-puff':'13915068','money-naira':'mb-16334421','money-white':'mb-33704039','gift-box':'6045405','wedding-cake':'34596959','morning-bouquet':'31840047','pink-cake-stand':'28538039'}.items(): sv(a,cv2.imread(PX+b+'.jpg'),1200)
# cut-outs: tighten alpha, add soft shadow plates
def cut(n,i,sh=(30,.5)):
    a=i[:,:,3].astype(np.float32)/255; a=((a-.12)/.8).clip(0,1); i=i.copy(); i[:,:,3]=(a*255).astype(np.uint8); cv2.imwrite(M+n+'.png',i,[16,6])
    s=np.zeros_like(i); s[:,:,:3]=(13,3,50); s[:,:,3]=(cv2.GaussianBlur(a,(0,0),sh[0])*255*sh[1]).astype(np.uint8); cv2.imwrite(M+n+'-shadow.png',cv2.resize(s,None,fx=.5,fy=.5)) ; return i
b=cv2.imread('cut/butterfly.png',-1); cut('butterfly',b)
l=cv2.imread('cut/lady.png',-1); l=l[:int(l.shape[0]*.965)]; cut('lady',l)
f=cv2.imread('cut/food.png',-1); f=f[:int(f.shape[0]*.962)]; cut('food',f,(34,.55))
q=cv2.imread('cut/bouquet.png',-1); h,w=q.shape[:2]; pad=260; q=cv2.copyMakeBorder(q,40,40,pad,20,cv2.BORDER_CONSTANT,value=(0,0,0,0)); 
cxy=(pad+(1408-1203)/(1703-1203)*w, 40+270/605*h); R=cv2.warpAffine(q,cv2.getRotationMatrix2D(cxy,180,1),(q.shape[1],q.shape[0]))
m=np.zeros(q.shape[:2],np.float32); m[:,:pad+14]=1; m=cv2.GaussianBlur(m,(0,0),5); m[:,:pad]=1; m=m[:,:,None]; q=(q*(1-m)+R*m).astype(np.uint8)
ys,xs=np.where(q[:,:,3]>40); q=q[ys.min():ys.max()+1,xs.min():xs.max()+1]; q=cv2.copyMakeBorder(q,60,60,60,60,cv2.BORDER_CONSTANT,value=(0,0,0,0)); cut('bouquet',q); print('bouquet',q.shape,'lady',l.shape,'food',f.shape,'butterfly',b.shape)
# heart thumbnails
def th(n,i,ax=.5,ay=.5):
    h,w=i.shape[:2]; r=136/150; W,H=(w,int(w/r)) if w/h<r else (int(h*r),h); x=int((w-W)*ax); y=int((h-H)*ay); cv2.imwrite(M+'th/'+n+'.jpg',cv2.resize(i[y:y+H,x:x+W],(340,375),interpolation=cv2.INTER_AREA),[1,93])
B=up('blue'); K=up('pink'); J=lambda n:cv2.imread(M+n+'.jpg')
th('t-balloon',cr(B,.36,.29,.88,.86)); th('t-bouquet',cr(B,0,.52,.49,.95)); th('t-pinkballoon',cr(K,.04,.14,.6,.6)); th('t-pinkcake',cr(K,.47,.5,.88,.92))
fl=cv2.imread(U+'be3d63d2-image.jpg'); th('flyer',fl,.5,0); th('lady-t',fl[10:640,520:1010]); th('t-food',up('food')[1000:1960,500:2100])
th('butterfly',up('butterfly'),.5,.75); th('esther',J('esther'),.5,.9); th('samtray',J('samtray'))
for n in ['gift-box','wedding-cake','pinkrose','money-naira','grad','meat-pie','money-white','trays','doughnuts','zobo','parfait-jars','chinpile','puff-puff','morning-bouquet','chops','jars','pink-cake-stand']:
    th(n,J(n),.5,{'wedding-cake':.75,'money-naira':.35,'money-white':.55,'gift-box':.62,'pinkrose':.1,'grad':.1,'pink-cake-stand':.4,'parfait-jars':.85}.get(n,.5))
for n in ['meat-pie','doughnuts','parfait-jars','buns','samosas','puff-puff']: pass
c=cv2.imread(A+'logo-raspberry.png',-1); o=cv2.imread('../own/logo-raspberry.png',-1); cv2.imwrite(M+'logo-raspberry.png',o if o is not None else c)
