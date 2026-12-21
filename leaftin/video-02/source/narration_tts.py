import json, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro("models/kokoro-v1.0.onnx", "models/voices-v1.0.bin")
V = k.get_voice_style("am_michael")*0.6 + k.get_voice_style("am_onyx")*0.4
SR=24000
S = [
 ("hook", [("Nobody is coming to publish your book.","Nobody is coming to publish your book."),("And that might be the best news you hear today.","And that might be the best news you hear today.")], 0.9),
 ("gate", [("For centuries, every book had to pass through a gate.","For centuries, every book had to pass through a gate."),("An agent.","An agent."),("A publisher.","A publisher."),("A printer.","A printer."),("A bookshop.","A bookshop."),("Four gatekeepers. And any one of them could end your book... with one word.","Four gatekeepers. Any one of them could end your book… with one word.")], 0.5),
 ("trail", [("So we went looking for the writers walking around the gate.","So we went looking for the writers walking around the gate."),("The trail didn't end at a publishing house.","The trail didn't end at a publishing house."),("It ended on a phone.","It ended on a phone.")], 1.5),
 ("reveal", [("Leaf-tin.","Leaftin.")], 0.9),
 ("proof", [("Here's the proof. Two books. One author.","Here's the proof. Two books. One author."),("No agent. No printer. Live, and on sale.","No agent. No printer. Live, and on sale.")], 1.7),
 ("play", [("Here's exactly how it works. Save this.","Here's exactly how it works. Save this."),("Step one. Open the Authors Studio, and tap, create a publication.","Step 1. Open the Authors Studio, tap Create a publication."),("Step two. Pick your format. A PDF, an E-pub, or an M-P-three audiobook.","Step 2. Pick your format: PDF, EPUB or an MP3 audiobook."),("Step three. Set your price. Naira at home. Dollars for the world.","Step 3. Set your price. Naira at home. Dollars for the world."),("Step four. Publish. Your book gets its own room, where readers leave notes and questions.","Step 4. Publish. Your book gets its own room, where readers leave notes and questions."),("Step five. Go live... Host a Space, and talk to your readers in real time.","Step 5. Go live. Host a Space and talk to your readers in real time.")], 0.6),
 ("finale", [("The gate is still there.","The gate is still there."),("You just don't need it anymore.","You just don't need it anymore.",1.4),("Leaf-tin dot com.","leaftin.com"),("Save this, for the day your book is ready.","Save this for the day your book is ready.")], 0.9),
]
GAP=0.22
t=0.0; track=[]; scenes=[]; sents=[]
for name, items, lead in S:
    sc_start=t; t+=lead
    for j,it in enumerate(items):
        sp,cap=it[0],it[1]
        if len(it)>2: t+=it[2]-GAP
        a,_=k.create(sp, voice=V, speed=0.96, lang="en-us")
        idx=np.where(np.abs(a)>0.008)[0]; a=a[max(0,idx[0]-480): idx[-1]+1500]
        d=len(a)/SR
        sents.append({"scene":name,"i":j,"start":round(t,3),"dur":round(d,3),"cap":cap,"spoken":sp})
        track.append((t,a)); t+=d+GAP
    t-=GAP
    scenes.append({"name":name,"start":round(sc_start,3)})
t+=2.4
for i,s in enumerate(scenes): s["end"]=scenes[i+1]["start"] if i+1<len(scenes) else round(t,3)
out=np.zeros(int(t*SR)+SR,dtype=np.float32)
for st,a in track: i=int(st*SR); out[i:i+len(a)]+=a
sf.write("out3/narration_raw.wav", out[:int(t*SR)], SR)
json.dump({"fps":30,"total":round(t,3),"scenes":scenes,"sents":sents}, open("out3/timeline.json","w"), indent=1)
print("total",round(t,2)); [print(s) for s in scenes]
