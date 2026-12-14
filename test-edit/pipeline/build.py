# Builds the edit plan: program timeline, captions in program time, graphic events -> data.js
import json, re
D = '/tmp/claude-0/s/676519686802/scratchpad/edit/'
tx = json.load(open(D + 'tx.json'))
WORDS = [[w[0], w[1], w[2].strip()] for s in tx for w in s['w']]

# (kind, src_in, src_out, zoom)   kind a = A-roll, g = graphic-only beat (silent picture, whoosh)
EDL = [
    ('a', 160.36, 163.80, 1.12),   # cold open: "You can't be scared of it. You have to embrace it"
    ('g', 0, 1.10, 1),             # title: Embrace it.
    ('a', 4.40, 8.55, 1.00),       # "Hey, I'm Glen Caruso. I'm a teacher at Lake Lure Classical Academy"
    ('a', 68.12, 70.40, 1.14),     # "I've been teaching about 12 and a half years"
    ('a', 129.46, 135.98, 1.00),   # education, accelerate, co-pilot
    ('a', 137.18, 140.25, 1.15),   # "For them so that they can think at a higher level"
    ('a', 170.50, 177.70, 1.00),   # next three or four years ... ten years (timeline cutaway)
    ('a', 178.84, 184.96, 1.12),   # how we work and business and play will be completely different
    ('a', 199.44, 202.92, 1.00),   # AI and robots can't duplicate
    ('a', 203.46, 204.85, 1.00),   # true creativity
    ('a', 360.04, 362.45, 1.10),   # "I want to make a difference in their lives."
    ('g', 0, 2.60, 1),             # end card
]
prog = []; T = 0
for k, a, b, z in EDL:
    prog.append({'k': k, 'a': a, 'b': b, 'z': z, 'p': T, 'd': round(b - a, 3)}); T += b - a
TOTAL = round(T, 3)

def P(src):  # source time -> program time
    for c in prog:
        if c['k'] == 'a' and c['a'] <= src <= c['b'] + 1e-6: return round(c['p'] + src - c['a'], 3)
    raise ValueError(src)

# words inside the clips, in program time
pw = []
for c in prog:
    if c['k'] != 'a': continue
    for s, e, w in WORDS:
        if s >= c['a'] - .02 and e <= c['b'] + .12:
            w = w.replace('Glenn', 'Glen')
            if w.startswith('-') and pw: pw[-1][2] += w; pw[-1][1] = round(c['p'] + min(c['d'], e - c['a']), 3); continue
            pw.append([round(c['p'] + max(0, s - c['a']), 3), round(c['p'] + min(c['d'], e - c['a']), 3), w, prog.index(c)])
# drop the stumble "creative" (cut out) and filler
pw = [x for x in pw if x[2] not in ('creative',)]

# full-screen cutaways (captions hidden there)
CUT = {
    'embrace': [prog[1]['p'], prog[1]['p'] + prog[1]['d']],
    'timeline': [P(171.0), P(177.70)],
    'headline': [P(199.44), P(204.85)],
    'endcard': [prog[-1]['p'] - 0.0, TOTAL],
}
# caption chunks: up to 3 words, break on punctuation or gaps
chunks = []; cur = []
for i, w in enumerate(pw):
    if any(CUT[k][0] - .05 <= w[0] < CUT[k][1] for k in CUT) or w[2] == 'but':
        if cur: chunks.append(cur); cur = []
        continue
    cur.append(w)
    nxt = pw[i + 1] if i + 1 < len(pw) else None
    if len(cur) == 3 or re.search(r'[.,?!]$', w[2]) or not nxt or nxt[0] - w[1] > .35 or nxt[3] != w[3]:
        chunks.append(cur); cur = []
if cur: chunks.append(cur)

EV = {
    'cut': CUT,
    'lower': [P(4.9), P(8.55) + .0],                    # name card
    'count': [P(68.92), P(70.40)],                    # 12.5 years
    'rays': [P(138.95), P(140.25)],                   # think at a higher level
    'emph': ['embrace', 'accelerate', 'co-pilot?', 'education', 'higher', 'level', 'completely', 'different', 'difference', 'scared'],
    'tl': {'three': P(172.36), 'embedded': P(174.28), 'ten': P(176.90)},
    'hl': [[w, P(s)] for s, e, w in WORDS if 199.4 <= s <= 204.8 and w not in ('creative',)],
    'whoosh': [prog[1]['p'] - .12, CUT['timeline'][0] - .15, CUT['headline'][0] - .15, prog[-1]['p'] - .12],
}
data = {'total': TOTAL, 'prog': prog, 'chunks': chunks, 'ev': EV}
open(D + 'data.js', 'w').write('const DATA = ' + json.dumps(data) + ';\n')
json.dump(data, open(D + 'data.json', 'w'))
print('total', TOTAL)
for c in prog: print(c)
print('cuts', CUT); print('ev', {k: v for k, v in EV.items() if k not in ('hl',)})
print('chunks', len(chunks)); print(' | '.join(' '.join(w[2] for w in c) for c in chunks))
