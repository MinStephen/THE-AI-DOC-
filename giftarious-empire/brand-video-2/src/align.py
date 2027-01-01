# Finds where the last minute of a song should start so scene changes land on played notes and the song's own ending closes the video.
import numpy as np,subprocess,sys
SC=[5.0,8.9,12.7,16.9,20.9,24.3,27.9,32.1,36.2,39.2,41.7,44.2,47.2,54.5]; W=[1]*13+[3]
sr=22050;h=256;n=2048
for f in sys.argv[1:]:
    y=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,'f4'); D=len(y)/sr
    s0=max(0,int((D-90)*sr)); X=np.log1p(20*np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(y[s0:],n)[::h]*np.hanning(n),axis=1)))
    o=np.maximum(0,np.diff(X,axis=0)).mean(1); o=np.maximum(0,o-np.convolve(o,np.ones(43)/43,'same')); o/=o.std(); t=s0/sr+(np.arange(len(o))*h+n/2)/sr
    o=np.maximum.reduce([np.roll(o,k) for k in range(-4,5)])
    e=np.array([20*np.log10(np.sqrt((y[int(a*sr):int((a+1)*sr)]**2).mean())+1e-6) for a in np.arange(int(D)-26,int(D)-1)]); print(f.split('/')[-1],f'{D:.1f}s','end levels',' '.join(f'{int(D)-26+i}:{v:.0f}' for i,v in enumerate(e)))
    off=np.arange(D-72,D-60,.02); sc=np.array([sum(w*np.interp(a+x,t,o) for x,w in zip(SC,W))/sum(W) for a in off])
    B=[]
    for i in np.argsort(-sc):
        if all(abs(off[i]-b)>.3 for b in B): B.append(off[i]); print(f'  start {off[i]:.2f} match {sc[i]:.2f} (avg {sc.mean():.2f}) end at video {D-off[i]:.1f}')
        if len(B)>6: break
