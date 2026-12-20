import json, sys, re
S = sys.argv[1]
B = f"{S}/b2"
M = f"{S}/dl/mix"; C = f"{S}/dl/commons"
lines = json.load(open(f"{B}/lines.json"))
dur = json.load(open(f"{B}/vo/durations.json"))
LEAD = 2.4
gap = {0:.7,1:.6,2:.5,3:2.8,4:.5,5:.6,6:.6,7:.3,8:.8,9:.6,10:.5,11:.5,12:.7,13:1.0,14:1.6,15:2.6,
       16:.4,17:.4,18:.4,19:.4,20:.4,21:.5,22:.8,23:.5,24:1.2,25:.8,26:1.1,27:5.0}
st = []; t = LEAD
for i, d in enumerate(dur):
    st.append(t); t += d + gap.get(i, .5)
TOTAL = round(t, 3)
end = [st[i] + dur[i] for i in range(len(dur))]
nxt = lambda i: st[i+1] if i+1 < len(st) else TOTAL

def V(src, ss=0, z0=1.0, z1=1.08, cx=.5, cy=.5, dx=0, alt=None, rate=1.0):
    return dict(type="video", src=f"{M}/{src}.mp4", ss=ss, z0=z0, z1=z1, cx=cx, cy=cy, dx=dx, rate=rate,
                alt=(f"{M}/{alt}.mp4" if alt else None))
def P(src, z0=1.0, z1=1.12, c0=(.5,.5), c1=(.5,.5)):
    return dict(type="still", src=f"{C}/{src}.jpg", z0=z0, z1=z1, c0=c0, c1=c1)
def O(src, h0=.55, h1=.66, bg="auto", glow="warm"):
    return dict(type="object", src=f"{C}/{src}.jpg", h0=h0, h1=h1, bg=bg, glow=glow)
def PH(rec, ss=0, skip=0, upto=None, back=None, z0=1.0, z1=1.04, side="right", rate=1.0):
    return dict(type="phone", rec=rec, ss=ss, skip=skip, upto=upto, back=(f"{M}/{back}.mp4" if back else None),
                z0=z0, z1=z1, side=side, rate=rate)
def CARD(kind, **k):
    d = dict(type="card", kind=kind); d.update(k); return d

plan = {
 0: [(O("tablet", .50, .62), 1)],
 1: [(P("tablet", 2.6, 3.1, (.38,.42), (.62,.50)), 1)],
 2: [(P("tablet", 3.1, 3.4, (.62,.50), (.55,.62)), .45), (V("20816", 1.0, 1.0, 1.10), .55)],
 3: [(CARD("words", text="SOMEONE ELSE\nHOLDS YOUR MONEY."), .42), (CARD("title", text="FROM CLAY TO CODE", sub="The 4,000-year story of your money"), .58)],
 4: [(P("hammurabi", 1.05, 1.25, (.5,.78), (.5,.30)), 1)],
 5: [(O("stater", .40, .50, glow="gold"), .55), (V("22168", 0.5, 1.0, 1.06), .45)],
 6: [(O("cowries2", .58, .68, glow="warm"), 1)],
 7: [(V("4646", 2.0, 1.0, 1.08, cx=.5), .42), (P("rembrandt", 1.05, 1.30, (.45,.5), (.58,.45)), .58)],
 8: [(P("changers_painting", 1.1, 1.3, (.5,.55), (.5,.45)), 1)],
 9: [(P("siena", 1.0, 1.12, (.5,.55), (.5,.45)), .42), (P("boe", 1.0, 1.12, (.45,.6), (.55,.5)), .22), (P("lagos", 1.0, 1.10, (.4,.55), (.6,.5)), .36)],
10: [(V("18261", 1.0, 1.0, 1.06), .33), (V("18249", 1.0, 1.0, 1.08), .30), (V("1781", 2.0, 1.0, 1.06), .37)],
11: [(V("4308", 1.0, 1.0, 1.06), .36), (V("47796", 1.0, 1.0, 1.06), .28), (P("boe", 1.6, 1.8, (.5,.45), (.5,.40)), .36)],
12: [(V("46979", 2.0, 1.0, 1.06), .30), (V("47013", 4.0, 1.0, 1.06), .28), (V("18303", 1.0, 1.0, 1.08), .42)],
13: [(V("4067", 0.0, 1.0, 1.06), .30), (V("48004", 3.0, 1.0, 1.05), .22), (V("31413", 1.0, 1.0, 1.10), .48)],
14: [(V("3453", 1.0, 1.0, 1.08), .38), (V("4840", 2.0, 1.0, 1.06), .30), (V("34203", 4.0, 1.04, 1.12), .32)],
15: [(CARD("logo"), 1)],
16: [(PH("welcome", skip=18, back="5435"), 1)],
17: [(PH("tour", back="5435"), 1)],
18: [(PH("tabs", back="30687"), 1)],
19: [(PH("rwa_scroll", back="22168"), 1)],
20: [(PH("perps", ss=0.5, back="47798"), .45), (PH("predict_scroll", upto=140, back="47796"), .55)],
21: [(PH("arkid_scroll", back="5435"), 1)],
22: [(V("13259", 2.0, 1.0, 1.08), .34), (V("41174", 0.5, 1.0, 1.06, alt="31413"), .30), (PH("home_scroll", skip=100, upto=230, back="5435"), .36)],
23: [(O("tablet", .62, .52), .40), (O("stater", .42, .38, glow="gold"), .20), (P("rembrandt", 1.3, 1.4, (.5,.5), (.5,.5)), .18), (P("boe", 1.2, 1.3), .22)],
24: [(V("41174", 2.5, 1.0, 1.06, alt="12823"), 1)],
25: [(V("47798", 2.0, 1.0, 1.06), .5), (V("47948", 0.5, 1.0, 1.05), .5)],
26: [(V("50267", 3.0, 1.0, 1.08), .55), (V("4840", 6.0, 1.0, 1.06), .45)],
27: [(CARD("end"), 1)],
}
# hard cuts (no crossfade) INTO these line indexes' first shot
hardcut = {3, 15, 16, 27}
shots = []
for i in range(len(lines)):
    a = 0.0 if i == 0 else st[i] - 0.15
    b = nxt(i) - 0.15 if i+1 < len(lines) else TOTAL
    tot = sum(w for _, w in plan[i]); x = a
    for k, (spec, w) in enumerate(plan[i]):
        y = x + (b - a) * w / tot
        s = dict(spec); s.update(t0=round(x,3), t1=round(y,3), line=i, xf=(0.0 if (k == 0 and i in hardcut) else 0.45))
        shots.append(s); x = y
# fast montage in 23 -> short crossfades
for s in shots:
    if s["line"] == 23 and s["type"] != "object": s["xf"] = 0.18

# ---- overlays (text)
def frac(i, f): return round(st[i] + dur[i]*f, 3)
ov = []
def add(t0, t1, kind, text, sub=""): ov.append(dict(t0=round(t0,3), t1=round(t1,3), kind=kind, text=text, sub=sub))
add(frac(1,.05), end(1) if False else end[1]+.4, "year", "c. 1900 BC", "ASSYRIA  ·  CLAY TABLET RECORDING A LOAN OF SILVER")
add(frac(4,.05), end[4]+.3, "year", "c. 1754 BC", "BABYLON  ·  THE CODE OF HAMMURABI")
add(frac(5,.05), end[5]+.2, "year", "c. 560 BC", "LYDIA  ·  GOLD COIN FROM THE AGE OF KING CROESUS")
add(frac(6,.05), end[6]+.4, "year", "WEST AFRICA", "COWRIE SHELLS  ·  MONEY FOR CENTURIES")
add(frac(7,.05), frac(7,.55), "year", "1400s", "RENAISSANCE ITALY  ·  THE MONEY CHANGERS")
add(frac(7,.80), end[8]+.5, "big", "banco", "Italian  ·  “bench”")
add(frac(9,.22), frac(9,.44), "year", "1472", "SIENA  ·  MONTE DEI PASCHI, OLDEST BANK STILL OPEN")
add(frac(9,.45), frac(9,.63), "year", "1694", "LONDON  ·  BANK OF ENGLAND")
add(frac(9,.66), end[9]+.5, "year", "1892", "LAGOS  ·  NIGERIA’S FIRST BANK")
add(frac(14,.02), frac(14,.60), "year", "AUGUST 2026", "LOVEWORLD  ·  NEW ECONOMY UNVEILING")
add(frac(16,.55), nxt(16)-.7, "side", "One app.\nEvery market.", "STOCKS  ·  GOLD  ·  CRYPTO")
add(st[17], nxt(17)-.7, "side", "Money\nthat moves.", "THE ARK HOME SCREEN")
add(st[18], nxt(18)-.7, "side", "Crypto.\nLive.", "SPOT  ·  LEVERAGE  ·  MEMECOINS")
add(frac(19,.15), nxt(19)-.7, "side", "The real\nworld.", "GOLD  ·  TESLA  ·  NVIDIA  ·  S&P 500")
add(st[20], frac(20,.36), "side", "Live\ncharts.", "BTC–USDC PERPETUALS")
add(frac(20,.45), nxt(20)-.7, "side", "Predict\nthe future.", "SPORTS  ·  PRICES  ·  WORLD EVENTS")
add(st[21], nxt(21)-.7, "side", "One name.\nAlways yours.", "ARK ID  ·  yourname.ark")
add(frac(22,.05), frac(22,.58), "quote", "“Your money stays in your own account, not ours.”", "— ARK, TSIONARK.COM")
add(st[25], end[25]+.6, "note", "Not investment advice. Crypto and market products carry risk, including loss of principal.", "")

# ---- captions: split lines into short phrases timed by characters
caps = []
for i, txt in enumerate(lines):
    if i in (15, 27): continue
    parts = [p.strip() for p in re.split(r'(?<=[.,?!])\s+|\.\.\.\s*', txt) if p.strip()]
    chunks = []
    for p in parts:
        w = p.split()
        while len(w) > 7:
            chunks.append(" ".join(w[:5])); w = w[5:]
        chunks.append(" ".join(w))
    L = sum(len(c) + 4 for c in chunks); x = st[i]
    for c in chunks:
        d = dur[i] * (len(c) + 4) / L
        caps.append(dict(t0=round(x,3), t1=round(x+d,3), text=c)); x += d

# ---- sound design
sfx = []
def fx(t, id, g=1.0, ss=0.0, d=None, fade=0.3): sfx.append(dict(t=round(t,3), id=id, g=g, ss=ss, d=d, fade=fade))
fx(0.2, 494, .55, 0, st[3]-.2, 1.5)          # slow heartbeat under the hook
fx(0.0, 1177, .45, 0, st[15]-70.0+3.0, 2.5)          # deep wind hum
fx(st[0]-.3, 1486, .35)                      # tunnel reverb woosh into the tablet
fx(st[3]-.05, 788, .9)                       # big impact: someone else holds your money
fx(st[3]+dur[3]+.9, 2290, .45)               # orchestra transition into title
fx(st[4]-.2, 1471, .35); fx(st[5]-.2, 1468, .35)
fx(frac(5,.15), 1993, .5); fx(frac(5,.55), 1939, .4); fx(frac(5,.62), 3187, .35)
fx(st[6]-.2, 1471, .3); fx(st[7]-.2, 1468, .3)
fx(st[7], 444, .18, 5, dur[7]+.3, 1.0)        # market square murmur
fx(frac(7,.82), 549, .6)                     # drum hit on "banco"
fx(st[9]-.2, 1492, .3); fx(frac(9,.44), 1471, .3); fx(frac(9,.64), 1471, .3)
fx(frac(9,.25), 619, .25)                    # distant bell for Siena
fx(st[10]-.1, 1492, .35); fx(frac(10,.33), 2841, .4); fx(frac(10,.64), 1393, .35)
fx(st[11], 1072, .40, 0, dur[11]+.6, .6)      # old clock pendulum
fx(frac(11,.70), 563, .45)
fx(st[12], 1330, .35, 0, dur[12]+.8, .8)      # fire crackle (burning notes)
fx(st[13]-.4, 1247, .35, 10, dur[13]+1.4, 1.2) # rain
fx(st[13]-.4, 2678, .22, 5, dur[13]+1.2, 1.2)  # city night
fx(st[13]+dur[13]*.62, 490, .5)              # single heartbeat on the question
fx(st[14], 484, .22, 0, dur[14]*.55, 1.2)     # church crowd applause, soft
fx(frac(14,.90), 619, .35)                   # bell on "Zion"
fx(st[15]-2.05, 790, .8)                     # riser into the logo
fx(st[15]-.05, 2908, 1.0)                    # epic impact: ARK
fx(st[15]+dur[15]+.4, 1486, .3)
for i in (16, 17, 18, 19, 21):
    fx(st[i]-.12, 1492, .28); fx(st[i]+.25, 2867, .22)
fx(st[20]-.12, 1492, .28); fx(frac(20,.45), 1471, .3)
fx(frac(21,.30), 1393, .3)
fx(st[22]-.1, 1468, .3); fx(frac(22,.08), 3187, .35)
fx(st[23]-.2, 1486, .35)
for f in (.40, .60, .78): fx(frac(23,f), 1492, .25)
fx(st[24]-.1, 490, .45)
fx(st[25], 1279, .25, 0, None, .5)            # far thunder under the risk line
fx(st[26]-.2, 1267, .25, 0, dur[26]+1.0, 1.0) # mountain wind
fx(st[27]-.05, 2902, .7)                     # end impact
fx(st[27]+dur[27]+1.2, 619, .3)

# music: align the score's climax (70 s into "Silent Descent") with the logo
title_t = st[3] + dur[3] + .9
mus_start = st[15] - 70.0
mus_ss = max(0.0, 70.0 - (st[15] - mus_start))
music = dict(src=f"{S}/dl/audio/m614.mp3", t=round(mus_start,3), ss=round(mus_ss,3))

json.dump(dict(total=TOTAL, st=st, dur=dur, shots=shots, ov=ov, caps=caps, sfx=sfx, music=music),
          open(f"{B}/timeline.json", "w"), indent=1)
print("TOTAL", TOTAL, "logo at", round(st[15],2), "title", round(title_t,2), "music ss", round(mus_ss,2),
      "drop at film", round(mus_start + 125 - mus_ss, 2), "L23 at", round(st[23],2))
