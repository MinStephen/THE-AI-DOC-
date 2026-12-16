import json, math, sys, os, re, difflib, subprocess
import numpy as np, skia
import lib, scenes as S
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
w_iron = wt('iron', st[4]); w_pull = wt('pulleys', st[5])
w_rope = wt('rope', st[6]); w_cop = wt('copper', st[6]); w_mus = wt('muscle', st[6])
w_merer = st[11] + 1.2
w_str = wt('straight', st[20]); w_zig = wt('zigzag', st[20]); w_wrap = w_zig + 0.55
for w in words:
    if w['s'] > w_zig and norm(w['w']).startswith('wrap'): w_wrap = w['s']; break
w_bak = wt('bakeries', st[23]); w_beer = wt('beer', st[23]); w_bones = wt('cattle', st[23])
w_paid = wt('paid', st[24]); w_tombs = wt('tombs', st[25]); w_friends = st[27]
w_al = wt('aliens', st[29]); w_sl = wt('slaves', st[29])
w_boats = wt('boats', st[30]); w_wet = wt('wet', st[30]); w_fed = wt('wellfed', st[30]) if any(norm(x['w'])=='wellfed' for x in words) else w_wet + 0.6

SH = [  # (start, scene fn, whip?)
 (0.0, lambda c,t,D,T: S.sh_myth(c,t,D,T), False),
 (4.40, S.sh_pyramid_night, False),
 (A(3), S.sh_scale, True),
 (A(4), lambda c,t,D,T: S.sh_notools(c,t,D,T,w_iron,w_pull), False),
 (A(6), lambda c,t,D,T: S.sh_rcm(c,t,D,T,w_rope,w_cop,w_mus), True),
 (A(7), S.sh_sohow, False),
 (A(8), S.sh_host_scan, False),
 (A(9), S.sh_xray, False),
 (A(10), S.sh_cave, True),
 (A(10) + 2.85, lambda c,t,D,T: S.sh_scroll(c,t,D,T,w_merer), False),
 (A(12), S.sh_boat, True),
 (A(13), S.sh_map, False),
 (A(14), S.sh_sledge, True),
 (A(15), S.sh_painting, False),
 (A(16), S.sh_lab, True),
 (A(18), lambda c,t,D,T: S.sh_ramps(c,t,D,T,w_str,w_zig,w_wrap), False),
 (A(21), S.sh_slaves_q, False),
 (A(22), lambda c,t,D,T: S.sh_town(c,t,D,T,w_bak,w_beer,w_bones), True),
 (A(24), lambda c,t,D,T: S.sh_shifts(c,t,D,T,w_paid), False),
 (A(25), lambda c,t,D,T: S.sh_tombs(c,t,D,T,w_tombs), True),
 (A(26), lambda c,t,D,T: S.sh_chamber(c,t,D,T,w_friends), False),
 (A(28), lambda c,t,D,T: S.sh_host_verdict(c,t,D,T,w_al,w_sl), False),
 (A(30), lambda c,t,D,T: S.sh_icons(c,t,D,T,w_boats,w_wet,w_fed), True),
]
t_icons0 = A(30); t_loop0 = A(31) - 0.1
def prev_icons(c, T): S.sh_icons(c, t_loop0 - t_icons0, t_loop0 - t_icons0, T, w_boats, w_wet, w_fed)
SH.append((t_loop0, lambda c,t,D,T: S.sh_loop(c,t,D,T,T_END, lambda cc: prev_icons(cc, T)), False))
SH.append((T_END, None, False))

# ---------- captions ----------
toks = []
for i, s in enumerate(segs):
    for w in s['text'].replace('Mairer', 'Merer').split():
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
KEY = set('slaves pyramids graves 2.3 million car iron pulleys rope copper muscle limestone next 2013 papyrus merer boat giza nile sledges water damp easier top debated ramps town bakeries beer bread shifts tombs khufu aliens boats wet wellfed crews'.split())
NOCAP = {7, 8, 21, 28}
chunks = []
cur = []
for i, tk in enumerate(toks):
    if tk['seg'] in NOCAP: continue
    cur.append(tk)
    nxtw = norm(toks[i + 1]['w']) if i + 1 < len(toks) else ''
    brk = (tk['w'][-1] in ',.:?' or len(cur) >= 3 and nxtw != 'million') or len(cur) == 4 or (i + 1 < len(toks) and toks[i + 1]['seg'] != tk['seg'])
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
        for cp in CAPS[:6]: print(cp)
        json.dump(dict(T_END=T_END, w=dict(iron=w_iron, pull=w_pull, rope=w_rope, str=w_str, zig=w_zig, wrap=w_wrap, paid=w_paid, friends=w_friends, boats=w_boats)), open(f'{B}/anchors.json', 'w'))
