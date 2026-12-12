import json, re, numpy as np, soundfile as sf
SR = 48000
J1, BS, BE, AR = 15.95, 15.7, 39.25, 16.0      # join 1 at out 15.95 (B starts at B 15.7); B ends at B 39.25; A resumes at A 16.0
J2 = J1 + (BE - BS) - 0.5                       # join 2 at out 39.0
DUR = J2 + (56.6 - AR)
mapB = lambda t: J1 + (t - BS)
mapA2 = lambda t: J2 + (t - AR)
n = int((DUR + 0.5) * SR)
def load(p):
    x, sr = sf.read(p, always_2d=True); x = x.mean(1)
    if sr != SR:
        x = np.interp(np.arange(int(len(x) * SR / sr)) / SR, np.arange(len(x)) / sr, x)
    return x
def put(buf, x, t, g=1.0, upto=None):
    i = int(round(t * SR)); 
    if upto is not None: x = x[:max(0, int((upto - t) * SR))]
    m = min(len(x), len(buf) - i); buf[i:i+m] += x[:m] * g
# ---- VO
vo = np.zeros(n)
A = load("day1/A/vo.wav")
put(vo, A[:int(15.9 * SR)], 0)
put(vo, A[int(AR * SR):], J2)
for L in json.load(open("recut/vo/b_lines.json")):
    put(vo, load(f"recut/vo/s{L['i']}.wav"), mapB(L["b_start"]))
sf.write("recut/vo_full.wav", vo, SR, subtype="PCM_16")
# ---- SFX
def cues(path, base):
    s = open(path).read()
    out = []
    for m in re.finditer(r"\{src: (?:`\$\{S\}|')([\w./]+?)(?:`|'), at: ([\d.]+), volume: ([\d.]+)\}", s):
        f = m.group(1); f = f if f.startswith("sfx/") else "sfx/" + f
        out.append((f"{base}/public/{f}", float(m.group(2)), float(m.group(3))))
    return out
sfx = np.zeros(n)
ca, cb = cues("day1/buildA/src/props.ts", "day1/buildA"), cues("day1/buildB/src/props.ts", "day1/buildB")
print("cues", len(ca), len(cb))
for p, at, v in ca:
    if p.endswith(("riser.wav", "boom.wav")): continue   # the music hit replaces them
    if at < 15.9: put(sfx, load(p), at, v, upto=J1 + 0.5)
    elif at >= AR: put(sfx, load(p), mapA2(at), v)
for p, at, v in cb:
    if BS <= at < BE - 0.3: put(sfx, load(p), mapB(at), v, upto=J2 + 0.5)
whip = load("day1/buildA/public/sfx/whip.wav"); put(sfx, whip, J1 - 0.15, 0.45); put(sfx, whip, J2 - 0.1, 0.4)
sf.write("recut/sfx_full.wav", sfx, SR, subtype="FLOAT")
json.dump({"J1": J1, "J2": J2, "DUR": round(DUR, 3), "hit2": round(mapA2(37.1), 3),
           "secs": {"conf": round(mapA2(27.512), 2), "turn": round(mapA2(34.077), 2), "score": round(mapA2(46.029), 2), "echo": round(mapA2(50.711), 2)}},
          open("recut/plan.json", "w"))
print(open("recut/plan.json").read())
