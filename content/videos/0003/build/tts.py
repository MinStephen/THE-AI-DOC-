import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M='/tmp/claude-0/s/242402381595/scratchpad/models/'
k=Kokoro(M+'kokoro-v1.0.onnx', M+'voices-v1.0.bin')
voice=sys.argv[1]; out=sys.argv[2]
L=[
("This man is standing in a mud pit.",0.97,0.25),                      #0
("He's about to help build one of the first cities on Earth.",1.0,0.55), #1
("Southern Iraq, about five thousand three hundred years ago.",1.0,0.3), #2
("There's almost no stone here.",1.0,0.15),                              #3
("Almost no timber.",0.97,0.3),                                          #4
("Just two rivers, the Tigris and the Euphrates,",1.0,0.1),              #5
("and endless mud.",0.95,0.35),                                          #6
("Somehow, this place becomes Oorook,",1.0,0.1),                           #7
("home to tens of thousands of people.",1.0,0.5),                        #8
("Deep scan.",0.95,0.45),                                                #9
("Step one: water.",0.95,0.3),                                           #10
("Farmers dig canals that pull water from the rivers to their fields.",1.02,0.25), #11
("More water means more barley than one family can eat.",1.0,0.25),      #12
("That extra grain feeds people who don't farm.",1.0,0.2),               #13
("People like him.",0.95,0.5),                                           #14
("Step two: bricks.",0.95,0.3),                                          #15
("He mixes river mud with straw,",1.0,0.1),                              #16
("presses it into a wooden mold,",1.0,0.1),                              #17
("and lets the sun bake it hard.",1.0,0.35),                             #18
("Stack thousands, and you get walls.",1.0,0.25),                        #19
("Stack millions, and you get temples on giant platforms,",1.0,0.1),     #20
("towering over the flat plain.",1.0,0.35),                              #21
("Later builders add a skin of kiln-fired bricks,",1.0,0.1),             #22
("glued with bitumen,",0.97,0.1),                                        #23
("a natural tar that keeps the rain out.",1.0,0.55),                     #24
("But how do you pay thousands of workers?",1.0,0.3),                    #25
("In beer and bread.",0.95,0.4),                                         #26
("To keep track, someone starts pressing marks into wet clay.",1.0,0.3), #27
("Some of the oldest writing ever found isn't poetry.",1.0,0.25),        #28
("It's receipts.",0.92,0.3),                                             #29
("Beer rations for workers.",0.97,0.6),                                  #30
("The Verdict:",0.95,0.25),                                              #31
("the first cities weren't built from stone.",1.0,0.2),                  #32
("They were built from mud, grain,",0.97,0.15),                          #33
("and really good bookkeeping.",0.95,0.4),                               #34
("And it all started with this man,",1.0,0.1),                           #35
("in a mud pit.",0.95,0.1),                                              #36
]
sr=24000; buf=[np.zeros(int(0.15*sr),np.float32)]; t=0.15; segs=[]
for txt,sp,p in L:
    a,sr=k.create(txt,voice=voice,speed=sp,lang='en-us')
    a=np.asarray(a,np.float32)
    idx=np.where(np.abs(a)>0.01)[0]
    if len(idx): a=a[max(0,idx[0]-240):idx[-1]+600]
    segs.append(dict(text=txt,start=round(t,3),end=round(t+len(a)/sr,3)))
    buf.append(a); t+=len(a)/sr
    buf.append(np.zeros(int(p*sr),np.float32)); t+=p
y=np.concatenate(buf); y=y/np.max(np.abs(y))*0.89
sf.write(out,y,sr); json.dump(segs,open(out.replace('.wav','.json'),'w'),indent=1)
print(voice, round(t,2),'s', sum(len(s['text'].split()) for s in segs),'words')
