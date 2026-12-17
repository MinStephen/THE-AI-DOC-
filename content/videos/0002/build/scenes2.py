"""Scene drawing for #0002 What happens if you never sleep?"""
import math, random
import skia
import lib
from lib import *

HOST = skia.Image.open('/home/user/THE-AI-DOC-/brand/channel-art/profile-original-1254.png')
SAMP = skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kNone)
import subprocess
TF_MONO = skia.Typeface.MakeFromFile(subprocess.check_output(['fc-match', '-f', '%{file}', 'DejaVu Sans Mono:bold']).decode())
AMBER = 0xFFB347

def cam(c, cx, cy, z, rot=0.0, t=0.0, amp=1.0):
    camera(c, cx, cy, z * (1 + lib.PUNCH), rot, t, amp)

def bg(c, top=NAVY0, bot=NAVY1):
    c.drawRect(skia.Rect.MakeXYWH(-800, -800, W + 1600, H + 1600), lin(0, -200, 0, H + 200, [top, bot]))

# =====================================================================
# bedroom (hook + loop)
# =====================================================================
def bedroom(c, T, clock_txt='00:00', phone=1.0):
    bg(c, 0x01040c, 0x020a1e)
    # window with moon light
    c.drawRect(skia.Rect.MakeXYWH(620, 300, 330, 430), fill(0x06163a))
    c.drawCircle(830, 400, 46, fill(0xdfe8ff, 0.8)); c.drawCircle(830, 400, 160, rad(830, 400, 160, [0xdfe8ff, 0xdfe8ff], [0.25, 0]))
    for x in (620, 785, 950): c.drawLine(x, 300, x, 730, stroke(0x0b1430, 16))
    for y in (300, 515, 730): c.drawLine(620, y, 950, y, stroke(0x0b1430, 16))
    c.drawPath(skia.Path().moveTo(620, 730).lineTo(950, 730).lineTo(700, 1300).lineTo(60, 1300).close(), fill(0x9fb8ff, 0.10))
    # bed
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-60, 1080, 900, 260), 40, 40), fill(0x182c60))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-80, 980, 120, 380), 30, 30), fill(0x0a1636))
    # pillow + person lying, head on pillow, eyes open
    c.drawOval(skia.Rect.MakeXYWH(40, 1010, 260, 110), fill(0x2a3d6b))
    c.drawCircle(190, 1030, 62, fill(0x3a5288))           # head
    blink = 1.0 if (T % 3.7) > 0.12 else 0.15
    for ex in (176, 214):
        c.drawOval(skia.Rect.MakeXYWH(ex - 9, 1022 - 6 * blink, 18, 12 * blink), fill(0xEAF4FF, 0.9))
    # blanket over body
    p = skia.Path(); p.moveTo(240, 1070); p.quadTo(520, 990, 830, 1060); p.lineTo(830, 1200); p.lineTo(220, 1200); p.close()
    c.drawPath(p, lin(0, 990, 0, 1200, [0x3a64b0, 0x1c3470]))
    # phone glow on face
    if phone > 0:
        px, py = 300, 960
        c.drawCircle(px - 60, py + 60, 260, rad(px - 60, py + 60, 260, [0x9fd8ff, 0x9fd8ff], [0.45 * phone, 0]))
        c.save(); c.translate(px, py); c.rotate(-20)
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-34, -60, 68, 120), 12, 12), fill(0x0a0f1e))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-28, -52, 56, 104), 8, 8), fill(0xBFE9FF, phone))
        c.restore()
    # nightstand + clock
    c.drawRect(skia.Rect.MakeXYWH(860, 1060, 260, 300), fill(0x0a1430))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(870, 960, 200, 100), 14, 14), fill(0x050912))
    draw_text(c, clock_txt, 970, 1035, 62, 0xff4a3a, 1.0, tf=TF_MONO, glowc=0xff3a2a)

def title_never(c, a, y=300):
    if a <= 0: return
    draw_text(c, 'WHAT HAPPENS IF', W / 2, y, 86, CHROME, a, outline=10, ocol=NAVY0)
    draw_text(c, 'YOU NEVER SLEEP?', W / 2, y + 110, 98, EBLUE, a, outline=10, ocol=NAVY0, glowc=EBLUE)

def sh_hook(c, t, D, T, t_clock):
    zc = eout(prog(T, t_clock, t_clock + 0.5))
    c.save(); cam(c, lerp(520, 970, zc), lerp(1010, 1010, zc), 1.08 + 0.10 * ss(t / D) + 0.7 * zc, 0, T)
    mm = int(T * 7) % 60
    bedroom(c, T, f'00:{mm:02d}' if T < t_clock else '00:00')
    c.restore()
    title_never(c, 1.0 - prog(T, t_clock + 0.1, t_clock + 0.4))
    a = eback(prog(T, t_clock + 0.15, t_clock + 0.45))
    if a > 0:
        c.save(); c.translate(W / 2, 640); c.scale(a, a)
        timer(c, 0, 0, 'HOUR 0', 1.0)
        c.restore()

def timer(c, x, y, s, a=1.0, size=150):
    w = text_w(s, size, TF_MONO) + 80
    r = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - w / 2, y - size * 0.95, w, size * 1.25), 24, 24)
    c.drawRRect(r, glow(EBLUE, 30, 0.35 * a)); c.drawRRect(r, fill(0x020814, 0.9 * a)); c.drawRRect(r, stroke(EBLUE, 6, a))
    draw_text(c, s, x, y, size, EBLUE, a, tf=TF_MONO, glowc=EBLUE)

# =====================================================================
# stakes: a third of your life
# =====================================================================
def sh_third(c, t, D, T, t_wasted, t_isnt, t_skip):
    c.save(); cam(c, W / 2, 960, 1.0 + 0.04 * t / D + 0.10 * eout(prog(T, t_isnt, t_isnt + 0.3)), 0, T)
    bg(c)
    x0, x1, y = 90, 990, 900
    fillp = eout(prog(t, 0.1, 1.2))
    crack = prog(T, t_skip + 0.4, t_skip + 0.8)
    def bar():
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(x0, y - 60, x1, y + 60), 30, 30), fill(0x0d1c44))
        xa = x0 + (x1 - x0) * fillp / 3
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(x0, y - 60, max(x0 + 60, xa), y + 60), 30, 30), lin(x0, 0, xa, 0, [RBLUE, EBLUE]))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(x0, y - 60, x1, y + 60), 30, 30), stroke(CHROME, 4, 0.7))
        mx = x0 + (x1 - x0) / 6
        c.drawCircle(mx, y, 34, fill(CHROME, fillp)); c.drawCircle(mx + 14, y - 10, 30, fill(RBLUE, fillp))
        draw_text(c, 'AWAKE', (x0 + x1) / 2 + 150, y + 18, 50, CHROME, 0.6)
    if crack <= 0:
        bar()
    else:  # bar breaks into two pieces
        for side, dx, rot in ((0, -40, -6), (1, 40, 7)):
            c.save()
            cl = skia.Path(); mid = 560
            if side == 0: cl.moveTo(-500, -500); cl.lineTo(mid + 20, -500); cl.lineTo(mid - 30, y - 10); cl.lineTo(mid + 25, y + 30); cl.lineTo(mid - 10, 2500); cl.lineTo(-500, 2500)
            else: cl.moveTo(2000, -500); cl.lineTo(mid + 20, -500); cl.lineTo(mid - 30, y - 10); cl.lineTo(mid + 25, y + 30); cl.lineTo(mid - 10, 2500); cl.lineTo(2000, 2500)
            cl.close(); c.translate(dx * eout(crack), 30 * eout(crack) * side); c.rotate(rot * eout(crack))
            c.clipPath(cl, skia.ClipOp.kIntersect, True); bar(); c.restore()
    c.restore()
    label_chip(c, '≈ 1/3 OF YOUR LIFE ASLEEP', W / 2, 400, 52, prog(t, 0.3, 0.6))
    aw = prog(T, t_wasted - 0.1, t_wasted + 0.2)
    if aw > 0:
        stamp(c, 'WASTED TIME?', W / 2, 1190, 82, t_wasted - 0.1, T, col=0x9aa6c0, rot=-6)
        marker_x(c, W / 2, 1175, 210, prog(T, t_isnt, t_isnt + 0.35), RED, 18)

# =====================================================================
# host
# =====================================================================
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

def sh_host_verdict(c, t, D, T, t_repair):
    host_photo(c, t, D, T, 1.04, 1.13)
    sl = eout(prog(t, 0.0, 0.3))
    c.save(); c.translate(lerp(-700, 0, sl), 0); label_chip(c, 'THE VERDICT', W / 2, 330, 84, 1.0); c.restore()
    a = eback(prog(T, t_repair - 0.1, t_repair + 0.2))
    if a > 0:
        c.save(); c.translate(W / 2, 1200); c.scale(a, a); label_chip(c, 'SLEEP = REPAIR TIME', 0, 0, 60, 1.0, border=EBLUE); c.restore()

# =====================================================================
# head + brain helpers
# =====================================================================
def head_path(cx, cy, s):
    p = skia.Path()
    p.moveTo(cx + 40 * s, cy + 330 * s)                     # neck front
    p.cubicTo(cx + 40 * s, cy + 250 * s, cx + 120 * s, cy + 230 * s, cx + 150 * s, cy + 180 * s)  # chin
    p.cubicTo(cx + 175 * s, cy + 150 * s, cx + 160 * s, cy + 120 * s, cx + 170 * s, cy + 100 * s) # mouth
    p.lineTo(cx + 215 * s, cy + 40 * s)                     # nose tip
    p.lineTo(cx + 180 * s, cy + 10 * s)
    p.cubicTo(cx + 200 * s, cy - 80 * s, cx + 190 * s, cy - 230 * s, cx + 20 * s, cy - 260 * s)  # forehead/top
    p.cubicTo(cx - 140 * s, cy - 280 * s, cx - 230 * s, cy - 150 * s, cx - 220 * s, cy - 10 * s)  # back of head
    p.cubicTo(cx - 210 * s, cy + 100 * s, cx - 150 * s, cy + 170 * s, cx - 120 * s, cy + 330 * s) # nape
    p.close(); return p

def brain_path(cx, cy, s):
    p = skia.Path()
    for (dx, dy, r) in [(-90, -40, 95), (0, -80, 105), (90, -50, 95), (130, 30, 75), (-120, 40, 80), (-20, 30, 110), (60, 60, 85)]:
        p.addCircle(cx + dx * s, cy + dy * s, r * s)
    return p

def draw_brain(c, cx, cy, s, a=1.0, t=0.0, col=EBLUE):
    bp = brain_path(cx, cy, s)
    c.save(); c.clipPath(bp, skia.ClipOp.kIntersect, True)
    c.drawRect(skia.Rect.MakeXYWH(cx - 300 * s, cy - 300 * s, 600 * s, 600 * s), rad(cx, cy, 260 * s, [0x0a2a6a, 0x041030], [0.95 * a, 0.95 * a]))
    rnd = random.Random(3)
    for k in range(14):  # gyri squiggles
        x = cx + rnd.uniform(-200, 200) * s; y = cy + rnd.uniform(-150, 120) * s
        q = skia.Path(); q.moveTo(x, y); q.cubicTo(x + 30 * s, y - 40 * s, x + 60 * s, y + 40 * s, x + 90 * s, y)
        c.drawPath(q, stroke(col, 4 * s, 0.55 * a))
    c.restore()
    c.drawPath(bp, glow_stroke(col, 12 * s, 10, 0.45 * a)); c.drawPath(bp, stroke(col, 5 * s, a))

def gauge(c, cx, cy, r, val, vmax=0.12, a=1.0, marks=((0.05, '0.05'), (0.08, 'US LIMIT'), (0.10, '0.10'))):
    def ang(v): return math.radians(200 + 140 * clamp(v / vmax))
    p = skia.Path(); p.addArc(skia.Rect.MakeXYWH(cx - r, cy - r, 2 * r, 2 * r), 200, 140)
    c.drawPath(p, stroke(0x15264a, 34, a))
    seg = skia.Path(); seg.addArc(skia.Rect.MakeXYWH(cx - r, cy - r, 2 * r, 2 * r), 200, 140 * clamp(val / vmax))
    c.drawPath(seg, stroke(EBLUE if val < 0.075 else RED, 34, a, cap=skia.Paint.kButt_Cap))
    for v, s in marks:
        an = ang(v); x0, y0 = cx + math.cos(an) * (r - 40), cy + math.sin(an) * (r - 40); x1, y1 = cx + math.cos(an) * (r + 30), cy + math.sin(an) * (r + 30)
        c.drawLine(x0, y0, x1, y1, stroke(RED if s == 'US LIMIT' else CHROME, 5, a))
        draw_text(c, s, cx + math.cos(an) * (r + 75), cy + math.sin(an) * (r + 75) + 12, 30, RED if s == 'US LIMIT' else CHROME, a, tf=TF_BOLD)
    an = ang(val)
    c.drawLine(cx, cy, cx + math.cos(an) * (r - 20), cy + math.sin(an) * (r - 20), stroke(CHROME, 10, a))
    c.drawCircle(cx, cy, 20, fill(CHROME, a))

# =====================================================================
# hour 17 / hour 24 (head x-ray + alcohol gauge)
# =====================================================================
def sh_hours(c, t, D, T, t24, t_bac24):
    c.save(); cam(c, W / 2, 960, 1.0 + 0.05 * ss(t / D) + 0.08 * eout(prog(T, t24, t24 + 0.3)) * (1 - prog(T, t24 + 0.3, t24 + 1.5)), 0, T)
    bg(c)
    hp = head_path(380, 900, 1.0)
    c.drawPath(hp, fill(0x0b1838, 0.95))
    sy = lerp(560, 1260, ss(prog(t, 0.05, 1.0)))
    c.save(); c.clipRect(skia.Rect.MakeLTRB(-500, -500, 2000, sy)); draw_brain(c, 360, 780, 0.62, 1.0); c.restore()
    c.drawPath(hp, glow_stroke(EBLUE, 10, 10, 0.5)); c.drawPath(hp, stroke(EBLUE, 4, 0.9))
    if t < 1.1: scan_line(c, sy, 100, 700)
    v = 0.05 * eout(prog(t, 1.0, 2.6)) + 0.05 * eout(prog(T, t_bac24, t_bac24 + 0.8))
    gauge(c, 790, 1150, 190, v, a=prog(t, 0.6, 1.0))
    draw_text(c, 'BLOOD ALCOHOL', 790, 1290, 34, CHROME, prog(t, 0.6, 1.0), tf=TF_BOLD)
    c.restore()
    hrs = 17 if T < t24 else 24
    a = eback(prog(t, 0.0, 0.25))
    c.save(); c.translate(W / 2, 430); c.scale(a, a)
    timer(c, 0, 0, f'HOUR {hrs}', 1.0, 120); c.restore()
    draw_text(c, 'Educational only — not medical advice', W / 2, 560, 30, CHROME, 0.7 * prog(t, 0.3, 0.6), tf=TF_BOLD)
    draw_text(c, 'Source: CDC / NIOSH', W / 2, 1350 + 0, 28, CHROME, 0.0)

# =====================================================================
# microsleep: driver's eye view, eyelids close
# =====================================================================
def sh_micro(c, t, D, T, t_black):
    c.save(); cam(c, W / 2, 960, 1.04, 0, T, 2.2)
    bg(c, 0x01030a, 0x061433)
    # road vanishing point
    vx, vy = 540, 980
    c.drawPath(skia.Path().moveTo(vx - 30, vy).lineTo(vx + 30, vy).lineTo(1300, 1920).lineTo(-220, 1920).close(), fill(0x0a0f1c))
    for k in range(8):
        u = ((k / 8) + t * 0.9) % 1; u2 = u ** 2
        y0 = vy + (1920 - vy) * u2; y1 = vy + (1920 - vy) * min(1, (u + 0.05) ** 2)
        w0 = 4 + 30 * u2
        c.drawPath(skia.Path().moveTo(vx - w0 / 2, y0).lineTo(vx + w0 / 2, y0).lineTo(vx + w0 / 2 * 1.2, y1).lineTo(vx - w0 / 2 * 1.2, y1).close(), fill(0xE8D27A, 0.85))
    c.drawCircle(vx, vy, 600, rad(vx, vy + 200, 700, [0xfff4d0, 0xfff4d0], [0.12, 0]))
    # dashboard + wheel
    c.drawRect(skia.Rect.MakeXYWH(-300, 1560, W + 600, 600), fill(0x03060e))
    c.drawCircle(540, 1840, 330, stroke(0x101a30, 46))
    c.restore()
    # eyelids: drift, then shut (blackout), then snap open
    droop = 0.35 * ss(prog(t, 0.2, 1.0)) + 0.6 * ss(prog(T, t_black - 0.5, t_black))
    if T > t_black + 1.0: droop = 0.15 * (1 - prog(T, t_black + 1.0, t_black + 1.2))
    close = clamp(droop)
    if t_black <= T < t_black + 1.0: close = 1.0
    hgt = H / 2 * close
    for top in (True, False):
        y = hgt if top else H - hgt
        p = skia.Path()
        if top: p.moveTo(-50, -50); p.lineTo(W + 50, -50); p.lineTo(W + 50, y - 120 * close); p.quadTo(W / 2, y + 120 * close, -50, y - 120 * close)
        else: p.moveTo(-50, H + 50); p.lineTo(W + 50, H + 50); p.lineTo(W + 50, y + 120 * close); p.quadTo(W / 2, y - 120 * close, -50, y + 120 * close)
        p.close(); c.drawPath(p, fill(0x000000))
    if t_black <= T < t_black + 1.0:
        c.drawRect(skia.Rect.MakeWH(W, H), fill(0x000000))
        a = prog(T, t_black + 0.1, t_black + 0.3)
        draw_text(c, 'MICROSLEEP', W / 2, 900, 110, RED, a, glowc=RED)
        draw_text(c, 'EYES OPEN.  BRAIN OFFLINE.', W / 2, 1000, 44, CHROME, a * 0.9)
    else:
        label_chip(c, 'HOUR 24', W / 2, 400, 54, prog(t, 0.1, 0.35))

# =====================================================================
# brain cleanup falls behind (beta amyloid)
# =====================================================================
_wr = random.Random(77)
WASTE = [(_wr.uniform(-210, 210), _wr.uniform(-150, 150), _wr.uniform(0, 1)) for _ in range(140)]

def sh_amyloid(c, t, D, T, t_alz):
    c.save(); cam(c, W / 2, 940, 1.05 + 0.15 * ss(t / D), 0, T)
    bg(c)
    cx, cy, s = 540, 940, 1.7
    draw_brain(c, cx, cy, s, 1.0)
    bp = brain_path(cx, cy, s)
    c.save(); c.clipPath(bp, skia.ClipOp.kIntersect, True)
    # cleaning channels (glymphatic) slowing down
    flow = 1 - 0.8 * prog(t, 0.5, 2.5)
    for k in range(7):
        y = cy - 200 * s / 1.7 + k * 70
        q = skia.Path(); q.moveTo(cx - 400, y)
        for xx in range(-400, 420, 40): q.lineTo(cx + xx, y + 18 * math.sin(xx / 60 + k))
        pd = stroke(EBLUE, 6, 0.5 * flow + 0.1); pd.setPathEffect(skia.DashPathEffect.Make([30, 30], -T * 160 * flow))
        c.drawPath(q, pd)
    n = int(len(WASTE) * eout(prog(t, 0.4, D - 0.4)))
    for (x, y, ph) in WASTE[:n]:
        c.drawCircle(cx + x * s, cy + y * s, 7 + 3 * math.sin(T * 3 + ph * 6), fill(AMBER, 0.9))
    c.restore()
    c.restore()
    label_chip(c, 'ONE SLEEPLESS NIGHT', W / 2, 360, 52, prog(t, 0.1, 0.4))
    label_chip(c, 'BETA AMYLOID ↑', W / 2, 480, 56, prog(t, 0.8, 1.1), border=AMBER, col=AMBER)
    label_chip(c, "LINKED TO ALZHEIMER'S", W / 2, 1330, 44, prog(T, t_alz, t_alz + 0.3), border=RED)
    draw_text(c, 'NIH study, 2018', W / 2, 580, 30, CHROME, 0.7 * prog(t, 1.0, 1.3), tf=TF_BOLD)

# =====================================================================
# day 2: amygdala + phone at 1%
# =====================================================================
def sh_day2(c, t, D, T, t_huge, t_phone):
    zoom = 0.35 * eout(prog(T, t_phone - 0.05, t_phone + 0.3))
    c.save(); cam(c, W / 2, 960, 1.0 + 0.06 * ss(t / D) + zoom, 0, T)
    bg(c)
    if T < t_phone:
        hp = head_path(470, 960, 1.35)
        c.drawPath(hp, fill(0x0b1838, 0.95))
        draw_brain(c, 440, 790, 0.85, 0.9)
        pulse = 0.5 + 0.5 * math.sin(T * 9)
        amp = prog(t, 0.8, 1.6)
        c.drawCircle(470, 900, 60 + 40 * amp * pulse, glow(RED, 30, 0.6 * amp))
        c.drawOval(skia.Rect.MakeXYWH(445, 880, 50, 34), fill(RED, 0.4 + 0.6 * amp))
        c.drawPath(hp, stroke(EBLUE, 4, 0.9))
        marker_line(c, [(720, 600), (560, 760), (500, 870)], prog(t, 1.0, 1.5), CHROME, 8, arrow=True)
        draw_text(c, 'AMYGDALA', 760, 580, 52, CHROME, prog(t, 1.0, 1.3))
        sc = 1 + 0.25 * eout(prog(T, t_huge, t_huge + 0.3))
        a = prog(t, 1.6, 1.9)
        c.save(); c.translate(540, 1200); c.scale(sc, sc)
        label_chip(c, '+60% REACTIVE', 0, 0, 64, a, border=RED, col=0xff8070); c.restore()
    else:
        bx, by = 540, 960
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(bx - 300, by - 150, 560, 300), 40, 40), stroke(CHROME, 22))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(bx + 270, by - 55, 50, 110), 16, 16), fill(CHROME))
        fl = 1.0 if int(T * 4) % 2 == 0 else 0.35
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(bx - 270, by - 120, 24, 240), 10, 10), fill(RED, fl))
        draw_text(c, '1%', bx, by + 60, 170, RED, fl, glowc=RED)
    c.restore()
    timer(c, W / 2, 430, 'DAY 2', 1.0, 110) if T < t_phone else None

# =====================================================================
# day 3: hallucinations, time slips
# =====================================================================
def clock_face(c, x, y, r, T, wild=1.0):
    c.drawCircle(x, y, r, fill(0x0b1838)); c.drawCircle(x, y, r, stroke(CHROME, 10))
    for k in range(12):
        an = k * math.pi / 6; c.drawLine(x + math.cos(an) * r * 0.82, y + math.sin(an) * r * 0.82, x + math.cos(an) * r * 0.95, y + math.sin(an) * r * 0.95, stroke(CHROME, 6))
    a1 = T * 3.0 * wild + math.sin(T * 5) * 2; a2 = -T * 7.0 * wild
    c.drawLine(x, y, x + math.cos(a1) * r * 0.5, y + math.sin(a1) * r * 0.5, stroke(CHROME, 14))
    c.drawLine(x, y, x + math.cos(a2) * r * 0.8, y + math.sin(a2) * r * 0.8, stroke(EBLUE, 8))

def sh_day3(c, t, D, T, t_slip):
    wob = 1.0
    for k, (dx, col, al) in enumerate([(-14 * math.sin(T * 3), 0xff4a6a, 0.45), (14 * math.sin(T * 3), EBLUE, 0.45), (0, CHROME, 1.0)]):
        c.save(); c.translate(dx, 0)
        if k < 2: c.saveLayerAlpha(None, int(255 * al))
        cam(c, W / 2, 960, 1.05 + 0.03 * math.sin(T * 2.3), 2.5 * math.sin(T * 1.7) * wob, T, 3.0)
        if k == 2: bg(c, 0x02040c, 0x0a1030)
        # shadow shapes drifting (perceptual distortions, not scary)
        rnd = random.Random(9)
        for i in range(7):
            x = rnd.uniform(0, W) + 60 * math.sin(T * 0.8 + i); y = rnd.uniform(500, 1500) + 40 * math.cos(T + i)
            c.drawOval(skia.Rect.MakeXYWH(x - 90, y - 60, 180, 120), glow(0x6a5aff, 40, 0.25))
        clock_face(c, 540, 1000, 230, T, 1.0 + 2.0 * prog(T, t_slip, t_slip + 0.5))
        if k < 2: c.restore()
        c.restore()
    timer(c, W / 2, 430, 'DAY 3', 1.0, 110)

# =====================================================================
# 1964: Randy Gardner, 11 days
# =====================================================================
def sh_gardner(c, t, D, T, t_mem, t_slept):
    k = 0.55
    c.save()
    c.saveLayer(None, skia.Paint(ColorFilter=skia.ColorFilters.Matrix(sepia_matrix(k))))
    c.save(); cam(c, W / 2, 960, 1.0 + 0.08 * ss(t / D), 0, T, 1.6)
    bg(c, 0x0a0f20, 0x1a2440)
    if T < t_slept:
        # teen silhouette at a desk
        person(c, 300, 1350, 2.2, 0, 0x02050e, 'stand')
        # calendar flipping 1 -> 11
        day = 1 + int(10 * clamp(prog(t, 0.6, 4.0)))
        cx, cy = 720, 860
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(cx - 170, cy - 200, 340, 380), 24, 24), fill(0xF1EEE6))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(cx - 170, cy - 200, 340, 90), 24, 24), fill(RED))
        draw_text(c, 'JAN 1964', cx, cy - 135, 40, 0xFFFFFF)
        draw_text(c, str(day), cx, cy + 110, 190, 0x111111, tf=TF_BLACK)
        fl = (prog(t, 0.6, 4.0) * 10) % 1
        if day < 11 and fl < 0.12:
            pg = skia.Path(); hh = 290 * (1 - fl / 0.12)
            pg.addRect(skia.Rect.MakeXYWH(cx - 170, cy - 110, 340, hh)); c.drawPath(pg, fill(0xE6E1D6))
        if T >= t_mem:
            for i, nm in enumerate(['MEMORY', 'MOOD']):
                y = 1130 + i * 110
                a = eback(prog(T, t_mem + i * 0.4, t_mem + i * 0.4 + 0.25))
                if a > 0:
                    c.save(); c.translate(720, y); c.scale(a, a); label_chip(c, nm, 0, 0, 56, 1.0, border=RED); c.restore()
                    marker_x(c, 900, y - 18, 30, prog(T, t_mem + i * 0.4 + 0.2, t_mem + i * 0.4 + 0.5), RED, 10)
    else:
        # bed with zzz
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(140, 1050, 800, 220), 40, 40), fill(0x24407a))
        c.drawOval(skia.Rect.MakeXYWH(180, 990, 240, 110), fill(0x3a5a9a)); c.drawCircle(300, 1000, 60, fill(0x0b1430))
        for i in range(3):
            u = (T * 0.6 + i / 3) % 1
            draw_text(c, 'Z', 420 + u * 200, 960 - u * 260, 60 + 40 * u, CHROME, 1 - u, tf=TF_BLACK)
        timer(c, W / 2, 780, '≈ 14 HOURS', prog(T, t_slept, t_slept + 0.3), 90)
    c.restore()
    film = random.Random(int(T * 24))
    for _ in range(10): c.drawCircle(film.uniform(0, W), film.uniform(0, H), film.uniform(1.5, 4), fill(0x000000, 0.5))
    c.restore(); c.restore()
    label_chip(c, '1964 · RANDY GARDNER', W / 2, 360, 52, prog(t, 0.1, 0.4))
    label_chip(c, '11 DAYS AWAKE', W / 2, 480, 60, prog(t, 1.6, 1.9), border=RED)

# =====================================================================
# twist: flies
# =====================================================================
def fly(c, x, y, s, T, xray=0.0, gut=0.0, cured=0.0, a=1.0):
    wing = 0.6 + 0.4 * math.sin(T * 60)
    for sd in (-1, 1):
        c.save(); c.translate(x - 10 * s, y - 40 * s); c.rotate(sd * (25 + 20 * wing))
        c.drawOval(skia.Rect.MakeXYWH(-40 * s if sd < 0 else 0, -150 * s, 40 * s * 1.0 + 40 * s, 160 * s), fill(0xcfe8ff, 0.35 * a))
        c.drawOval(skia.Rect.MakeXYWH(-40 * s if sd < 0 else 0, -150 * s, 80 * s, 160 * s), stroke(0xcfe8ff, 3 * s, 0.6 * a))
        c.restore()
    body = 0x14203a if xray < 0.5 else 0x061433
    c.drawOval(skia.Rect.MakeXYWH(x - 60 * s, y - 50 * s, 220 * s, 110 * s), fill(body, a))     # abdomen
    c.drawCircle(x - 80 * s, y - 10 * s, 52 * s, fill(body, a))                                   # thorax
    c.drawCircle(x - 150 * s, y - 20 * s, 42 * s, fill(body, a))                                  # head
    c.drawCircle(x - 165 * s, y - 32 * s, 22 * s, fill(0xC8321E, a))                              # eye
    for k in range(3):
        c.drawLine(x - 90 * s + k * 40 * s, y + 20 * s, x - 120 * s + k * 50 * s, y + 110 * s, stroke(body, 7 * s, a))
    if xray > 0:
        c.drawCircle(x - 150 * s, y - 20 * s, 30 * s, glow(EBLUE, 14, 0.8 * xray))
        gcol = mix(RED, EBLUE, cured)
        g = skia.Path(); g.moveTo(x - 50 * s, y); g.cubicTo(x, y - 40 * s, x + 50 * s, y + 40 * s, x + 140 * s, y)
        c.drawPath(g, glow_stroke(gcol, 20 * s, 12, 0.8 * gut)); c.drawPath(g, stroke(gcol, 10 * s, gut))
        rnd = random.Random(4)
        for i in range(int(30 * gut * (1 - cured))):
            c.drawCircle(x + rnd.uniform(-40, 140) * s, y + rnd.uniform(-35, 35) * s, 5 * s, fill(RED, 0.9))

def sh_flies(c, t, D, T, t_brain, t_gut, t_anti, t_humans):
    c.save(); cam(c, W / 2, 960, 1.0 + 0.1 * ss(t / D), 0, T)
    bg(c)
    if T < t_humans:
        xr = prog(T, t_brain - 0.3, t_brain + 0.3)
        gut = prog(T, t_gut, t_gut + 0.6)
        cured = prog(T, t_anti, t_anti + 0.7)
        fx = 560 + 40 * math.sin(T * 1.3) + 600 * ein(prog(T, t_anti + 1.0, t_anti + 2.0))
        fy = 960 + 25 * math.sin(T * 2.1) - 300 * ein(prog(T, t_anti + 1.0, t_anti + 2.0))
        fly(c, fx, fy, 2.0, T, xr, gut, cured)
        if 0 < xr < 1: scan_line(c, lerp(600, 1300, xr))
        if T > t_brain + 0.3 and T < t_anti + 1.0:
            check_mark(c, fx - 300, fy - 210, 30, prog(T, t_brain + 0.3, t_brain + 0.7), EBLUE, 12)
            draw_text(c, 'BRAIN', fx - 300, fy - 260, 44, CHROME, prog(T, t_brain + 0.3, t_brain + 0.6))
        if T > t_gut + 0.3 and T < t_anti + 1.0:
            draw_text(c, 'GUT', fx + 180, fy + 200, 50, mix(RED, EBLUE, cured), prog(T, t_gut + 0.3, t_gut + 0.6))
        if t_anti - 0.1 < T < t_anti + 1.2:
            for i in range(6):
                u = prog(T, t_anti - 0.1 + i * 0.08, t_anti + 0.5 + i * 0.08)
                c.drawCircle(fx + 60 + i * 15, lerp(500, fy, u), 14, fill(EBLUE, 1 - prog(u, 0.9, 1)))
    else:
        person(c, 540, 1350, 3.2, 0, 0x0b1838, 'stand')
        a = eback(prog(T, t_humans, t_humans + 0.3))
        c.save(); c.translate(540, 760); c.scale(a, a); draw_text(c, '?', 0, 0, 340, EBLUE, 1, glowc=EBLUE); c.restore()
    c.restore()
    label_chip(c, 'CAN IT KILL?', W / 2, 360, 64, prog(t, 0.0, 0.2), border=RED)
    draw_text(c, 'Harvard Medical School · Cell, 2020', W / 2, 470, 32, CHROME, 0.75 * prog(t, 0.8, 1.1), tf=TF_BOLD)
    if T >= t_anti: label_chip(c, 'ANTIOXIDANTS → SURVIVED', W / 2, 1300, 48, prog(T, t_anti, t_anti + 0.3) * (1 - prog(T, t_humans - 0.2, t_humans)), border=EBLUE)
    if T >= t_humans: label_chip(c, 'IN HUMANS? UNKNOWN', W / 2, 1300, 54, prog(T, t_humans, t_humans + 0.3), border=CHROME)

# =====================================================================
# doctor card
# =====================================================================
def sh_doctor(c, t, D, T):
    c.save(); cam(c, W / 2, 960, 1.0 + 0.04 * t / D, 0, T)
    bg(c)
    a = eback(prog(t, 0.0, 0.3))
    c.save(); c.translate(540, 860); c.scale(a, a)
    c.drawCircle(0, 0, 170, glow(EBLUE, 40, 0.4)); c.drawCircle(0, 0, 160, fill(0x041030)); c.drawCircle(0, 0, 160, stroke(EBLUE, 8))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-30, -95, 60, 190), 12, 12), fill(CHROME))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-95, -30, 190, 60), 12, 12), fill(CHROME))
    c.restore()
    c.restore()
    label_chip(c, "CAN'T SLEEP FOR DAYS?", W / 2, 420, 58, prog(t, 0.0, 0.25))
    label_chip(c, 'SEE A DOCTOR', W / 2, 1180, 70, prog(t, 0.5, 0.8), border=EBLUE)
    draw_text(c, 'Educational only — not medical advice', W / 2, 1300, 32, CHROME, 0.8 * prog(t, 0.6, 0.9), tf=TF_BOLD)

# =====================================================================
# loop back to the bedroom + VERIFIED
# =====================================================================
def sh_loop(c, t, D, T, T_end, prev_draw):
    k = ss(prog(t, 0.1, D - 0.6))
    if k < 1: prev_draw(c)
    if k > 0:
        c.saveLayerAlpha(None, int(255 * k))
        c.save(); cam(c, 930, 1000, 1.0 + 0.05 * (1 - k), 0, T * (1 - k)); bedroom(c, 0.5, '00:00'); c.restore()
        title_never(c, prog(t, D - 1.0, D - 0.4))
        c.restore()
    va = prog(T, T_end - 2.0, T_end - 1.8) * (1 - prog(T, T_end - 0.3, T_end - 0.05))
    if va > 0:
        c.save(); c.translate(W - 215, 165); c.rotate(-6)
        sp = eback(prog(T, T_end - 2.0, T_end - 1.75)); c.scale(sp, sp)
        w = text_w('VERIFIED', 44) + 110; h = 76
        r = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), 18, 18)
        c.drawRRect(r, fill(NAVY0, 0.8 * va)); c.drawRRect(r, stroke(EBLUE, 5, va))
        check_mark(c, -w / 2 + 44, 0, 20, 1.0, EBLUE, 9, va)
        draw_text(c, 'VERIFIED', 30, 16, 44, EBLUE, va)
        c.restore()
