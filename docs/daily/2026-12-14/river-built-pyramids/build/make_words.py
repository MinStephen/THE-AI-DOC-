# Caption words: the script's words (numbers as digits) timed from Whisper (words.json) inside each
# narrated sentence (vo_lines.json). Writes src/words.ts.
import json, re
lines = json.load(open("vo_lines.json")); ww = json.load(open("words.json"))["words"]
DISP = [("Two point three million", "2.3 million"), ("six million", "6,000,000"), ("two tonnes", "2 tonnes"),
        ("four thousand", "4,000"), ("forty", "40"), ("two hundred", "200"), ("sixty-four kilometres", "64 km"),
        ("thirty-one", "31"), ("Clue one", "Clue 1"), ("Clue two", "Clue 2"), ("Clue three", "Clue 3")]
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
    for t, (s0, e0) in zip(toks, tt):
        out.append({"w": t, "s": round(s0, 2), "e": round(e0, 2)})
open("src/words.ts", "w").write("// Narration word timings (Whisper, checked against the script).\nimport {CapWord} from './vox/illo';\nexport const WORDS: CapWord[] = " + json.dumps(out) + ";\n")
print(len(out), out[-1])
