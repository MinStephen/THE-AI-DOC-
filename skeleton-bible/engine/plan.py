import json
v=json.load(open('vo.json')); L=v['lines']
first={}
for l in L: first.setdefault(l['shot'], l['start'])
ids=sorted(first); END=round(v['total']+1.3,2)
shots=[]
for i,k in enumerate(ids):
    s=0 if k==1 else round(first[k]-0.15,3)
    e=END if i==len(ids)-1 else round(first[ids[i+1]]-0.15,3)
    shots.append({"id":k,"s":s,"e":e})
caps=[(0.15,"7 DAYS"),(3.1,"ONLY 8 WILL SURVIVE"),(5.2,"FULL OF VIOLENCE"),(7.4,"ONE MAN"),(9.6,"NOAH · 600 YEARS OLD"),
(12.6,"LONGER THAN A FOOTBALL FIELD"),(16.2,"3 DECKS"),(17.4,"SEALED WITH PITCH"),(19.9,"THEN THEY CAME"),(22.3,"TWO OF EVERY KIND"),
(23.65,"7 PAIRS OF SOME"),(25.4,"FAMILY STEPS INSIDE"),(27.4,"GOD SHUT THE DOOR"),(29.55,"THE DEEP BURST OPEN"),(31.1,"40 DAYS. 40 NIGHTS."),
(34.5,"THE MOUNTAINS DISAPPEAR"),(36.9,"40 DAYS?"),(39.0,"IT WASN'T"),(40.0,"OVER A YEAR"),(43.35,"A SIGN"),(45.2,"I SET MY RAINBOW IN THE CLOUD"),
(49.35,"GENESIS 9:13"),(51.0,"7 DAYS OF WARNING")]
C=[{"t":t,"e":(caps[i+1][0] if i+1<len(caps) else END),"text":x} for i,(t,x) in enumerate(caps)]
T=[{"t":23.7,"e":25.4,"text":"Genesis 7:2"},{"t":27.5,"e":29.5,"text":"Genesis 7:16"},{"t":40.2,"e":43.3,"text":"Genesis 8:14"},{"t":45.4,"e":49.3,"text":"Genesis 9:13"}]
json.dump({"shots":shots,"caps":C,"tags":T,"end":END},open('plan.json','w'),indent=1)
for s in shots: print(s)
