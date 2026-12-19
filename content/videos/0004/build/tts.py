import sys, os, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M=os.environ.get('KOKORO_DIR','models')+'/'
k=Kokoro(M+'kokoro-v1.0.onnx', M+'voices-v1.0.bin')
voice=sys.argv[1]; out=sys.argv[2]
L=[
("This is the inside of an A.I.,",0.97,0.1),                                   #0 HOOK
("one split second before it writes a single word.",0.97,0.5),               #1
("Millions of people trust its answers every day.",1.0,0.25),              #2 STAKES
("But it doesn't write the answer all at once.",1.0,0.15),                   #3
("It builds it one tiny piece at a time.",0.97,0.45),                         #4
("Deep scan.",0.95,0.45),                                                    #6 SCAN
("Step one: your words get chopped into tokens.",1.0,0.2),                   #7
("A token is roughly three quarters of a word.",1.0,0.35),                   #8
("Step two: every token turns into a long list of numbers.",1.0,0.15),       #9
("Words with similar meanings get similar numbers.",1.0,0.35),               #10
("Step three: attention.",0.95,0.25),                                        #11
("Every token looks back at the others to see what matters.",1.0,0.2),     #12
("Take this sentence: the bat flew out of the,",0.97,0.2),                                  #13
("flew tells it this bat has wings.",1.0,0.35),                           #14
("Step four: it scores every token it knows,",1.0,0.1),                      #15
("tens of thousands of them,",1.0,0.1),                                      #16
("and turns them into odds.",1.0,0.25),                              #17
("Cave: very likely.",0.95,0.15),                                            #18
("Pizza: almost zero.",0.95,0.3),                                            #19
("It picks one, adds it to the sentence,",1.0,0.1),                          #20
("and runs the whole thing again for the next token.",1.0,0.35),             #21
("It learned those odds by guessing the next word in hundreds of billions of words of text.",1.03,0.45), #23
("Here's the strange part.",0.95,0.25),                                      #25 TWIST
("It doesn't always pick the top choice.",1.0,0.15),                         #26
("A setting called temperature lets it roll the dice.",1.0,0.25),            #27
("That's why the same question can get a different answer.",1.0,0.3),        #28
("And it's why an A.I. can sound completely sure,",0.97,0.35),                 #29
("and still be wrong.",0.92,0.55),                                           #30
("The Verdict:",0.95,0.25),                                                  #31 VERDICT
("at its core, an A.I. predicts likely words.",0.97,0.15),                     #32
("That's not the same as knowing facts.",0.97,0.3),                          #33
("So double-check anything important,",1.0,0.1),                             #34
("because every answer starts right here,",0.97,0.1),                        #35
("one split second before a single word.",0.95,0.1),                         #36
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
