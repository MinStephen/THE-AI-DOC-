"""Scene drawing for #0001 How the pyramids were built."""
import math, random
import skia
import lib
from lib import *

HOST = skia.Image.open('/home/user/THE-AI-DOC-/brand/channel-art/profile-original-1254.png')
SAMP = skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kNone)

def cam(c, cx, cy, z, rot=0.0, t=0.0, amp=1.0):
    camera(c, cx, cy, z * (1 + lib.PUNCH), rot, t, amp)

# =====================================================================
# 1 / 25 — the "old movie" myth
# =====================================================================
def myth_world(c, tm, T):
    # daytime film-set sky (rendered then pushed through sepia)
    c.drawRect(skia.Rect.MakeXYWH(-600, -600, W + 1200, H + 1200), lin(0, 0, 0, 1300, [0x9fb6c9, 0xe8d6b0]))
    c.drawCircle(820, 420, 90, fill(0xfff4d6, 0.9))
    c.drawCircle(820, 420, 260, rad(820, 420, 260, [0xfff4d6, 0xfff4d6], [0.5, 0]))
    # half-built pyramid (flat top)
    p = skia.Path(); p.moveTo(130, 1180); p.lineTo(420, 640); p.lineTo(700, 640); p.lineTo(1000, 1180); p.close()
    c.drawPath(p, lin(0, 640, 0, 1180, [0xcbb48a, 0xa88d62]))
    for i in range(1, 14):
        y = 640 + i * 540 / 14
        c.drawLine(lerp(420, 130, i / 14), y, lerp(700, 1000, i / 14), y, stroke(0x7d6644, 2, 0.6))
    # overseer silhouette on top (staff, no whip)
    person(c, 560, 640, 1.05, 0, 0x2a1f14, 'stand')
    c.drawLine(590, 470, 600, 640, stroke(0x2a1f14, 7))
    # ground
    c.drawRect(skia.Rect.MakeLTRB(-600, 1160, W + 600, H + 600), lin(0, 1160, 0, 1700, [0xd8bd8a, 0x9b7d52]))
    # block on sledge + crowd pulling to the left
    bx = 760 - tm * 22
    sledge(c, bx - 10, 1420, 250, col=0x5a3e22)
    block3d(c, bx, 1250, 220, 150, top=0xe2cfa6, front=0xc4ab7c, side=0x9a8058)
    rnd = random.Random(11)
    hands = []
    for row in range(2):
        for i in range(7):
            x = bx - 120 - i * 92 - row * 40
            y = 1440 + row * 70
            ph = tm * 6 + i * 0.9 + row
            hands.append(person(c, x, y, 0.95 + row * 0.08, ph, 0x3a2a1a if row else 0x2e2113, 'pull', lean=-0.35))
    rope(c, [(bx - 20, 1395)] + [(h[0], h[1]) for h in hands[:7]], col=0x4a3520, w=5)
    rope(c, [(bx - 20, 1405)] + [(h[0], h[1]) for h in hands[7:]], col=0x4a3520, w=5)
    # foreground crowd heads (depth)
    for i in range(14):
        x = -40 + i * 85 + (i % 3) * 12
        c.drawCircle(x, 1720 + (i % 2) * 18, 40, fill(0x24190f))
        c.drawRect(skia.Rect.MakeXYWH(x - 46, 1745 + (i % 2) * 18, 92, 300), fill(0x24190f))

def film_fx(c, T, k=1.0, seed=0):
    """scratches, dust, flicker, heavy vignette — the 'old movie' look."""
    rnd = random.Random(int(T * 24) + seed)
    for _ in range(3):
        if rnd.random() < 0.7:
            x = rnd.uniform(0, W)
            c.drawLine(x, 0, x + rnd.uniform(-8, 8), H, stroke(0xf8efd8, rnd.uniform(1, 3), 0.25 * k))
    for _ in range(14):
        c.drawCircle(rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(1.5, 5), fill(0x1a120a, 0.5 * k))
    fl = 0.10 * k * (0.5 + 0.5 * math.sin(T * 47)) + 0.06 * k * rnd.random()
    c.drawRect(skia.Rect.MakeWH(W, H), fill(0x000000, fl))
    c.drawRect(skia.Rect.MakeWH(W, H), rad(W / 2, H / 2, 1250, [0x000000, 0x000000, 0x000000], [0, 0.15 * k, 0.85 * k], [0, 0.6, 1]))

def myth_title(c, a):
    if a <= 0: return
    draw_text(c, 'SLAVES', W / 2, 300, 104, 0xF6EBD0, a, TF_SERIF, outline=10, ocol=0x1b120a)
    draw_text(c, 'BUILT THIS?', W / 2, 420, 104, 0xF6EBD0, a, TF_SERIF, outline=10, ocol=0x1b120a)

def sh_myth(c, t, D, T):
    tm = min(T, 2.38)          # freeze-frame at "Their own graves"
    frozen = T >= 2.38
    c.save()
    c.saveLayer(None, skia.Paint(ColorFilter=skia.ColorFilters.Matrix(sepia_matrix(1.0))))
    c.save(); cam(c, W / 2, H / 2, 1.0 + 0.06 * eout(t / 2.4), 0, T, 2.6 if not frozen else 0.4)
    myth_world(c, tm, T)
    c.restore()
    myth_title(c, 1.0)
    film_fx(c, tm if frozen else T)
    c.restore()  # sepia
    if frozen:   # tiny freeze flash
        f = 1 - prog(T, 2.38, 2.6)
        c.drawRect(skia.Rect.MakeWH(W, H), fill(0xffffff, 0.45 * f))
    stamp(c, 'MYTH', W / 2, 880, 170, 2.40, T)
    # film burn into the night scene
    bp = prog(T, 3.92, 4.40)
    if bp > 0:
        rnd = random.Random(5)
        for i in range(7):
            cx, cy = rnd.uniform(100, 980), rnd.uniform(300, 1600)
            r = eout(bp) * rnd.uniform(500, 1100)
            c.drawCircle(cx, cy, r * 1.08, glow(0xff8a2a, 40, 0.9))
            c.drawCircle(cx, cy, r, fill(0xfff1c8, 0.95))
        c.drawRect(skia.Rect.MakeWH(W, H), fill(0x000000, ss(prog(T, 4.2, 4.40))))
    c.restore()

# =====================================================================
# 3 — Great Pyramid at night, block counter
# =====================================================================
def sh_pyramid_night(c, t, D, T):
    c.save()
    cam(c, W / 2, 980, 1.0 + 0.10 * ss(t / D), 0, T)
    night_sky(c, T, horizon=1250)
    # small pyramids behind
    pyramid(c, 180, 1265, 380, 250, 0.22, rows=10, lit=0x3c4f80, dark=0x101b3a)
    ground(c, 1270)
    front = 0.10 + 0.12 * ss(t / D)          # slow pseudo-orbit
    pyramid(c, 560, 1300, 900, 640, front, rows=30)
    c.restore()
    n = int(2_300_000 * eout(prog(t, 0.2, 3.0)))
    a = prog(t, 0.15, 0.45)
    draw_text(c, f'{n:,}', W / 2, 360, 132, CHROME, a, glowc=EBLUE)
    label_chip(c, 'STONE BLOCKS', W / 2, 470, 50, a)

# =====================================================================
# 4 — heavier than a car (seesaw)
# =====================================================================
def car(c, x, y, s=1.0, col=0x8fa6d6, a=1.0):
    p = skia.Path()
    p.moveTo(x, y); p.lineTo(x, y - 55 * s); p.quadTo(x + 10 * s, y - 70 * s, x + 50 * s, y - 72 * s)
    p.lineTo(x + 90 * s, y - 118 * s); p.lineTo(x + 205 * s, y - 118 * s); p.lineTo(x + 250 * s, y - 72 * s)
    p.quadTo(x + 300 * s, y - 68 * s, x + 305 * s, y - 40 * s); p.lineTo(x + 305 * s, y); p.close()
    c.drawPath(p, fill(col, a))
    for wx in (65, 240):
        c.drawCircle(x + wx * s, y, 32 * s, fill(0x0b1430, a)); c.drawCircle(x + wx * s, y, 14 * s, fill(CHROME, a * 0.7))
    c.drawRect(skia.Rect.MakeXYWH(x + 100 * s, y - 108 * s, 46 * s, 34 * s), fill(NAVY1, a))
    c.drawRect(skia.Rect.MakeXYWH(x + 156 * s, y - 108 * s, 46 * s, 34 * s), fill(NAVY1, a))

def sh_scale(c, t, D, T):
    c.save()
    cam(c, W / 2, 960, 1.04 - 0.04 * eout(t / D), 0, T)
    night_sky(c, T, horizon=1200, stars=False, ga=0.3)
    ground(c, 1240)
    tilt = -9 * eback(prog(t, 0.35, 1.1), 2.4)   # block side goes down (left)
    px, py = 540, 1180
    c.drawPath(skia.Path().moveTo(px, py).lineTo(px - 70, 1250).lineTo(px + 70, 1250).close(), fill(0x2c3d6b))
    c.save(); c.translate(px, py); c.rotate(tilt)
    c.drawRect(skia.Rect.MakeXYWH(-430, -18, 860, 26), fill(0x8fa6d6))
    block3d(c, -400, -190, 200, 170, top=0xE8DFC9, front=LIME, side=0xA89A7C)
    car(c, 80, -20, 1.0)
    c.restore()
    c.restore()
    a = prog(t, 0.3, 0.6)
    label_chip(c, 'ONE BLOCK ≈ 2.3 TONNES', W / 2, 380, 50, a)
    label_chip(c, 'A CAR ≈ 1.5 TONNES', W / 2, 500, 44, prog(t, 0.8, 1.1), border=RBLUE)

# =====================================================================
# 5 — no iron tools, no pulleys
# =====================================================================
def hammer(c, x, y, s, a):
    c.save(); c.translate(x, y); c.rotate(-30)
    c.drawRect(skia.Rect.MakeXYWH(-14 * s, -10 * s, 28 * s, 230 * s), fill(0x8a6a48, a))
    c.drawRect(skia.Rect.MakeXYWH(-80 * s, -60 * s, 160 * s, 70 * s), lin(0, -60 * s, 0, 10 * s, [0xd7dde8, 0x6b7385], a))
    c.restore()

def pulley(c, x, y, s, a, t):
    c.drawLine(x, y - 190 * s, x, y - 70 * s, stroke(0x9aa6c0, 12 * s, a))
    c.save(); c.translate(x, y); c.rotate(t * 90)
    c.drawCircle(0, 0, 80 * s, stroke(0xc8d0e0, 18 * s, a))
    for k in range(6):
        c.drawLine(0, 0, 70 * s * math.cos(k), 70 * s * math.sin(k), stroke(0xc8d0e0, 6 * s, a))
    c.restore()
    c.drawLine(x - 80 * s, y, x - 80 * s, y + 220 * s, stroke(0xB89A6A, 8 * s, a))
    c.drawLine(x + 80 * s, y, x + 80 * s, y + 160 * s, stroke(0xB89A6A, 8 * s, a))

def sh_notools(c, t, D, T, s_iron, s_pull):
    c.save(); cam(c, W / 2, 900, 1.0 + 0.05 * t / D, 0, T)
    night_sky(c, T, horizon=1500, ga=0.25)
    a1 = eback(prog(T, s_iron - 0.15, s_iron + 0.15)); a2 = eback(prog(T, s_pull - 0.15, s_pull + 0.15))
    if a1 > 0:
        c.save(); c.translate(300, 820); c.scale(a1, a1); hammer(c, 0, 0, 1.0, 1); c.restore()
    if a2 > 0:
        c.save(); c.translate(780, 860); c.scale(a2, a2); pulley(c, 0, 0, 1.0, 1, T); c.restore()
    marker_x(c, 300, 870, 150, prog(T, s_iron + 0.35, s_iron + 0.7))
    marker_x(c, 780, 880, 150, prog(T, s_pull + 0.25, s_pull + 0.6))
    c.restore()
    draw_text(c, 'IRON', 300, 1130, 64, CHROME, prog(T, s_iron, s_iron + .2))
    draw_text(c, 'PULLEYS', 780, 1130, 64, CHROME, prog(T, s_pull, s_pull + .2))
    label_chip(c, 'NOT INVENTED YET', W / 2, 420, 50, prog(t, 0.2, 0.5))

# =====================================================================
# 6 — rope, copper, muscle (three punch-ins)
# =====================================================================
def sh_rcm(c, t, D, T, w_rope, w_cop, w_mus):
    items = [(w_rope, 'ROPE', 0), (w_cop, 'COPPER', 1), (w_mus, 'MUSCLE', 2)]
    cur = 0
    for i, (ts, _, _) in enumerate(items):
        if T >= ts - 0.05: cur = i
    xs = [200, 540, 880]
    c.save()
    z = 1.0 + 0.45 * ss(prog(t, 0.0, 0.12)) if False else 1.18
    cam(c, lerp(xs[max(0, cur - 1)], xs[cur], eout(prog(T, items[cur][0] - 0.05, items[cur][0] + 0.18))) * 0.6 + 540 * 0.4, 960, z, 0, T, 1.4)
    night_sky(c, T, horizon=1600, stars=False, ga=0.2)
    for i, (ts, name, _) in enumerate(items):
        a = eback(prog(T, ts - 0.1, ts + 0.15))
        if a <= 0: continue
        x = xs[i]
        c.save(); c.translate(x, 930); c.scale(a, a)
        c.drawCircle(0, 0, 150, glow(RBLUE, 40, 0.35))
        c.drawCircle(0, 0, 140, stroke(EBLUE, 5, 0.9))
        if name == 'ROPE':
            p = skia.Path()
            for k in range(60):
                ang = k * 0.42; r = 20 + k * 1.6
                (p.moveTo if k == 0 else p.lineTo)(r * math.cos(ang), r * math.sin(ang))
            c.drawPath(p, stroke(0xB89A6A, 12))
        elif name == 'COPPER':
            c.save(); c.rotate(-35)
            c.drawRect(skia.Rect.MakeXYWH(-16, -100, 32, 150), lin(0, -100, 0, 50, [0xE09A5B, 0x9C5A2B]))
            pth = skia.Path().moveTo(-16, 50).lineTo(16, 50).lineTo(0, 100).close(); c.drawPath(pth, fill(0xE7A86F))
            c.restore()
        else:
            person(c, 30, 75, 0.85, T * 7, CHROME, 'pull', lean=-0.4)
            rope(c, [(-20, 2), (-130, 20)], col=0xB89A6A)
        c.restore()
        draw_text(c, name, x, 1160, 58, CHROME, clamp(a))
    c.restore()

# =====================================================================
# 7 — so how?
# =====================================================================
def sh_sohow(c, t, D, T):
    c.save(); cam(c, W / 2, 1050, 1.25 - 0.25 * eout(t / D), 0, T)
    night_sky(c, T, horizon=1250)
    ground(c, 1270)
    pyramid(c, 540, 1300, 640, 460, 0.14, rows=22)
    c.restore()
    a = eback(prog(t, 0.0, 0.25))
    c.save(); c.translate(W / 2, 520); c.scale(a, a)
    draw_text(c, 'SO HOW?', 0, 0, 150, CHROME, 1, glowc=EBLUE)
    c.restore()

# =====================================================================
# 8 / 23 — host
# =====================================================================
def host_photo(c, t, D, T, z0=1.0, z1=1.1, cy=860):
    c.drawRect(skia.Rect.MakeXYWH(-600, -600, W + 1200, H + 1200), lin(0, 0, 0, H, [0x0a3fc4, 0x062a8a, NAVY0]))
    c.save(); cam(c, W / 2, cy, z0 + (z1 - z0) * ss(t / D), 0, T, 0.8)
    S = 1780
    dst = skia.Rect.MakeXYWH(W / 2 - S / 2, cy - S / 2 - 60, S, S)
    c.drawImageRect(HOST, skia.Rect.MakeWH(HOST.width(), HOST.height()), dst, SAMP)
    # fade the photo's bottom edge into navy
    c.drawRect(skia.Rect.MakeLTRB(-600, dst.bottom() - 420, W + 600, dst.bottom() + 1200),
               lin(0, dst.bottom() - 420, 0, dst.bottom(), [NAVY0, NAVY0], 1.0) if False else
               skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(0, dst.bottom() - 420), skia.Point(0, dst.bottom())],
                                                                [C(NAVY0, 0), C(NAVY0, 1)]), AntiAlias=True))
    c.drawRect(skia.Rect.MakeLTRB(-600, dst.bottom() - 2, W + 600, dst.bottom() + 1500), fill(NAVY0))
    c.restore()
    # edge blue rim light
    c.drawRect(skia.Rect.MakeWH(W, H), rad(W / 2, 800, 1200, [0x000000, 0x000000, NAVY0], [0, 0.0, 0.55], [0, 0.6, 1]))

def sh_host_scan(c, t, D, T):
    host_photo(c, t, D, T, 1.0, 1.12)
    # blue scan sweep down the face
    sp = prog(t, 0.05, 0.75)
    if 0 < sp < 1:
        y = lerp(80, 1500, eout(sp))
        c.save(); c.clipRect(skia.Rect.MakeLTRB(0, 0, W, y))
        c.drawRect(skia.Rect.MakeWH(W, H), fill(EBLUE, 0.16))
        for gy in range(0, int(y), 46): c.drawLine(0, gy, W, gy, stroke(EBLUE, 1.5, 0.35))
        for gx in range(0, W, 46): c.drawLine(gx, 0, gx, y, stroke(EBLUE, 1.0, 0.2))
        c.restore()
        scan_line(c, y)
    f = 1 - prog(t, 0.0, 0.25)
    c.drawRect(skia.Rect.MakeWH(W, H), fill(0xBFEFFF, 0.55 * f))
    a = eback(prog(t, 0.0, 0.2))
    c.save(); c.translate(W / 2, 330); c.scale(a, a)
    draw_text(c, 'DEEP SCAN', 0, 0, 120, CHROME, 1, glowc=EBLUE, spacing=6)
    c.restore()

def sh_host_verdict(c, t, D, T, w_al, w_sl):
    host_photo(c, t, D, T, 1.04, 1.13)
    sl = eout(prog(t, 0.0, 0.3))
    c.save(); c.translate(lerp(-700, 0, sl), 0)
    label_chip(c, 'THE VERDICT', W / 2, 330, 84, 1.0, border=EBLUE)
    c.restore()
    for i, (ts, s) in enumerate([(w_al, 'NOT ALIENS'), (w_sl, 'NOT SLAVES')]):
        a = eback(prog(T, ts - 0.08, ts + 0.15))
        if a <= 0: continue
        y = 1150 + i * 115
        c.save(); c.translate(W / 2, y); c.scale(a, a)
        label_chip(c, s, 0, 0, 56, 1.0, border=RED)
        c.restore()
        wv = text_w(s, 56) / 2
        marker_line(c, [(W / 2 - wv - 20, y - 20), (W / 2 + wv + 20, y - 14)], prog(T, ts + 0.25, ts + 0.5), RED, 9)

# =====================================================================
# 9 — DEEP SCAN of the pyramid + quarry next door
# =====================================================================
def sh_xray(c, t, D, T):
    c.save(); cam(c, 600, 1000, 0.92 + 0.08 * ss(t / D), 0, T)
    night_sky(c, T, horizon=1250)
    ground(c, 1270)
    # quarry pit to the right
    qx, qy = 1080, 1340
    for k in range(4):
        c.drawRect(skia.Rect.MakeXYWH(qx - 150 + k * 22, qy + k * 26, 300 - k * 44, 30), fill(mix(0x0a1a3a, 0x000000, k * 0.2)))
        c.drawLine(qx - 150 + k * 22, qy + k * 26, qx + 150 - k * 22, qy + k * 26, stroke(0x4a5f90, 3, 0.8))
    sy = lerp(560, 1420, ss(prog(t, 0.1, 1.5)))
    pyramid(c, 520, 1300, 860, 620, 0.14, scan_y=sy if t < 1.6 else 2000, rows=24, t=T)
    if t < 1.6: scan_line(c, sy, -200, 1300)
    # dotted path from core to quarry
    dp = prog(t, 1.7, 2.6)
    if dp > 0:
        p = skia.Path(); p.moveTo(560, 1150); p.quadTo(850, 1020, qx, qy - 10)
        meas = skia.PathMeasure(p, False); L = meas.getLength()
        seg = skia.Path(); meas.getSegment(0, L * dp, seg, True)
        pd = stroke(EBLUE, 10); pd.setPathEffect(skia.DashPathEffect.Make([4, 26], -T * 60))
        c.drawPath(seg, pd)
    marker_ellipse(c, qx, qy + 40, 210, 90, prog(t, 2.3, 3.0), seed=4)
    c.restore()
    label_chip(c, 'CORE: ROUGH LIMESTONE', W / 2, 360, 50, prog(t, 1.0, 1.3))
    label_chip(c, 'QUARRIED RIGHT NEXT DOOR', W / 2, 480, 46, prog(t, 2.0, 2.3), border=RBLUE)

# =====================================================================
# 10 — coastal cave, papyri found
# =====================================================================
def sh_cave(c, t, D, T):
    c.save(); cam(c, W / 2, 1160, 1.0 + 0.16 * ss(t / D), 0, T)
    c.drawRect(skia.Rect.MakeXYWH(-600, -600, W + 1200, H + 1200), fill(0x050b18))
    # cave mouth showing sea + sky
    mouth = skia.Path(); mouth.addOval(skia.Rect.MakeXYWH(160, 380, 760, 900))
    c.save(); c.clipPath(mouth, skia.ClipOp.kIntersect, True)
    c.drawRect(skia.Rect.MakeXYWH(0, 300, W, 1100), lin(0, 380, 0, 1000, [0x0c2a6a, 0x2a6fb8]))
    c.drawRect(skia.Rect.MakeXYWH(0, 960, W, 400), lin(0, 960, 0, 1300, [0x0d4c8c, 0x06224a]))
    for k in range(6):
        y = 990 + k * 30 + 4 * math.sin(T * 2 + k)
        c.drawLine(150, y, 950, y + 3, stroke(0x8fd8ff, 2, 0.35))
    c.restore()
    c.drawPath(mouth, glow_stroke(0x000000, 60, 30, 0.9))
    # sand floor
    c.drawRect(skia.Rect.MakeLTRB(-600, 1250, W + 600, H + 600), lin(0, 1250, 0, 1800, [0x6b5636, 0x221a10]))
    # torch beam sweeping
    bx = 540 + 260 * math.sin(T * 0.9)
    c.drawCircle(bx, 1420, 380, rad(bx, 1420, 380, [0xfff1c8, 0xfff1c8], [0.32, 0]))
    # papyrus roll half-buried
    rv = ss(prog(t, 0.6, 2.0))
    c.save(); c.translate(560, 1440); c.rotate(-8)
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-180, -34, 360, 68), 34, 34), lin(0, -34, 0, 34, [0xE8D3A0, 0x9E8250]))
    c.drawOval(skia.Rect.MakeXYWH(150, -34, 50, 68), fill(0xC8AE78)); c.drawOval(skia.Rect.MakeXYWH(162, -18, 26, 36), fill(0x7a6236))
    c.restore()
    # sand covering, brushed away
    c.drawRect(skia.Rect.MakeXYWH(340 + 420 * rv, 1390, 480 - 420 * rv, 120), fill(0x5d4a2e, 0.95))
    rnd = random.Random(int(T * 12))
    for _ in range(int(40 * (1 - rv) + 6)):
        c.drawCircle(rnd.uniform(380, 820), rnd.uniform(1300, 1460) - rnd.random() * 60, rnd.uniform(1, 3.5), fill(0xE0C890, 0.6))
    marker_ellipse(c, 560, 1440, 270, 110, prog(t, 1.8, 2.5), seed=9)
    c.restore()
    label_chip(c, 'FOUND IN 2013', W / 2, 360, 56, prog(t, 0.1, 0.4))
    label_chip(c, 'WADI AL-JARF · RED SEA COAST', W / 2, 480, 40, prog(t, 0.6, 0.9), border=RBLUE)

# =====================================================================
# 11 — the scroll unrolls (hieratic, right to left)
# =====================================================================
_gr = random.Random(21)
GLYPHS = []
for row in range(9):
    for k in range(9):
        pts = [(_gr.uniform(-22, 22), _gr.uniform(-26, 26)) for _ in range(4)]
        GLYPHS.append((row, k, pts, _gr.random() < 0.3))

def sh_scroll(c, t, D, T, t_merer):
    c.save(); cam(c, W / 2, 960 + 60 * ss(t / D), 1.0 + 0.08 * ss(t / D), 0, T)
    night_sky(c, T, horizon=1900, stars=True, ga=0.15)
    u = eout(prog(t, 0.1, 1.6))
    x1 = 1000; x0 = lerp(960, 90, u)
    top, bot = 560, 1380
    sheet = skia.Rect.MakeLTRB(x0, top, x1, bot)
    c.drawRect(sheet, lin(0, top, 0, bot, [0xE9D6A6, 0xCDB37E]))
    for k in range(int(top), int(bot), 9): c.drawLine(x0, k, x1, k, stroke(0xB89E68, 1, 0.35))
    for k in range(int(x0), int(x1), 23): c.drawLine(k, top, k, bot, stroke(0xB89E68, 1, 0.18))
    # glyphs, written right to left; "read" by a moving blue scan
    read_x = lerp(1000, 60, prog(t, 1.2, D - 0.5))
    for row, k, pts, dot in GLYPHS:
        gx = 940 - k * 96; gy = top + 70 + row * 88
        if gx < x0 + 20: continue
        p = skia.Path(); p.moveTo(gx + pts[0][0], gy + pts[0][1])
        p.cubicTo(gx + pts[1][0], gy + pts[1][1], gx + pts[2][0], gy + pts[2][1], gx + pts[3][0], gy + pts[3][1])
        lit = gx > read_x
        if lit: c.drawPath(p, glow_stroke(EBLUE, 10, 6, 0.6))
        c.drawPath(p, stroke(EBLUE if lit else 0x2a1a0c, 6, 0.95))
        if dot: c.drawCircle(gx + 26, gy - 20, 5, fill(EBLUE if lit else 0x2a1a0c))
    c.drawLine(read_x, top - 20, read_x, bot + 20, glow_stroke(EBLUE, 10, 8, 0.8 * (1 - prog(t, D - 0.6, D))))
    # roll on the left edge
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(x0 - 40, top - 30, x0 + 40, bot + 30), 40, 40), lin(x0 - 40, 0, x0 + 40, 0, [0x9E8250, 0xF0DDB0, 0x9E8250]))
    c.restore()
    label_chip(c, "EGYPT'S OLDEST KNOWN PAPYRI", W / 2, 360, 46, prog(t, 0.3, 0.6))
    label_chip(c, 'THE LOGBOOK OF MERER', W / 2, 480, 52, prog(T, t_merer - 0.2, t_merer + 0.1), border=RBLUE)

# =====================================================================
# 12 — boat on the Nile
# =====================================================================
def palm(c, x, y, s, col):
    c.drawLine(x, y, x + 10 * s, y - 160 * s, stroke(col, 10 * s))
    for k in range(6):
        ang = -math.pi / 2 + (k - 2.5) * 0.55
        ex, ey = x + 10 * s + math.cos(ang) * 90 * s, y - 160 * s + math.sin(ang) * 60 * s + 30 * s
        p = skia.Path(); p.moveTo(x + 10 * s, y - 160 * s); p.quadTo((x + 10 * s + ex) / 2, y - 200 * s, ex, ey)
        c.drawPath(p, stroke(col, 8 * s))

def sh_boat(c, t, D, T):
    c.save(); cam(c, W / 2, 1000, 1.05, 0, T)
    c.drawRect(skia.Rect.MakeXYWH(-600, -600, W + 1200, H + 1200), lin(0, 0, 0, 1050, [NAVY0, 0x0c2f78, 0x3f6fb8]))
    c.drawCircle(300, 1000, 500, rad(300, 1000, 500, [0xffd9a0, 0xffd9a0], [0.30, 0]))
    off = -t * 60  # parallax far bank
    c.drawRect(skia.Rect.MakeLTRB(-600, 1000, W + 600, 1040), fill(0x081633))
    for k in range(12): palm(c, -300 + k * 160 + off % 160, 1020, 0.8 + 0.2 * (k % 2), 0x071230)
    c.drawRect(skia.Rect.MakeLTRB(-600, 1030, W + 600, H + 600), lin(0, 1030, 0, 1700, [0x1d4c94, 0x041030]))
    for k in range(16):
        y = 1060 + k * 40; ph = T * 1.8 + k
        c.drawLine(-100 + (k * 70) % 300, y + 3 * math.sin(ph), 1200, y + 3 * math.sin(ph + 1), stroke(0x9fd8ff, 2, 0.12 + 0.02 * (k % 3)))
    bob = 6 * math.sin(T * 2.1)
    c.save(); c.translate(540, 1240 + bob); c.rotate(1.2 * math.sin(T * 1.7))
    hull = skia.Path(); hull.moveTo(-430, -90); hull.quadTo(-380, 40, -200, 50); hull.lineTo(220, 50)
    hull.quadTo(400, 40, 450, -100); hull.lineTo(380, -40); hull.lineTo(-360, -40); hull.close()
    for i, bx in enumerate([-260, -90, 80]):
        block3d(c, bx, -150, 150, 110, top=0xFBF8F0, front=0xEEE8DA, side=0xC9C1AE)
    for i in range(4):
        ph = T * 3.2 + i * 0.25
        hx, hy = person(c, -330 + i * 95 + (180 if i > 1 else 0), -40, 0.55, ph, 0x0a1430, 'row')
        c.drawLine(hx, hy, hx - 60 + 30 * math.cos(ph), 120, stroke(0x6b4a2a, 7))
    c.drawPath(hull, lin(0, -100, 0, 50, [0x8a5c34, 0x4a2e16]))
    c.drawLine(-400, -60, 420, -70, stroke(0xc08a52, 5, 0.9))
    c.restore()
    c.restore()
    label_chip(c, 'WHITE LIMESTONE BY BOAT', W / 2, 360, 48, prog(t, 0.2, 0.5))
    label_chip(c, '→ HARBOUR AT GIZA', W / 2, 480, 48, prog(t, 1.6, 1.9), border=RBLUE)

# =====================================================================
# 13 — map: the lost Ahramat branch
# =====================================================================
NILE = [(820, -100), (790, 300), (840, 620), (780, 980), (830, 1360), (800, 1800), (830, 2100)]
AHR = [(800, 160), (600, 420), (480, 760), (440, 1100), (480, 1450), (620, 1760), (790, 1880)]

def smooth_path(pts):
    p = skia.Path(); p.moveTo(*pts[0])
    for i in range(1, len(pts) - 1):
        mx, my = (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2
        p.quadTo(pts[i][0], pts[i][1], mx, my)
    p.lineTo(*pts[-1]); return p

def sh_map(c, t, D, T):
    c.save(); cam(c, 560, 900, 1.0 + 0.12 * ss(t / D), -2 + 2 * ss(t / D), T, 0.6)
    c.drawRect(skia.Rect.MakeXYWH(-600, -600, W + 1200, H + 1200), fill(0x0a1428))
    for gx in range(-600, W + 600, 90): c.drawLine(gx, -600, gx, H + 600, stroke(0x15264a, 1.5))
    for gy in range(-600, H + 600, 90): c.drawLine(-600, gy, W + 600, gy, stroke(0x15264a, 1.5))
    c.drawPath(smooth_path(NILE), stroke(RBLUE, 40, 0.9))
    c.drawPath(smooth_path(NILE), stroke(EBLUE, 8, 0.6))
    draw_text(c, 'NILE TODAY', 900, 1250, 34, EBLUE, 0.9, tf=TF_BOLD)
    p = smooth_path(AHR); meas = skia.PathMeasure(p, False); L = meas.getLength()
    dp = eout(prog(t, 0.2, 1.6)); seg = skia.Path(); meas.getSegment(0, L * dp, seg, True)
    c.drawPath(seg, glow_stroke(EBLUE, 34, 16, 0.6)); c.drawPath(seg, stroke(EBLUE, 18, 0.95))
    pyrs = [(330, 640, 'GIZA'), (300, 960, ''), (310, 1180, ''), (330, 1400, '')]
    for i, (x, y, nm) in enumerate(pyrs):
        a = eback(prog(t, 0.5 + i * 0.25, 0.8 + i * 0.25))
        if a <= 0: continue
        c.save(); c.translate(x, y); c.scale(a, a)
        c.drawPath(skia.Path().moveTo(0, -46).lineTo(-48, 30).lineTo(48, 30).close(), fill(CHROME))
        c.restore()
        if nm: draw_text(c, nm, x, y + 90, 50, CHROME, clamp(a))
    marker_ellipse(c, 360, 680, 130, 110, prog(t, 1.4, 2.0), seed=12, col=CHROME)
    c.restore()
    label_chip(c, 'A LOST NILE BRANCH', W / 2, 360, 54, prog(t, 0.2, 0.5))
    draw_text(c, 'Ghoneim et al., 2024', W / 2, 470, 34, CHROME, 0.75 * prog(t, 0.6, 0.9), tf=TF_BOLD)

# =====================================================================
# 14 — sledges on land
# =====================================================================
def sh_sledge(c, t, D, T):
    c.save(); cam(c, 560 + t * 40, 1100, 1.1, 0, T)
    c.drawRect(skia.Rect.MakeXYWH(-600, -600, W + 1200, H + 1200), lin(0, 0, 0, 1100, [NAVY0, 0x1a3a7a, 0x8a7aa0]))
    c.drawCircle(860, 1000, 600, rad(860, 1000, 600, [0xffcf90, 0xffcf90], [0.28, 0]))
    pyramid(c, 820, 1080, 520, 380, 0.16, rows=16, lit=0x5a6e9e, dark=0x18264a)
    c.drawRect(skia.Rect.MakeLTRB(-600, 1070, W + 800, H + 600), lin(0, 1070, 0, 1700, [0x8a6e48, 0x2a1e12]))
    bx = 700 - t * 50
    sledge(c, bx - 10, 1430, 300)
    block3d(c, bx, 1250, 270, 170, top=0xE8DFC9, front=LIME, side=0xA89A7C)
    hands = []
    for i in range(6):
        hands.append(person(c, bx - 140 - i * 100, 1450, 1.0, T * 5.5 + i, 0x0b1430, 'pull', lean=-0.4))
    rope(c, [(bx - 30, 1400)] + hands)
    rnd = random.Random(int(T * 15))
    for _ in range(30):
        x = rnd.uniform(bx - 650, bx + 300); c.drawCircle(x, 1455 - rnd.random() * 40, rnd.uniform(1, 3), fill(0xE0C890, 0.5))
    c.restore()
    label_chip(c, 'WOODEN SLEDGES', W / 2, 360, 56, prog(t, 0.15, 0.45))

# =====================================================================
# 15 — tomb painting: water poured in front of the sledge
# =====================================================================
def sh_painting(c, t, D, T):
    c.save(); cam(c, 520, 1230, 1.0 + 0.22 * ss(prog(t, 0.3, D)), 0, T, 0.7)
    c.drawRect(skia.Rect.MakeXYWH(-600, -600, W + 1200, H + 1200), fill(0xC9A46A))
    rnd = random.Random(2)
    for _ in range(160):
        c.drawCircle(rnd.uniform(-400, 1500), rnd.uniform(-300, 2200), rnd.uniform(20, 90), fill(rnd.choice([0xB89058, 0xD8B87E]), 0.18))
    for y in (700, 1500): c.drawRect(skia.Rect.MakeXYWH(-600, y, 2400, 14), fill(0x5a3a1c, 0.8))
    # statue on sledge
    sx = 640
    c.drawLine(sx - 160, 1440, sx + 220, 1440, stroke(0x5a3a1c, 18))
    st = skia.Path(); st.moveTo(sx - 80, 1430); st.lineTo(sx - 80, 1100); st.quadTo(sx - 60, 960, sx + 20, 960)
    st.quadTo(sx + 90, 960, sx + 90, 1060); st.lineTo(sx + 160, 1150); st.lineTo(sx + 160, 1430); st.close()
    c.drawPath(st, fill(0x8f8f8f)); c.drawPath(st, stroke(0x3a2a1a, 5))
    # pullers (Egyptian style: red-brown skin, white kilt)
    for i in range(5):
        hx, hy = person(c, sx - 280 - i * 95, 1450, 0.95, 0.4 * (i % 2), 0x8a3a1a, 'pull', kilt=0xF4EEDC, lean=-0.3)
    rope(c, [(sx - 160, 1380), (sx - 340, 1340), (sx - 720, 1340)], col=0x3a2a1a, w=5)
    # water pourer on the sledge front
    px, py = sx - 150, 1430
    hx, hy = person(c, px, py, 0.95, 0, 0x8a3a1a, 'pour', kilt=0xF4EEDC)
    c.drawPath(skia.Path().moveTo(hx, hy).lineTo(hx + 30, hy - 20).lineTo(hx + 40, hy + 10).close(), fill(0x5a3a1c))
    for k in range(10):
        u = (k / 10 + T * 1.8) % 1
        c.drawCircle(hx + 30 + u * 40 * math.sin(u * 3), hy + 10 + u * (1440 - hy), 6, fill(0x2f6fd8, 0.9))
    hl = prog(t, 0.9, 1.3)
    if hl > 0:
        c.drawCircle(px + 20, py - 90, 140, glow(EBLUE, 40, 0.35 * hl))
    marker_ellipse(c, px + 25, py - 85, 120, 150, prog(t, 1.0, 1.6), seed=31)
    c.restore()
    label_chip(c, 'TOMB OF DJEHUTIHOTEP', W / 2, 360, 50, prog(t, 0.2, 0.5))
    label_chip(c, 'WATER ON THE SAND', W / 2, 480, 50, prog(t, 1.2, 1.5), border=RBLUE)

# =====================================================================
# 16 — lab test: dry vs damp sand
# =====================================================================
def sh_lab(c, t, D, T):
    c.save(); cam(c, W / 2, 960, 1.0, 0, T, 0.6)
    c.drawRect(skia.Rect.MakeXYWH(-600, -600, W + 1200, H + 1200), fill(0x071330))
    for gx in range(-600, W + 600, 60): c.drawLine(gx, -600, gx, H + 600, stroke(0x0f2350, 1.2))
    for gy in range(-600, H + 600, 60): c.drawLine(-600, gy, W + 600, gy, stroke(0x0f2350, 1.2))
    for i, (name, wet) in enumerate([('DRY SAND', False), ('DAMP SAND', True)]):
        y0 = 570 + i * 450
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(70, y0, 940, 410), 26, 26), stroke(EBLUE, 3, 0.7))
        draw_text(c, name, 110, y0 + 70, 50, CHROME, 1, align='l')
        sy = y0 + 330
        c.drawRect(skia.Rect.MakeXYWH(90, sy, 900, 70), fill(0x8a6e48 if wet else 0xD0B27E))
        if wet:
            x = 160 + 600 * ss(prog(t, 0.3, D - 0.3))
        else:
            pp = prog(t, 0.3, D - 0.3)
            x = 160 + 170 * pp + 8 * math.sin(T * 30) * (pp > 0)
            h = 10 + 70 * pp
            heap = skia.Path(); heap.moveTo(x + 150, sy); heap.quadTo(x + 175, sy - h, x + 150 + 40 + h, sy); heap.close()
            c.drawPath(heap, fill(0xD0B27E))
        block3d(c, x, sy - 110, 150, 100, top=0xE8DFC9, front=LIME, side=0xA89A7C)
        c.drawRect(skia.Rect.MakeXYWH(x - 10, sy - 12, 175, 12), fill(0x6b4a2a))
        c.drawLine(x - 10, sy - 50, x - 140, sy - 50, stroke(0xB89A6A, 5))
        mk = prog(t, 1.6, 2.0)
        if wet: check_mark(c, 920, y0 + 60, 34, mk, EBLUE, 12)
        else: marker_x(c, 920, y0 + 55, 30, mk, RED, 12)
    c.restore()
    label_chip(c, 'PHYSICISTS TESTED IT', W / 2, 360, 52, prog(t, 0.1, 0.4))
    draw_text(c, 'University of Amsterdam, 2014', W / 2, 470, 34, CHROME, 0.75 * prog(t, 0.4, 0.7), tf=TF_BOLD)

# =====================================================================
# 17 — ramps: still debated
# =====================================================================
def ramp_paths(kind, P):
    ax, ay = P['apex']; Lx, Ly = P['L']; Fx, Fy = P['F']; Rx, Ry = P['R']
    if kind == 0:   # straight ramp from the left
        p = skia.Path(); p.moveTo(Lx - 380, Ly); p.lineTo(lerp(Lx, ax, 0.55), lerp(Ly, ay, 0.55)); p.lineTo(lerp(Lx, ax, 0.55) + 20, Ly); p.close()
        return p, True
    if kind == 1:   # zigzag on the lit face
        p = skia.Path(); n = 6; p.moveTo(lerp(Lx, Fx, 0.15), Ly - 10)
        for i in range(1, n + 1):
            u = i / (n + 0.6)
            y = lerp(Ly, ay, u)
            xl = lerp(Lx, ax, u) + 40; xf = lerp(Fx, ax, u) - 30
            p.lineTo(xf if i % 2 else xl, y)
        return p, False
    # wrap-around: diagonal bands across the lit face
    p = skia.Path(); n = 5
    for i in range(n):
        u0, u1 = i / (n + 0.5), (i + 0.8) / (n + 0.5)
        p.moveTo(lerp(Lx, ax, u0) + 10, lerp(Ly, ay, u0)); p.lineTo(lerp(Fx, ax, u1) - 10, lerp(Fy, ay, u1))
    return p, False

def sh_ramps(c, t, D, T, w_str, w_zig, w_wrap):
    c.save(); cam(c, 560, 1050, 0.98 + 0.06 * ss(t / D), 0, T)
    night_sky(c, T, horizon=1250)
    ground(c, 1270)
    P = pyramid(c, 600, 1300, 820, 600, 0.20, xray=1.0, rows=22)
    kind = 0 if T < w_zig else (1 if T < w_wrap else 2)
    ts = [w_str, w_zig, w_wrap][kind]
    if T >= w_str - 0.1:
        p, filled = ramp_paths(kind, P)
        a = prog(T, ts - 0.1, ts + 0.15)
        if filled:
            c.drawPath(p, fill(EBLUE, 0.25 * a)); c.drawPath(p, stroke(EBLUE, 7, a))
        else:
            meas = skia.PathMeasure(p, False); seg = skia.Path()
            # draw every contour progressively
            contours = []
            while True:
                L = meas.getLength(); s2 = skia.Path(); meas.getSegment(0, L * eout(prog(T, ts - 0.1, ts + 0.5)), s2, True); contours.append(s2)
                if not meas.nextContour(): break
            for s2 in contours:
                c.drawPath(s2, glow_stroke(EBLUE, 26, 12, 0.6 * a)); c.drawPath(s2, stroke(EBLUE, 12, a))
    else:
        # a block rising with question marks
        y = lerp(1250, 800, ss(prog(t, 0.1, 1.3)))
        block3d(c, 230, y, 90, 70, top=0xE8DFC9, front=LIME, side=0xA89A7C)
        draw_text(c, '?', 280, y - 40, 110, EBLUE, prog(t, 0.3, 0.6), glowc=EBLUE)
    c.restore()
    label_chip(c, 'HOW TO THE TOP?', W / 2, 360, 54, prog(t, 0.05, 0.35))
    label_chip(c, 'STILL DEBATED', W / 2, 480, 50, prog(t, 1.4, 1.7), border=RED)

# =====================================================================
# 18 — "And the slaves?"
# =====================================================================
def sh_slaves_q(c, t, D, T):
    c.save()
    c.saveLayer(None, skia.Paint(ColorFilter=skia.ColorFilters.Matrix(sepia_matrix(1.0))))
    c.save(); cam(c, W / 2, H / 2, 1.08, 0, T, 2.0); myth_world(c, 0, T); c.restore()
    film_fx(c, T)
    c.restore()
    c.drawRect(skia.Rect.MakeWH(W, H), fill(NAVY0, 0.45))
    c.restore()
    c.save(); c.translate(W / 2, 880); c.rotate(lerp(-200, 0, eout(prog(t, 0, 0.35))))
    stamp(c, 'MYTH', 0, 0, 170, T - t, T)
    c.restore()
    a = eback(prog(t, 0.1, 0.35))
    c.save(); c.translate(W / 2, 400); c.scale(a, a)
    draw_text(c, 'AND THE SLAVES?', 0, 0, 92, CHROME, 1, glowc=EBLUE, outline=8, ocol=NAVY0)
    c.restore()

# =====================================================================
# 19 — the builders' town (top-down drone)
# =====================================================================
_tr = random.Random(8)
ROOMS = []
for gx in range(-2, 9):
    for gy in range(-2, 12):
        if _tr.random() < 0.86:
            ROOMS.append((gx * 150 + _tr.uniform(-10, 10), gy * 170 + _tr.uniform(-10, 10), _tr.uniform(110, 140), _tr.uniform(120, 150)))

def icon_oven(c, x, y, s):
    c.drawPath(skia.Path().moveTo(x - 50 * s, y + 30 * s).quadTo(x, y - 70 * s, x + 50 * s, y + 30 * s).close(), fill(0xB0703a))
    c.drawOval(skia.Rect.MakeXYWH(x - 18 * s, y - 5 * s, 36 * s, 30 * s), fill(0xffb050))

def icon_jar(c, x, y, s, col=0xC08050):
    p = skia.Path(); p.moveTo(x - 14 * s, y - 50 * s); p.lineTo(x + 14 * s, y - 50 * s); p.quadTo(x + 50 * s, y - 20 * s, x + 30 * s, y + 30 * s)
    p.lineTo(x, y + 55 * s); p.lineTo(x - 30 * s, y + 30 * s); p.quadTo(x - 50 * s, y - 20 * s, x - 14 * s, y - 50 * s); p.close()
    c.drawPath(p, fill(col)); c.drawPath(p, stroke(0x5a3a1c, 3))

def icon_bone(c, x, y, s):
    c.save(); c.translate(x, y); c.rotate(-25)
    c.drawRect(skia.Rect.MakeXYWH(-45 * s, -9 * s, 90 * s, 18 * s), fill(0xEDE6D3))
    for dx in (-48, 48):
        for dy in (-12, 12): c.drawCircle(dx * s, dy * s, 15 * s, fill(0xEDE6D3))
    c.restore()

def icon_bread(c, x, y, s):
    c.drawOval(skia.Rect.MakeXYWH(x - 60 * s, y - 35 * s, 120 * s, 70 * s), lin(0, y - 35 * s, 0, y + 35 * s, [0xE0A35E, 0x8E5A28]))
    for k in (-25, 0, 25): c.drawLine(x + k * s - 8 * s, y - 20 * s, x + k * s + 8 * s, y + 5 * s, stroke(0x6a3e18, 4 * s))

def sh_town(c, t, D, T, w_bak, w_beer, w_bones):
    c.save(); cam(c, 500 + 90 * t / D, 900 + 160 * t / D, 1.05 - 0.05 * t / D, -6 + 4 * t / D, T, 0.7)
    c.drawRect(skia.Rect.MakeXYWH(-800, -800, W + 1600, H + 1600), fill(0x6a5a44))
    rnd = random.Random(4)
    for _ in range(120):
        c.drawCircle(rnd.uniform(-600, 1600), rnd.uniform(-600, 2400), rnd.uniform(30, 100), fill(0x7a6a52, 0.3))
    for x, y, w, h in ROOMS:
        c.drawRect(skia.Rect.MakeXYWH(x, y, w, h), fill(0x4a3a28))
        c.drawRect(skia.Rect.MakeXYWH(x, y, w, h), stroke(0xA08560, 12))
    c.drawRect(skia.Rect.MakeXYWH(-800, -800, W + 1600, H + 1600), fill(NAVY1, 0.35))  # night grade
    spots = [(w_bak, 330, 700, icon_oven, 'BAKERIES'), (w_beer, 720, 930, icon_jar, 'BEER JARS'), (w_bones, 400, 1150, icon_bone, 'CATTLE BONES')]
    for ts, x, y, fn, nm in spots:
        a = eback(prog(T, ts - 0.1, ts + 0.2))
        if a <= 0: continue
        c.drawCircle(x, y, 120 * a, glow(EBLUE, 30, 0.35)); c.drawCircle(x, y, 105 * a, stroke(EBLUE, 6))
        c.save(); c.translate(x, y); c.scale(a, a); fn(c, 0, 0, 1.0); c.restore()
        draw_text(c, nm, x, y + 170, 48, CHROME, clamp(a), outline=8, ocol=NAVY0)
    c.restore()
    label_chip(c, "THE BUILDERS' TOWN", W / 2, 360, 54, prog(t, 0.1, 0.4))
    draw_text(c, 'Excavations at Giza (AERA / Lehner)', W / 2, 470, 32, CHROME, 0.75 * prog(t, 0.5, 0.8), tf=TF_BOLD)

# =====================================================================
# 20 — shifts + paid in bread and beer
# =====================================================================
def sh_shifts(c, t, D, T, w_paid):
    c.save(); cam(c, W / 2, 1080, 1.0 + (0.35 * eout(prog(T, w_paid - 0.1, w_paid + 0.3))), 0, T)
    night_sky(c, T, horizon=1300, ga=0.35)
    ground(c, 1320)
    for gx in (380, 700):
        c.drawPath(skia.Path().moveTo(gx - 70, 1450).lineTo(gx - 50, 1050).lineTo(gx + 50, 1050).lineTo(gx + 70, 1450).close(), fill(0x2a3d6b))
    c.drawRect(skia.Rect.MakeXYWH(300, 1000, 480, 60), fill(0x34497a))
    for i in range(5):  # crew A leaving to the left
        x = 470 - t * 260 - i * 80
        person(c, x, 1460, 0.8, T * 7 + i, 0x5f73a8, 'stand')
    for i in range(5):  # crew B arriving from the right
        x = 1250 - t * 240 + i * 80
        person(c, x, 1460, 0.8, T * 7 + i, CHROME, 'stand')
    pa = eback(prog(T, w_paid - 0.05, w_paid + 0.25))
    if pa > 0:
        c.save(); c.translate(540, 1240); c.scale(pa, pa)
        c.drawCircle(0, 0, 200, glow(RBLUE, 50, 0.5)); c.drawCircle(0, 0, 190, fill(NAVY0, 0.85)); c.drawCircle(0, 0, 190, stroke(EBLUE, 6))
        icon_bread(c, -60, 30, 1.1); icon_jar(c, 75, 0, 1.2)
        c.restore()
    c.restore()
    label_chip(c, 'CREWS WORKED IN SHIFTS', W / 2, 360, 50, prog(t, 0.1, 0.4))
    label_chip(c, 'PAID IN BREAD + BEER', W / 2, 480, 54, prog(T, w_paid, w_paid + 0.3), border=RBLUE)

# =====================================================================
# 21 — builders' tombs near the pyramids (sunset crane)
# =====================================================================
def sh_tombs(c, t, D, T, w_tombs):
    c.save(); cam(c, W / 2, 1160 - 160 * ss(t / D), 1.06, 0, T)
    c.drawRect(skia.Rect.MakeXYWH(-600, -600, W + 1200, H + 1200), lin(0, 0, 0, 1250, [NAVY0, 0x1a2f6a, 0xE08a4a]))
    pyramid(c, 330, 1250, 520, 390, 0.12, rows=14, lit=0x3a3a60, dark=0x14183a)
    pyramid(c, 760, 1250, 640, 470, 0.14, rows=16, lit=0x3a3a60, dark=0x14183a)
    c.drawRect(skia.Rect.MakeLTRB(-600, 1240, W + 600, H + 600), lin(0, 1240, 0, 1800, [0x4a3a3a, 0x120c10]))
    rnd = random.Random(19)
    for i in range(9):
        x = 60 + i * 120 + rnd.uniform(-20, 20); y = 1350 + (i % 3) * 30
        if i % 3 == 1:
            c.drawPath(skia.Path().moveTo(x - 50, y).quadTo(x, y - 100, x + 50, y).close(), fill(0x2a1e1e))
        else:
            c.drawPath(skia.Path().moveTo(x - 60, y).lineTo(x - 45, y - 70).lineTo(x + 45, y - 70).lineTo(x + 60, y).close(), fill(0x2a1e1e))
        c.drawRect(skia.Rect.MakeXYWH(x - 60, y, 120, 8), fill(0x5a4030))
    marker_ellipse(c, 540, 1330, 520, 100, prog(T, w_tombs, w_tombs + 0.7), seed=41, col=EBLUE)
    c.restore()
    label_chip(c, 'HARD WORK', W / 2, 360, 54, prog(t, 0.05, 0.3), border=RED)
    label_chip(c, "BUILDERS' TOMBS · NEAR THE PYRAMIDS", W / 2, 480, 40, prog(T, w_tombs - 0.1, w_tombs + 0.2), border=RBLUE)

# =====================================================================
# 22 — inside: "Friends of Khufu"
# =====================================================================
_cr = random.Random(55)
GRANITE = [(_cr.uniform(-20, 20), _cr.uniform(-20, 20)) for _ in range(30)]

def sh_chamber(c, t, D, T, w_friends):
    into = ss(prog(t, 0.2, 1.4))
    dbl = prog(T, w_friends + 0.55, w_friends + 0.9)
    take = 0.06 * math.sin(math.pi * dbl) if 0 < dbl < 1 else 0.0  # the comic double-take
    c.save(); cam(c, W / 2, 960, 1.0 + 0.15 * ss(prog(t, 1.4, D)) + take, 1.5 * take / 0.06 if take else 0, T, 0.8)
    if into < 1:
        night_sky(c, T, horizon=1900, stars=False)
        c.save(); c.translate(W / 2, 960); s = 1 + into * 6; c.scale(s, s); c.translate(-W / 2, -960)
        pyramid(c, 540, 1500, 1100, 1300, 0.15, scan_y=lerp(200, 1600, into), rows=34)
        c.restore()
    if into > 0.6:
        a = prog(into, 0.6, 1.0)
        c.saveLayerAlpha(None, int(255 * a))
        c.drawRect(skia.Rect.MakeXYWH(-600, -600, W + 1200, H + 1200), fill(0x07080c))
        for r in range(6):
            for k in range(3):
                x = -100 + k * 450 + (r % 2) * 200 + GRANITE[r * 3 + k][0]; y = 420 + r * 230
                rr = skia.Rect.MakeXYWH(x, y, 430, 220)
                c.drawRect(rr, lin(x, y, x + 430, y + 220, [0x3a3d46, 0x23252c]))
                c.drawRect(rr, stroke(0x0a0b0e, 6))
        # red-paint graffiti: cartouche + work-gang marks
        gl = 0.6 + 0.4 * math.sin(T * 3)
        c.save(); c.translate(540, 980); c.rotate(-3)
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-110, -190, 220, 380), 110, 110), glow_stroke(0xff3a2a, 22, 14, 0.5 * gl))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-110, -190, 220, 380), 110, 110), stroke(0xC8321E, 9))
        c.drawLine(-120, 210, 120, 210, stroke(0xC8321E, 9))
        c.drawCircle(0, -110, 34, stroke(0xC8321E, 8))
        c.drawLine(-50, -30, 50, -30, stroke(0xC8321E, 8)); c.drawLine(0, -30, 0, 60, stroke(0xC8321E, 8))
        c.drawPath(skia.Path().moveTo(-45, 120).quadTo(0, 70, 45, 120), stroke(0xC8321E, 8))
        for k in range(4): c.drawLine(180 + k * 30, -120, 180 + k * 30, 40, stroke(0xC8321E, 7))
        c.restore()
        c.restore()
    c.restore()
    label_chip(c, 'RED PAINT, INSIDE THE PYRAMID', W / 2, 340, 44, prog(t, 1.2, 1.5))
    fa = eback(prog(T, w_friends - 0.05, w_friends + 0.25))
    if fa > 0:
        c.save(); c.translate(W / 2, 500); c.scale(fa, fa)
        label_chip(c, '"FRIENDS OF KHUFU"', 0, 0, 66, 1.0, border=0xff5a3a)
        c.restore()

# =====================================================================
# 24 — boats, wet sand, fed crews
# =====================================================================
def icon_boat(c, x, y, s):
    p = skia.Path(); p.moveTo(x - 90 * s, y - 10 * s); p.quadTo(x - 70 * s, y + 40 * s, x - 30 * s, y + 40 * s)
    p.lineTo(x + 40 * s, y + 40 * s); p.quadTo(x + 80 * s, y + 40 * s, x + 95 * s, y - 15 * s); p.close()
    c.drawPath(p, fill(0xB07a4a)); block3d(c, x - 40 * s, y - 50 * s, 70 * s, 45 * s, top=0xFBF8F0, front=0xEEE8DA, side=0xC9C1AE)

def icon_drop(c, x, y, s):
    c.drawRect(skia.Rect.MakeXYWH(x - 90 * s, y + 30 * s, 180 * s, 30 * s), fill(0x8a6e48))
    p = skia.Path(); p.moveTo(x, y - 70 * s); p.quadTo(x + 50 * s, y - 5 * s, x + 35 * s, y + 10 * s); p.quadTo(x, y + 40 * s, x - 35 * s, y + 10 * s)
    p.quadTo(x - 50 * s, y - 5 * s, x, y - 70 * s); p.close(); c.drawPath(p, fill(EBLUE))

def sh_icons(c, t, D, T, w_boats, w_wet, w_fed):
    c.save(); cam(c, W / 2, 960, 1.0 + 0.05 * t / D, 0, T)
    night_sky(c, T, horizon=1400, ga=0.3)
    items = [(w_boats, 'BOATS', icon_boat), (w_wet, 'WET SAND', icon_drop), (w_fed, 'FED CREWS', icon_bread)]
    for i, (ts, nm, fn) in enumerate(items):
        a = eback(prog(T, ts - 0.1, ts + 0.18))
        if a <= 0: continue
        y = 580 + i * 270
        c.save(); c.translate(300, y); c.scale(a, a)
        c.drawCircle(0, 0, 120, glow(RBLUE, 30, 0.4)); c.drawCircle(0, 0, 112, stroke(EBLUE, 6))
        fn(c, 0, 0, 1.0); c.restore()
        draw_text(c, nm, 460, y + 24, 70, CHROME, clamp(a), align='l')
    c.restore()

# =====================================================================
# 25 — loop back to the myth + VERIFIED
# =====================================================================
def sh_loop(c, t, D, T, T_end, prev_draw):
    k = ss(prog(t, 0.2, D - 0.35))
    if k < 1:
        prev_draw(c)
    if k > 0:
        c.saveLayerAlpha(None, int(255 * k))
        c.saveLayer(None, skia.Paint(ColorFilter=skia.ColorFilters.Matrix(sepia_matrix(k))))
        c.save(); cam(c, W / 2, H / 2, 1.0 + 0.04 * (1 - k), 0, T * (1 - k), 2.6 * k + 1 * (1 - k)); myth_world(c, 0, 0); c.restore()
        myth_title(c, prog(t, D - 1.1, D - 0.5))
        film_fx(c, T, k)
        c.restore(); c.restore()
    va = prog(T, T_end - 2.0, T_end - 1.8) * (1 - prog(T, T_end - 0.3, T_end - 0.05))
    if va > 0:
        c.save(); c.translate(W - 215, 165); c.rotate(-6)
        sp = eback(prog(T, T_end - 2.0, T_end - 1.75)); c.scale(sp, sp)
        label_chip(c, '✔ VERIFIED', 0, 0, 44, va, border=EBLUE, col=EBLUE) if False else None
        w = text_w('VERIFIED', 44) + 110; h = 76
        r = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), 18, 18)
        c.drawRRect(r, fill(NAVY0, 0.8 * va)); c.drawRRect(r, stroke(EBLUE, 5, va))
        check_mark(c, -w / 2 + 44, 0, 20, 1.0, EBLUE, 9, va)
        draw_text(c, 'VERIFIED', 30, 16, 44, EBLUE, va)
        c.restore()
