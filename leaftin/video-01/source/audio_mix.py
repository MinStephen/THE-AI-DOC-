import json, numpy as np, soundfile as sf
SR=44100; rng=np.random.default_rng(7)
tl=json.load(open('/tmp/claude-0/s/000725708401/scratchpad/rv/src/timeline.json'))
T=tl['total']; N=int(T*SR)
sc={s['name']:s for s in tl['scenes']}
def st(n): return round(sc[n]['start']*30)/30
def at(n,i,p=0):
    s=[x for x in tl['sents'] if x['scene']==n][i]
    return st(n)+round((s['start']-sc[n]['start']+s['dur']*p)*30)/30
def fr(n,f): return st(n)+f/30
t_=lambda d: np.arange(int(d*SR))/SR
def env(d,a=0.005,r=None):
    t=t_(d); e=np.minimum(1,t/a)
    if r: e*=np.exp(-t/r)
    return e
def lp(x,a):  # one-pole lowpass, a in (0,1)
    y=np.empty_like(x); acc=0.0
    for i in range(len(x)): acc+= a*(x[i]-acc); y[i]=acc
    return y
def noise(d): return rng.standard_normal(int(d*SR))
# ---------- SFX ----------
def click(): d=0.04; return noise(d)*env(d,0.0005,0.004)*0.5
def slam():
    d=0.7; t=t_(d); f=55*np.exp(-t*3)+38
    body=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7)
    return (body*0.9+lp(noise(d),0.08)*np.exp(-t*18)*1.6)*0.9
def stamp():
    d=0.45; t=t_(d)
    return (np.sin(2*np.pi*90*t)*np.exp(-t*16)*0.8 + lp(noise(d),0.25)*np.exp(-t*30)*1.2)*0.8
def bigstamp():
    a=slam(); b=stamp(); out=np.zeros(max(len(a),len(b))); out[:len(a)]+=a; out[:len(b)]+=b; return out*1.1
def whoosh(d=0.45, up=True):
    n=noise(d); t=t_(d); e=np.sin(np.pi*np.clip(t/d,0,1))**2
    a=0.04+0.25*(t/d if up else 1-t/d)
    y=np.empty_like(n); acc=0.0
    for i in range(len(n)): acc+=a[i]*(n[i]-acc); y[i]=acc
    return y*e*0.9
def pop():
    d=0.12; t=t_(d); f=900*np.exp(-t*30)+300
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*30)*0.35
def tick(): d=0.03; t=t_(d); return np.sin(2*np.pi*2400*t)*np.exp(-t*220)*0.25 + noise(d)*np.exp(-t*300)*0.05
def type_key(): d=0.05; t=t_(d); return (noise(d)*np.exp(-t*120)*0.25 + np.sin(2*np.pi*1800*t)*np.exp(-t*160)*0.08)
def ding(): d=1.2; t=t_(d); return (np.sin(2*np.pi*2093*t)+0.4*np.sin(2*np.pi*4186*t))*np.exp(-t*4)*0.18
def swish(d=0.35): t=t_(d); n=noise(d); y=n-lp(n,0.3); return y*np.sin(np.pi*t/d)*0.18
def pluck(freq, d=0.9, amp=0.3, bright=6):
    t=t_(d); y=np.zeros_like(t)
    for h in range(1,7): y+= np.sin(2*np.pi*freq*h*t)/h**1.3*np.exp(-t*(bright+h*2.2))
    return y*np.minimum(1,t/0.003)*amp
def chime(): return sum(pluck(f,2.0,0.12,1.5) for f in [523.25,659.25,783.99,1046.5])
def swell(d=1.4):
    t=t_(d); n=noise(d); y=n-lp(n,0.05)
    return y*(t/d)**3*0.35
sfx=np.zeros(N+SR*3)
def put(t,x,g=1.0):
    i=int(t*SR); sfx[i:i+len(x)]+=x*g
put(0.07,click()); put(0.17,click(),0.7); put(0.30,click(),0.5)
put(at('hook',0)+7/30,slam()); put(at('hook',0)+16/30,slam(),0.85)
put(at('hook',1),pop()); put(at('hook',1)+0.05,pluck(220,0.5,0.15))
for i in (2,3,4): put(at('hook',i),stamp())
put(at('hook',5)+2/30,swish()); put(at('hook',5)+12/30,swish())
put(st('case'),whoosh(0.5))
for j in range(15): put(fr('case',6+j*2),type_key(),0.9)
for j in range(30): 
    if "THE BOOK THAT SKIPPED THE LINE"[j]!=' ': put(fr('case',38+j*2),type_key())
put(fr('case',38+60),ding())
put(fr('case',min(round((sc['case']['end']-sc['case']['start'])*30)-18,104)),stamp())
put(st('line'),whoosh(0.4))
for i in range(4): put(fr('line',10+i*18),pop())
for i in range(1,5): put(at('line',i)+8/30,stamp()); put(at('line',i),swish(0.25),0.8)
put(at('line',5)+4/30,whoosh(0.6,False))
put(at('line',6),bigstamp())
put(st('trail'),whoosh(0.4))
put(at('trail',0),swish(1.2),0.8)
put(at('trail',1)+4/30,pop()); put(at('trail',1,0.75),swish(0.3))
put(at('trail',2)-0.1,whoosh(0.9,False),1.2)
put(st('reveal'),swell(0.6),0.6)
put(at('reveal',1)-0.45,swell(0.5)); put(at('reveal',1),chime()); put(at('reveal',1),slam(),0.4)
for n in ('exA','exB','exC'):
    put(st(n),whoosh(0.4)); put(st(n)+0.05,swish(0.3))
put(at('exA',2)+14/30,swish(0.7),0.6)
for p in (0.48,0.64,0.84): put(at('exA',2,p),pop())
put(at('exA',3),whoosh(0.35)); put(at('exA',3)+2/30,pop())
put(at('exA',4)+12/30,swish(0.45),0.7); put(at('exA',4)+14/30,pop())
put(at('exA',5)+12/30,swish(0.45),0.7); put(at('exA',5)+14/30,pop())
put(at('exB',1)+8/30,pop()); put(at('exB',2)+14/30,swish(0.7),0.6)
for p in (0.38,0.6,0.82): put(at('exB',3,p),pop())
put(at('exC',1)+12/30,swish(0.6),0.6); put(at('exC',2)+8/30,pluck(880,1.5,0.12,2))
for p in (0.15,0.4,0.62,0.8): put(at('exC',2,p),pop())
put(st('verdict'),whoosh(0.5)); put(at('verdict',1),pop())
put(at('verdict',2,0.72),bigstamp(),0.9)
put(st('end'),swell(0.5),0.5); put(st('end')+0.1,chime(),0.8); put(at('end',0),pop()); put(at('end',2),pop())
sfx=sfx[:N]
# ---------- MUSIC ----------
mus=np.zeros(N+SR*3)
def mput(t,x,g=1.0):
    i=int(t*SR)
    if i<len(mus): x=x[:len(mus)-i]; mus[i:i+len(x)]+=x*g
def pad(freqs,d,amp=0.08,att=0.8):
    t=t_(d); y=sum(np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*f*2.003*t) for f in freqs)
    e=np.minimum(1,t/att)*np.minimum(1,(d-t)/0.8)
    return y*e*amp/len(freqs)
def kick(): d=0.35; t=t_(d); f=120*np.exp(-t*25)+45; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)*0.55
def hat(): d=0.05; n=noise(d); t=t_(d); return (n-lp(n,0.5))*np.exp(-t*90)*0.12
A0=0; A1=st('line')
mput(0.3,pad([55,82.4],A1-0.3,0.22,1.5))
for k in np.arange(0.9,A1,0.5): mput(k,tick(),1.0)
for k in np.arange(0.9,A1,1.0): mput(k,kick(),0.35)
B0=A1; B1=at('reveal',1)
beat=0.6
notesB=[220,261.63,329.63,261.63, 196,246.94,293.66,246.94, 174.61,220,261.63,220, 164.81,207.65,246.94,329.63]
i=0
for k in np.arange(B0+0.3,B1-0.3,beat/2):
    mput(k,pluck(notesB[i%16]*2,0.6,0.16,7)); 
    if i%2==0: mput(k,kick(),0.5)
    else: mput(k,hat())
    i+=1
mput(B0,pad([110,130.81,164.81],B1-B0,0.1,1.0))
C0=st('exA'); C1=st('verdict')
mput(at('reveal',1),pad([130.81,164.81,196,261.63],C0-at('reveal',1)+1.2,0.16,0.05))
prog=[[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66]]
bar=beat*4; j=0
for b0 in np.arange(C0,C1,bar):
    ch=prog[j%4]; mput(b0,pad([f/2 for f in ch],bar+0.3,0.12,0.3))
    for s in range(8):
        k=b0+s*beat/2
        if k>=C1: break
        mput(k,pluck(ch[[0,1,2,1,0,2,1,2][s]]*2,0.5,0.13,8))
        mput(k,kick() if s%2==0 else hat(), 0.45 if s%2==0 else 1)
    j+=1
D0=C1; D1=st('end')
mput(D0,pad([110,164.81,220],D1-D0+0.5,0.18,0.6))
for k in np.arange(D0+0.3,D1,0.5): mput(k,tick())
E0=D1
mput(E0,pad([130.81,196,261.63,329.63],T-E0,0.2,0.4))
for s,k in enumerate(np.arange(E0+0.4,T-1.5,beat)):
    mput(k,pluck([523.25,659.25,783.99,659.25][s%4],1.2,0.1,3))
mus=mus[:N]
# ---------- MIX ----------
nar,sr0=sf.read('/tmp/claude-0/s/000725708401/scratchpad/rv/public/narration.wav')
xi=np.linspace(0,len(nar)-1,int(len(nar)*SR/sr0)); nar=np.interp(xi,np.arange(len(nar)),nar)
narr=np.zeros(N); narr[:min(N,len(nar))]=nar[:N]
# duck music when voice active
e=np.abs(narr); k=int(0.15*SR); e=np.convolve(e,np.ones(k)/k,'same'); duck=1-0.55*np.clip(e/0.03,0,1)
duck=np.convolve(duck,np.ones(int(0.1*SR))/int(0.1*SR),'same')
# fade end
fade=np.ones(N); fl=int(0.6*SR); fade[-fl:]=np.linspace(1,0,fl)
mix=(narr*1.0 + mus*duck*0.55 + sfx*0.5)*fade
mix=np.tanh(mix*1.2)/np.tanh(1.2)
mix=mix/np.max(np.abs(mix))*0.95
sf.write('/tmp/claude-0/s/000725708401/scratchpad/audio/final_mix.wav', np.stack([mix,mix],1), SR)
print('ok', round(N/SR,2))
