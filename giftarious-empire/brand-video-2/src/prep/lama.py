import numpy as np, onnxruntime as ort, cv2
s=ort.InferenceSession('../tools/w/lama.onnx',providers=['CPUExecutionProvider'])
U='/root/.claude/uploads/c22b73e0-64c7-5831-822c-183d3f45da4f/'
def fix(im,box,mask):
    x,y=box; c=im[y:y+512,x:x+512]; m=mask[y:y+512,x:x+512]
    i=c[:,:,::-1].astype(np.float32).transpose(2,0,1)[None]/255; mm=(m>0).astype(np.float32)[None,None]
    o=s.run(None,{s.get_inputs()[0].name:i,s.get_inputs()[1].name:mm})[0][0].transpose(1,2,0)
    if o.max()<2: o=o*255
    o=np.clip(o,0,255)[:,:,::-1]; a=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),1.2)[:,:,None]
    a=np.maximum(a,(m>0)[:,:,None].astype(np.float32)); im[y:y+512,x:x+512]=(c*(1-a)+o*a).astype(np.uint8)
im=cv2.imread(U+'4428458d-image.jpg'); m=np.zeros(im.shape[:2],np.uint8)
cv2.rectangle(m,(357,370),(503,489),255,-1); fix(im,(190,170),m); cv2.imwrite('pink-clean.png',im)
b=cv2.imread(U+'bfa91fb6-image.jpg'); m=np.zeros(b.shape[:2],np.uint8)
cv2.rectangle(m,(24,310),(70,357),255,-1); cv2.rectangle(m,(120,308),(170,355),255,-1); cv2.rectangle(m,(0,0),(112,56),255,-1)
fix(b,(0,0),m); cv2.imwrite('blue-clean.png',b)
cv2.imwrite('chk.jpg',np.hstack([cv2.resize(im[250:650,250:650],(900,900)),cv2.resize(b[:512,:512],(900,900))]))
