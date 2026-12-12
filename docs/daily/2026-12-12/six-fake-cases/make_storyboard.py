import json, html, sys
OUT_MD, OUT_HTML, FONTS = sys.argv[1], sys.argv[2], sys.argv[3]
# Each panel: time, beat, look, vo, picture, sound, sketch elements (x,y,w,h in % of a 9:16 frame)
P = [
 dict(t="0:00–0:04", beat="HOOK", look="cine", vo="A lawyer handed a federal judge six court cases. None of them existed.",
      pic="Tabletop, dark desk under one lamp. Six bound legal briefs drop into frame one by one (one per beat of the music). On 'None of them existed' the case names on the spines blur to nothing.",
      snd="6 paper thuds on the beat · music hook enters", sk=[("box","",14,50,72,26,"#2b3442"),("label","6 BRIEFS",20,58,60,8,None),("caption","SIX CASES. NONE REAL.",5,82,90,7,None)]),
 dict(t="0:05–0:09", beat="PROBLEM", look="cine", vo="New York, 2023. A man named Roberto Mata was suing the airline Avianca.",
      pic="Night exterior of the federal courthouse at 500 Pearl St, Manhattan (licensed/public-domain photo), slow parallax push. Giant cyan year 2023 slides behind the building. Typewriter bracket callout.",
      snd="city room tone · type ticks on the callout", sk=[("year","2023",8,10,84,18,None),("box","",20,38,60,40,"#3a4556"),("label","COURTHOUSE",22,55,56,6,None),("callout","[ MATA v. AVIANCA · 2023 ]",6,84,88,5,None)]),
 dict(t="0:09–0:14", beat="PROBLEM", look="cine", vo="He said a metal serving cart hit his knee on a flight.",
      pic="Airplane aisle, a metal serving cart (stock photo or labelled illustration, no real people). Whip pan; the cart jolts into frame.",
      snd="whip · metal clank on 'hit'", sk=[("box","",30,35,40,45,"#4a5566"),("label","SERVING CART",30,55,40,6,None),("ring","",28,60,44,20,None)]),
 dict(t="0:14–0:22", beat="STAKES", look="cine", vo="The airline wanted the case thrown out. His lawyers fired back with a brief full of precedents. Varghese. Shaboon. Martinez. Durden.",
      pic="The real brief (court filing, public domain) lies on the desk; the camera tracks down the page. Each case name pops out as a typewriter callout exactly as it is spoken.",
      snd="paper slide · one key-tick per name", sk=[("paper","",12,18,76,64,None),("callout","VARGHESE",18,30,64,5,None),("callout","SHABOON",18,40,64,5,None),("callout","MARTINEZ",18,50,64,5,None),("callout","DURDEN",18,60,64,5,None)]),
 dict(t="0:22–0:28", beat="ESCALATION", look="cine", vo="Then the airline's lawyers told the judge something strange. They couldn't find those cases. Anywhere.",
      pic="Avianca's reply letter (court record) under the lamp; a cyan ring closes around the passage saying the cases could not be found. Light dims; the names on the brief flicker.",
      snd="music drops to heartbeat · riser into the join", sk=[("paper","",16,20,68,58,None),("ring","",22,40,56,12,None),("caption","COULDN'T FIND THEM",5,84,90,7,None)]),
 dict(t="0:28–0:33", beat="QUESTION", look="paper", vo="So where do six court cases come from, if no court ever decided them?",
      pic="JOIN: a torn paper sheet wipes up into the paper world. Big headline 'Where did they come from?' over six index cards, one per fake case; a rubber '?' stamp lands on each.",
      snd="paper swish + MUSIC HIT on the join · stamp thumps", sk=[("title","Where did they come from?",6,12,88,10,None),("card","VARGHESE",8,35,40,12,None),("card","SHABOON",52,35,40,12,None),("card","MARTINEZ",8,52,40,12,None),("card","DURDEN",52,52,40,12,None),("stamp","?",40,70,20,12,None)]),
 dict(t="0:33–0:41", beat="EVIDENCE", look="paper", vo="The answer is in the lawyer's own affidavit. He had used ChatGPT. And to check its work, he asked ChatGPT again.",
      pic="The affidavit page (court exhibit, public domain) slides in and is taped down; label-maker tape 'AFFIDAVIT · MAY 25, 2023'. Highlighter sweeps across 'ChatGPT'.",
      snd="sheet slide · tape rip · highlighter", sk=[("paper","",14,14,72,60,None),("tape","AFFIDAVIT · MAY 25, 2023",18,10,64,5,None),("hl","ChatGPT",30,44,40,6,None)]),
 dict(t="0:41–0:50", beat="EVIDENCE", look="paper", vo="Is Varghese a real case? Yes, it said. Are the others fake? No. They can be found in reputable legal databases.",
      pic="The screenshot exhibit, then torn strips type out the exchange verbatim (typewriter, question in black, answer in ink-blue). Red marker circles 'reputable legal databases'.",
      snd="typewriter lines · marker squeak", sk=[("strip","is varghese a real case",8,24,84,9,None),("strip2","Yes … is a real case.",8,36,84,9,None),("strip","Are the other cases fake",8,50,84,9,None),("strip2","…reputable legal databases",8,62,84,9,None),("circle","",6,60,88,13,None)]),
 dict(t="0:50–1:05", beat="MECHANISM", look="paper", vo="Here's the catch. A chatbot like this doesn't look anything up. It predicts the words most likely to come next. Ask it for a case, and it writes something shaped like a case. A name, a court, a citation.",
      pic="Paper diagram: a citation is built word by word on a strip. Above each blank, three paper cards with highlighter bars of different lengths (likely next words); the longest gets picked and slides into the strip. Marker underlines the takeaway.",
      snd="card flicks per word · marker", sk=[("bars","",14,16,72,24,None),("strip","Varghese v. China ____",8,46,84,9,None),("title","IT PREDICTS.",8,66,84,7,None),("title","IT DOESN'T CHECK.",8,75,84,7,None)]),
 dict(t="1:06–1:11", beat="ANSWER", look="paper", vo="The cases sounded real, because sounding real is exactly what it's built to do.",
      pic="Two identical-looking citation cards side by side: one REAL (green tick), one FAKE (red cross) — the viewer can't tell them apart until the stamps land.",
      snd="two stamps · music lifts", sk=[("card","REAL CASE",6,30,42,22,None),("card","FAKE CASE",52,30,42,22,None),("title","SOUNDING REAL ≠ BEING REAL",4,66,92,8,None)]),
 dict(t="1:11–1:17", beat="REVEAL", look="cine", vo="And then, the lawyers doubled down. Asked for copies, they handed the court the fake opinions themselves.",
      pic="JOIN: whip back to the dark desk. The April affidavit with the attached 'opinions' fans out across the desk like a hand of cards.",
      snd="whoosh on the join · heavy paper drop", sk=[("box","",10,40,80,30,"#2b3442"),("label","THE 'OPINIONS'",14,52,72,6,None),("caption","THEY DOUBLED DOWN",5,82,90,7,None)]),
 dict(t="1:17–1:23", beat="CONFRONTATION", look="cine", vo="The judge called it an unprecedented circumstance. One fake opinion's legal analysis, he wrote, was gibberish.",
      pic="An empty federal courtroom bench (public-domain photo, no people), slow dolly in. Typewriter quote card 'an unprecedented circumstance' (May 4 order), then GIBBERISH slams in huge.",
      snd="room tone · type ticks · boom on GIBBERISH", sk=[("box","",14,22,72,36,"#3a4556"),("label","EMPTY BENCH",16,38,68,6,None),("callout","“an unprecedented circumstance”",4,64,92,5,None),("caption","GIBBERISH",5,80,90,9,None)]),
 dict(t="1:23–1:26", beat="TURN", look="cine", vo="In June 2023, he sanctioned them.",
      pic="The sanctions order's first page (public domain) pushes in; the music cuts to silence for half a second, then hits on 'sanctioned'.",
      snd="MUSIC STOP → HIT", sk=[("paper","",18,14,64,66,None),("label","OPINION AND ORDER ON SANCTIONS",20,22,60,5,"#222"),("year","JUNE 2023",8,84,84,8,None)]),
 dict(t="1:26–1:33", beat="PAYOFF", look="cine", vo="A five thousand dollar fine. And a letter to every real judge whose name was attached to a fake opinion.",
      pic="Giant cyan $5,000. Then a stack of sealed envelopes slides across the desk (no names shown).",
      snd="coin ring · envelope slides", sk=[("year","$5,000",6,16,88,18,None),("box","",20,52,60,22,"#c9c2b2"),("label","LETTERS",22,60,56,6,"#222")]),
 dict(t="1:33–1:43", beat="SCOREBOARD", look="paper", vo="Mister Mata's case was thrown out anyway. It was filed too late. But his name is now on the case that taught lawyers to check the machine.",
      pic="A quick paper visit: the case caption card is pinned to the board; a red rubber stamp FILED TOO LATE lands; red yarn runs from the card to a strip 'CHECK THE MACHINE'.",
      snd="pin tap · stamp · music settles", sk=[("card","MATA v. AVIANCA",14,22,72,16,None),("stamp","FILED TOO LATE",14,44,72,12,None),("strip","CHECK THE MACHINE",10,68,80,9,None)]),
 dict(t="1:44–1:48", beat="ECHO", look="cine", vo="Six court cases. None of them existed. And the machine swore they did.",
      pic="Back to the six briefs on the dark desk from the opening. The lamp clicks off; the hook music phrase returns, so the Short loops straight into the first frame.",
      snd="lamp click · hook phrase resolves", sk=[("box","",14,50,72,26,"#2b3442"),("label","6 BRIEFS",20,58,60,8,None),("caption","AND THE MACHINE SWORE",5,82,90,7,None)]),
]
def sketch(p):
    cine = p["look"] == "cine"
    out = []
    for kind, txt, x, y, w, h, col in p["sk"]:
        st = f"left:{x}%;top:{y}%;width:{w}%;height:{h}%;"
        t = html.escape(txt)
        cls = {"box":"bx","label":"lb","caption":"cap","year":"yr","callout":"co","ring":"ring","paper":"pp","title":"ti","card":"cd","stamp":"stp","tape":"tp","hl":"hl","strip":"st","strip2":"st st2","circle":"cir","bars":"bars"}[kind]
        if kind == "box": st += f"background:{col};"
        if kind == "label" and col: st += f"color:{col};opacity:1;font-weight:bold;"
        if kind == "bars": t = '<i style="width:80%"></i><i style="width:45%"></i><i style="width:25%"></i>'
        out.append(f'<div class="{cls}" style="{st}">{t}</div>')
    return f'<div class="frame {"cine" if cine else "paperw"}">{"".join(out)}<span class="tag">{"CINEMATIC" if cine else "PAPER"}</span></div>'
cards = []
for i, p in enumerate(P, 1):
    cards.append(f'''<div class="panel"><div class="num">{i:02d}</div>{sketch(p)}
<div class="meta"><b>{p["t"]}</b> · {p["beat"]}</div><div class="vo">“{html.escape(p["vo"])}”</div>
<div class="pic">{html.escape(p["pic"])}</div><div class="snd">♪ {html.escape(p["snd"])}</div></div>''')
F = FONTS
doc = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:Bebas;src:url({F}/bebas-neue-latin-400-normal.woff2)}}
@font-face{{font-family:Elite;src:url({F}/special-elite-latin-400-normal.woff2)}}
@font-face{{font-family:Courier;src:url({F}/courier-prime-latin-400-normal.woff2)}}
@font-face{{font-family:Play;src:url({F}/playfair-display-latin-900-normal.woff2)}}
body{{margin:0;background:#0f1319;color:#e8e4da;font:15px/1.35 Georgia,serif;width:1800px;padding:40px;box-sizing:border-box}}
h1{{font:64px Bebas;letter-spacing:2px;margin:0;color:#fff}} .sub{{color:#9fb0c3;margin:4px 0 26px;font-size:18px}}
.grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:26px}}
.panel{{background:#18202b;border-radius:10px;padding:40px 14px 14px;position:relative}}
.num{{position:absolute;top:6px;left:14px;font:28px Bebas;color:#4FE8E2}}
.frame{{position:relative;width:100%;aspect-ratio:9/16;border-radius:6px;overflow:hidden}}
.cine{{background:radial-gradient(ellipse at 50% 35%,#2d3a4c,#0d1117 75%)}}
.paperw{{background:#e9e5dc radial-gradient(ellipse at 40% 30%,#f6f3ec,#d8d2c5 80%)}}
.tag{{position:absolute;left:6px;top:6px;font:13px Bebas;letter-spacing:1px;padding:2px 6px;border-radius:3px;background:#0008;color:#fff}}
.paperw .tag{{background:#2F55B8}}
.frame>div{{position:absolute;box-sizing:border-box;display:flex;align-items:center;justify-content:center;text-align:center}}
.bx{{border-radius:4px;box-shadow:0 10px 20px #0008}} .lb{{font:13px Courier;color:#c8d3df;opacity:.8}}
.cap{{font:28px Bebas;color:#fff;letter-spacing:1px;text-shadow:0 2px 6px #000}}
.yr{{font:56px Bebas;color:#4FE8E2;opacity:.9}} .co{{font:12px Courier;color:#111;background:#e9e5dc;padding:0 4px}}
.ring{{border:3px solid #4FE8E2;border-radius:50%}} .pp{{background:#efebe2;box-shadow:0 8px 18px #000a}}
.ti{{font:22px Play;color:#2F55B8;line-height:1}} .cd{{background:#fbfaf6;border:1px solid #bbb;font:12px Courier;color:#222;box-shadow:0 3px 6px #0003}}
.stp{{border:3px solid #c3262b;color:#c3262b;font:22px Bebas;transform:rotate(-8deg)}}
.tp{{background:#111;color:#eee;font:11px Courier}} .hl{{background:#ffe44d99;font:13px Courier;color:#222}}
.st{{background:#fbfaf6;font:12px Elite;color:#222;clip-path:polygon(0 8%,4% 0,9% 10%,15% 2%,22% 9%,30% 1%,40% 8%,52% 0,63% 9%,74% 2%,85% 9%,93% 1%,100% 7%,100% 92%,94% 100%,86% 91%,75% 99%,62% 90%,50% 100%,38% 92%,27% 100%,16% 91%,7% 99%,0 92%)}}
.st2{{color:#2F55B8}} .cir{{border:3px solid #c3262b;border-radius:50%}}
.bars{{flex-direction:column;align-items:flex-start!important;gap:6px;padding:8px}} .bars i{{display:block;height:14px;background:#ffd84d}}
.meta{{margin-top:10px;font:20px Bebas;letter-spacing:1px;color:#4FE8E2}} .meta b{{color:#fff}}
.vo{{font-style:italic;color:#fff;margin:4px 0 6px}} .pic{{color:#b7c2cf;font-size:13.5px}} .snd{{color:#ffd27a;font-size:13px;margin-top:6px}}
.music{{margin-top:30px;background:#18202b;border-radius:10px;padding:18px 22px;font-size:16px}} .music h2{{font:34px Bebas;margin:0 0 8px;color:#fff}}
</style></head><body><h1>Six Fake Cases · Storyboard</h1>
<div class="sub">THE AI DOC · hybrid Short · 9:16 · ~1:48 · cinematic → paper → cinematic → paper → cinematic · one narrator · story: Mata v. Avianca (S.D.N.Y. 2023)</div>
<div class="grid">{"".join(cards)}</div>
<div class="music"><h2>Music</h2>Hook (0:00) tense trap / phonk feel → drops to heartbeat at 0:22 → <b>hit</b> on the paper join 0:28 → light, curious under the explanation (0:28–1:11) → back to the tense hook at 1:11 → <b>stop + hit</b> on "sanctioned" 1:23 → settles under the coda → hook phrase returns on the echo so the loop is seamless. Voice always on top; music clearly audible, louder in the pauses.</div>
</body></html>'''
open(OUT_HTML, "w").write(doc)
md = ["# Storyboard: Six Fake Cases", "", "Hybrid Short, 9:16, about 1:48. Timings come from `script_timing.py` and will move slightly once the narration is recorded.", "",
      "| # | Time | Beat | Look | Narration | Picture | Sound |", "|---|---|---|---|---|---|---|"]
for i, p in enumerate(P, 1):
    md.append(f'| {i} | {p["t"]} | {p["beat"]} | {"cinematic" if p["look"]=="cine" else "paper"} | {p["vo"]} | {p["pic"]} | {p["snd"]} |')
open(OUT_MD, "w").write("\n".join(md) + "\n")
