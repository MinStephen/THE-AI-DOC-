# Femi Lazarus short: edit list -> program timeline, captions, graphic cues -> data.js / data.json
import json
W = '/tmp/claude-0/s/676519686802/scratchpad/fl/work/'
tr = json.load(open(W + 'tr.json')); words = [w for s in tr for w in s['w']]
# (src in, src out, zoom, caption words as he says them (same count as the transcript words in range), or None to keep)
CUTS = [
 (0.00, 0.74, 1.00, ['', 'Nobody']),
 (1.76, 3.05, 1.00, ['is', 'coming', 'to', 'help', 'you.']),
 (13.96, 15.52, 1.14, None),
 (31.96, 34.35, 1.00, None),
 (36.64, 38.45, 1.10, None),
 (39.46, 41.70, 1.00, None),
 (42.56, 44.05, 1.16, None),
 (44.40, 46.08, 1.00, ['Nobody', 'is', 'honoured', 'for', 'survival.']),
 (47.12, 48.52, 1.12, ['Honour', 'comes', 'when', 'you', 'contribute.']),
 (51.45, 54.25, 1.00, None),
 (56.56, 59.70, 1.12, ['Until', 'you', 'become', 'self-', 'motivated,', 'you', 'are', 'not', 'qualified', 'to', 'be', 'a', 'leader.']),
 (60.08, 61.00, 1.00, None),
 (61.76, 63.78, 1.10, ['David', 'encouraged', 'himself', 'in', 'the', 'Lord.']),
 (64.32, 65.70, 1.00, None),
 (66.88, 67.92, 1.14, None),
 (69.18, 71.50, 1.00, None),
 (118.45, 119.36, 1.12, None),
]
TAIL = 1.9   # end card holds after the last word
prog, caps, p = [], [], 0.0
for a, b, z, txt in CUTS:
    ws = [w for w in words if w[0] >= a - .05 and w[1] <= b + .25 and w[0] < b]
    if a == 1.76: ws = [[1.78, 1.92, 'is']] + ws
    if a == 56.56: ws = [[56.64, 56.88, 'Until'], [56.88, 57.06, 'you']] + [w for w in ws if w[0] >= 57.0]
    if txt:
        assert len(txt) == len(ws), (a, [w[2] for w in ws], txt)
        ws = [[w[0], w[1], t] for w, t in zip(ws, txt)]
    for w0, w1, t in ws:
        if not t.strip(): continue
        if t == 'self-': hold = p + max(0, w0 - a); continue
        if t == 'motivated,': t = 'self-motivated,'; w0 = hold + a - p
        if t == 'Nobody' and a == 0: w0 = 0
        caps.append([round(p + max(0, w0 - a), 3), round(p + min(b, w1) - a, 3), t.strip()])
    prog.append(dict(a=a, b=b, z=z, p=round(p, 3), d=round(b - a, 3))); p += b - a
total = round(p + TAIL, 3)
# caption chunks: up to 3 words, break after punctuation or a gap
chunks, cur = [], []
for w in caps:
    if cur and len(cur) == 3 and w[2][-1] in '.,?!' and len(' '.join(x[2] for x in cur + [w])) <= 26: pass
    elif cur and (len(cur) >= 3 or cur[-1][2][-1] in '.,?!' or w[0] - cur[-1][1] > .25): chunks.append(cur); cur = []
    cur.append(w)
chunks.append(cur)
def when(word, after=0):
    for w in caps:
        if w[0] >= after and w[2].lower().strip('.,?!') == word: return w[0]
    raise KeyError(word)
cut = lambda i: [prog[i]['p'], prog[i]['p'] + prog[i]['d']]
ev = {
  'rise': [when('rise'), when('perish'), cut(2)[1]],
  'manifest': [when('manifest'), when('die'), when('unknown'), cut(3)[1]],
  'labels': [when('record'), when('accomplishment'), when('impact'), cut(6)[1]],
  'honour': [when('survival'), when('contribute'), cut(8)[1]],
  'verse': [when('david'), cut(12)[1] + .25],
  'end': [cut(16)[0], total],
  'hook': cut(1)[1],
  'emph': ['nobody', 'rise', 'perish', 'manifest', 'unknown', 'record', 'accomplishment', 'world.', 'world', 'survival', 'contribute',
           'self-motivated', 'leader', 'motivate', 'yourself', 'lord', 'encourage', 'wake', 'up', 'do'],
}
D = dict(total=total, prog=prog, caps=caps, chunks=chunks, ev=ev)
open('data.js', 'w').write('const DATA = ' + json.dumps(D) + ';\n'); json.dump(D, open('data.json', 'w'), indent=1)
print('total', total, 'cuts', len(prog)); print(ev)
print(' | '.join(' '.join(w[2] for w in c) for c in chunks))
