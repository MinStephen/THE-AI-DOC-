"""Scene drawing for #0004 How does AI actually pick its next word? (skia-python, drawn in code)."""
import math, random, os, sys
import skia
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '0001', 'build'))
import lib
from lib import *

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
HOST = skia.Image.open(os.path.join(ROOT, 'brand/channel-art/profile-original-1254.png'))
SAMP = skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kNone)

MAG = 0xFF4FD8; AMBER = 0xFFB347; MINT = 0x4DF5B0; VIOLET = 0x9B6BFF; GREY = 0x7E8BA8
TOKC = [EBLUE, MAG, AMBER, MINT, VIOLET]
BOT = 1235   # y of bottom labels: keeps them clear of the captions

def cam(c, cx, cy, z, rot=0.0, t=0.0, amp=1.0):
    camera(c, cx, cy, z * (1 + lib.PUNCH), rot, t, amp)

def rr(x, y, w, h, r): return skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), r, r)

# ---------------- background with depth ----------------
_rp = random.Random(11)
PART = [(_rp.uniform(-300, W + 300), _rp.uniform(-300, H + 300), _rp.uniform(1.0, 3.6), _rp.uniform(0.2, 1.0), _rp.uniform(0, 6.28)) for _ in range(170)]

def bgtech(c, T, glowc=RBLUE, ga=0.5, grid=True, cy=820):
    c.drawRect(skia.Rect.MakeXYWH(-900, -900, W + 1800, H + 1800), lin(0, -300, 0, H + 300, [0x00040c, NAVY0, NAVY1, 0x02173f]))
    c.drawCircle(W / 2, cy, 1000, rad(W / 2, cy, 1000, [glowc, glowc], [ga, 0]))
    if grid:  # perspective floor grid
        hz = 1180
        for k in range(-14, 15):
            x0 = W / 2 + k * 60; x1 = W / 2 + k * 520
            c.drawLine(x0, hz, x1, H + 400, stroke(EBLUE, 2, 0.10))
        for j in range(12):
            u = ((j + (T * 0.35) % 1) / 12) ** 2
            y = hz + u * (H + 400 - hz)
            c.drawLine(-900, y, W + 900, y, stroke(EBLUE, 2, 0.05 + 0.12 * u))
        c.drawRect(skia.Rect.MakeLTRB(-900, hz - 120, W + 900, hz + 60), lin(0, hz - 120, 0, hz + 60, [NAVY1, NAVY1], 0.0))
    for x, y, r, dep, ph in PART:  # floating particles, parallax by depth
        yy = (y - T * 26 * dep) % (H + 600) - 300
        xx = x + 18 * math.sin(T * 0.4 + ph)
        c.drawCircle(xx, yy, r * dep, fill(EBLUE if dep > 0.6 else CHROME, 0.18 + 0.4 * dep * (0.6 + 0.4 * math.sin(T * 2 + ph))))

# ---------------- the AI core (a chip with a glowing neural network inside) ----------------
COLS = [4, 6, 7, 6, 4]
def net_nodes(cx, cy, R):
    pts = []
    for i, n in enumerate(COLS):
        x = cx + (i - 2) * R * 0.34
        col = []
        for j in range(n):
            y = cy + (j - (n - 1) / 2) * R * 0.25
            col.append((x, y))
        pts.append(col)
    return pts

def core(c, T, cx=540, cy=820, R=400, fire=1.0, a=1.0, hot=0.0, focus=None):
    """fire: how busy the pulses are; hot: extra brightness (0..1)."""
    if a <= 0: return
    c.saveLayerAlpha(None, int(255 * a))
    # outer rotating rings
    c.drawCircle(cx, cy, R * 1.25, rad(cx, cy, R * 1.25, [EBLUE, RBLUE, RBLUE], [0.30 + 0.25 * hot, 0.12, 0], [0, 0.6, 1]))
    for k, (rr_, sp, w_) in enumerate([(1.10, 18, 4), (1.18, -11, 2.5), (1.02, 30, 2)]):
        ang0 = T * sp
        for s in range(6):
            p = skia.Path(); p.addArc(skia.Rect.MakeLTRB(cx - R * rr_, cy - R * rr_, cx + R * rr_, cy + R * rr_), ang0 + s * 60, 38 - k * 8)
            c.drawPath(p, stroke(EBLUE if k != 1 else MAG, w_, 0.55))
    # chip body with pins
    hw = R * 0.86
    for side in range(4):
        for k in range(9):
            u = (k - 4) / 4.6 * hw
            L = R * 0.12
            if side == 0: x0, y0, x1, y1 = cx + u, cy - hw, cx + u, cy - hw - L
            elif side == 1: x0, y0, x1, y1 = cx + u, cy + hw, cx + u, cy + hw + L
            elif side == 2: x0, y0, x1, y1 = cx - hw, cy + u, cx - hw - L, cy + u
            else: x0, y0, x1, y1 = cx + hw, cy + u, cx + hw + L, cy + u
            c.drawLine(x0, y0, x1, y1, stroke(0x9fb6d8, 9, 0.9))
            c.drawCircle(x1, y1, 7, fill(EBLUE, 0.5 + 0.5 * math.sin(T * 3 + k + side)))
    body = rr(cx - hw, cy - hw, hw * 2, hw * 2, R * 0.16)
    c.drawRRect(body, glow(EBLUE, 40, 0.35 + 0.3 * hot))
    c.drawRRect(body, lin(cx - hw, cy - hw, cx + hw, cy + hw, [0x0b2a66, 0x041334, 0x020a1f]))
    c.drawRRect(body, stroke(EBLUE, 6, 0.95))
    inner = rr(cx - hw * 0.9, cy - hw * 0.9, hw * 1.8, hw * 1.8, R * 0.12)
    c.drawRRect(inner, stroke(EBLUE, 2, 0.35))
    # network
    pts = net_nodes(cx, cy, R)
    rnd = random.Random(5)
    for i in range(len(pts) - 1):
        for p0 in pts[i]:
            for p1 in pts[i + 1]:
                ph = rnd.uniform(0, 1); on = rnd.random()
                w = 1.5 + 1.5 * on
                c.drawLine(*p0, *p1, stroke(EBLUE, w, 0.16 + 0.10 * on))
                if on < 0.45 * fire:
                    u = (T * (0.9 + on) + ph) % 1.0
                    x = lerp(p0[0], p1[0], u); y = lerp(p0[1], p1[1], u)
                    c.drawCircle(x, y, 9, glow(CHROME if on < 0.15 else EBLUE, 6, 0.9))
                    c.drawCircle(x, y, 3.5, fill(0xFFFFFF, 0.95))
    for i, col in enumerate(pts):
        for j, (x, y) in enumerate(col):
            f = 0.5 + 0.5 * math.sin(T * (2.2 + 0.4 * i) + j * 1.7 + i)
            r = R * 0.045
            c.drawCircle(x, y, r * 2.2, glow(EBLUE, 14, (0.25 + 0.45 * f * fire) + 0.3 * hot))
            c.drawCircle(x, y, r, fill(mix(0x0d3a8a, CHROME, f * fire * 0.8 + hot * 0.3)))
            c.drawCircle(x, y, r, stroke(EBLUE, 3, 0.9))
    c.restore()

# ---------------- UI pieces ----------------
def tile(c, s, x, y, size=70, col=EBLUE, a=1.0, sc=1.0, hl=0.0, w=None, txtc=CHROME):
    """Token tile centred at (x, y)."""
    if a <= 0 or sc <= 0: return 0
    tw = (w if w is not None else text_w(s, size) + size * 0.9)
    h = size * 1.5
    c.save(); c.translate(x, y); c.scale(sc, sc)
    r = rr(-tw / 2, -h / 2, tw, h, h * 0.24)
    c.drawRRect(r, glow(col, 22, a * (0.35 + 0.5 * hl)))
    c.drawRRect(r, fill(mix(NAVY0, col, 0.22 + 0.25 * hl), a * 0.95))
    c.drawRRect(r, stroke(col, 5, a))
    draw_text(c, s, 0, size * 0.36, size, txtc, a)
    c.restore()
    return tw

def bubble(c, x, y, w, h, a=1.0, col=EBLUE, tail='l', fillc=0x07183d):
    if a <= 0: return
    r = rr(x, y, w, h, 40)
    c.drawRRect(r, glow(col, 24, 0.3 * a))
    c.drawRRect(r, fill(fillc, 0.96 * a))
    c.drawRRect(r, stroke(col, 5, a))
    p = skia.Path()
    if tail == 'l': p.moveTo(x + 70, y + h - 4); p.lineTo(x + 40, y + h + 46); p.lineTo(x + 130, y + h - 4)
    else: p.moveTo(x + w - 70, y + h - 4); p.lineTo(x + w - 40, y + h + 46); p.lineTo(x + w - 130, y + h - 4)
    c.drawPath(p, fill(fillc, 0.96 * a)); c.drawPath(p, stroke(col, 5, a))

def text_lines(c, lines, x, y, size, col=CHROME, a=1.0, lh=1.25):
    for k, s in enumerate(lines):
        draw_text(c, s, x, y + k * size * lh, size, col, a, align='l')

def cursor(c, x, y, size, T, a=1.0):
    if (T * 2.2) % 1 < 0.6: c.drawRect(skia.Rect.MakeXYWH(x, y - size * 0.8, size * 0.12, size * 0.95), fill(EBLUE, a))

def chip_top(c, s, t, size=60, y=330, border=EBLUE):
    sl = eout(prog(t, 0.0, 0.3))
    c.save(); c.translate(lerp(-800, 0, sl), 0); label_chip(c, s, W / 2, y, size, 1.0, border=border); c.restore()

def pop_chip(c, s, x, y, size, t, t0, border=EBLUE, col=CHROME):
    a = eback(prog(t, t0 - 0.05, t0 + 0.25))
    if a <= 0: return
    c.save(); c.translate(x, y); c.scale(a, a); label_chip(c, s, 0, 0, size, 1.0, border=border, col=col); c.restore()

def title(c, a, y=300):
    if a <= 0: return
    draw_text(c, 'HOW AI PICKS', W / 2, y, 104, CHROME, a, outline=12, ocol=NAVY0)
    draw_text(c, 'ITS NEXT WORD', W / 2, y + 122, 112, EBLUE, a, outline=12, ocol=NAVY0, glowc=EBLUE)

# =====================================================================
SENT = ['THE', 'BAT', 'FLEW', 'OUT', 'OF', 'THE']

def hook_scene(c, T, k_bub=0.0):
    bgtech(c, T, ga=0.55)
    core(c, T, 540, 730, 340, fire=1.0)

def hook_bubble(c, T, k_bub):
    if k_bub > 0:
        bubble(c, 90, 1110, 900, 140, k_bub)
        draw_text(c, 'The bat flew out of the', 140, 1202, 62, CHROME, k_bub, tf=TF_BOLD, align='l')
        cursor(c, 140 + text_w('The bat flew out of the', 62, TF_BOLD) + 14, 1202, 62, T, k_bub)

def sh_hook(c, t, D, T, t_line):
    c.save(); cam(c, 540, 860, 1.18 - 0.14 * ss(t / D), 0, T, 0.7)
    hook_scene(c, T)
    c.restore()
    hook_bubble(c, T, eout(prog(T, t_line - 0.1, t_line + 0.3)))
    title(c, 1.0 - prog(T, t_line + 0.6, t_line + 1.0))
    pop_chip(c, '1 SPLIT SECOND  ·  1 WORD', W / 2, 330, 54, T, t_line + 1.0)

# ---------------- stakes ----------------
def sh_millions(c, t, D, T):
    c.save(); cam(c, 540, 880, 1.0 + 0.06 * t / D, 0, T)
    bgtech(c, T, grid=False)
    rnd = random.Random(3)
    k = 0
    for row in range(5):
        for col in range(3):
            x = 60 + col * 330 + (40 if row % 2 else 0); y = 470 + row * 150
            t0 = 0.05 + rnd.uniform(0, 1.4)
            a = eback(prog(t, t0, t0 + 0.25))
            if a <= 0: continue
            c.save(); c.translate(x + 140, y + 50); c.scale(a, a); c.translate(-(x + 140), -(y + 50))
            colr = TOKC[k % 5]
            bubble(c, x, y, 280, 100, 1.0, colr, 'l' if col % 2 == 0 else 'r')
            for j in range(2):
                c.drawRRect(rr(x + 30, y + 26 + j * 30, rnd.uniform(120, 220), 16, 8), fill(colr, 0.55))
            c.restore(); k += 1
    c.restore()
    pop_chip(c, 'MILLIONS TRUST ITS ANSWERS', W / 2, 330, 58, t, 0.1)

# ---------------- not all at once ----------------
ANSW = ['THE', 'BAT', 'FLEW', 'OUT', 'OF', 'THE', 'CAVE', 'AT', 'DUSK', '.']
def sh_once(c, t, D, T, t_piece):
    c.save(); cam(c, 540, 860, 1.02 + 0.04 * t / D, 0, T)
    bgtech(c, T, grid=False)
    bubble(c, 80, 560, 920, 560, 1.0)
    tp = t_piece - (T - t)
    if t < tp - 0.05:  # whole answer slams in at once, then gets crossed out
        a = prog(t, 0.15, 0.3)
        for j in range(6):
            c.drawRRect(rr(140, 640 + j * 72, [760, 700, 780, 640, 720, 420][j], 34, 17), fill(GREY, 0.75 * a))
        marker_x(c, 540, 840, 230, prog(t, 0.9, 1.3), RED, 26)
        pop_chip(c, 'ALL AT ONCE?', W / 2, 330, 64, t, 0.6, border=RED)
    else:
        u = t - tp
        x0, y0, x, y = 140, 690, 140, 690
        for j, s in enumerate(ANSW):
            ts = j * 0.2
            w = text_w(s, 64) + 64 * 0.9
            if x + w > 950: x = x0; y += 120
            sc = eback(prog(u, ts, ts + 0.22))
            tile(c, s, x + w / 2, y, 64, TOKC[j % 5], 1.0, sc)
            x += w + 18
        pop_chip(c, 'ONE PIECE AT A TIME', W / 2, 330, 64, u, 0.0)
    c.restore()

# ---------------- host ----------------
def host_photo(c, t, D, T, z0=1.0, z1=1.1, cy=860):
    c.drawRect(skia.Rect.MakeXYWH(-600, -600, W + 1200, H + 1200), lin(0, 0, 0, H, [0x0a3fc4, 0x062a8a, NAVY0]))
    c.save(); cam(c, W / 2, cy, z0 + (z1 - z0) * ss(t / D), 0, T, 0.8)
    S = 1780
    dst = skia.Rect.MakeXYWH(W / 2 - S / 2, cy - S / 2 - 60, S, S)
    c.drawImageRect(HOST, skia.Rect.MakeWH(HOST.width(), HOST.height()), dst, SAMP)
    c.drawRect(skia.Rect.MakeLTRB(-600, dst.bottom() - 420, W + 600, dst.bottom()),
               skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(0, dst.bottom() - 420), skia.Point(0, dst.bottom())], [C(NAVY0, 0), C(NAVY0, 1)]), AntiAlias=True))
    c.drawRect(skia.Rect.MakeLTRB(-600, dst.bottom() - 2, W + 600, dst.bottom() + 1500), fill(NAVY0))
    c.restore()
    c.drawRect(skia.Rect.MakeWH(W, H), rad(W / 2, 800, 1200, [0x000000, 0x000000, NAVY0], [0, 0.0, 0.55], [0, 0.6, 1]))

def sh_host_scan(c, t, D, T):
    host_photo(c, t, D, T, 1.0, 1.12)
    sp = prog(t, 0.05, 0.75)
    if 0 < sp < 1:
        y = lerp(80, 1500, eout(sp))
        c.save(); c.clipRect(skia.Rect.MakeLTRB(0, 0, W, y))
        c.drawRect(skia.Rect.MakeWH(W, H), fill(EBLUE, 0.16))
        for gy in range(0, int(y), 46): c.drawLine(0, gy, W, gy, stroke(EBLUE, 1.5, 0.35))
        for gx in range(0, W, 46): c.drawLine(gx, 0, gx, y, stroke(EBLUE, 1.0, 0.2))
        c.restore(); scan_line(c, y)
    c.drawRect(skia.Rect.MakeWH(W, H), fill(0xBFEFFF, 0.55 * (1 - prog(t, 0.0, 0.25))))
    a = eback(prog(t, 0.0, 0.2))
    c.save(); c.translate(W / 2, 330); c.scale(a, a)
    draw_text(c, 'DEEP SCAN', 0, 0, 120, CHROME, 1, glowc=EBLUE, spacing=6); c.restore()

def sh_host_verdict(c, t, D, T, t_line):
    host_photo(c, t, D, T, 1.04, 1.13)
    chip_top(c, 'THE VERDICT', t, 84)
    a = eback(prog(T, t_line - 0.1, t_line + 0.2))
    if a > 0:
        c.save(); c.translate(W / 2, 1210); c.scale(a, a); label_chip(c, 'AI PREDICTS LIKELY WORDS', 0, 0, 58, 1.0); c.restore()

# ---------------- step 1: tokens ----------------
def sh_tokens(c, t, D, T, t_chop, t_quarter):
    c.save(); cam(c, 540, 860, 1.0 + 0.05 * t / D, 0, T)
    bgtech(c, T)
    tc = t_chop - (T - t); tq = t_quarter - (T - t)
    word = 'UNBELIEVABLE'; parts = [('UN', MAG), ('BELIEV', AMBER), ('ABLE', MINT)]
    size = 104; cy = 760
    full_w = text_w(word, size)
    cut = prog(t, tc + 0.35, tc + 0.8)
    if cut <= 0:
        tile(c, word, W / 2, cy, size, EBLUE, prog(t, 0.0, 0.2), eback(prog(t, 0.0, 0.3)), w=full_w + 90)
        # laser line sweeping
        lp = prog(t, tc - 0.1, tc + 0.35)
        if 0 < lp < 1:
            x = lerp(80, 1000, lp)
            c.drawLine(x, cy - 160, x, cy + 160, glow_stroke(MAG, 18, 12)); c.drawLine(x, cy - 160, x, cy + 160, stroke(0xFFFFFF, 4))
    else:
        x = W / 2 - full_w / 2
        gap = 60 * eout(cut)
        tot = full_w + 2 * gap
        x = W / 2 - tot / 2
        for k, (s, col) in enumerate(parts):
            w = text_w(s, size)
            yo = (-1) ** k * 26 * eout(cut) * (1 - prog(t, tc + 1.2, tc + 1.6))
            tile(c, s, x + w / 2, cy + yo, size, col, 1.0, 1.0, hl=0.4, w=w + 60)
            x += w + gap
        draw_text(c, 'example split', W / 2, cy + 170, 40, GREY, prog(t, tc + 0.8, tc + 1.1), tf=TF_BOLD)
    # 3/4 of a word meter
    qa = prog(t, tq, tq + 0.3)
    if qa > 0:
        bx, by, bw, bh = 190, 1080, 700, 90
        c.drawRRect(rr(bx, by, bw, bh, 30), fill(0x061a40, qa)); c.drawRRect(rr(bx, by, bw, bh, 30), stroke(CHROME, 4, qa))
        fp = eout(prog(t, tq + 0.2, tq + 0.9)) * 0.75
        c.drawRRect(rr(bx + 8, by + 8, (bw - 16) * fp, bh - 16, 24), lin(bx, 0, bx + bw, 0, [EBLUE, RBLUE], qa))
        for k in (1, 2, 3): c.drawLine(bx + bw * k / 4, by + 6, bx + bw * k / 4, by + bh - 6, stroke(CHROME, 3, 0.5 * qa))
        draw_text(c, '1 WORD', bx + bw / 2, by - 30, 44, CHROME, qa, tf=TF_BOLD)
        pop_chip(c, '1 TOKEN  ≈  3/4 OF A WORD', W / 2, BOT, 54, t, tq + 0.5)
    c.restore()
    chip_top(c, 'STEP 1: TOKENS', t, 64)

# ---------------- step 2: numbers ----------------
NUMS = ['0.21', '-0.73', '0.05', '1.12', '-0.38', '0.66', '-0.91', '0.14', '0.47', '-0.02', '0.88', '-0.55']
def sh_numbers(c, t, D, T):
    c.save(); cam(c, 540, 860, 1.0 + 0.05 * t / D, 0, T)
    bgtech(c, T)
    tile(c, 'BAT', 260, 820, 100, AMBER, 1.0, eback(prog(t, 0.0, 0.3)), hl=0.3)
    # stream of numbers flowing out into a tall list
    lx, ly = 620, 530
    c.drawRRect(rr(lx - 40, ly - 60, 300, 590, 30), fill(0x061a40, 0.9 * prog(t, 0.1, 0.3)))
    c.drawRRect(rr(lx - 40, ly - 60, 300, 590, 30), stroke(EBLUE, 4, prog(t, 0.1, 0.3)))
    for k, s in enumerate(NUMS[:8]):
        t0 = 0.3 + k * 0.12
        p = eout(prog(t, t0, t0 + 0.35))
        if p <= 0: continue
        x = lerp(330, lx + 110, p); y = lerp(820, ly + k * 64, p)
        draw_text(c, s, x, y + 16, 46, mix(EBLUE, CHROME, (k % 3) / 3), p, tf=TF_BOLD)
    draw_text(c, '...', lx + 110, ly + 8 * 64 + 4, 50, CHROME, prog(t, 1.5, 1.7))
    marker_line(c, [(380, 820), (560, 820)], prog(t, 0.2, 0.5), EBLUE, 8, 1.0, arrow=True)
    c.restore()
    chip_top(c, 'STEP 2: NUMBERS', t, 64)
    pop_chip(c, 'A LONG LIST OF NUMBERS', W / 2, BOT, 56, t, 1.4)

CLUST = [((300, 640), EBLUE, ['CAT', 'DOG', 'BAT']), ((770, 820), AMBER, ['CAR', 'BUS', 'TRUCK']), ((360, 1080), MAG, ['PIZZA', 'BREAD', 'CAKE'])]
def sh_meaning(c, t, D, T):
    c.save(); cam(c, 540, 860, 1.04 - 0.04 * t / D, 0, T)
    bgtech(c, T, grid=False)
    # map plane
    c.drawRRect(rr(70, 470, 940, 800, 40), fill(0x04122e, 0.9)); c.drawRRect(rr(70, 470, 940, 800, 40), stroke(EBLUE, 3, 0.6))
    for gx in range(110, 1000, 80): c.drawLine(gx, 480, gx, 1260, stroke(EBLUE, 1, 0.12))
    for gy in range(510, 1270, 80): c.drawLine(80, gy, 1000, gy, stroke(EBLUE, 1, 0.12))
    for ci, ((cx, cy), col, ws) in enumerate(CLUST):
        for k, s in enumerate(ws):
            t0 = 0.1 + ci * 0.35 + k * 0.1
            p = eback(prog(t, t0, t0 + 0.3))
            if p <= 0: continue
            ang = k * 2.1 + ci; x = cx + 95 * math.cos(ang); y = cy + 70 * math.sin(ang)
            c.drawCircle(x, y, 16 * p, glow(col, 10, 0.8)); c.drawCircle(x, y, 11 * p, fill(0xFFFFFF))
            draw_text(c, s, x, y - 30, 44, col, min(1, p), tf=TF_BLACK, outline=6, ocol=NAVY0)
        marker_ellipse(c, cx, cy - 12, 175, 125, prog(t, 1.4 + ci * 0.2, 1.9 + ci * 0.2), seed=ci + 2, col=col, w=6)
    c.restore()
    pop_chip(c, 'SIMILAR MEANING = SIMILAR NUMBERS', W / 2, 330, 48, t, 0.1)

# ---------------- step 3: attention ----------------
def sent_layout(n_extra=0, size=74, y0=640, extra=None):
    words = SENT + (extra or [])
    out = []; x = 110; y = y0
    for k, s in enumerate(words + ['?']):
        w = (text_w(s, size) + size * 0.9) if s != '?' else 190
        if x + w > 990: x = 110; y += 150
        out.append((s, x + w / 2, y, w)); x += w + 22
    return out

def sh_attention(c, t, D, T, t_looks, t_take, t_flew):
    c.save(); cam(c, 540, 860, 1.0 + 0.05 * t / D, 0, T)
    bgtech(c, T)
    tl = t_looks - (T - t); tt_ = t_take - (T - t); tf = t_flew - (T - t)
    lay = sent_layout()
    blank = lay[-1]
    # arcs from the blank back to every token
    for k, (s, x, y, w) in enumerate(lay[:-1]):
        p = eout(prog(t, tl + k * 0.12, tl + 0.5 + k * 0.12))
        if p <= 0: continue
        strong = (s == 'FLEW')
        boost = prog(t, tf - 0.1, tf + 0.3) if strong else 0
        wgt = [0.25, 0.6, 1.0, 0.35, 0.2, 0.3][k]
        x0, y0 = blank[1], blank[2] - 60
        x1, y1 = x, y - 60
        hgt = 120 + 90 * abs(x0 - x1) / 900 + (60 if y1 < y0 else 0)
        pts = []
        for i in range(31):
            u = i / 30
            pts.append((lerp(x0, x1, u), lerp(y0, y1, u) - math.sin(math.pi * u) * hgt))
        col = mix(EBLUE, AMBER, boost)
        marker_line(c, pts, p, col, 3 + 10 * wgt * (1 - boost) + 18 * boost, 0.5 + 0.5 * wgt + 0.3 * boost)
    for k, (s, x, y, w) in enumerate(lay):
        sc = eback(prog(t, 0.05 + k * 0.07, 0.3 + k * 0.07))
        if s == '?':
            tile(c, '?', x, y, 74, MINT, 1.0, sc, hl=0.3 + 0.3 * math.sin(T * 5) ** 2, w=w)
        else:
            hl = prog(t, tf - 0.1, tf + 0.3) if s in ('FLEW', 'BAT') else 0.15 * prog(t, tt_, tt_ + 0.3)
            tile(c, s, x, y, 74, AMBER if (s == 'FLEW' and hl > 0.5) else EBLUE, 1.0, sc, hl=hl)
    # baseball bat crossed out vs wings
    wa = prog(t, tf + 0.3, tf + 0.6)
    if wa > 0:
        bx, by = 300, 1120
        c.save(); c.translate(bx, by); c.rotate(-35)
        p = skia.Path(); p.moveTo(-120, -10); p.lineTo(90, -26); p.quadTo(130, 0, 90, 26); p.lineTo(-120, 10); p.close()
        c.drawPath(p, fill(0xC8955A, wa)); c.drawRect(skia.Rect.MakeXYWH(-150, -12, 34, 24), fill(0x5a3a20, wa))
        c.restore()
        marker_x(c, bx, by, 90, prog(t, tf + 0.6, tf + 0.9), RED, 18)
        wx, wy = 770, 1120
        sp = math.sin(T * 9) * 0.25
        for s_ in (-1, 1):
            q = skia.Path(); q.moveTo(wx, wy)
            q.cubicTo(wx + s_ * 80, wy - 110 - 40 * sp, wx + s_ * 190, wy - 60 - 40 * sp, wx + s_ * 210, wy + 10)
            q.quadTo(wx + s_ * 160, wy - 10, wx + s_ * 140, wy + 30); q.quadTo(wx + s_ * 100, wy + 5, wx + s_ * 70, wy + 40); q.close()
            c.drawPath(q, fill(0x2b1d44, wa)); c.drawPath(q, stroke(VIOLET, 4, wa))
        c.drawOval(skia.Rect.MakeXYWH(wx - 34, wy - 30, 68, 84), fill(0x3a2858, wa)); c.drawOval(skia.Rect.MakeXYWH(wx - 34, wy - 30, 68, 84), stroke(VIOLET, 4, wa))
        for s_ in (-1, 1):
            c.drawCircle(wx + s_ * 13, wy - 2, 7, fill(AMBER, wa))
            e = skia.Path(); e.moveTo(wx + s_ * 8, wy - 26); e.lineTo(wx + s_ * 22, wy - 58); e.lineTo(wx + s_ * 30, wy - 20); e.close(); c.drawPath(e, fill(0x3a2858, wa))
        check_mark(c, wx + 150, wy + 90, 34, prog(t, tf + 0.7, tf + 1.0), MINT, 12)
    c.restore()
    chip_top(c, 'STEP 3: ATTENTION', t, 64)

# ---------------- step 4: scores -> odds ----------------
CANDS = [('CAVE', 0.62), ('NIGHT', 0.11), ('DARK', 0.06), ('TREE', 0.04), ('WINDOW', 0.02), ('PIZZA', 0.00001)]
def bars(c, t, T, t_odds=None, hl_cave=0.0, hl_pizza=0.0, sel=None, y0=545, show_pct=True, dim=0.0, n=6):
    for k, (s, p) in enumerate(CANDS[:n]):
        y = y0 + k * 120
        g = eout(prog(t, 0.1 + k * 0.08, 0.6 + k * 0.08))
        hl = hl_cave if k == 0 else (hl_pizza if k == 5 else 0)
        if sel is not None: hl = max(hl, 1.0 - min(1, abs(sel - k)))
        col = [EBLUE, VIOLET, VIOLET, VIOLET, VIOLET, MAG][k] if not (k == 5 and hl_pizza > 0) else RED
        if k == 0: col = mix(EBLUE, MINT, hl)
        a = 1 - dim * (0 if hl > 0.5 else 0.6)
        tile(c, s, 210, y, 50, col, a, 1.0, hl=hl, w=280)
        bw = 560 * (math.sqrt(p) / math.sqrt(0.62)) * g
        bw = max(bw, 6 * g)
        c.drawRRect(rr(380, y - 34, 560, 68, 20), fill(0x061a40, 0.8 * a))
        if bw > 1: c.drawRRect(rr(380, y - 34, bw, 68, 20), lin(380, 0, 940, 0, [mix(col, CHROME, 0.2), col], a))
        if hl > 0: c.drawRRect(rr(372, y - 42, 576, 84, 24), stroke(col, 5, hl * a))
        if t_odds is not None and show_pct:
            pa = prog(t, t_odds + k * 0.08, t_odds + 0.25 + k * 0.08)
            lbl = f'{int(round(p * 100))}%' if p >= 0.01 else '≈ 0%'
            draw_text(c, lbl, 925, y + 18, 50, CHROME, pa * a, align='r', outline=6, ocol=NAVY0)

def sh_scores(c, t, D, T, t_tens, t_odds, t_cave, t_pizza):
    c.save(); cam(c, 540, 860, 1.0 + 0.04 * t / D, 0, T)
    bgtech(c, T, grid=False)
    tt = t_tens - (T - t); to = t_odds - (T - t); tcv = t_cave - (T - t); tpz = t_pizza - (T - t)
    # faint wall of "every other token" scrolling behind
    wa = prog(t, tt, tt + 0.3) * (1 - prog(t, to + 0.2, to + 0.6))
    if wa > 0:
        rnd = random.Random(9)
        vocab = 'THE A OF RUN BLUE ING TION SKY NET 42 ER LY JUMP COLD SPACE ED HOUSE PRE WATER UN SING ABLE MOON GO'.split()
        for k in range(70):
            x = rnd.uniform(60, 1020); y = (rnd.uniform(400, 1400) - (t - tt) * 260 * rnd.uniform(0.5, 1.2)) % 1000 + 420
            draw_text(c, rnd.choice(vocab), x, y, rnd.uniform(26, 44), GREY, wa * 0.45, tf=TF_BOLD)
        pop_chip(c, 'TENS OF THOUSANDS OF TOKENS', W / 2, BOT, 52, t, tt + 0.05)
    bars(c, t, T, t_odds=to, hl_cave=prog(t, tcv, tcv + 0.25), hl_pizza=prog(t, tpz, tpz + 0.25), dim=wa * 0.8)
    if prog(t, to, to + 0.3) > 0 and wa <= 0.05:
        draw_text(c, 'example odds', W / 2, 1330, 40, GREY, prog(t, to + 0.3, to + 0.6), tf=TF_BOLD)
    c.restore()
    chip_top(c, 'STEP 4: SCORE EVERY TOKEN', t, 54)
    # "THE BAT FLEW OUT OF THE ?" reminder strip
    draw_text(c, 'THE BAT FLEW OUT OF THE ...', W / 2, 455, 46, CHROME, prog(t, 0.1, 0.4), tf=TF_BOLD)

# ---------------- pick + repeat ----------------
NEXT = ['CAVE', 'AT', 'DUSK', '.']
def sh_repeat(c, t, D, T, t_again):
    c.save(); cam(c, 540, 860, 1.0 + 0.05 * t / D, 0, T)
    bgtech(c, T)
    ta = t_again - (T - t)
    core(c, T, 540, 930, 230, fire=1.0, hot=0.4 * prog(t, ta, ta + 0.3))
    # sentence strip at the top, growing one token per loop
    n_add = 0
    if t > 0.4: n_add = 1
    k_loop = int(max(0, (t - ta) / 0.75)) if t > ta else 0
    n_add = min(len(NEXT), n_add + k_loop)
    words = SENT + NEXT[:n_add]
    size = 52; x = 80; y = 470
    for k, s in enumerate(words + ['?']):
        w = text_w(s, size) + size * 0.9 if s != '?' else 120
        if x + w > 1000: x = 80; y += 110
        cx_ = x + w / 2
        if s == '?':
            if n_add < len(NEXT): tile(c, '?', cx_, y, size, MINT, 1.0, 1.0, hl=0.3, w=w)
        else:
            new = k >= len(SENT)
            if new and k == len(SENT) and t < 0.75:
                # CAVE flies from the core into the blank
                p = eout(prog(t, 0.0, 0.6))
                tile(c, s, lerp(540, cx_, p), lerp(930, y, p), size, MINT, 1.0, lerp(1.6, 1.0, p), hl=1 - p)
            else:
                tile(c, s, cx_, y, size, MINT if new else EBLUE, 1.0, 1.0, hl=0.25 if new else 0)
        x += w + 16
    # repeat loop arrow around the core
    ra = prog(t, ta - 0.1, ta + 0.2)
    if ra > 0:
        ang = (T * 220) % 360
        p = skia.Path(); p.addArc(skia.Rect.MakeLTRB(540 - 350, 930 - 350, 540 + 350, 930 + 350), ang, 300)
        c.drawPath(p, glow_stroke(MINT, 18, 10, 0.5 * ra)); c.drawPath(p, stroke(MINT, 8, ra))
        e = math.radians(ang + 300); hx, hy = 540 + 350 * math.cos(e), 930 + 350 * math.sin(e)
        for s_ in (-1, 1):
            q = math.radians(ang + 300 - 8)
            c.drawLine(hx, hy, hx + s_ * 30 * math.cos(e) - 40 * math.cos(q + math.pi / 2), hy + s_ * 30 * math.sin(e) - 40 * math.sin(q + math.pi / 2), stroke(MINT, 8, ra))
    c.restore()
    if t < ta: chip_top(c, 'PICK ONE  ·  ADD IT', t, 60)
    else: chip_top(c, 'REPEAT FOR EVERY TOKEN', t - ta, 58, border=MINT)

# ---------------- training ----------------
def page(c, x, y, s, rot, a):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.drawRRect(rr(-60, -80, 120, 160, 8), fill(0xE9EEF7, a)); c.drawRRect(rr(-60, -80, 120, 160, 8), stroke(0x9fb6d8, 2, a))
    for k in range(7): c.drawLine(-42, -56 + k * 20, 42 - (k * 13) % 30, -56 + k * 20, stroke(0x5a6b8a, 4, a * 0.8))
    c.restore()

def sh_training(c, t, D, T):
    c.save(); cam(c, 540, 860, 1.06 - 0.06 * t / D, 0, T)
    bgtech(c, T)
    core(c, T, 540, 930, 280, fire=1.0, hot=0.3 + 0.5 * prog(t, 0.5, D))
    rnd = random.Random(4)
    for k in range(60):
        x0 = rnd.uniform(-80, 1160); sp = rnd.uniform(0.9, 1.6); ph = rnd.uniform(0, 1)
        u = ((t * 0.55 * sp + ph) % 1.0)
        if t < 0.3 and u > t * 2: continue
        x = lerp(x0, 540, u ** 2); y = lerp(380, 930, u)
        page(c, x, y, lerp(0.9, 0.2, u), rnd.uniform(-30, 30) + t * 40 * (sp - 1.2), 1.0 - prog(u, 0.85, 1.0))
    c.restore()
    chip_top(c, 'TRAINING: GUESS THE NEXT WORD', t, 50)
    # counter
    n = int(eout(prog(t, 0.3, D - 0.6)) * 300)
    pa = prog(t, 0.3, 0.6)
    pop_chip(c, 'HUNDREDS OF BILLIONS OF WORDS', W / 2, BOT, 50, t, 0.6, border=AMBER)

# ---------------- twist: temperature ----------------
def die(c, x, y, s, rot, face, a=1.0):
    c.save(); c.translate(x, y); c.rotate(rot)
    r = rr(-s / 2, -s / 2, s, s, s * 0.18)
    c.drawRRect(r, glow(CHROME, 16, 0.4 * a)); c.drawRRect(r, lin(-s / 2, -s / 2, s / 2, s / 2, [0xFFFFFF, 0xC9D6EA], a)); c.drawRRect(r, stroke(0x8fa3c4, 4, a))
    P = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)],
         5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)]}[face]
    for px, py in P: c.drawCircle(px * s * 0.27, py * s * 0.27, s * 0.085, fill(NAVY1 if face != 1 else RED, a))
    c.restore()

def thermo(c, x, y, h, lvl, a=1.0):
    c.drawRRect(rr(x - 34, y - h, 68, h, 34), fill(0x061a40, a)); c.drawRRect(rr(x - 34, y - h, 68, h, 34), stroke(CHROME, 5, a))
    c.drawCircle(x, y + 30, 60, fill(RED, a)); c.drawCircle(x, y + 30, 60, stroke(CHROME, 5, a))
    fh = (h - 30) * lvl
    c.drawRRect(rr(x - 18, y - fh, 36, fh + 30, 18), lin(0, y, 0, y - h, [RED, AMBER], a))
    for k in range(1, 6): c.drawLine(x + 34, y - h * k / 6, x + 60, y - h * k / 6, stroke(CHROME, 4, a * 0.7))

def sh_temperature(c, t, D, T, t_top, t_temp):
    c.save(); cam(c, 540, 860, 1.0 + 0.04 * t / D, 0, T)
    bgtech(c, T, grid=False, glowc=0x5a2aa0)
    ttop = t_top - (T - t); ttm = t_temp - (T - t)
    # selector: sits on CAVE, then jitters, then lands on NIGHT
    sel = 0.0
    if t > ttm + 0.3:
        j = prog(t, ttm + 0.3, ttm + 1.6)
        sel = 1.0 if j >= 1 else (abs(math.sin(j * 9.5)) * 2.2 * (1 - j) + j * 1.0)
    bars(c, t, T, t_odds=-1, sel=sel, y0=540, n=3)
    # crossed "always the top one?"
    if t > ttop:
        pop_chip(c, 'NOT ALWAYS THE TOP ONE', W / 2, 445, 50, t, ttop + 0.05, border=MAG)
    # die + thermometer
    da = prog(t, ttm - 0.1, ttm + 0.2)
    if da > 0:
        rp = prog(t, ttm, ttm + 1.2)
        face = [3, 6, 2, 5, 1, 4][int(t * 9) % 6] if rp < 1 else 4
        bounce = abs(math.sin(rp * math.pi * 3)) * 120 * (1 - rp)
        die(c, 320, 1060 - bounce, 170, (1 - eout(rp)) * 720, face, da)
        thermo(c, 780, 1110, 190, 0.3 + 0.5 * eout(prog(t, ttm, ttm + 1.0)), da)
        draw_text(c, 'TEMPERATURE', 780, 885, 44, AMBER, da, outline=6, ocol=NAVY0)
    c.restore()
    chip_top(c, "HERE'S THE STRANGE PART", t, 58, border=MAG)

# ---------------- same question, different answers ----------------
def sh_two_answers(c, t, D, T):
    c.save(); cam(c, 540, 860, 1.0 + 0.04 * t / D, 0, T)
    bgtech(c, T, grid=False)
    for k, (yq, ans, col) in enumerate([(450, ['Mostly insects.'], EBLUE), (760, ['Many eat insects.', 'Some eat fruit.'], MAG)]):
        a = eback(prog(t, 0.05 + k * 0.25, 0.3 + k * 0.25))
        if a <= 0: continue
        c.save(); c.translate(540, yq); c.scale(a, a); c.translate(-540, -yq)
        bubble(c, 330, yq - 70, 640, 120, 1.0, CHROME, 'r', 0x1a2a4a)
        draw_text(c, 'What do bats eat?', 370, yq + 12, 50, CHROME, 1.0, tf=TF_BOLD, align='l')
        c.restore()
        aa = eback(prog(t, 0.6 + k * 0.4, 0.85 + k * 0.4))
        if aa > 0:
            hb = 120 if len(ans) == 1 else 190
            c.save(); c.translate(400, yq + 170); c.scale(aa, aa); c.translate(-400, -(yq + 170))
            bubble(c, 90, yq + 110, 640, hb, 1.0, col, 'l')
            text_lines(c, ans, 130, yq + 190, 50, CHROME, 1.0)
            c.restore()
    c.restore()
    pop_chip(c, 'SAME QUESTION · DIFFERENT ANSWER', W / 2, 330, 50, t, 0.05)
    pop_chip(c, 'both true · different words', W / 2, 1300, 40, t, 1.6, col=GREY)

# ---------------- sure but wrong ----------------
def sh_wrong(c, t, D, T, t_wrong):
    c.save(); cam(c, 540, 860, 1.0 + 0.05 * t / D, 0, T)
    bgtech(c, T, grid=False)
    a = eback(prog(t, 0.05, 0.3))
    c.save(); c.translate(540, 700); c.scale(a, a); c.translate(-540, -700)
    bubble(c, 90, 520, 900, 330, 1.0, EBLUE, 'l')
    text_lines(c, ['You can see the Great', 'Wall of China from', 'the Moon.'], 140, 610, 64, CHROME, 1.0)
    c.restore()
    # confidence meter
    ma = prog(t, 0.4, 0.6)
    if ma > 0:
        fp = eout(prog(t, 0.5, 1.6))
        c.drawRRect(rr(140, 960, 800, 70, 35), fill(0x061a40, ma)); c.drawRRect(rr(140, 960, 800, 70, 35), stroke(CHROME, 4, ma))
        c.drawRRect(rr(148, 968, 784 * fp, 54, 27), lin(140, 0, 940, 0, [MINT, EBLUE], ma))
        draw_text(c, 'SOUNDS 100% SURE', 540, 920, 48, MINT, ma, outline=6, ocol=NAVY0)
    tw = t_wrong - (T - t)
    stamp(c, 'WRONG', 560, 700, 150, tw - 0.05, t, RED, -10)
    if t > tw + 0.4:
        pop_chip(c, "NASA: it can't be seen from the Moon", W / 2, 1150, 40, t, tw + 0.4, col=CHROME, border=RED)
    c.restore()

# ---------------- predicting != knowing, double-check ----------------
def sh_check(c, t, D, T, t_check):
    c.save(); cam(c, 540, 860, 1.0 + 0.05 * t / D, 0, T)
    bgtech(c, T)
    tc = t_check - (T - t)
    k1 = 1 - prog(t, tc - 0.1, tc + 0.2)
    if k1 > 0:
        a = eback(prog(t, 0.0, 0.3))
        c.save(); c.translate(540, 760); c.scale(a, a)
        draw_text(c, 'PREDICTING', 0, -40, 120, EBLUE, k1, glowc=EBLUE, outline=10, ocol=NAVY0)
        draw_text(c, '≠', 0, 110, 140, RED, k1 * prog(t, 0.4, 0.6), outline=10, ocol=NAVY0)
        draw_text(c, 'KNOWING', 0, 260, 120, CHROME, k1 * prog(t, 0.6, 0.8), outline=10, ocol=NAVY0)
        c.restore()
    if t > tc - 0.1:
        a = prog(t, tc - 0.1, tc + 0.2)
        c.drawRRect(rr(170, 520, 740, 720, 36), fill(0xEEF3FB, a)); c.drawRRect(rr(170, 520, 740, 720, 36), stroke(EBLUE, 6, a))
        for k, s in enumerate(['HEALTH', 'MONEY', 'HOMEWORK', 'NEWS']):
            y = 640 + k * 150
            c.drawRRect(rr(230, y - 50, 70, 70, 14), stroke(NAVY1, 6, a))
            draw_text(c, s, 340, y + 4, 62, NAVY1, a, align='l')
            check_mark(c, 265, y - 15, 30, prog(t, tc + 0.3 + k * 0.25, tc + 0.55 + k * 0.25), 0x13a36a, 12, a)
        # magnifier sweeping
        mx = 700 + 90 * math.sin(t * 2.2); my = 900 + 140 * math.sin(t * 1.3)
        c.drawCircle(mx, my, 110, fill(EBLUE, 0.12 * a)); c.drawCircle(mx, my, 110, stroke(0x0b2a66, 16, a))
        c.drawLine(mx + 78, my + 78, mx + 170, my + 170, stroke(0x0b2a66, 30, a))
    c.restore()
    if t > tc - 0.1: chip_top(c, 'DOUBLE-CHECK WHAT MATTERS', max(0, t - tc), 54, border=MINT)

# ---------------- loop ----------------
def sh_loop(c, t, D, T, T_end, prev_draw):
    k = ss(prog(t, 0.1, 1.0))
    if k < 1: prev_draw(c)
    if k > 0:
        c.saveLayerAlpha(None, int(255 * k))
        c.save(); cam(c, 540, 860, 1.18 + 0.08 * (1 - k), 0, T, 0.7); hook_scene(c, T); c.restore()
        hook_bubble(c, T, prog(t, 0.6, 1.0))
        title(c, prog(t, D - 1.3, D - 0.7))
        c.restore()
    va = prog(T, T_end - 2.0, T_end - 1.8) * (1 - prog(T, T_end - 0.3, T_end - 0.05))
    if va > 0:
        c.save(); c.translate(W - 215, 120); c.rotate(-6)
        sp = eback(prog(T, T_end - 2.0, T_end - 1.75)); c.scale(sp, sp)
        w = text_w('VERIFIED', 44) + 110; h = 76
        r = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), 18, 18)
        c.drawRRect(r, fill(NAVY0, 0.8 * va)); c.drawRRect(r, stroke(EBLUE, 5, va))
        check_mark(c, -w / 2 + 44, 0, 20, 1.0, EBLUE, 9, va)
        draw_text(c, 'VERIFIED', 30, 16, 44, EBLUE, va)
        c.restore()
