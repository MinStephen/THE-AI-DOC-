"""Drawing helpers for the Stephdfilms #0001 render (skia-python)."""
import math, random, subprocess
import numpy as np
import skia

W, H, FPS = 1080, 1920, 30
PUNCH = 0.0

def font_file(q):
    return subprocess.check_output(['fc-match', '-f', '%{file}', q]).decode()

TF_BLACK = skia.Typeface.MakeFromFile(font_file('Inter:black'))
TF_BOLD = skia.Typeface.MakeFromFile(font_file('Inter:bold'))
TF_SERIF = skia.Typeface.MakeFromFile(font_file('DejaVu Serif:bold'))

# brand colours
NAVY0, NAVY1 = 0x000813, 0x001432
EBLUE, RBLUE, CHROME = 0x37CFFE, 0x1060FF, 0xF1F2F3
RED = 0xE0312B
SAND = 0xC9A66B
LIME = 0xD9CBB0   # limestone

def C(hexv, a=1.0):
    return skia.ColorSetARGB(int(max(0, min(1, a)) * 255), (hexv >> 16) & 255, (hexv >> 8) & 255, hexv & 255)

def mix(h1, h2, t):
    t = max(0, min(1, t))
    r = int(((h1 >> 16) & 255) * (1 - t) + ((h2 >> 16) & 255) * t)
    g = int(((h1 >> 8) & 255) * (1 - t) + ((h2 >> 8) & 255) * t)
    b = int((h1 & 255) * (1 - t) + (h2 & 255) * t)
    return (r << 16) | (g << 8) | b

def fill(hexv, a=1.0, **kw):
    return skia.Paint(Color=C(hexv, a), AntiAlias=True, **kw)

def stroke(hexv, w, a=1.0, cap=None, **kw):
    p = skia.Paint(Color=C(hexv, a), AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=w, **kw)
    p.setStrokeCap(cap or skia.Paint.kRound_Cap)
    p.setStrokeJoin(skia.Paint.kRound_Join)
    return p

def lin(x0, y0, x1, y1, cols, a=1.0, pos=None):
    sh = skia.GradientShader.MakeLinear([skia.Point(x0, y0), skia.Point(x1, y1)], [C(c, a) for c in cols], pos)
    return skia.Paint(Shader=sh, AntiAlias=True)

def rad(cx, cy, r, cols, alphas=None, pos=None):
    alphas = alphas or [1.0] * len(cols)
    sh = skia.GradientShader.MakeRadial(skia.Point(cx, cy), r, [C(c, a) for c, a in zip(cols, alphas)], pos)
    return skia.Paint(Shader=sh, AntiAlias=True)

def glow(hexv, sigma, a=1.0):
    p = fill(hexv, a)
    p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, sigma))
    return p

def glow_stroke(hexv, w, sigma, a=1.0):
    p = stroke(hexv, w, a)
    p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, sigma))
    return p

# ---------- easing ----------
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def prog(t, t0, t1): return clamp((t - t0) / max(1e-6, t1 - t0))
def ss(x): x = clamp(x); return x * x * (3 - 2 * x)
def eout(x): x = clamp(x); return 1 - (1 - x) ** 3
def ein(x): x = clamp(x); return x ** 3
def einout(x): x = clamp(x); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def eback(x, s=1.9):
    x = clamp(x) - 1
    return 1 + (s + 1) * x ** 3 + s * x ** 2
def lerp(a, b, t): return a + (b - a) * t

# ---------- handheld camera ----------
def shake(t, amp=1.0):
    dx = (5.0 * math.sin(2 * math.pi * 0.31 * t + 0.7) + 2.6 * math.sin(2 * math.pi * 0.83 * t + 2.1)
          + 1.1 * math.sin(2 * math.pi * 2.3 * t + 4.0))
    dy = (4.2 * math.sin(2 * math.pi * 0.27 * t + 1.9) + 2.2 * math.sin(2 * math.pi * 0.97 * t + 0.3)
          + 0.9 * math.sin(2 * math.pi * 2.9 * t + 1.0))
    r = 0.22 * math.sin(2 * math.pi * 0.19 * t + 0.5) + 0.09 * math.sin(2 * math.pi * 0.71 * t)
    return dx * amp, dy * amp, r * amp

def camera(c, cx, cy, z, rot=0.0, t=0.0, amp=1.0):
    dx, dy, r = shake(t, amp)
    c.translate(W / 2 + dx, H / 2 + dy)
    c.rotate(rot + r)
    c.scale(z, z)
    c.translate(-cx, -cy)

# ---------- text ----------
def text_w(s, size, tf=None):
    return skia.Font(tf or TF_BLACK, size).measureText(s)

def draw_text(c, s, x, y, size, col=CHROME, a=1.0, tf=None, align='c', outline=0, ocol=0x000000, oa=0.85, glowc=None, spacing=0):
    f = skia.Font(tf or TF_BLACK, size)
    w = f.measureText(s) + spacing * max(0, len(s) - 1)
    x0 = x - w / 2 if align == 'c' else (x - w if align == 'r' else x)
    def put(p):
        if spacing:
            xx = x0
            for ch in s:
                c.drawString(ch, xx, y, f, p); xx += f.measureText(ch) + spacing
        else:
            c.drawString(s, x0, y, f, p)
    if glowc is not None:
        put(glow(glowc, size * 0.18, a * 0.9))
    if outline:
        put(stroke(ocol, outline, a * oa))
    put(fill(col, a))
    return w

def label_chip(c, s, x, y, size=54, a=1.0, col=CHROME, border=EBLUE, bg=NAVY0, tf=None):
    """Rounded chip with text, centred at x, baseline-ish y."""
    if a <= 0: return
    w = text_w(s, size, tf) + size * 1.0
    h = size * 1.55
    r = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - w / 2, y - h * 0.72, w, h), h * 0.3, h * 0.3)
    c.drawRRect(r, glow(border, 18, a * 0.35))
    c.drawRRect(r, fill(bg, a * 0.78))
    c.drawRRect(r, stroke(border, 4, a))
    draw_text(c, s, x, y, size, col, a, tf)

# ---------- hand-drawn marker ----------
def marker_ellipse(c, cx, cy, rx, ry, p, seed=1, col=EBLUE, w=9, a=1.0):
    if p <= 0: return
    rnd = random.Random(seed)
    turns = 1.12
    n = 90
    ph0 = rnd.uniform(0, 6.28)
    pts = []
    jit = [rnd.uniform(-1, 1) for _ in range(6)]
    for i in range(int(n * p) + 1):
        u = i / n
        ang = ph0 + u * turns * 2 * math.pi
        k = 1 + 0.06 * math.sin(ang * 2 + jit[0]) + 0.04 * math.sin(ang * 3 + jit[1]) + 0.05 * u
        pts.append((cx + math.cos(ang) * rx * k, cy + math.sin(ang) * ry * k))
    if len(pts) < 2: return
    path = skia.Path(); path.moveTo(*pts[0])
    for q in pts[1:]: path.lineTo(*q)
    c.drawPath(path, glow_stroke(col, w * 1.8, 8, a * 0.5))
    c.drawPath(path, stroke(col, w, a))

def marker_line(c, pts, p, col=EBLUE, w=9, a=1.0, arrow=False, seed=3):
    if p <= 0: return
    rnd = random.Random(seed)
    path = skia.Path()
    # resample polyline by length
    seg = [(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
    L = [math.dist(a_, b_) for a_, b_ in seg]; tot = sum(L)
    want = tot * clamp(p)
    path.moveTo(*pts[0]); acc = 0; end = pts[0]
    for (a_, b_), l in zip(seg, L):
        if acc + l >= want:
            u = (want - acc) / max(l, 1e-6)
            end = (lerp(a_[0], b_[0], u), lerp(a_[1], b_[1], u)); path.lineTo(*end); break
        path.lineTo(*b_); acc += l; end = b_
    c.drawPath(path, glow_stroke(col, w * 1.8, 8, a * 0.5))
    c.drawPath(path, stroke(col, w, a))
    if arrow and p > 0.97:
        a_, b_ = pts[-2], pts[-1]
        ang = math.atan2(b_[1] - a_[1], b_[0] - a_[0])
        for s in (-1, 1):
            q = (b_[0] - 38 * math.cos(ang + s * 0.5), b_[1] - 38 * math.sin(ang + s * 0.5))
            c.drawLine(b_[0], b_[1], q[0], q[1], stroke(col, w, a))

def marker_x(c, cx, cy, s, p, col=RED, w=16, a=1.0):
    p1, p2 = prog(p, 0, .5), prog(p, .5, 1)
    if p1 > 0:
        c.drawLine(cx - s, cy - s * 0.9, lerp(cx - s, cx + s * 1.05, p1), lerp(cy - s * 0.9, cy + s, p1), stroke(col, w, a))
    if p2 > 0:
        c.drawLine(cx + s, cy - s, lerp(cx + s, cx - s * 0.95, p2), lerp(cy - s, cy + s * 0.92, p2), stroke(col, w, a))

def check_mark(c, cx, cy, s, p, col=EBLUE, w=14, a=1.0):
    pts = [(cx - s, cy), (cx - s * 0.3, cy + s * 0.7), (cx + s, cy - s * 0.8)]
    marker_line(c, pts, p, col, w, a)

# ---------- stamps ----------
def stamp(c, s, cx, cy, size, t_in, t, col=RED, rot=-12, a=1.0):
    p = prog(t, t_in, t_in + 0.22)
    if p <= 0: return
    sc = lerp(2.6, 1.0, eout(p)) if p < 1 else 1.0
    c.save(); c.translate(cx, cy); c.rotate(rot); c.scale(sc, sc)
    al = a * clamp(p * 2)
    w = text_w(s, size, TF_BLACK) + size * 0.8; h = size * 1.35
    r = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), 14, 14)
    c.drawRRect(r, stroke(col, 12, al))
    r2 = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32), 8, 8)
    c.drawRRect(r2, stroke(col, 4, al))
    draw_text(c, s, 0, size * 0.36, size, col, al)
    # ink speckle (rough stamp texture)
    rnd = random.Random(hash(s) & 0xffff)
    for _ in range(40):
        x = rnd.uniform(-w / 2, w / 2); y = rnd.uniform(-h / 2, h / 2)
        c.drawCircle(x, y, rnd.uniform(2, 7), fill(0x1a0a08, al * 0.35))
    c.restore()

# ---------- background ----------
_rs = random.Random(7)
STARS = [(_rs.uniform(-400, W + 400), _rs.uniform(-300, H * 0.75), _rs.uniform(0.8, 2.8), _rs.uniform(0, 6.28)) for _ in range(260)]

def night_sky(c, t, top=NAVY0, bot=NAVY1, horizon=1250, glowc=RBLUE, stars=True, ga=0.45):
    c.drawRect(skia.Rect.MakeXYWH(-800, -800, W + 1600, H + 1600), lin(0, -200, 0, horizon + 300, [top, bot, mix(bot, glowc, 0.35)]))
    c.drawCircle(W / 2, horizon + 80, 900, rad(W / 2, horizon + 80, 900, [glowc, glowc], [ga, 0]))
    if stars:
        for x, y, r, ph in STARS:
            if y < horizon:
                tw = 0.55 + 0.45 * math.sin(t * 2.2 + ph)
                c.drawCircle(x, y, r, fill(CHROME, 0.75 * tw))

def ground(c, y0=1300, col1=0x0a1a3a, col2=0x020814, t=0.0):
    path = skia.Path(); path.moveTo(-900, y0 + 40)
    for i in range(0, 13):
        x = -900 + i * 240
        path.quadTo(x + 120, y0 - 18 * math.sin(i * 1.3), x + 240, y0 + 22 * math.sin(i * 0.7 + 1))
    path.lineTo(W + 900, H + 900); path.lineTo(-900, H + 900); path.close()
    c.drawPath(path, lin(0, y0 - 40, 0, y0 + 700, [col1, col2]))

# ---------- pyramid ----------
def pyramid(c, cx, by, w, h, front=0.16, xray=0.0, scan_y=None, t=0.0, lit=0x6f86b8, dark=0x1b2a52, rows=26, casing=True, a=1.0):
    ax, ay = cx + w * 0.02, by - h
    fx = cx + w * front
    L = (cx - w / 2, by); R = (cx + w / 2, by); F = (fx, by + h * 0.07)
    left = skia.Path(); left.moveTo(ax, ay); left.lineTo(*L); left.lineTo(*F); left.close()
    right = skia.Path(); right.moveTo(ax, ay); right.lineTo(*F); right.lineTo(*R); right.close()
    whole = skia.Path(); whole.moveTo(ax, ay); whole.lineTo(*L); whole.lineTo(*F); whole.lineTo(*R); whole.close()

    def solid():
        c.drawPath(left, lin(ax, ay, L[0], by, [mix(lit, CHROME, 0.25), lit], a))
        c.drawPath(right, lin(ax, ay, R[0], by, [dark, mix(dark, NAVY0, 0.4)], a))
        # block courses
        for i in range(1, rows):
            u = i / rows
            yl = lerp(ay, by, u)
            xl = lerp(ax, L[0], u); xf = lerp(ax, F[0], u); yf = lerp(ay, F[1], u); xr = lerp(ax, R[0], u)
            c.drawLine(xl, yl, xf, yf, stroke(0x2a3760, 1.6, 0.55 * a))
            c.drawLine(xf, yf, xr, yl, stroke(0x0a1230, 1.6, 0.55 * a))
            # vertical joints on lit face
            n = max(2, int(i * 0.9))
            for j in range(n):
                v = (j + (0.5 if i % 2 else 0)) / n
                x1 = lerp(xl, xf, v); y1 = lerp(yl, yf, v)
                x0 = lerp(lerp(ax, L[0], (i - 1) / rows), lerp(ax, F[0], (i - 1) / rows), v)
                y0 = lerp(lerp(ay, by, (i - 1) / rows), lerp(ay, F[1], (i - 1) / rows), v)
                c.drawLine(x0, y0, x1, y1, stroke(0x2a3760, 1.2, 0.35 * a))
        c.drawLine(ax, ay, *F, stroke(mix(lit, CHROME, 0.6), 2.4, 0.8 * a))

    def xr():
        c.drawPath(whole, fill(0x02112e, 0.82 * a))
        # inner core blocks wireframe
        for i in range(1, rows):
            u = i / rows
            yl = lerp(ay, by, u); xl = lerp(ax, L[0], u) + 18 * u; xrr = lerp(ax, R[0], u) - 18 * u
            c.drawLine(xl, yl, xrr, yl, stroke(EBLUE, 1.6, 0.55 * a))
            n = max(1, int(i * 1.3))
            yprev = lerp(ay, by, (i - 1) / rows)
            for j in range(n + 1):
                v = (j + (0.5 if i % 2 else 0)) / (n + 1)
                x = lerp(xl, xrr, v)
                c.drawLine(x, yprev, x, yl, stroke(EBLUE, 1.1, 0.35 * a))
        # glowing casing outline
        c.drawPath(whole, glow_stroke(CHROME, 14, 10, 0.55 * a))
        c.drawPath(whole, stroke(CHROME, 5, 0.95 * a))
        c.drawLine(ax, ay, *F, stroke(EBLUE, 2, 0.5 * a))

    if scan_y is None:
        if xray < 1: solid()
        if xray > 0:
            c.saveLayerAlpha(None, int(255 * xray)); xr(); c.restore()
    else:
        # above scan line: x-ray, below: solid
        c.save(); c.clipRect(skia.Rect.MakeLTRB(-2000, scan_y, 4000, 5000)); solid(); c.restore()
        c.save(); c.clipRect(skia.Rect.MakeLTRB(-2000, -2000, 4000, scan_y)); xr(); c.restore()
    return dict(apex=(ax, ay), L=L, R=R, F=F, path=whole)

def scan_line(c, y, x0=-400, x1=W + 400, a=1.0):
    c.drawRect(skia.Rect.MakeLTRB(x0, y - 90, x1, y), skia.Paint(Shader=skia.GradientShader.MakeLinear(
        [skia.Point(0, y - 90), skia.Point(0, y)], [C(EBLUE, 0), C(EBLUE, 0.35 * a)]), AntiAlias=True))
    c.drawLine(x0, y, x1, y, glow_stroke(EBLUE, 18, 14, a))
    c.drawLine(x0, y, x1, y, stroke(0xE8FBFF, 4, a))

# ---------- people ----------
def person(c, x, y, s=1.0, phase=0.0, col=0x0b1430, pose='pull', a=1.0, kilt=None, lean=0.0):
    """Simple silhouette figure standing at foot (x,y). height ~ 170*s."""
    sw = 13 * s
    p = stroke(col, sw, a)
    hip = (x + lean * 30 * s, y - 80 * s)
    sh_ = (x + lean * 70 * s, y - 135 * s)
    head = (sh_[0] + lean * 12 * s, sh_[1] - 26 * s)
    st = math.sin(phase)
    # legs
    c.drawLine(*hip, x - 18 * s + st * 22 * s, y, p)
    c.drawLine(*hip, x + 18 * s - st * 22 * s, y, p)
    c.drawLine(*hip, *sh_, stroke(col, sw * 1.35, a))
    if kilt is not None:
        k = skia.Path(); k.moveTo(hip[0] - 15 * s, hip[1] - 6 * s); k.lineTo(hip[0] + 17 * s, hip[1] - 6 * s)
        k.lineTo(hip[0] + 24 * s, hip[1] + 30 * s); k.lineTo(hip[0] - 22 * s, hip[1] + 30 * s); k.close()
        c.drawPath(k, fill(kilt, a))
    c.drawCircle(*head, 17 * s, fill(col, a))
    if pose == 'pull':
        hx, hy = sh_[0] - 60 * s, sh_[1] + 18 * s + st * 4 * s
        c.drawLine(*sh_, hx, hy, p)
        return (hx, hy)
    elif pose == 'pour':
        hx, hy = sh_[0] + 52 * s, sh_[1] + 8 * s
        c.drawLine(*sh_, hx, hy, p)
        return (hx, hy)
    elif pose == 'stand':
        c.drawLine(*sh_, sh_[0] - 20 * s, hip[1] + 5 * s, p); c.drawLine(*sh_, sh_[0] + 20 * s, hip[1] + 5 * s, p)
        return sh_
    elif pose == 'row':
        ang = phase
        hx, hy = sh_[0] + math.cos(ang) * 45 * s, sh_[1] + 30 * s + math.sin(ang) * 10 * s
        c.drawLine(*sh_, hx, hy, p)
        return (hx, hy)
    elif pose == 'offer':
        hx, hy = sh_[0] + 55 * s, sh_[1] + 25 * s
        c.drawLine(*sh_, hx, hy, p)
        return (hx, hy)
    return sh_

def block3d(c, x, y, w, h, d=0.35, top=0xE6DCC4, front=0xC9B998, side=0x9C8C6E, a=1.0, edge=None):
    """Box with front face at (x, y) top-left, w x h, depth offset up-right."""
    dx, dy = w * d, -h * d * 0.6
    fr = skia.Rect.MakeXYWH(x, y, w, h)
    tp = skia.Path(); tp.moveTo(x, y); tp.lineTo(x + dx, y + dy); tp.lineTo(x + w + dx, y + dy); tp.lineTo(x + w, y); tp.close()
    sd = skia.Path(); sd.moveTo(x + w, y); sd.lineTo(x + w + dx, y + dy); sd.lineTo(x + w + dx, y + h + dy); sd.lineTo(x + w, y + h); sd.close()
    c.drawPath(sd, fill(side, a)); c.drawPath(tp, fill(top, a)); c.drawRect(fr, fill(front, a))
    if edge is not None:
        for pth in (tp, sd): c.drawPath(pth, stroke(edge, 2, a * 0.6))
        c.drawRect(fr, stroke(edge, 2, a * 0.6))

def sledge(c, x, y, w, a=1.0, col=0x6b4a2a):
    # runners curved up at the front (left)
    p = skia.Path(); p.moveTo(x + w, y); p.lineTo(x + 40, y); p.quadTo(x - 10, y, x - 20, y - 40)
    c.drawPath(p, stroke(col, 16, a))
    for i in range(5):
        xx = x + 40 + i * (w - 60) / 4
        c.drawLine(xx, y - 6, xx, y - 26, stroke(mix(col, 0x000000, 0.2), 12, a))
    c.drawLine(x + 20, y - 28, x + w, y - 28, stroke(col, 12, a))

def rope(c, pts, a=1.0, col=0xB89A6A, w=6):
    path = skia.Path(); path.moveTo(*pts[0])
    for q in pts[1:]: path.lineTo(*q)
    c.drawPath(path, stroke(col, w, a))

# ---------- post ----------
def make_grain(n=8, seed=3, size=540):
    rng = np.random.default_rng(seed)
    imgs = []
    for _ in range(n):
        g = rng.normal(128, 38, (size, size)).clip(0, 255).astype(np.uint8)
        arr = np.dstack([g, g, g, np.full_like(g, 255)])
        imgs.append(skia.Image.fromarray(arr, colorType=skia.kRGBA_8888_ColorType))
    return imgs

SEPIA = [0.393, 0.769, 0.189, 0, 0,
         0.349, 0.686, 0.168, 0, 0,
         0.272, 0.534, 0.131, 0, 0,
         0, 0, 0, 1, 0]

def sepia_matrix(k):
    I = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]
    return [lerp(i, s, k) for i, s in zip(I, SEPIA)]
