import sys,time,cv2,numpy as np,torch
from spandrel import ModelLoader
torch.set_num_threads(int(sys.argv[2])); mdl=ModelLoader().load_from_file('../tools/w/'+sys.argv[1]).eval()
for a in sys.argv[3:]:
    src,name=a.split('='); im=cv2.imread(src); t=time.time(); H,W=im.shape[:2]; T=200;P=12; out=np.zeros((H*4,W*4,3),np.float32)
    with torch.inference_mode():
        for y in range(0,H,T):
            for x in range(0,W,T):
                y0,x0=max(0,y-P),max(0,x-P); c=im[y0:min(H,y+T+P),x0:min(W,x+T+P)]
                o=mdl(torch.from_numpy(c[:,:,::-1].copy()).permute(2,0,1)[None].float()/255)[0].permute(1,2,0).numpy()[:,:,::-1]
                h=min(T,H-y);w=min(T,W-x); out[y*4:(y+h)*4,x*4:(x+w)*4]=o[(y-y0)*4:(y-y0+h)*4,(x-x0)*4:(x-x0+w)*4]
    cv2.imwrite(f'up/{name}.png',(out.clip(0,1)*255).round().astype(np.uint8)); print(name,round(time.time()-t,1),flush=True)
