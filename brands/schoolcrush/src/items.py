import sys,time; sys.path.insert(0,'/tmp/claude-0/s/907119193651/scratchpad/tools')
from comp import *
M='/tmp/claude-0/s/907119193651/scratchpad/mock/'; A='/tmp/claude-0/s/907119193651/scratchpad/brand/art/'; OUT='/tmp/claude-0/s/907119193651/scratchpad/brand/raw/'
CR,PE,PU,PL,INK,BL='#DA35F3','#DD92ED','#9106B7','#76208D','#1A0094','#FDF5FF'
import glob
def hx(h): return np.float32([int(h[i:i+2],16)/255 for i in (1,3,5)])
def ramp(*st):   # brightness -> brand colour
    xs=[a for a,_ in st]; cs=np.stack([hx(b) for _,b in st])
    return lambda c: np.stack([np.interp((c*np.float32([.3,.59,.11])).sum(-1),xs,cs[:,i]) for i in range(3)],-1)
def hue(lo,hi,to,sat=.25,ks=1.,kv=1.):  # move one colour family to a brand hue, keeping its shading
    def f(c):
        h=cv2.cvtColor(np.ascontiguousarray(c,np.float32),cv2.COLOR_RGB2HSV); H=h[...,0]; m=((H>=lo)&(H<=hi)) if lo<hi else ((H>=lo)|(H<=hi))
        w=(m*np.clip((h[...,1]-sat)/.12,0,1)).astype(np.float32)[...,None]; w=cv2.GaussianBlur(w,(0,0),1.)[...,None]
        q=h.copy(); q[...,0]=to; q[...,1]=np.clip(q[...,1]*ks,0,1); q[...,2]=np.clip(q[...,2]*kv,0,1); return c*(1-w)+cv2.cvtColor(q,cv2.COLOR_HSV2RGB)*w
    return f
def lilac_tag(c):   # first tag only: even lilac card, shading kept
    L=(c*np.float32([.3,.59,.11])).sum(-1); b=cv2.GaussianBlur(np.ascontiguousarray(c,np.float32),(0,0),7); sat=(b.max(-1)-b.min(-1))/np.maximum(b.max(-1),.01); cool=b[...,2]>b[...,0]+.02
    m=((sat>.05)&cool&(L>.45)&(L<.86)).astype(np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(m); k=max((i for i in range(1,n) if st[i,0]<1100),key=lambda i:st[i,4]); h=np.zeros(m.shape,np.uint8)
    cs,_=cv2.findContours((lab==k).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cv2.fillPoly(h,cs,1); h=h*((L>.4)&(L<.86)).astype(np.uint8); w=cv2.GaussianBlur(h.astype(np.float32),(0,0),1.)[...,None]
    Lb=cv2.GaussianBlur(L.astype(np.float32),(0,0),1.5)[...,None]; return c*(1-w)+np.clip(Lb/.68*hx('#CFA4DE'),0,1)*w
def chain(*F):
    def f(c):
        for g_ in F: c=g_(c)
        return c
    return f
LILAC=ramp((0,'#2B0038'),(.45,'#B45FC9'),(.8,'#EBCBF3'),(1,'#FFFFFF'))
g=lambda s:glob.glob(M+'gz/'+s+'/*.psd')[0]; u=lambda s:glob.glob(M+'u/*/*/'+s)[0]; z=lambda s:M+'zh/crumpled_plastic_bag_free_mockup/'+s
GG=['Graphic Google','Delete This Layer','TXT']
I={
'courier':(M+'zc/Free Plastic Shopping Bag Mockup.psd',dict(art={'Layer 3.psb':'courier'},fill={'Bag - Customize Color':PU,'BACKGROUND COLOR':'#F3DDF8'},hide=['Mockup created by Pixpine'])),
'shop':(M+'zs/Free Plastic Bag Mockup.psd',dict(art={'Layer 211.psb':'shop'},fill={'Background':PE})),
'handle1':(z('crumpled_plastic_bag_1.psd'),dict(art={'Bag.psb':'handleW'},fill={'Color BG':PE},hide=['www.country4k.com'])),
'handle2':(z('crumpled_plastic_bag_2.psd'),dict(art={'Bag.psb':'handleP'},fill={'Color BG':BL},hide=['www.country4k.com'])),
'gift':(u('Folded_Gift_Bag_Mockup_2.psd'),dict(art={'Design.psb':'giftB'},hide=['Delete this layer'],fill={'Background':BL,'Bag':PE,'String':PU})),
'sticker':(u('Square_Sticker_Mockup_1.psd'),dict(art={'Sticker.psb':'sticker','Paper.psb':'paper'},hide=['Delete this layer'])),
'delivery':(g('free-premium-cargo-delivery-box-packaging-mockup'),dict(art={'Place Artwork Here2.psb':'boxTop','Place Artwork Here11.psb':'boxSide','Place Artwork Here.psb':'boxFront'},show=['Box Packaging Mockup'],hide=GG,fill={'Box Packaging Mockup/BG/BG Color':'#F3DDF8','Box Packaging Mockup/BG/BG Color#2':'#E3A9EF'})),
'box':(g('free-box-psd-packaging-mockup'),dict(art={'-411.psb':'pfront','-111.psb':'ptop','-21.psb':'pside'},show=['Box Packaging Mockup'],hide=GG,fill={'Box Packaging Mockup/BG/BG Color':'#EBD0F2','Box Packaging Mockup/Change Box Color':PE})),
'thanks':(g('free-stack-of-cards-logo-mockup'),dict(art={'-.psb':'thanks'},show=['Logo Mockup'],hide=GG,opacity={'Logo Mockup/-/Overlay/Effect':.3},tone={'Logo Mockup/-/-':ramp((0,'#4A0060'),(.14,PU),(.24,'#9E1BC2'),(.55,'#D9A6E4'),(1,'#FFFFFF'))})),
'cards':(g('free-premium-quality-brand-business-card-mockup'),dict(art={'Place Your Artwork.psb':'cardA','Place Your Artwork1.psb':'cardB'},show=['Business Card Mockup'],hide=GG,fill={'Business Card Mockup/BG/BG Color':'#E6B4F1','Business Card Mockup/Stack Color':PE,'Business Card Mockup/Stack Color#2':PU})),
'tags':(g('free-label-hang-tag-logo-mock-up-psd'),dict(art={'Place Logo Here':'tagW','Place Logo Here copy':'tagA','Place Logo Here copy 2':'tagA'},show=['Ungroup Unhide'],grow=1.3,tone={'Mock-up':chain(hue(330,20,286,.4,1.25,.78),lilac_tag,lambda c:np.clip(c*np.float32([1.07,.99,1.1]),0,1))})),
'badge':(g('free-name-tag-badge-mockup-psd-2018'),dict(art={'Place Artwork Here1.psb':'badge'},fill={'BG Color':PE},tone={'Name Tag':hue(180,262,286,.07,1.1,.85)})),
'tee':(g('free-round-neck-tshirt-mockup'),dict(art={'Layer 4.psb':'tee'},fill={'Background':BL})),
'hoodie':(g('free-front-and-back-hoodie-mockup'),dict(art={'Place Artwork Here1226.psb':'hoodie','Place Pocket Artwork3.psb':'pocket'},show=['Hoodie Mockup'],hide=GG,fill={'Hoodie Mockup/BG Color':'#F0D3F6','Hoodie Mockup/Hoodie Cap Color':PE,'Hoodie Mockup/Cord Color':BL})),
'mug':(g('free-glossy-ceramic-mug-mockup'),dict(art={'-11112.psb':'mug','-41.psb':'mugbody'},show=['Mockup'],hide=GG,fill={'Mockup/BG/BG Color':'#FAEBFD'})),
'bottle':(g('free-sport-water-bottle-mockup'),dict(art={'-111.psb':'bottle','-21.psb':'cap'},show=['Mockup'],hide=GG,fill={'Mockup/BG/BG Color':'#F0C4F8'})),
'van':(g('free-outdoor-advertisement-delivery-van-mockup'),dict(art={'-.psb':'van'},show=['Van Mockup'],hide=GG)),
'flyer':(g('free-brand-advertising-flyer-mockup'),dict(art={'-1.psb':'flyA','-.psb':'flyB'},show=['Flyer Mockup'],hide=GG,tone={'Flyer Mockup/-/-':ramp((0,'#3A0050'),(.6,'#D9A0E6'),(.85,'#EFD0F6'),(1,'#FFFFFF'))})),
'phone':(g('free-floating-iphone-15-pro-mockup'),dict(art={'-1.psb':'phone'},show=['iPhone 15 Pro Mockup'],hide=GG,fill={'iPhone 15 Pro Mockup/BG/BG Color':'#F0C4F8'})),
}
if __name__=='__main__':
    import os; os.makedirs(OUT,exist_ok=True); cache={}
    for k in sys.argv[1:]:
        t=time.time(); f,o=I[k]; o=dict(o); o['art']={a:load(A+b+'.png') for a,b in o['art'].items()}
        if k=='courier':  # the bag's mesh widens the middle; squeeze the print first so the logo keeps its true shape
            a=o['art']['Layer 3.psb']; h_,w_=a.shape[:2]; t_=np.linspace(0,1,w_); be=np.stack([(1-t_)**3,3*t_*(1-t_)**2,3*t_*t_*(1-t_),t_**3],-1)
            H_=np.array([[1188,1540,3046,3563],[1220,1414,3282,3482],[1220,1595,3194,3482],[1166,1624,3098,3507]]).mean(0); X=be@H_; X=(X-X[0])/(X[-1]-X[0])
            o['art']['Layer 3.psb']=cv2.remap(a,np.tile((X*(w_-1)).astype(np.float32),(h_,1)),np.tile(np.arange(h_,dtype=np.float32)[:,None],(1,w_)),cv2.INTER_CUBIC).clip(0,1)
        try: Comp(f,**o).go().save(OUT+k+'.png',compress_level=1); print(k,round(time.time()-t,1),flush=True)
        except Exception as e: import traceback; print(k,'ERR',traceback.format_exc()[-400:],flush=True)
