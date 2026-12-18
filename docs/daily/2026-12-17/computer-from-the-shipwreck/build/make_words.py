# Caption words: the script's words (numbers as digits) timed from Whisper (words.json) inside each
# narrated sentence (vo_lines.json). Writes src/words.ts.
import json, re
lines = json.load(open("vo_lines.json")); ww = json.load(open("words.json"))["words"]
DISP = [("two-thousand-year-old", "2,000-year-old"), ("two hundred and twenty-three", "223"),
        ("more than two thousand letters", "more than 2,000 letters"), ("for two thousand years", "for 2,000 years"),
        ("more than two thousand years", "more than 2,000 years"), ("almost two thousand years", "almost 2,000 years"),
        ("forty-five metres", "45 metres"), ("twenty-seven", "27"), ("Clue one", "Clue 1"), ("Clue two", "Clue 2"),
        ("Clue three", "Clue 3"), ("a thousand years", "1,000 years")]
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
