import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M='/tmp/claude-0/s/242402381595/scratchpad/models/'
k=Kokoro(M+'kokoro-v1.0.onnx', M+'voices-v1.0.bin')
voice=sys.argv[1]; out=sys.argv[2]
# (text, speed, pause_after_seconds)
L=[
("Everyone thinks slaves built the pyramids.",1.0,0.25),
("Their own graves say otherwise.",0.95,0.55),
("The Great Pyramid holds around 2.3 million stone blocks.",1.0,0.2),
("The average one weighs more than a car.",1.0,0.3),
("No iron tools.",1.0,0.12),("No pulleys.",1.0,0.2),
("Just rope, copper, and muscle.",0.97,0.3),
("So how?",0.9,0.6),
("Deep scan.",0.95,0.45),
("Most of the inside is rough limestone, cut right next door.",1.02,0.3),
("In 2013, archaeologists found Egypt's oldest known papyrus scrolls:",1.0,0.1),
("the logbook of an inspector named Mairer.",1.0,0.3),
("His crew shipped white limestone by boat, to a harbour at Giza.",1.0,0.25),
("A Nile branch once ran close to the pyramids.",1.0,0.35),
("On land, blocks rode wooden sledges.",1.0,0.2),
("A tomb painting shows a man pouring water in front of one.",1.0,0.3),
("Physicists tested it:",1.0,0.1),
("damp sand makes pulling much easier.",1.0,0.4),
("How blocks reached the top?",1.0,0.15),("Still debated.",0.95,0.2),
("Straight, zigzag, or wrap-around ramps.",1.0,0.6),
("And the slaves?",0.92,0.35),
("Archaeologists found the builders' town:",1.0,0.1),
("bakeries, beer jars, cattle bones.",1.0,0.3),
("Crews worked in shifts, paid in bread and beer.",1.0,0.3),
("Hard work, but they were buried in tombs near the pyramids.",1.0,0.35),
("One crew even painted its name inside:",1.0,0.2),
("Friends of Khufu.",0.92,0.7),
("The Verdict:",0.95,0.25),
("not aliens, not slaves.",1.0,0.2),
("Boats, wet sand, and well-fed crews.",1.0,0.45),
("So next time someone tells you slaves built the pyramids...",1.0,0.1),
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
