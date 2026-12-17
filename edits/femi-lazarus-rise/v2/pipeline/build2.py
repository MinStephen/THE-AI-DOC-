# v2: adds B-roll (Mixkit, free licence) over the A-roll plan from ../build.py -> data.js / data.json
import json
d = json.load(open('../data.json')); P = d['prog']; caps = d['caps']
B = '/tmp/claude-0/s/676519686802/scratchpad/fl/broll/'
cut = lambda i: (P[i]['p'], P[i]['p'] + P[i]['d'])
def word(w, after=0):
    for c in caps:
        if c[0] >= after and c[2].lower().strip('.,?!') == w: return c[0]
    raise KeyError(w)
i_need = word('i', cut(9)[0]) - .08
get_up = cut(15); mid = word('do', get_up[0]) - .05
endA = cut(16)[1]
# (program in, program out, file, source start, x centre 0..1 of the crop in a landscape frame, push-in)
BR = [
 (0, cut(1)[1], 'mk_35426.mp4', 2.0, .40, .06),          # "Nobody is coming to help you" - lone man at dusk
 (*cut(2), 'mk_43321.mp4', 3.0, .5, .05),                # "You either rise or perish" - climber on a rock face (vertical clip)
 (*cut(7), 'mk_45912.mp4', 2.4, .56, .05),               # "Nobody is honoured for survival" - medal held up
 (*cut(8), 'mk_35959.mp4', 3.4, .5, .06),                # "Honour comes when you contribute" - hands in
 (i_need, cut(9)[1], 'mk_48609.mp4', 1.0, .5, .05),      # "I need somebody to motivate me" - bored at a desk
 (*cut(12), 'mk_48607.mp4', 3.0, .5, .05),               # "David encouraged himself in the Lord" - Bible at night
 (*cut(14), 'mk_50752.mp4', 1.6, .74, .05),              # "Wake yourself up" - alarm clock
 (get_up[0], mid, 'mk_16231.mp4', .4, .62, .05),         # "And get up" - tying shoes
 (mid, get_up[1], 'mk_719.mp4', 7.0, .5, .04),           # "to do what you have to do" - runner
 (endA, d['total'], 'mk_26923.mp4', 2.4, .56, .05),      # outro with the credit - rooftop sunrise
]
d['broll'] = [dict(a=round(a, 3), b=round(b, 3), f=B + f, ss=ss, fx=fx, z=z) for a, b, f, ss, fx, z in BR]
d['ev']['credit'] = [endA + .02, d['total']]
open('data.js', 'w').write('const DATA = ' + json.dumps(d) + ';\n'); json.dump(d, open('data.json', 'w'), indent=1)
for b in d['broll']: print(f"{b['a']:6.2f}-{b['b']:6.2f} {b['f'].split('/')[-1]}")
print('total', d['total'], 'credit', d['ev']['credit'])
