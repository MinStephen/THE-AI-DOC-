import json, sys, numpy as np, soundfile as sf
S=sys.argv[1]; SR=48000
tl=json.load(open(f"{S}/build/timeline.json")); T=tl['total']+0.5; N=int(T*SR)
rng=np.random.default_rng(3)
mus=np.zeros((N,2),np.float32); sfx=np.zeros((N,2),np.float32); amb=np.zeros((N,2),np.float32); vo=np.zeros(N,np.float32)
sc={(s['kind'],i):s for i,s in enumerate(tl['scenes'])}
scenes=tl['scenes']
def at(t): return int(t*SR)
def put(buf,t,sig,gain=1.0,pan=0.0):
    a=at(t); 
    if sig.ndim==1: sig=np.stack([sig*(1-pan)**0.5*1.0, sig*(1+pan)**0.5*1.0],1)*0.707
    b=min(N,a+len(sig)); buf[a:b]+=sig[:b-a]*gain
def fftf(x,lo=None,hi=None):
    X=np.fft.rfft(x,axis=0); f=np.fft.rfftfreq(len(x),1/SR)
    m=np.ones_like(f)
    if lo: m*=1/(1+(lo/np.maximum(f,1))**4)
    if hi: m*=1/(1+(f/hi)**4)
    return np.fft.irfft(X*(m[:,None] if x.ndim>1 else m),n=len(x),axis=0).astype(np.float32)
def tt(d): return np.arange(int(d*SR))/SR
def adsr(d,a,r):
    t=tt(d); e=np.minimum(1,t/max(a,1e-3))*np.minimum(1,(d-t)/max(r,1e-3)); return np.clip(e,0,1)
def pad(freqs,d,a=2.0,r=2.5,bright=4):
    t=tt(d); s=np.zeros((len(t),2),np.float32)
    for f in freqs:
        for k in range(1,bright+1):
            for det,ch in ((0.997,0),(1.003,1)):
                ph=rng.uniform(0,6.28)
                s[:,ch]+=np.sin(2*np.pi*f*k*det*t+ph+0.3*np.sin(2*np.pi*0.13*t))/(k**1.7)
    return s*adsr(d,a,r)[:,None]/len(freqs)
def braam(f=36.7,d=3.2):
    t=tt(d); s=np.zeros(len(t),np.float32)
    for k in range(1,16):
        s+=np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(0.7+0.35*k))
    for mul in (2,3):
        for k in range(1,8): s+=0.5*np.sin(2*np.pi*f*mul*k*t*1.002)/k*np.exp(-t*(0.9+0.4*k))
    s=np.tanh(1.6*s)*np.minimum(1,t/0.02)
    return s/np.max(np.abs(s))
def boom(d=2.5,f0=58,f1=28):
    t=tt(d); f=f1+(f0-f1)*np.exp(-t*5); ph=2*np.pi*np.cumsum(f)/SR
    return (np.sin(ph)*np.exp(-t*1.6)*np.minimum(1,t/0.004)).astype(np.float32)
def thump(f=52,d=0.35):
    t=tt(d); fr=f*(1+0.6*np.exp(-t*30)); ph=2*np.pi*np.cumsum(fr)/SR
    return (np.sin(ph)*np.exp(-t*14)).astype(np.float32)
def piano(f,d=3.5,vel=1.0):
    t=tt(d); s=np.zeros(len(t),np.float32)
    for n in range(1,9):
        fn=f*n*np.sqrt(1+0.0004*n*n); s+=np.sin(2*np.pi*fn*t)/(n**1.6)*np.exp(-t*(1.1+0.55*n))
    s+=0.15*rng.normal(0,1,len(t))*np.exp(-t*90)  # hammer
    return (s*np.minimum(1,t/0.004)*vel).astype(np.float32)
def shimmer(d,f=1174.7):
    t=tt(d); s=np.zeros((len(t),2),np.float32)
    for k,m in enumerate((1,1.5,2,3)):
        s[:,0]+=np.sin(2*np.pi*f*m*t+0.4*np.sin(t*3))/(k+1); s[:,1]+=np.sin(2*np.pi*f*m*1.004*t)/(k+1)
    return s*adsr(d,d*0.5,d*0.45)[:,None]*0.25
def riser(d):
    t=tt(d); n=rng.normal(0,1,(len(t),2)).astype(np.float32)
    n=fftf(n,lo=1500,hi=9000)
    f=200*np.exp(t/d*2.3); ph=2*np.pi*np.cumsum(f)/SR
    tone=np.sin(ph)[:,None]*0.3
    e=(t/d)**2.2
    return (n*0.6+tone)*e[:,None]
def tick():
    t=tt(0.03); n=rng.normal(0,1,len(t)); n=np.diff(n,prepend=0)*np.exp(-t*300); return n.astype(np.float32)
NOTE=lambda m:440*2**((m-69)/12)
D2,F2,A2,C3,D3,F3,A3,Bb2,G2,E3,C4,D4,F4,A4,E4,G4=[NOTE(m) for m in (38,41,45,48,50,53,57,46,43,52,60,62,65,69,64,67)]
cards=[s for s in scenes if s['kind']=='card']; stills=[s for s in scenes if s['kind']=='still']
cold=scenes[0]; end=[s for s in scenes if s['kind']=='end'][0]
# --- cold open: rain on zinc, generator hum, heartbeat, power dies
d=cold['dur']; t=tt(d)
rain=fftf(rng.normal(0,1,(len(t),2)).astype(np.float32),lo=1800,hi=9000)*0.05
drops=np.zeros((len(t),2),np.float32)
for _ in range(int(d*55)):
    p=rng.integers(0,len(t)-600); drops[p:p+600]+=tick().repeat(20)[:600,None]*rng.uniform(0.02,0.08)*np.array([rng.uniform(.3,1),rng.uniform(.3,1)])
hum=(np.sin(2*np.pi*100*t)+0.5*np.sin(2*np.pi*200*t)+0.25*np.sin(2*np.pi*300*t))*0.018*(1+0.15*np.sin(2*np.pi*1.7*t))
die=at(d-1.0)-at(0)
humenv=np.ones(len(t)); humenv[die:]=np.exp(-(np.arange(len(t)-die))/SR*20)
fade_in=np.minimum(1,t/1.5)
amb[:len(t)]+=(rain+drops)*fade_in[:,None]*np.clip(1-(t-(d-0.6))/0.6,0.25,1)[:,None]
amb[:len(t)]+=(hum*humenv*fade_in)[:,None]
put(sfx,cold['start']+d-1.0,tick()*3,0.25)  # click of the power cut
for b in np.arange(0.8,d-1.0,1.05):
    put(sfx,cold['start']+b,thump(),0.22); put(sfx,cold['start']+b+0.27,thump(46),0.14)
# --- chapter cards: braam + boom
for i,c in enumerate(cards):
    g=[0.32,0.34,0.24,0.36][i]
    put(sfx,c['start']+0.05,braam(36.7 if i!=2 else 43.65),g); put(sfx,c['start']+0.05,boom(),0.5)
# --- music beds per section
def bed(s0,s1,freqs,g,a=1.5,r=1.8,bright=4):
    put(mus,s0,pad(freqs,s1-s0,a,r,bright),g)
S1,S2,S3,S4,S5,S6,S7,S8,S9=stills
bed(S1['start']-0.3,S1['start']+S1['dur']+0.6,[D2,A2,D3],0.16,a=2.5)
bed(S2['start']-0.2,S3['start']+S3['dur']+0.8,[Bb2,F3,D3,A3],0.14,a=3.0,r=2.0)
put(sfx,S2['logo_at']-3.0,riser(3.0),0.18); put(sfx,S2['logo_at'],boom(3.0,70,30),0.55); put(mus,S2['logo_at'],shimmer(5.0),0.6)
put(mus,S3['start'],shimmer(S3['dur']+0.5,1396.9),0.35)
# promise: hopeful bed + piano arpeggio + soft pulse
p0=S4['start']-0.2; p1=S7['start']+S7['dur']
bed(p0,p1+0.8,[D2,A2,F3,C4],0.11,a=1.2,r=1.5)
seq=[D4,F4,A4,E4, D4,F4,A4,C4, Bb2*4,D4,F4,A4, C4,E4,G4,E4]
bt=60/76; k=0; x=p0+0.1
while x<p1-0.3:
    put(mus,x,piano(seq[k%len(seq)],vel=0.9 if k%4==0 else 0.6),0.11,pan=rng.uniform(-0.4,0.4)); k+=1; x+=bt/2
x=S5['start']
while x<p1-0.5:
    put(sfx,x,thump(48,0.4),0.11); x+=bt
c0=S7['counter'][0]
for j in range(26): put(sfx,c0+j*0.06,tick(),0.06*(1-j/30))
# question: drone only, sparse piano, tension
bed(S8['start']-0.2,S8['start']+S8['dur']+0.5,[D2,A2,E3],0.15,a=1.0,r=2.0,bright=6)
for j,(off,n) in enumerate([(1.0,A3),(3.2,F3),(5.6,E3),(8.0,D3)]): put(mus,S8['start']+off,piano(n,4.5),0.12)
# final: near silence, one low note, then end boom + chord
put(mus,S9['start']+0.3,piano(D3,5.0,0.8),0.11)
bed(S9['start'],S9['start']+S9['dur']*0.55,[D2,A2],0.07,a=1.0,r=2.5)
put(sfx,end['start']+0.05,boom(3.5,64,28),0.6); put(sfx,end['start']+0.05,braam(36.7,4.0),0.2)
bed(end['start']+0.05,tl['total']+0.3,[D2,A2,D3,F3,A3],0.13,a=0.8,r=3.5)
put(mus,end['start']+0.3,shimmer(7.5),0.45)
# --- voice
for i,a in tl['voice']:
    v,_=sf.read(f"{S}/build/vo/{i:02d}_48.wav",dtype='float32'); v=v/ (np.sqrt(np.mean(v**2))+1e-9)*0.11
    b=at(a); vo[b:b+len(v)]+=v[:N-b]
# --- reverb (FFT conv with decaying noise IR)
def reverb(x,dur=2.8,mix=0.35):
    n=int(dur*SR); t=np.arange(n)/SR
    ir=rng.normal(0,1,(n,2))*np.exp(-t*3.2)[:,None]; ir[:int(0.012*SR)]=0; ir/=np.sqrt(np.sum(ir**2,0))
    L=1<<int(np.ceil(np.log2(len(x)+n)))
    y=np.fft.irfft(np.fft.rfft(x,L,axis=0)*np.fft.rfft(ir,L,axis=0),L,axis=0)[:len(x)]
    return (x*(1-mix)+y*mix*1.4).astype(np.float32)
mus=reverb(mus,3.2,0.45); sfx=reverb(sfx,2.2,0.25)
vo2=reverb(np.stack([vo,vo],1)*0.707,0.9,0.08)
# duck music under voice
env=np.abs(vo); k=int(0.25*SR); env=np.convolve(env,np.ones(k)/k,'same'); env=env/(env.max()+1e-9)
duck=1-0.45*np.clip(env*6,0,1)
mix=vo2+ (mus*duck[:,None])+sfx*0.9+amb*0.8
mix=np.tanh(mix*1.2)/1.2
mix=mix/np.max(np.abs(mix))*0.89
sf.write(f"{S}/build/score_mix.wav",mix,SR,subtype='PCM_24')
print("ok",mix.shape[0]/SR)
