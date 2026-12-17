import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M='/tmp/claude-0/s/242402381595/scratchpad/models/'
k=Kokoro(M+'kokoro-v1.0.onnx', M+'voices-v1.0.bin')
voice=sys.argv[1]; out=sys.argv[2]
# (text, speed, pause_after_seconds)
L=[
("What happens if you never sleep?",0.97,0.3),
("Let's start the clock.",1.0,0.55),
("You spend a third of your life asleep.",1.0,0.2),
("Feels like wasted time.",1.0,0.25),
("It isn't.",0.92,0.3),
("Skip it, and things break fast.",1.0,0.55),
("Deep scan.",0.95,0.45),
("Hour seventeen.",0.95,0.2),
("You react like someone with a blood alcohol level of zero point zero five.",1.02,0.35),
("Hour twenty-four.",0.95,0.2),
("Now it's like zero point one.",1.0,0.3),
("Your brain starts taking microsleeps.",1.0,0.2),
("Seconds-long blackouts, eyes wide open.",1.0,0.4),
("In one study, a single sleepless night raised beta amyloid,",1.0,0.1),
("a waste protein linked to Alzheimer's.",1.0,0.45),
("Day two.",0.95,0.2),
("Your emotional alarm, the amygdala, overreacts by about sixty percent.",1.0,0.25),
("Small things feel huge.",1.0,0.2),
("Like your phone at one percent.",0.95,0.5),
("Day three.",0.95,0.2),
("Hallucinations.",0.95,0.15),("Time slips.",0.95,0.45),
("In nineteen sixty-four, a teenager named Randy Gardner stayed awake for eleven days.",1.02,0.25),
("His memory and mood fell apart.",1.0,0.2),
("Then he slept about fourteen hours.",1.0,0.55),
("Can it kill?",0.92,0.3),
("Harvard scientists kept flies awake until they died.",1.0,0.25),
("The damage wasn't in the brain.",1.0,0.2),
("Harmful molecules piled up in the gut.",1.0,0.25),
("Flies given antioxidants survived.",1.0,0.3),
("In humans?",0.95,0.15),("Nobody knows yet.",0.95,0.6),
("The Verdict:",0.95,0.25),
("sleep isn't wasted time.",1.0,0.15),
("It's repair time.",0.95,0.35),
("Can't sleep for days? See a doctor.",1.0,0.4),
("And next time you think about skipping it, ask yourself...",1.0,0.1),
]
sr=24000; buf=[np.zeros(int(0.15*sr),np.float32)]; t=0.15; segs=[]
for txt,sp,p in L:
    a,sr=k.create(txt,voice=voice,speed=sp,lang='en-us')
    a=np.asarray(a,np.float32)
    # trim leading/trailing near-silence
    idx=np.where(np.abs(a)>0.01)[0]
    if len(idx): a=a[max(0,idx[0]-240):idx[-1]+600]
    segs.append(dict(text=txt,start=round(t,3),end=round(t+len(a)/sr,3)))
    buf.append(a); t+=len(a)/sr
    buf.append(np.zeros(int(p*sr),np.float32)); t+=p
y=np.concatenate(buf); y=y/np.max(np.abs(y))*0.89
sf.write(out,y,sr); json.dump(segs,open(out.replace('.wav','.json'),'w'),indent=1)
print(voice, round(t,2),'s')
