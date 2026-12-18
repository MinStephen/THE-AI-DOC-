# Caption words: the script's words (numbers as digits) timed from Whisper (words.json) inside each
# narrated sentence (vo_lines.json). Writes src/words.ts.
import json, re
lines = json.load(open("vo_lines.json")); ww = json.load(open("words.json"))["words"]
DISP = [("Nearly a thousand", "Nearly 1,000"), ("four metres", "4 metres"), ("twelve tonnes", "12 tonnes"),
        ("ten metres", "10 metres"), ("up to a hundred and fifty", "up to 150"), 
        ("Four and a half metres", "4.5 metres"), ("three metres", "3 metres"), ("four tonnes", "4 tonnes"),
        ("Eighteen", "18"), ("A hundred metres", "100 metres"), ("nine hundred and sixty-two", "962"), ("sixty-two", "62"),
        ("Clue one", "Clue 1"), ("Clue two", "Clue 2"), ("Clue three", "Clue 3"), ("Theory one", "Theory 1"), ("Theory two", "Theory 2")]
out = []
for L in lines:
    s = L["text"]
    for a, b in DISP: s = s.replace(a, b)
    toks = s.split()
    W = [w for w in ww if w["start"] >= L["start"] - 0.15 and w["end"] <= L["end"] + 0.25]
    if len(W) == len(toks):
        tt = [(w["start"], w["end"]) for w in W]
    else:
        a0 = W[0]["start"] if W else L["start"]; a1 = W[-1]["end"] if W else L["end"]
        wt = [len(re.sub(r"[^\w]", "", t)) + 2 for t in toks]; tot = sum(wt); c = a0; tt = []
        for x in wt:
            d = (a1 - a0) * x / tot; tt.append((c, c + d)); c += d
        print("spread:", s, len(W), len(toks))
    for t, (s0, e0) in zip(toks, tt):
        out.append({"w": t, "s": round(s0, 2), "e": round(e0, 2)})
open("src/words.ts", "w").write("// Narration word timings (Whisper, checked against the script).\nimport {CapWord} from './vox/illo';\nexport const WORDS: CapWord[] = " + json.dumps(out) + ";\n")
print(len(out), out[-1])
