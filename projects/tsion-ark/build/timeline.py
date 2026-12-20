import json, re, sys
S=sys.argv[1]
d=json.load(open(f"{S}/build/vo/durations.json"))
lines=json.load(open(f"{S}/build/lines.json"))
CARD=1.9
scenes=[]; t=0.0
def add(kind, dur, **kw):
    global t
    scenes.append(dict(kind=kind, start=round(t,3), dur=round(dur,3), **kw)); t+=dur
def caps(i, vstart):
    # split narration into sentence chunks, time by characters
    txt=lines[i].replace("twenty twenty-six","2026").replace("twelve thousand","12,000")
    parts=[p.strip() for p in re.split(r'(?<=[.?!])\s+', txt) if p.strip()]
    # merge very short parts with neighbours
    merged=[]
    for p in parts:
        if merged and (len(p)<14 or len(merged[-1])<14) and len(merged[-1])+len(p)<60: merged[-1]+=" "+p
        else: merged.append(p)
    tot=sum(len(p) for p in merged); c=vstart; out=[]
    for p in merged:
        du=d[i]*len(p)/tot; out.append([round(c,3), round(c+du,3), p]); c+=du
    return out
V=[]  # voice placements
def voice(i, at): V.append([i, round(at,3)]); return caps(i, at)
# 0 cold open
st=t; add("cold", 2.0+d[0]+1.3, caps=voice(0, st+2.0))
add("card", CARD, num="I", title="THE WALL")
st=t; add("still", d[1]+1.1, img=6, kb=[1.18,1.04, 0.5,0.45, 0.5,0.55], caps=voice(1, st+0.4))
add("card", CARD, num="II", title="THE UNVEILING")
st=t; add("still", d[2]+2.4, img=7, kb=[1.0,1.12, 0.5,0.4, 0.5,0.42], caps=voice(2, st+0.4), logo_at=st+0.4+d[2]-2.6)
st=t; add("still", d[3]+2.4, img=1, kb=[1.0,1.10, 0.52,0.5, 0.48,0.5], caps=voice(3, st+0.5), label=["THE SUPER APP FOR GLOBAL MARKETS", st+0.6])
add("card", CARD, num="III", title="THE PROMISE")
st=t; add("still", d[4]+1.0, img=3, kb=[1.05,1.16, 0.5,0.5, 0.5,0.47], caps=voice(4, st+0.3),
          words=[["STOCKS",st+0.3+d[4]*0.00],["GOLD",st+0.3+d[4]*0.13],["TREASURIES",st+0.3+d[4]*0.24],["CRYPTO",st+0.3+d[4]*0.42]])
st=t; add("still", d[5]+1.0, img=4, kb=[1.12,1.02, 0.42,0.5, 0.58,0.5], caps=voice(5, st+0.3), label=["₦  →  THE WORLD", st+0.8])
st=t; add("still", d[6]+1.2, img=2, kb=[1.0,1.18, 0.5,0.48, 0.5,0.5], caps=voice(6, st+0.3), label=["NON-CUSTODIAL  ·  SELF-SOVEREIGN", st+1.0])
st=t; add("still", d[7]+1.3, img=5, kb=[1.04,1.14, 0.45,0.5, 0.55,0.5], caps=voice(7, st+0.3), counter=[st+0.3+d[7]*0.48, 12000])
add("card", CARD, num="IV", title="THE QUESTION")
st=t; add("still", d[8]+1.2, img=0, kb=[1.0,1.22, 0.4,0.5, 0.33,0.48], caps=voice(8, st+0.4))
st=t; add("still", d[9]+2.4, img=8, kb=[1.0,1.25, 0.5,0.5, 0.55,0.5], caps=voice(9, st+0.4))
add("end", 5.0)
add("legal", 4.2)
json.dump(dict(total=round(t,3), scenes=scenes, voice=V), open(f"{S}/build/timeline.json","w"), indent=1)
print("total", round(t,2))
