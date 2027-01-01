import cv2,numpy as np,onnxruntime as ort,time
o=ort.SessionOptions(); o.intra_op_num_threads=4; o.enable_cpu_mem_arena=False; o.enable_mem_pattern=False
s=ort.InferenceSession('../tools/w/birefnet.onnx',o,providers=['CPUExecutionProvider']); n=s.get_inputs()[0].name
M=np.array([.485,.456,.406],np.float32);S=np.array([.229,.224,.225],np.float32)
def run(src,name,crop=None,w=1700):
    t=time.time(); im=cv2.imread(src)
    if crop: x0,y0,x1,y1=crop; im=im[y0:y1,x0:x1]
    if im.shape[1]>w: im=cv2.resize(im,(w,int(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_AREA)
    i=cv2.resize(im,(1024,1024))[:,:,::-1].astype(np.float32)/255
    r=s.run(None,{n:((i-M)/S).transpose(2,0,1)[None].astype(np.float32)})[-1].squeeze()
    if r.min()<0 or r.max()>1.01: r=1/(1+np.exp(-r))
    a=cv2.resize(r,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)
    cv2.imwrite(f'cut/{name}.png',np.dstack([im,(a*255).astype(np.uint8)])); print(name,im.shape,round(time.time()-t,1),flush=True)
run('up/food.png','food'); run('up/lady.png','lady',(0,0,2216,2790))
run('up/blue.png','bouquet',(0,1960,1480,3750)); run('up/esther.png','esther'); run('up/grad.png','grad'); run('up/pinkrose.png','pinkrose')
