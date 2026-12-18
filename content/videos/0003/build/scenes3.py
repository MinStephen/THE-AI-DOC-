"""Scene drawing for #0003 How the first cities were built in Mesopotamia."""
import math, random, subprocess
import skia
import lib
from lib import *

HOST = skia.Image.open('/home/user/THE-AI-DOC-/brand/channel-art/profile-original-1254.png')
SAMP = skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kNone)
AMBER = 0xFFB347
MUD = 0x4a3524; MUD_D = 0x2c1e14; MUD_WET = 0x5a3f2a
BRICK_DRY = 0xB89a72; BRICK_FIRED = 0xB5562F; BITUMEN = 0x111111
GRAIN_C = 0xE2C26A; GREEN = 0x5fae5a
PLAIN1 = mix(SAND, NAVY1, 0.72); PLAIN2 = 0x03091a

def cam(c, cx, cy, z, rot=0.0, t=0.0, amp=1.0):
    camera(c, cx, cy, z * (1 + lib.PUNCH), rot, t, amp)

def bg(c, top=NAVY0, bot=NAVY1):
    c.drawRect(skia.Rect.MakeXYWH(-800, -800, W + 1600, H + 1600), lin(0, -200, 0, H + 200, [top, bot]))

def dusk(c, T, horizon=1150):
    night_sky(c, T, top=0x010616, bot=0x0a2050, horizon=horizon, glowc=0x2a6fe0, ga=0.55)
    c.drawCircle(W * 0.78, horizon - 40, 260, rad(W * 0.78, horizon - 40, 260, [AMBER, AMBER], [0.18, 0]))

def plain(c, y0, T=0.0):
    ground(c, y0, PLAIN1, PLAIN2, T)

def rr(x, y, w, h, r): return skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), r, r)

# ---------------- props ----------------
def brick(c, x, y, w, h, col=BRICK_DRY, a=1.0, straw=True, seed=1, edge=True):
    c.drawRRect(rr(x, y, w, h, min(w, h) * 0.08), fill(col, a))
    c.drawRect(skia.Rect.MakeXYWH(x, y + h * 0.78, w, h * 0.22), fill(0x000000, 0.18 * a))
    if edge: c.drawRRect(rr(x, y, w, h, min(w, h) * 0.08), stroke(0x000000, 2, 0.35 * a))
    if straw:
        rnd = random.Random(seed)
        for _ in range(int(w * h / 900) + 2):
            sx = rnd.uniform(x + 4, x + w - 18); sy = rnd.uniform(y + 4, y + h - 6); L = rnd.uniform(8, 18); ang = rnd.uniform(-0.6, 0.6)
            c.drawLine(sx, sy, sx + L * math.cos(ang), sy + L * math.sin(ang), stroke(GRAIN_C, 2, 0.55 * a))

def house(c, x, by, w, h, a=1.0, lit=False):
    c.drawRect(skia.Rect.MakeXYWH(x, by - h, w, h), fill(0x8a7556, a))
    c.drawRect(skia.Rect.MakeXYWH(x + w * 0.75, by - h, w * 0.25, h), fill(0x5d4c36, a))
    c.drawRect(skia.Rect.MakeXYWH(x - 4, by - h - 8, w + 8, 10), fill(0x6d5a40, a))
    dw = w * 0.18
    c.drawRect(skia.Rect.MakeXYWH(x + w * 0.3, by - h * 0.55, dw, h * 0.55), fill(AMBER if lit else 0x1a120a, a * (0.85 if lit else 1)))

def ziggurat(c, cx, by, w, h, a=1.0, grow=1.0, xray=0.0, scan_y=None, temple=True):
    """3-tier stepped platform with temple. grow 0..1 builds it bottom-up."""
    tiers = [(1.0, 0.36), (0.74, 0.30), (0.50, 0.22)]
    y = by; top_y = by
    cols = [(0xA88a64, 0x7a6448), (0xB09270, 0x806a4c), (0xB89a78, 0x86704f)]
    for i, (fw, fh) in enumerate(tiers):
        th = h * fh
        g = clamp(grow * 3 - i)
        if g <= 0: break
        tw = w * fw
        hh = th * g
        c.drawRect(skia.Rect.MakeXYWH(cx - tw / 2, y - hh, tw, hh), fill(cols[i][0], a))
        c.drawRect(skia.Rect.MakeXYWH(cx + tw * 0.2, y - hh, tw * 0.3, hh), fill(cols[i][1], a))
        # brick courses
        for yy in range(int(y - hh) + 12, int(y), 14):
            c.drawLine(cx - tw / 2, yy, cx + tw / 2, yy, stroke(0x000000, 1.5, 0.18 * a))
        # buttresses
        for k in range(1, 6):
            bx = cx - tw / 2 + tw * k / 6
            c.drawLine(bx, y - hh, bx, y, stroke(0x000000, 3, 0.12 * a))
        y -= hh; top_y = y
    # central stairs
    if grow > 0.05:
        sh = (by - top_y)
        p = skia.Path(); p.moveTo(cx - w * 0.06, by); p.lineTo(cx + w * 0.06, by); p.lineTo(cx + w * 0.025, top_y); p.lineTo(cx - w * 0.025, top_y); p.close()
        c.drawPath(p, fill(0x6e5940, a))
        for k in range(1, 22):
            yy = by - sh * k / 22; ww = lerp(w * 0.06, w * 0.025, k / 22)
            c.drawLine(cx - ww, yy, cx + ww, yy, stroke(0x000000, 1.5, 0.25 * a))
    if temple and grow >= 1.0:
        tw = w * 0.30; th = h * 0.18
        c.drawRect(skia.Rect.MakeXYWH(cx - tw / 2, top_y - th, tw, th), fill(0xE8E2D2, a))
        c.drawRect(skia.Rect.MakeXYWH(cx + tw * 0.15, top_y - th, tw * 0.35, th), fill(0xBdb6a4, a))
        for k in range(5):
            c.drawRect(skia.Rect.MakeXYWH(cx - tw / 2 + tw * (k + 0.35) / 5, top_y - th * 0.8, tw * 0.06, th * 0.6), fill(0x8a8270, a))
        c.drawRect(skia.Rect.MakeXYWH(cx - tw * 0.08, top_y - th * 0.55, tw * 0.16, th * 0.55), fill(AMBER, a * 0.9))
    return top_y

def barley(c, x, y, h, g, T, a=1.0, seed=0):
    if g <= 0: return
    sway = 6 * math.sin(T * 2.1 + seed)
    hh = h * g
    c.drawLine(x, y, x + sway, y - hh, stroke(mix(GREEN, GRAIN_C, g), 4, a))
    if g > 0.6:
        k = (g - 0.6) / 0.4
        for j in range(5):
            yy = y - hh + j * 9
            c.drawOval(skia.Rect.MakeXYWH(x + sway - 9, yy - 5, 9 * k + 2, 10), fill(GRAIN_C, a))
            c.drawOval(skia.Rect.MakeXYWH(x + sway + 1, yy, 9 * k + 2, 10), fill(GRAIN_C, a))
        c.drawLine(x + sway, y - hh, x + sway + 4, y - hh - 30 * k, stroke(GRAIN_C, 2, a))

def sack(c, x, y, s=1.0, a=1.0):
    p = skia.Path(); p.moveTo(x - 38 * s, y); p.quadTo(x - 50 * s, y - 60 * s, x - 18 * s, y - 88 * s)
    p.lineTo(x + 18 * s, y - 88 * s); p.quadTo(x + 50 * s, y - 60 * s, x + 38 * s, y); p.close()
    c.drawPath(p, fill(0xC9A66B, a)); c.drawPath(p, stroke(0x5d4630, 3, a))
    c.drawLine(x - 20 * s, y - 80 * s, x + 20 * s, y - 80 * s, stroke(0x5d4630, 5, a))
    c.drawCircle(x, y - 92 * s, 10 * s, fill(GRAIN_C, a))

def jar(c, x, y, s=1.0, a=1.0, col=0xA0643A):
    p = skia.Path(); p.moveTo(x - 22 * s, y - 120 * s); p.lineTo(x + 22 * s, y - 120 * s)
    p.quadTo(x + 70 * s, y - 80 * s, x + 40 * s, y - 10 * s); p.lineTo(x, y + 10 * s); p.lineTo(x - 40 * s, y - 10 * s)
    p.quadTo(x - 70 * s, y - 80 * s, x - 22 * s, y - 120 * s); p.close()
    c.drawPath(p, fill(col, a)); c.drawPath(p, stroke(0x3a2010, 4, a))
    c.drawLine(x - 52 * s, y - 70 * s, x + 52 * s, y - 70 * s, stroke(0x3a2010, 3, 0.6 * a))
    c.drawRRect(rr(x - 26 * s, y - 132 * s, 52 * s, 16 * s, 5 * s), fill(mix(col, 0x000000, 0.2), a))

def bread(c, x, y, s=1.0, a=1.0):
    c.drawOval(skia.Rect.MakeXYWH(x - 70 * s, y - 50 * s, 140 * s, 80 * s), fill(0xD49a52, a))
    c.drawOval(skia.Rect.MakeXYWH(x - 70 * s, y - 50 * s, 140 * s, 80 * s), stroke(0x6b4220, 4, a))
    for k in (-1, 0, 1): c.drawLine(x + k * 34 * s - 12 * s, y - 30 * s, x + k * 34 * s + 12 * s, y - 2 * s, stroke(0x8a5528, 5, a))

def worker(c, x, y, s, T, ph=0.0, a=1.0, col=0x0b1430, pose='stand', hl=False):
    if hl:
        c.drawCircle(x, y - 90 * s, 110 * s, rad(x, y - 90 * s, 110 * s, [EBLUE, EBLUE], [0.35 * a, 0]))
    return person(c, x, y, s, ph, col, pose, a, kilt=0xD9CBB0, lean=0.0)

def man_in_pit(c, x, y, s, T, a=1.0, stomp=True):
    """Brickmaker knee-deep in a mud pit (foot level y = pit surface)."""
    # pit
    c.drawOval(skia.Rect.MakeXYWH(x - 240 * s, y - 50 * s, 480 * s, 125 * s), fill(MUD_D, a))
    c.drawOval(skia.Rect.MakeXYWH(x - 220 * s, y - 40 * s, 440 * s, 100 * s), lin(0, y - 50 * s, 0, y + 70 * s, [MUD_WET, MUD], a))
    # straw on mud
    rnd = random.Random(5)
    for _ in range(26):
        sx = x + rnd.uniform(-190, 190) * s; sy = y + rnd.uniform(-25, 45) * s; L = rnd.uniform(14, 30) * s; ang = rnd.uniform(-0.5, 0.5)
        c.drawLine(sx, sy, sx + L * math.cos(ang), sy + L * math.sin(ang), stroke(GRAIN_C, 3 * s, 0.6 * a))
    ph = T * 5.0 if stomp else 0.0
    bob = abs(math.sin(ph)) * 8 * s
    c.save(); c.clipRect(skia.Rect.MakeLTRB(-2000, -2000, 4000, y + 10 * s))
    person(c, x, y + 55 * s - bob, s, ph, 0x0b1430, 'stand', a, kilt=0xD9CBB0)
    c.restore()
    # mud ripples around legs
    for k in range(2):
        r = (T * 0.7 + k * 0.5) % 1.0
        c.drawOval(skia.Rect.MakeXYWH(x - (40 + 90 * r) * s, y + 2 * s - (10 + 18 * r) * s, (80 + 180 * r) * s, (20 + 36 * r) * s), stroke(0x8a6a4a, 3 * s, (1 - r) * 0.7 * a))
    # stacked drying bricks nearby
    for i in range(3):
        for j in range(4 - i):
            brick(c, x + 250 * s + j * 44 * s + i * 22 * s, y + 10 * s - i * 24 * s, 42 * s, 21 * s, BRICK_DRY, a, True, seed=i * 9 + j)

def title(c, a, y=330):
    if a <= 0: return
    draw_text(c, 'HOW THE FIRST CITIES', W / 2, y, 84, CHROME, a, outline=10, ocol=NAVY0)
    draw_text(c, 'WERE BUILT', W / 2, y + 112, 112, EBLUE, a, outline=10, ocol=NAVY0, glowc=EBLUE)

def ghost_city(c, a):
    if a <= 0: return
    c.saveLayerAlpha(None, int(255 * a))
    p = stroke(EBLUE, 4, 1.0)
    cx, by, w, h = 540, 1040, 760, 380
    y = by
    for fw, fh in [(1.0, 0.36), (0.74, 0.30), (0.50, 0.22)]:
        tw = w * fw; th = h * fh
        c.drawRect(skia.Rect.MakeXYWH(cx - tw / 2, y - th, tw, th), p); y -= th
    c.drawRect(skia.Rect.MakeXYWH(cx - w * 0.15, y - h * 0.18, w * 0.30, h * 0.18), p)
    for k in range(7):
        hx = -60 + k * 170
        if 260 < hx < 760: continue
        c.drawRect(skia.Rect.MakeXYWH(hx, by - 120, 130, 120), p)
    c.drawLine(-100, by, W + 100, by, p)
    c.drawRect(skia.Rect.MakeWH(W, H), fill(EBLUE, 0.04))
    c.restore()

# =====================================================================
def hook_scene(c, T, ghost=0.0):
    dusk(c, T, 1150)
    ghost_city(c, ghost)
    # river in the distance
    c.drawPath(skia.Path().moveTo(-200, 1185).quadTo(500, 1150, 1300, 1195).lineTo(1300, 1230).quadTo(500, 1190, -200, 1225).close(), fill(0x2a5cb0, 0.55))
    plain(c, 1210, 0)
    # reeds
    for i in range(30):
        rx = -40 + i * 40 + 10 * math.sin(i * 7.1); rh = 50 + 30 * math.sin(i * 3.3)
        c.drawLine(rx, 1230, rx + 6 * math.sin(T * 1.5 + i), 1230 - rh, stroke(0x0a1a2a, 5))
    man_in_pit(c, 400, 1270, 2.0, T)

def sh_hook(c, t, D, T, t_build):
    c.save(); cam(c, 480, 1050, 1.12 - 0.08 * ss(t / D), 0, T)
    hook_scene(c, T, ghost=0.75 * ss(prog(T, t_build + 0.3, t_build + 1.2)))
    c.restore()
    title(c, 1.0 - prog(T, t_build + 0.2, t_build + 0.6))
    a = prog(T, t_build + 0.6, t_build + 1.0)
    label_chip(c, 'ONE OF THE FIRST CITIES ON EARTH', W / 2, 360, 46, a)

# ---------------- map ----------------
def rivers_path():
    tig = [(700, 260), (740, 420), (720, 560), (770, 720), (760, 880), (720, 1000), (650, 1080)]
    eup = [(260, 300), (330, 480), (400, 640), (470, 790), (540, 930), (600, 1030), (650, 1080)]
    return tig, eup

def sh_map(c, t, D, T, t_stone, t_timber, t_rivers, t_mud):
    c.save(); cam(c, 540, 820, 1.0 + 0.05 * t / D, 0, T)
    bg(c, 0x020a1e, 0x03112c)
    # land
    c.drawRRect(rr(120, 180, 840, 1000, 40), fill(0x1a2238))
    c.drawRRect(rr(120, 180, 840, 1000, 40), stroke(EBLUE, 3, 0.4))
    for gx in range(160, 960, 80): c.drawLine(gx, 180, gx, 1180, stroke(EBLUE, 1, 0.08))
    for gy in range(220, 1180, 80): c.drawLine(120, gy, 960, gy, stroke(EBLUE, 1, 0.08))
    # gulf
    c.drawPath(skia.Path().moveTo(560, 1180).quadTo(700, 1060, 960, 1040).lineTo(960, 1180).close(), fill(0x1e4fa8, 0.8))
    draw_text(c, 'GULF', 840, 1140, 34, CHROME, 0.6, tf=TF_BOLD)
    tig, eup = rivers_path()
    rp = prog(t, 0.0, 1.2)
    glowk = prog(T, t_rivers, t_rivers + 0.4)
    for pts in (tig, eup):
        if glowk > 0: marker_line(c, pts, rp, EBLUE, 26, 0.35 * glowk, seed=4)
        marker_line(c, pts, rp, 0x4aa0ff, 10, 1.0, seed=4)
    if glowk > 0:
        draw_text(c, 'TIGRIS', 840, 500, 40, EBLUE, glowk, glowc=EBLUE)
        draw_text(c, 'EUPHRATES', 250, 600, 40, EBLUE, glowk, glowc=EBLUE)
    # Uruk dot
    pk = prog(t, 0.6, 0.9)
    c.drawCircle(500, 900, 18 + 6 * math.sin(T * 5), fill(AMBER, pk)); c.drawCircle(500, 900, 46, rad(500, 900, 46, [AMBER, AMBER], [0.5 * pk, 0]))
    draw_text(c, 'URUK', 420, 915, 38, AMBER, pk)
    c.restore()
    label_chip(c, 'SOUTHERN IRAQ · ≈ 5,300 YEARS AGO', W / 2, 150, 44, prog(t, 0.1, 0.4))
    # resource icons row (y≈1290)
    a1 = eback(prog(T, t_stone - 0.05, t_stone + 0.25))
    if a1 > 0:
        c.save(); c.translate(230, 1300); c.scale(a1, a1)
        p = skia.Path(); p.moveTo(-70, 30); p.lineTo(-50, -30); p.lineTo(0, -55); p.lineTo(60, -25); p.lineTo(75, 30); p.close()
        c.drawPath(p, fill(0x6a7284)); c.drawPath(p, stroke(0x2a3040, 4))
        draw_text(c, 'STONE', 0, 90, 34, CHROME, 1, tf=TF_BOLD)
        c.restore()
        marker_x(c, 230, 1290, 70, prog(T, t_stone + 0.25, t_stone + 0.55))
    a2 = eback(prog(T, t_timber - 0.05, t_timber + 0.25))
    if a2 > 0:
        c.save(); c.translate(540, 1300); c.scale(a2, a2)
        c.drawRect(skia.Rect.MakeXYWH(-12, -10, 24, 50), fill(0x5d4630))
        c.drawCircle(0, -45, 52, fill(0x2f6a3a)); c.drawCircle(-30, -20, 36, fill(0x2f6a3a)); c.drawCircle(30, -20, 36, fill(0x2f6a3a))
        draw_text(c, 'TIMBER', 0, 90, 34, CHROME, 1, tf=TF_BOLD)
        c.restore()
        marker_x(c, 540, 1290, 70, prog(T, t_timber + 0.2, t_timber + 0.5))
    a3 = eback(prog(T, t_mud - 0.05, t_mud + 0.25))
    if a3 > 0:
        c.save(); c.translate(850, 1300); c.scale(a3, a3)
        c.drawOval(skia.Rect.MakeXYWH(-80, -30, 160, 70), fill(MUD_WET)); c.drawOval(skia.Rect.MakeXYWH(-60, -40, 90, 40), fill(0x6a4a32))
        draw_text(c, 'MUD', 0, 90, 34, CHROME, 1, tf=TF_BOLD)
        c.restore()
        check_mark(c, 850, 1270, 44, prog(T, t_mud + 0.2, t_mud + 0.5), EBLUE, 14)

# ---------------- Uruk grows ----------------
_rh = random.Random(11)
HOUSES = sorted([(_rh.uniform(-300, 1380), _rh.uniform(0, 1), _rh.uniform(70, 130), _rh.uniform(60, 110), _rh.random() < 0.35) for _ in range(46)], key=lambda h: h[1])

def city(c, T, grow, zig=1.0, lit=True, by=1180):
    for i, (hx, dep, w, h, l) in enumerate(HOUSES):
        if 330 < hx < 750 and dep < 0.5: continue
        g = clamp(grow * 46 - i * 0.9)
        if g <= 0: continue
        y = by - 160 + dep * 220
        s = 0.6 + dep * 0.6
        house(c, hx, y, w * s, h * s * eback(g), 1.0, lit and l)
    # city wall hint
    ziggurat(c, 540, by - 120, 560, 380, 1.0, zig)

def sh_uruk(c, t, D, T, t_people):
    c.save(); cam(c, 540, 960, 1.18 - 0.16 * ss(t / D), 0, T)
    dusk(c, T, 1060)
    plain(c, 1060, 0)
    g = ss(prog(t, 0.0, D * 0.85))
    # houses behind the ziggurat (draw zig after back houses)
    city(c, T, g, zig=clamp(g * 1.4))
    c.restore()
    label_chip(c, 'URUK', W / 2, 330, 90, prog(t, 0.05, 0.3), border=AMBER)
    a = eback(prog(T, t_people - 0.05, t_people + 0.25))
    if a > 0:
        c.save(); c.translate(W / 2, 470); c.scale(a, a); label_chip(c, 'TENS OF THOUSANDS OF PEOPLE', 0, 0, 46, 1.0); c.restore()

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
    sl = eout(prog(t, 0.0, 0.3))
    c.save(); c.translate(lerp(-700, 0, sl), 0); label_chip(c, 'THE VERDICT', W / 2, 330, 84, 1.0); c.restore()
    a = eback(prog(T, t_line - 0.1, t_line + 0.2))
    if a > 0:
        c.save(); c.translate(W / 2, 1220); c.scale(a, a); label_chip(c, 'NOT BUILT FROM STONE', 0, 0, 60, 1.0, border=RED); c.restore()
        marker_x(c, W / 2 + 330, 1200, 40, prog(T, t_line + 0.3, t_line + 0.6))

# ---------------- step 1: water ----------------
FIELDS = [(240, 390, 220, 220), (520, 390, 290, 220), (240, 690, 220, 220), (520, 690, 290, 220)]
def sh_water(c, t, D, T, t_canal, t_barley, t_feeds, t_him):
    c.save(); cam(c, 560, 820, 1.0 + 0.06 * t / D, 0, T)
    bg(c, 0x020a1e, 0x061633)
    # top-down plain
    c.drawRRect(rr(60, 200, 980, 1080, 30), fill(0x2a2418))
    # river on the left
    rp = skia.Path(); rp.moveTo(60, 200); rp.cubicTo(200, 500, 80, 800, 190, 1280); rp.lineTo(60, 1280); rp.close()
    c.drawPath(rp, fill(0x2a6fd0))
    for k in range(6):
        yy = (T * 120 + k * 200) % 1080 + 200
        c.drawLine(90, yy, 130, yy + 30, stroke(0xBfe4ff, 3, 0.5))
    # canals
    cp = prog(T, t_canal, t_canal + 1.6)
    main = [(150, 640), (500, 640), (850, 640), (1000, 640)]
    marker_line(c, main, cp, 0x3a8af0, 22, 1.0, seed=2)
    for x in (490, 840):
        marker_line(c, [(x, 640), (x, 420), (x, 360)], prog(T, t_canal + 0.6, t_canal + 1.6), 0x3a8af0, 14, 1.0, seed=5)
        marker_line(c, [(x, 640), (x, 880), (x, 960)], prog(T, t_canal + 0.6, t_canal + 1.6), 0x3a8af0, 14, 1.0, seed=6)
    # fields
    gk = prog(T, t_canal + 1.0, t_barley + 0.6)
    for i, (fx, fy, fw, fh) in enumerate(FIELDS):
        c.drawRRect(rr(fx, fy, fw, fh, 14), fill(mix(0x4a3a24, 0x3f7a3a, gk)))
        c.drawRRect(rr(fx, fy, fw, fh, 14), stroke(0x1a140c, 3, 0.6))
        ncol = int((fw - 20) // 30)
        for r in range(3):
            for k in range(ncol):
                barley(c, fx + 22 + k * 30, fy + 70 + r * 65, 52, prog(T, t_barley - 0.3 + 0.04 * k, t_barley + 0.8 + 0.04 * k), T, 1.0, seed=k + r * 3 + i)
    c.restore()
    label_chip(c, 'STEP 1: WATER', W / 2, 150, 64, prog(t, 0.0, 0.25), border=0x3a8af0)
    # surplus panel
    sa = prog(T, t_barley + 0.9, t_barley + 1.2) * (1 - prog(T, t_feeds - 0.2, t_feeds))
    if sa > 0:
        c.drawRRect(rr(140, 1040, 800, 270, 30), fill(NAVY0, 0.85 * sa)); c.drawRRect(rr(140, 1040, 800, 270, 30), stroke(EBLUE, 4, sa))
        worker(c, 240, 1280, 1.1, T, a=sa, pose='stand', col=0xC9D6F0); worker(c, 320, 1280, 0.8, T, a=sa, pose='stand', col=0xC9D6F0)
        draw_text(c, 'ONE FAMILY', 290, 1303, 24, CHROME, sa, tf=TF_BOLD)
        sack(c, 420, 1270, 0.8, sa)
        for k in range(7):
            sk = eback(prog(T, t_barley + 1.0 + k * 0.12, t_barley + 1.3 + k * 0.12))
            if sk > 0: sack(c, 560 + (k % 4) * 90 + (k // 4) * 45, 1270 - (k // 4) * 70, 0.8 * sk, sa)
        draw_text(c, 'SURPLUS', 760, 1100, 44, EBLUE, sa, glowc=EBLUE)
    # feeds non-farmers
    fa = prog(T, t_feeds, t_feeds + 0.25)
    if fa > 0:
        c.drawRRect(rr(80, 1020, 920, 300, 30), fill(NAVY0, 0.88 * fa)); c.drawRRect(rr(80, 1020, 920, 300, 30), stroke(EBLUE, 4, fa))
        sack(c, 190, 1270, 0.9, fa)
        marker_line(c, [(250, 1200), (380, 1170)], prog(T, t_feeds + 0.1, t_feeds + 0.4), EBLUE, 8, fa, arrow=True)
        names = ['BRICKMAKER', 'POTTER', 'PRIEST', 'BUILDER']
        for k, nm in enumerate(names):
            x = 460 + k * 155
            ka = eback(prog(T, t_feeds + 0.25 + k * 0.15, t_feeds + 0.5 + k * 0.15))
            if ka <= 0: continue
            worker(c, x, 1245, 1.15, T, a=fa * min(1, ka), pose='stand', hl=(k == 0 and T > t_him), col=0xC9D6F0)
            draw_text(c, nm, x, 1300, 26, CHROME, fa * min(1, ka), tf=TF_BOLD)
        if T > t_him:
            marker_ellipse(c, 460, 1160, 80, 125, prog(T, t_him, t_him + 0.45), seed=7, col=EBLUE, w=8)

# ---------------- step 2: bricks ----------------
def sh_bricks(c, t, D, T, t_mold, t_sun):
    c.save(); cam(c, 540, 860, 1.06 - 0.06 * ss(t / D), 0, T)
    dusk(c, T, 1100); plain(c, 1100, 0)
    sun = prog(T, t_sun - 0.1, t_sun + 0.6)
    if sun > 0:
        c.drawCircle(820, 420, 90, fill(0xFFD27A, sun)); c.drawCircle(820, 420, 300, rad(820, 420, 300, [0xFFD27A, 0xFFD27A], [0.5 * sun, 0]))
        for k in range(12):
            ang = k * math.pi / 6 + T * 0.3
            c.drawLine(820 + 120 * math.cos(ang), 420 + 120 * math.sin(ang), 820 + 170 * math.cos(ang), 420 + 170 * math.sin(ang), stroke(0xFFD27A, 8, sun))
        c.drawRect(skia.Rect.MakeXYWH(-800, -800, W + 1600, H + 1600), fill(AMBER, 0.10 * sun))
    # mixing: mud pile + straw falling
    mk = 1 - prog(T, t_mold, t_mold + 0.4)
    if mk > 0:
        c.drawOval(skia.Rect.MakeXYWH(240, 900, 600, 220), fill(MUD_WET, mk)); c.drawOval(skia.Rect.MakeXYWH(320, 860, 420, 150), fill(0x6a4a32, mk))
        rnd = random.Random(3)
        for k in range(40):
            x = rnd.uniform(300, 780); y0 = rnd.uniform(-400, 0); spd = rnd.uniform(500, 900)
            y = min(900 + rnd.uniform(0, 120), 400 + y0 + (T - (t_mold - 2.0)) * spd)
            ang = rnd.uniform(0, 3.14)
            c.drawLine(x, y, x + 26 * math.cos(ang), y + 26 * math.sin(ang), stroke(GRAIN_C, 4, mk))
        draw_text(c, 'MUD + STRAW', 540, 1240, 52, CHROME, mk, outline=8, ocol=NAVY0)
    # mold
    ma = prog(T, t_mold - 0.05, t_mold + 0.2)
    if ma > 0:
        press = eout(prog(T, t_mold + 0.1, t_mold + 0.6))
        lift = eout(prog(T, t_mold + 0.9, t_mold + 1.3))
        dry = prog(T, t_sun, t_sun + 1.2)
        bx, by_, bw, bh = 330, 960, 420, 150
        col = mix(MUD_WET, BRICK_DRY, dry)
        brick(c, bx, by_, bw, bh, col, ma * press, True, seed=4)
        if dry > 0:
            for k in range(5):  # cracks of drying / steam
                y = by_ - 20 - ((T * 60 + k * 40) % 120)
                c.drawLine(bx + 60 + k * 70, y, bx + 70 + k * 70, y - 30, stroke(0xffffff, 3, 0.35 * (1 - dry) * ma))
        # wooden frame
        fy = lerp(560, by_, press) - lift * 260
        fa_ = ma * (1 - prog(T, t_mold + 1.2, t_mold + 1.5))
        if fa_ > 0:
            c.drawRect(skia.Rect.MakeXYWH(bx - 26, fy - 26, bw + 52, bh + 52), stroke(0x7a5230, 26, fa_))
            c.drawRect(skia.Rect.MakeXYWH(bx - 26, fy - 26, bw + 52, bh + 52), stroke(0x3a2412, 3, fa_))
            c.drawRect(skia.Rect.MakeXYWH(bx - 70, fy + bh / 2 - 12, 44, 24), fill(0x7a5230, fa_))
            c.drawRect(skia.Rect.MakeXYWH(bx + bw + 26, fy + bh / 2 - 12, 44, 24), fill(0x7a5230, fa_))
        lbl = 'SUN-DRIED' if T > t_sun else 'WOODEN MOLD'
        draw_text(c, lbl, 540, 1240, 52, EBLUE if T > t_sun else CHROME, ma, outline=8, ocol=NAVY0)
    c.restore()
    label_chip(c, 'STEP 2: BRICKS', W / 2, 150, 64, prog(t, 0.0, 0.25), border=AMBER)

# ---------------- stacking -> temple ----------------
def sh_stack(c, t, D, T, t_millions, t_tower):
    z = lerp(2.4, 1.0, einout(prog(T, t_millions - 0.3, t_millions + 1.4)))
    c.save(); cam(c, 540, lerp(1080, 900, prog(T, t_millions - 0.3, t_millions + 1.4)), z, 0, T)
    dusk(c, T, 1150); plain(c, 1150, 0)
    # wall being stacked (centre-bottom)
    rows = int(clamp(prog(t, 0.0, max(0.5, t_millions - (T - t) - 0.2))) * 8)
    wk = 1 - prog(T, t_millions + 0.2, t_millions + 0.9)
    if wk > 0:
        for r in range(8):
            if r >= rows + 1: break
            for k in range(6):
                pk = 1.0 if r < rows else eback(prog(t, r * 0.18 + k * 0.03, r * 0.18 + k * 0.03 + 0.15))
                off = 0 if r % 2 == 0 else 22
                if pk > 0: brick(c, 380 + k * 46 + off - (0 if r % 2 == 0 else 22), 1140 - (r + 1) * 22 - (1 - pk) * 30, 44, 20, BRICK_DRY, wk, False, edge=True)
    zk = prog(T, t_millions, t_millions + 0.8)
    if zk > 0:
        c.saveLayerAlpha(None, int(255 * zk))
        for i, (hx, dep, w, h, l) in enumerate(HOUSES[:30]):
            if 300 < hx < 780: continue
            house(c, hx, 1150 - 40 + dep * 60, w * 0.55, h * 0.5, 1.0, l)
        ziggurat(c, 540, 1150, 720, 560, 1.0, clamp(zk * 1.2))
        c.restore()
    c.restore()
    if T > t_tower:
        a = prog(T, t_tower, t_tower + 0.3)
        tiny = worker
        label_chip(c, 'TEMPLE ON A GIANT PLATFORM', W / 2, 330, 46, a)
    a1 = prog(t, 0.1, 0.35) * (1 - prog(T, t_millions - 0.2, t_millions))
    label_chip(c, 'THOUSANDS → WALLS', W / 2, 330, 52, a1)

# ---------------- deep scan: skin of fired brick ----------------
def sh_skin(c, t, D, T, t_bitumen, t_rain):
    c.save(); cam(c, 540, 900, 1.12 + 0.05 * t / D, 0, T)
    dusk(c, T, 1150); plain(c, 1150, 0)
    ziggurat(c, 540, 1150, 900, 680, 1.0, 1.0)
    # scan reveals cross-section
    sp = eout(prog(t, 0.0, 0.9))
    y = lerp(300, 1180, sp)
    c.save(); c.clipRect(skia.Rect.MakeLTRB(-800, -800, W + 800, y))
    bx0, bx1, by0, by1 = 160, 920, 900, 1150
    c.drawRect(skia.Rect.MakeLTRB(bx0, by0, bx1, by1), fill(0x0a1a3a, 0.92))
    # mud core
    c.drawRect(skia.Rect.MakeLTRB(bx0 + 60, by0 + 40, bx1 - 60, by1), fill(0x4a3a28))
    for yy in range(by0 + 52, by1, 22):
        c.drawLine(bx0 + 60, yy, bx1 - 60, yy, stroke(0x2a2018, 2, 0.8))
    # reed mats? (not claimed) -> skip
    # fired skin
    skin_a = prog(T, t_bitumen - 1.6, t_bitumen - 1.0)
    for side in (0, 1):
        x0 = bx0 if side == 0 else bx1 - 60
        for r, yy in enumerate(range(by0, by1, 26)):
            for k in range(2):
                brick(c, x0 + k * 30 + (0 if r % 2 else -6), yy + 2, 28, 22, BRICK_FIRED, skin_a, False, edge=False)
    top = skia.Rect.MakeLTRB(bx0, by0, bx1, by0 + 40)
    for k in range(0, 760, 46):
        brick(c, bx0 + k, by0 + 6, 42, 26, BRICK_FIRED, skin_a, False, edge=False)
    # bitumen joints
    bk = prog(T, t_bitumen - 0.1, t_bitumen + 0.4)
    if bk > 0:
        for side in (0, 1):
            x0 = bx0 if side == 0 else bx1 - 60
            for yy in range(by0, by1, 26):
                c.drawLine(x0, yy, x0 + 60, yy, stroke(BITUMEN, 5, bk))
            c.drawLine(x0 + 30, by0, x0 + 30, by1, stroke(BITUMEN, 4, bk))
        c.drawLine(bx0, by0 + 34, bx1, by0 + 34, stroke(BITUMEN, 5, bk))
        c.drawRect(skia.Rect.MakeLTRB(bx0 - 4, by0 - 4, bx1 + 4, by1), stroke(EBLUE, 4, 0.8))
    c.restore()
    if 0 < sp < 1: scan_line(c, y)
    # rain bouncing off
    ra = prog(T, t_rain, t_rain + 0.4)
    if ra > 0:
        rnd = random.Random(9)
        for k in range(70):
            x = rnd.uniform(100, 980); ph = rnd.random(); spd = rnd.uniform(900, 1300)
            yy = ((T * spd / 1000 + ph) % 1.0) * 700 + 200
            if yy < 880:
                c.drawLine(x, yy, x - 8, yy + 34, stroke(0xBfe4ff, 3, 0.6 * ra))
            else:
                c.drawCircle(x, 885, 6, stroke(0xBfe4ff, 2, 0.5 * ra))
    c.restore()
    label_chip(c, 'MUD-BRICK CORE', W / 2, 160, 48, prog(t, 0.6, 0.9))
    label_chip(c, 'KILN-FIRED SKIN', W / 2, 280, 48, prog(T, t_bitumen - 1.6, t_bitumen - 1.3), border=BRICK_FIRED)
    label_chip(c, 'BITUMEN = NATURAL TAR', W / 2, 400, 48, prog(T, t_bitumen, t_bitumen + 0.3), border=0x888888)

# ---------------- pay: beer + bread ----------------
def sh_pay(c, t, D, T, t_beer):
    c.save(); cam(c, 540, 900, 1.0 + 0.05 * t / D, 0, T)
    dusk(c, T, 1150); plain(c, 1150, 0)
    ziggurat(c, 540, 1150, 620, 440, 0.55, 1.0)
    for i in range(13):
        x = 70 + i * 78; ph = T * 4 + i
        worker(c, x, 1240 + (i % 2) * 40, 0.85, T, ph, a=1.0, pose='pull' if i % 3 else 'stand')
    c.restore()
    draw_text(c, 'HOW DO YOU PAY THEM?', W / 2, 330, 76, CHROME, prog(t, 0.0, 0.25) * (1 - prog(T, t_beer - 0.1, t_beer + 0.1)), outline=10, ocol=NAVY0)
    a = eback(prog(T, t_beer - 0.05, t_beer + 0.3))
    if a > 0:
        c.drawRect(skia.Rect.MakeWH(W, H), fill(NAVY0, 0.78 * min(1, a)))
        c.save(); c.translate(290, 960); c.scale(a * 2.6, a * 2.6); jar(c, 0, 0, 1.0); c.restore()
        c.save(); c.translate(790, 880); c.scale(a * 2.2, a * 2.2); bread(c, 0, 0, 1.0); c.restore()
        draw_text(c, '+', 540, 870, 130, EBLUE, min(1, a), glowc=EBLUE)
        label_chip(c, 'BEER + BREAD', W / 2, 400, 70, min(1, a), border=AMBER)

# ---------------- clay tablet ----------------
def tablet(c, cx, cy, w, h, T, marks, a=1.0):
    c.drawRRect(rr(cx - w / 2 + 12, cy - h / 2 + 16, w, h, 40), fill(0x000000, 0.4 * a))
    c.drawRRect(rr(cx - w / 2, cy - h / 2, w, h, 40), lin(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, [0xC7A27A, 0x9a7a55], a))
    c.drawRRect(rr(cx - w / 2, cy - h / 2, w, h, 40), stroke(0x5a4028, 4, a))
    # grid lines
    for k in (1, 2):
        c.drawLine(cx - w / 2 + 30, cy - h / 2 + k * h / 3, cx + w / 2 - 30, cy - h / 2 + k * h / 3, stroke(0x5a4028, 3, a * 0.6))
    ink = stroke(0x4a3018, 9, a)
    # cell marks: (cell index, kind, progress)
    for idx, kind, p in marks:
        if p <= 0: continue
        r_, col_ = divmod(idx, 2)
        x = cx - w / 2 + w * (0.27 + 0.46 * col_); y = cy - h / 2 + h * (r_ + 0.5) / 3
        al = a * clamp(p * 2)
        c.save(); c.translate(x, y); s = lerp(1.3, 1.0, eout(p)); c.scale(s, s)
        if kind == 'num':
            for j in range(3): c.drawCircle(-50 + j * 45, 0, 18, fill(0x4a3018, al))
            c.drawOval(skia.Rect.MakeXYWH(-60, 26, 30, 14), fill(0x4a3018, al))
        elif kind == 'jar':
            p2 = skia.Path(); p2.moveTo(-20, -60); p2.lineTo(20, -60); p2.quadTo(60, -20, 25, 50); p2.lineTo(0, 62); p2.lineTo(-25, 50); p2.quadTo(-60, -20, -20, -60)
            c.drawPath(p2, stroke(0x4a3018, 8, al)); c.drawLine(-38, -10, 38, -10, stroke(0x4a3018, 5, al))
        elif kind == 'head':
            c.drawCircle(-20, -15, 32, stroke(0x4a3018, 8, al)); c.drawLine(-50, 30, 10, 30, stroke(0x4a3018, 8, al))
            p3 = skia.Path(); p3.moveTo(20, -50); p3.quadTo(60, -10, 30, 25); c.drawPath(p3, stroke(0x4a3018, 8, al))
        elif kind == 'grain':
            c.drawLine(0, -60, 0, 60, stroke(0x4a3018, 7, al))
            for j in range(4):
                c.drawLine(0, -45 + j * 25, -26, -60 + j * 25, stroke(0x4a3018, 6, al)); c.drawLine(0, -45 + j * 25, 26, -60 + j * 25, stroke(0x4a3018, 6, al))
        c.restore()

def stylus(c, x, y, a=1.0):
    c.save(); c.translate(x, y); c.rotate(-35)
    c.drawRRect(rr(-10, -360, 20, 360, 6), fill(0xC8B070, a)); c.drawRRect(rr(-10, -360, 20, 360, 6), stroke(0x6a5520, 3, a))
    for k in range(5): c.drawLine(-10, -320 + k * 70, 10, -322 + k * 70, stroke(0x6a5520, 3, a))
    c.restore()

def sh_tablet(c, t, D, T, t_poetry, t_receipts, t_rations):
    c.save(); cam(c, 540, 820, 1.0 + 0.07 * t / D, 0, T)
    bg(c, 0x020a1e, 0x05122e)
    c.drawCircle(540, 820, 620, rad(540, 820, 620, [RBLUE, RBLUE], [0.25, 0]))
    m_times = [0.25, 0.65, 1.05, 1.45, 1.85, 2.25]
    kinds = ['num', 'jar', 'num', 'head', 'num', 'grain']
    marks = [(i, kinds[i], prog(t, m_times[i], m_times[i] + 0.2)) for i in range(6)]
    tablet(c, 540, 820, 640, 760, T, marks)
    # stylus taps the current cell
    cur = max([i for i in range(6) if t >= m_times[i] - 0.25] or [0])
    if t < m_times[-1] + 0.5:
        r_, col_ = divmod(cur, 2)
        x = 540 - 320 + 640 * (0.27 + 0.46 * col_); y = 820 - 380 + 760 * (r_ + 0.5) / 3
        tap = abs(math.sin((t - m_times[cur]) * 14)) * 30
        stylus(c, x + 40, y - tap, 1.0 - prog(t, m_times[-1] + 0.3, m_times[-1] + 0.5))
    c.restore()
    label_chip(c, 'MARKS IN WET CLAY', W / 2, 200, 52, prog(t, 0.1, 0.35) * (1 - prog(T, t_poetry - 0.2, t_poetry)))
    if T > t_poetry - 0.1:
        a = prog(T, t_poetry - 0.1, t_poetry + 0.2)
        label_chip(c, 'OLDEST WRITING', W / 2, 200, 56, a)
        label_chip(c, 'POETRY', W / 2 - 250, 1310, 48, a * (1 - 0.0), border=0x888888)
        marker_x(c, W / 2 - 250, 1295, 46, prog(T, t_poetry + 0.5, t_poetry + 0.8))
    stamp(c, 'RECEIPT', 540, 900, 110, t_receipts - 0.05, T, col=RED, rot=-10)
    if T > t_rations - 0.1:
        label_chip(c, 'BEER RATIONS', W / 2 + 200, 1310, 48, prog(T, t_rations - 0.1, t_rations + 0.2), border=AMBER)

# ---------------- recipe ----------------
def sh_recipe(c, t, D, T, t_grain, t_books):
    c.save(); cam(c, 540, 880, 1.0 + 0.05 * t / D, 0, T)
    bg(c)
    items = [(0.0, 'MUD'), (t_grain - (T - t), 'GRAIN'), (t_books - (T - t), 'RECORDS')]
    for k, (t0, nm) in enumerate(items):
        a = eback(prog(t, t0 - 0.05, t0 + 0.25))
        if a <= 0: continue
        x = 220 + k * 320; y = 840
        c.save(); c.translate(x, y); c.scale(a, a)
        c.drawCircle(0, 0, 130, glow(EBLUE, 30, 0.35)); c.drawCircle(0, 0, 125, fill(0x041030)); c.drawCircle(0, 0, 125, stroke(EBLUE, 6))
        if nm == 'MUD':
            brick(c, -80, -30, 160, 70, BRICK_DRY, 1.0, True, seed=2)
        elif nm == 'GRAIN':
            for j in range(-2, 3): barley(c, j * 22, 70, 120, 1.0, T, 1.0, seed=j)
        else:
            c.scale(0.24, 0.24); tablet(c, 0, 0, 640, 760, T, [(i, k_, 1) for i, k_ in enumerate(['num', 'jar', 'num', 'head', 'num', 'grain'])])
        c.restore()
        draw_text(c, nm, x, y + 200, 46, CHROME, min(1, a), outline=8, ocol=NAVY0)
        if k > 0: draw_text(c, '+', x - 160, y + 30, 90, EBLUE, min(1, a))
    c.restore()
    label_chip(c, 'HOW TO BUILD A CITY', W / 2, 360, 60, prog(t, 0.0, 0.25))

# ---------------- loop ----------------
def sh_loop(c, t, D, T, T_end, prev_draw):
    k = ss(prog(t, 0.1, D - 0.6))
    if k < 1: prev_draw(c)
    if k > 0:
        c.saveLayerAlpha(None, int(255 * k))
        c.save(); cam(c, 480, 1050, 1.12 + 0.06 * (1 - k), 0, T * (1 - k)); hook_scene(c, T, 0.0); c.restore()
        title(c, prog(t, D - 1.0, D - 0.4))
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
