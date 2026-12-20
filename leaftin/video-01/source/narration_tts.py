import json, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro("models/kokoro-v1.0.onnx", "models/voices-v1.0.bin")
V="af_heart"; SR=24000
# (scene, [(spoken, caption)], lead_gap_before_scene)
S = [
 ("hook", [("Two books.","Two books."),("One author.","One author."),("No publisher.","No publisher."),("No printing press.","No printing press."),("No waiting for a yes.","No waiting for a yes."),("So how are they on sale... in two currencies?","So how are they on sale… in two currencies?")], 0.7),
 ("case", [("To understand how, you first have to understand... the line.","To understand how, you first have to understand… the line.")], 0.5),
 ("line", [("For most of history, a book had to pass a chain of gatekeepers before a single reader ever saw it.","For most of history, a book had to pass a chain of gatekeepers before a single reader ever saw it."),("The agent.","The agent."),("The publisher.","The publisher."),("The printer.","The printer."),("The shop.","The shop."),("For a new writer, every link was another chance to hear...","For a new writer, every link was another chance to hear…"),("No.","NO.")], 0.45),
 ("trail", [("So we followed the trail.","So we followed the trail."),("It didn't lead to an office.","It didn't lead to an office."),("It led to a phone.","It led to a phone.")], 0.6),
 ("reveal", [("Its name?","Its name?"),("Leaftin.","Leaftin.")], 0.4),
 ("exA", [("Exhibit A.","Exhibit A."),("The Authors Studio.","The Authors Studio."),("One workspace to publish a PDF, an EPUB, or an MP3 audiobook.","One workspace to publish a PDF, an EPUB, or an MP3 audiobook."),("Upload it.","Upload it."),("Set a local price.","Set a local price."),("Add a dollar price, if you want the world.","Add a dollar price, if you want the world.")], 0.9),
 ("exB", [("Exhibit B.","Exhibit B."),("And this is the strange part.","And this is the strange part."),("Every book that goes live gets its own room.","Every book that goes live gets its own room."),("A lasting place where readers leave notes, ask questions, and find each other.","A lasting place where readers leave notes, ask questions, and find each other.")], 0.6),
 ("exC", [("Exhibit C.","Exhibit C."),("Live Spaces.","Live Spaces."),("Readers and authors, talking out loud, in real time, about the same book.","Readers and authors, talking out loud, in real time, about the same book.")], 0.6),
 ("verdict", [("So... the verdict?","So… the verdict?"),("The line still exists.","The line still exists."),("But on Leaftin, a writer can step around it.","But on Leaftin, a writer can step around it.")], 0.7),
 ("end", [("Find it at leaftin dot com.","Find it at leaftin.com"),("And if you published tomorrow...","And if you published tomorrow…"),("what would your room be called?","what would your room be called?")], 0.6),
]
GAP=0.2
t=0.0; track=[]; scenes=[]; sents=[]
for si,(name, items, lead) in enumerate(S):
    sc_start = t
    t += lead
    for j,(sp,cap) in enumerate(items):
        a,_ = k.create(sp, voice=V, speed=0.95, lang="en-us")
        idx=np.where(np.abs(a)>0.008)[0]; a=a[max(0,idx[0]-480): idx[-1]+1200]
        d=len(a)/SR
        sents.append({"scene":name,"i":j,"start":round(t,3),"dur":round(d,3),"cap":cap})
        track.append((t,a)); t+=d+GAP
    t-=GAP
    scenes.append({"name":name,"start":round(sc_start,3)})
t += 2.2  # tail on end card
for i,s in enumerate(scenes): s["end"]= scenes[i+1]["start"] if i+1<len(scenes) else round(t,3)
total=t
out=np.zeros(int(total*SR)+SR, dtype=np.float32)
for st,a in track:
    i=int(st*SR); out[i:i+len(a)]+=a
sf.write("out/narration.wav", out[:int(total*SR)], SR)
json.dump({"fps":30,"total":round(total,3),"scenes":scenes,"sents":sents}, open("out/timeline.json","w"), indent=1)
print("total",round(total,2)); [print(s) for s in scenes]
