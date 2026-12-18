import json, math, sys, os, re, difflib, subprocess
import numpy as np, skia
import lib, scenes3 as S
from lib import *

B = os.path.dirname(os.path.abspath(__file__))
segs = json.load(open(f'{B}/vo.json'))
words = json.load(open(f'{B}/vo_words.json'))
st = [s['start'] for s in segs]; en = [s['end'] for s in segs]
T_END = round(en[-1] + 0.45, 3)

def norm(w): return re.sub(r"[^a-z0-9.]", '', w.lower()).strip('.')
def wt(word, after):
    for w in words:
        if w['s'] >= after - 0.05 and norm(w['w']) == norm(word): return w['s']
    raise KeyError(word)

# ---------- shots ----------
def A(i, off=-0.08): return st[i] + off
SH = [  # (start, scene fn, whip?)
 (0.0, lambda c,t,D,T: S.sh_hook(c,t,D,T,st[1]), False),
 (A(2), lambda c,t,D,T: S.sh_map(c,t,D,T,st[3],st[4],wt('Tigris',st[5]),st[6]), True),
 (A(7), lambda c,t,D,T: S.sh_uruk(c,t,D,T,st[8]), False),
 (A(9), S.sh_host_scan, False),
 (A(10), lambda c,t,D,T: S.sh_water(c,t,D,T,st[11],wt('barley',st[12]),st[13],wt('him',st[14])), False),
 (A(15), lambda c,t,D,T: S.sh_bricks(c,t,D,T,st[17],wt('sun',st[18])), True),
 (A(19), lambda c,t,D,T: S.sh_stack(c,t,D,T,st[20],st[21]), False),
 (A(22), lambda c,t,D,T: S.sh_skin(c,t,D,T,wt('bitumen',st[23]) if any(norm(w['w'])=='bitumen' for w in words) else st[23]+0.4,wt('rain',st[24])), True),
 (A(25), lambda c,t,D,T: S.sh_pay(c,t,D,T,wt('beer',st[26])), True),
 (A(27), lambda c,t,D,T: S.sh_tablet(c,t,D,T,wt('poetry',st[28]),wt('receipts',st[29]),wt('rations',st[30])), False),
 (A(31), lambda c,t,D,T: S.sh_host_verdict(c,t,D,T,wt('stone',st[32])), False),
 (A(33), lambda c,t,D,T: S.sh_recipe(c,t,D,T,wt('grain',st[33]),wt('bookkeeping',st[34])), True),
]
t_r0 = A(33); t_loop0 = A(35) - 0.1
def prev_r(c, T): S.sh_recipe(c, t_loop0 - t_r0, t_loop0 - t_r0, T, wt('grain',st[33]), wt('bookkeeping',st[34]))
SH.append((t_loop0, lambda c,t,D,T: S.sh_loop(c,t,D,T,T_END, lambda cc: prev_r(cc, T)), False))
SH.append((T_END, None, False))

# ---------- captions ----------
toks = []
for i, s in enumerate(segs):
    tx = s['text']
    for a_, b_ in [('five thousand three hundred', '5,300'), ('Oorook', 'Uruk'), ('Step one', 'Step 1'), ('Step two', 'Step 2')]:
        tx = tx.replace(a_, b_)
    for w in tx.split():
        toks.append(dict(w=w, seg=i))
a_ = [norm(t['w']) for t in toks]; b_ = [norm(w['w']) for w in words]
sm = difflib.SequenceMatcher(None, a_, b_, autojunk=False)
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        toks[blk.a + k]['s'] = words[blk.b + k]['s']; toks[blk.a + k]['e'] = words[blk.b + k]['e']
for i, tk in enumerate(toks):   # fill gaps
    if 's' not in tk:
        prev = next((toks[j]['e'] for j in range(i - 1, -1, -1) if 'e' in toks[j]), segs[tk['seg']]['start'])
        tk['s'] = max(prev, segs[tk['seg']]['start']); tk['e'] = tk['s'] + 0.3
KEY = set('mud pit first cities 5300 stone timber tigris euphrates uruk thousands water canals barley grain him bricks straw mold sun walls millions temples kilnfired bitumen tar rain pay beer bread clay writing poetry receipts rations bookkeeping'.split())
NOCAP = {9, 31}
chunks = []
cur = []
for i, tk in enumerate(toks):
    if tk['seg'] in NOCAP: continue
    cur.append(tk)
    nxtw = norm(toks[i + 1]['w']) if i + 1 < len(toks) else ''
    WEAK = {'the', 'a', 'an', 'of', 'your', 'and', 'if', 'to', 'in', 'at', 'like', 'with', 'by', 'for', 'his', 'you', 'its', 'about', 'until', 'up', 'one', 'two', 'from', 'into', 'more', 'than', 'who', 'on', 'over', 'that', 'some', 'ever', 'this', 'tens', 'pull', 'add', 'were', 'it', 'all', 'is', 'he', 'mud', 'really', 'good', 'oldest', 'starts', 'pressing', 'giant', 'flat', 'get', 'dont', 'isnt', 'found'}
    rem = sum(1 for j in range(i + 1, len(toks)) if toks[j]['seg'] == tk['seg'])
    rem_p = 0
    for j in range(i + 1, len(toks)):
        if toks[j]['seg'] != tk['seg']: break
        rem_p += 1
        if toks[j]['w'][-1] in ',.:?': break
    brk = (tk['w'][-1] in ',.:?' or (len(cur) >= 3 and norm(tk['w']) not in WEAK and rem_p != 1)
           or (len(cur) >= 5 and rem_p != 1) or len(cur) == 6 or (i + 1 < len(toks) and toks[i + 1]['seg'] != tk['seg']))
    if brk:
        chunks.append(cur); cur = []
if cur: chunks.append(cur)
CAPS = []
for k, ch in enumerate(chunks):
    s0 = ch[0]['s'] - 0.05
    nxt = chunks[k + 1][0]['s'] - 0.05 if k + 1 < len(chunks) else T_END
    e0 = min(nxt, ch[-1]['e'] + 0.6)
    CAPS.append((s0, e0, [t['w'].strip(',.:?').upper().replace('...', '') for t in ch], [norm(t['w']) in KEY for t in ch]))

def draw_captions(c, T):
    for s0, e0, ws, ks in CAPS:
        if s0 <= T < e0:
            p = prog(T, s0, s0 + 0.12); sc = eback(p, 2.2) * 0.12 + 0.88 if p < 1 else 1.0
            size = 88
            gap = 24
            tw = sum(text_w(w, size) for w in ws) + gap * (len(ws) - 1)
            while tw > 980:
                size -= 4; tw = sum(text_w(w, size) for w in ws) + gap * (len(ws) - 1)
            c.save(); c.translate(W / 2, 1460); c.scale(sc, sc)
            x = -tw / 2
            for w, k in zip(ws, ks):
                ww = text_w(w, size)
                draw_text(c, w, x, 0, size, EBLUE if k else 0xFFFFFF, 1.0, align='l', outline=14, ocol=0x000000, oa=0.9)
                x += ww + gap
            c.restore()

GRAIN = make_grain()
VIG = None

def render_frame(T):
    surf = skia.Surface(W, H); c = surf.getCanvas(); c.clear(C(NAVY0))
    idx = max(i for i in range(len(SH) - 1) if SH[i][0] <= T + 1e-9)
    t0, fn, whip = SH[idx]; D = SH[idx + 1][0] - t0; t = T - t0
    lib.PUNCH = 0.06 * (1 - eout(prog(t, 0, 0.28))) if idx > 0 else 0.0
    wp = prog(t, 0, 0.16)
    if whip and wp < 1:
        sig = 60 * (1 - wp)
        c.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.Blur(sig, 2)))
        c.translate(-260 * (1 - eout(wp)), 0)
        fn(c, t, D, T); c.restore()
    else:
        fn(c, t, D, T)
    draw_captions(c, T)
    # cinematic finish: grain, soft vignette
    g = GRAIN[int(T * 24) % len(GRAIN)]
    c.drawImageRect(g, skia.Rect.MakeWH(540, 540), skia.Rect.MakeWH(W, H), S.SAMP, skia.Paint(BlendMode=skia.BlendMode.kOverlay, Alphaf=0.16))
    c.drawRect(skia.Rect.MakeWH(W, H), rad(W / 2, H / 2, 1150, [0x000000, 0x000000, 0x000000], [0, 0, 0.45], [0, 0.65, 1]))
    return surf.toarray(colorType=skia.kRGBA_8888_ColorType)

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'stills':
        os.makedirs(f'{B}/stills', exist_ok=True)
        for tt in map(float, sys.argv[2:]):
            arr = render_frame(tt)
            skia.Image.fromarray(arr, colorType=skia.kRGBA_8888_ColorType).save(f'{B}/stills/f_{tt:06.2f}.png', skia.kPNG)
        print('ok')
    elif mode == 'part':
        k, n = int(sys.argv[2]), int(sys.argv[3])
        N = int(round(T_END * FPS)); a0 = N * k // n; a1 = N * (k + 1) // n
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                               '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', f'{B}/part{k}.mp4'], stdin=subprocess.PIPE)
        for f in range(a0, a1):
            ff.stdin.write(render_frame(f / FPS).tobytes())
        ff.stdin.close(); ff.wait(); print('part', k, a0, a1)
    elif mode == 'info':
        print('T_END', T_END); [print(round(s[0], 2)) for s in SH]
        [print(round(cp[0],2), ' '.join(cp[2])) for cp in CAPS]
