# usage: sheet.py video out.jpg start step n [width] [cols]
import sys,subprocess,io
from PIL import Image,ImageDraw
v,out,s,st,n=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5])
w=int(sys.argv[6]) if len(sys.argv)>6 else 640; cols=int(sys.argv[7]) if len(sys.argv)>7 else 3
ims=[]
for i in range(n):
    t=s+i*st
    b=subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-ss',f'{t:.3f}','-i',v,'-frames:v','1','-vf',f'scale={w}:-1','-f','image2pipe','-vcodec','png','-'],capture_output=True).stdout
    im=Image.open(io.BytesIO(b)).convert('RGB'); d=ImageDraw.Draw(im); d.rectangle([0,0,70,18],fill='black'); d.text((3,3),f'{i*st:.2f}',fill='yellow'); ims.append(im)
W,H=ims[0].size; rows=(n+cols-1)//cols
sh=Image.new('RGB',(W*cols,H*rows))
for k,im in enumerate(ims): sh.paste(im,((k%cols)*W,(k//cols)*H))
sh.save(out,quality=85)
