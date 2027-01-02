"""Small PSD compositor: swaps smart-object art, recolours fills, keeps every light/shadow layer."""
import numpy as np, cv2, io
from PIL import Image
from psd_tools import PSDImage
from scipy.interpolate import LinearNDInterpolator

def B(mode, b, s):
    e = 1e-6
    if mode == 'NORMAL' or mode == 'PASS_THROUGH': return s
    if mode == 'MULTIPLY': return b * s
    if mode == 'SCREEN': return 1 - (1 - b) * (1 - s)
    if mode == 'LINEAR_BURN': return np.clip(b + s - 1, 0, 1)
    if mode == 'LINEAR_DODGE': return np.clip(b + s, 0, 1)
    if mode == 'COLOR_BURN': return np.where(b >= 1 - e, 1, np.where(s <= e, 0, 1 - np.minimum(1, (1 - b) / np.maximum(s, e))))
    if mode == 'COLOR_DODGE': return np.where(b <= e, 0, np.where(s >= 1 - e, 1, np.minimum(1, b / np.maximum(1 - s, e))))
    if mode == 'LIGHTEN': return np.maximum(b, s)
    if mode == 'DARKEN': return np.minimum(b, s)
    if mode == 'OVERLAY': return np.where(b <= .5, 2 * b * s, 1 - 2 * (1 - b) * (1 - s))
    if mode == 'HARD_LIGHT': return np.where(s <= .5, 2 * b * s, 1 - 2 * (1 - b) * (1 - s))
    if mode == 'SOFT_LIGHT':
        d = np.where(b <= .25, ((16 * b - 12) * b + 4) * b, np.sqrt(np.maximum(b, 0)))
        return np.where(s <= .5, b - (1 - 2 * s) * b * (1 - b), b + (2 * s - 1) * (d - b))
    if mode == 'LINEAR_LIGHT': return np.clip(b + 2 * s - 1, 0, 1)
    if mode in ('LUMINOSITY', 'COLOR', 'HUE', 'SATURATION'):
        w = np.array([.3, .59, .11], np.float32)
        lb, ls = (b * w).sum(-1, keepdims=True), (s * w).sum(-1, keepdims=True)
        return np.clip(b + ls - lb, 0, 1) if mode == 'LUMINOSITY' else np.clip(s + lb - ls, 0, 1)
    print('  !! blend', mode); return s

def num(v): return float(getattr(v, 'value', v))

def unwarp_map(so, W, H, step=4, grow=1):
    """inverse map (dest pixel -> art u,v) at 1/step size, for quad + bezier/quilt warps"""
    box = np.array(so.transform_box, float).reshape(4, 2)
    if grow != 1: box = box.mean(0) + (box - box.mean(0)) * grow
    wp = so.warp; style = wp[b'warpStyle'].enum if wp else b'warpNone'
    g = np.linspace(-.06, 1.06, 57); U, V = np.meshgrid(g, g)
    if style == b'warpCustom':
        bd = wp[b'bounds']; T, L, Bt, R = (num(bd[k]) for k in (b'Top ', b'Left', b'Btom', b'Rght'))
        mp = wp[b'customEnvelopeWarp'][b'meshPoints']
        vals = lambda o: np.array([num(x) for x in (o.values if not callable(getattr(o, 'values', None)) and hasattr(o, 'values') else list(o))])
        hx, hy = vals(mp[b'Hrzn']), vals(mp[b'Vrtc'])
        nu, nv = int(num(wp[b'uOrder'])), int(num(wp[b'vOrder']))
        if len(hx) != 16: raise ValueError('quilt %d' % len(hx))
        PX, PY = hx.reshape(4, 4), hy.reshape(4, 4)
        be = lambda t: np.stack([(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3], -1)
        bu, bv = be(U), be(V)
        X = np.einsum('ijk,ijl,kl->ij', bv, bu, PX); Y = np.einsum('ijk,ijl,kl->ij', bv, bu, PY)
    else:
        L, T, R, Bt = 0, 0, 1, 1; X, Y = U, V
    if style == b'warpCustom' and abs(X.mean() - (L + R) / 2) > .25 * (R - L):
        P = np.stack([X, Y], -1).reshape(-1, 2).astype(np.float64)   # mesh already stored in picture coordinates
        M = None
    else: M = cv2.getPerspectiveTransform(np.float32([[L, T], [R, T], [R, Bt], [L, Bt]]), np.float32(box))
    if M is not None: P = cv2.perspectiveTransform(np.stack([X, Y], -1).reshape(-1, 1, 2).astype(np.float64), M.astype(np.float64)).reshape(-1, 2)
    gx, gy = np.meshgrid(np.arange(0, W + step, step), np.arange(0, H + step, step))
    f = LinearNDInterpolator(P, np.stack([U.ravel(), V.ravel()], -1), fill_value=-9)
    uv = f(np.stack([gx, gy], -1).reshape(-1, 2)).reshape(*gx.shape, 2).astype(np.float32)
    return uv, step

def warp_art(art, so, W, H, grow=1):
    uv, st = unwarp_map(so, W, H, grow=grow)
    h, w = art.shape[:2]
    mx, my = np.meshgrid(np.arange(W, dtype=np.float32) / st, np.arange(H, dtype=np.float32) / st)
    big = cv2.remap(uv, mx, my, cv2.INTER_LINEAR)
    box = np.array(so.transform_box, float).reshape(4, 2)
    dw = max(np.hypot(*(box[1] - box[0])), np.hypot(*(box[2] - box[3]))); k = w / max(dw, 1)
    if k > 1.25:
        art = cv2.resize(art, None, fx=1.1 / k, fy=1.1 / k, interpolation=cv2.INTER_AREA); h, w = art.shape[:2]
    pm = art.copy(); pm[..., :3] *= pm[..., 3:]
    o = cv2.remap(pm, big[..., 0] * w - .5, big[..., 1] * h - .5, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    o = np.clip(o, 0, 1); a = o[..., 3:]
    return np.where(a > 1e-4, o[..., :3] / np.maximum(a, 1e-4), 0), a

class Comp:
    def __init__(s, path, art=None, fill=None, hide=(), show=(), log=False, opacity=None, tone=None, grow=None):
        s.p = PSDImage.open(path); s.W, s.H = s.p.size; s.art = art or {}; s.fill = fill or {}; s.hide = set(hide); s.show = set(show); s.log = log; s.op = opacity or {}; s.seen = {}; s.tone = tone or {}; s.grow = grow or 1
    def name(s, n, x):
        ids = s.seen.setdefault(n, [])
        if id(x._record) not in ids: ids.append(id(x._record))
        k = ids.index(id(x._record)); return n if k == 0 else f'{n}#{k + 1}'
    def full(s, img, bb, ch):
        o = np.zeros((s.H, s.W, ch), np.float32); l, t, r, b = bb
        l2, t2, r2, b2 = max(l, 0), max(t, 0), min(r, s.W), min(b, s.H)
        if r2 > l2 and b2 > t2: o[t2:b2, l2:r2] = img[t2 - t:b2 - t, l2 - l:r2 - l]
        return o
    def mask(s, x):
        a = 1.
        if x.has_mask() and x.mask and not getattr(x.mask, 'disabled', False):
            m = x.mask; bg = m.background_color / 255.; im = m.topil()
            o = np.full((s.H, s.W, 1), bg, np.float32)
            if im is not None:
                k = np.asarray(im.convert('L'), np.float32)[..., None] / 255.; l, t = m.left, m.top
                l2, t2, r2, b2 = max(l, 0), max(t, 0), min(m.right, s.W), min(m.bottom, s.H)
                if r2 > l2 and b2 > t2: o[t2:b2, l2:r2] = k[t2 - t:b2 - t, l2 - l:r2 - l]
            a = o
        return a
    def key(s, x, path):
        for k in (path, x.name):
            if k in s.fill or k in s.art: return k
        return None
    def layer(s, x, path):
        """-> colour, alpha on full canvas"""
        if x.kind == 'solidcolorfill':
            k = path if path in s.fill else x.name
            if k in s.fill: c = np.array([int(s.fill[k][i:i + 2], 16) for i in (1, 3, 5)]) / 255.
            else:
                d = x.data if hasattr(x, 'data') else None
                c = None
                try: cc = d.data[b'Clr ']; c = np.array([num(cc[q]) for q in (b'Rd  ', b'Grn ', b'Bl  ')]) / 255.
                except Exception:
                    im = x.topil(); c = np.asarray(im.convert('RGB').resize((1, 1))).reshape(3) / 255. if im else np.ones(3)
            vm = 1.
            return np.broadcast_to(c.astype(np.float32), (s.H, s.W, 3)), np.ones((s.H, s.W, 1), np.float32) * s.mask(x) * vm
        if x.kind == 'shape':
            b = x.bbox; n = np.zeros((s.H, s.W), np.uint8); im = x.topil()
            if im is None: return None, None
        if x.kind == 'smartobject':
            k = next((q for q in (path, x.smart_object.filename, x.name) if q in s.art), None)
            if k in s.art:
                c, a = warp_art(s.art[k], x.smart_object, s.W, s.H, s.grow); return c, a * s.mask(x)
        im = x.topil()
        if im is None and x.kind == 'smartobject': im = x.composite()
        if im is None: return None, None
        im = np.asarray(im.convert('RGBA'), np.float32) / 255.
        o = s.full(im, x.bbox, 4); k = path if path in s.fill else x.name
        c = o[..., :3]
        if k in s.fill: c = np.broadcast_to(np.float32([int(s.fill[k][i:i + 2], 16) / 255. for i in (1, 3, 5)]), c.shape)
        t = s.tone.get(path, s.tone.get(x.name))
        if t: c = t(c).astype(np.float32)
        return c, o[..., 3:] * s.mask(x)
    def curves(s, x, b):
        try:
            d = x.data if hasattr(x, 'data') else None; out = b.copy()
            for ex in d.extra if getattr(d, 'extra', None) else []:
                pts = np.array(ex.points, float)
                from scipy.interpolate import PchipInterpolator
                f = PchipInterpolator(pts[:, 1] / 255., pts[:, 0] / 255., extrapolate=True); lut = np.clip(f(np.linspace(pts[0, 1], pts[-1, 1], 1024) / 255.), 0, 1)
                fn = lambda v: np.interp(v, np.linspace(pts[0, 1], pts[-1, 1], 1024) / 255., lut)
                if ex.channel_id == 0: out = fn(out).astype(np.float32)
                else: out[..., ex.channel_id - 1] = fn(out[..., ex.channel_id - 1])
            return out
        except Exception as e: print('  !! curves', e); return b
    def levels(s, x, b):
        try:
            r = list(x.data)[0]; i0, i1, o0, o1, g = r.input_floor / 255, r.input_ceiling / 255, r.output_floor / 255, r.output_ceiling / 255, r.gamma / 100
            return (np.clip((b - i0) / max(i1 - i0, 1e-4), 0, 1) ** (1 / g) * (o1 - o0) + o0).astype(np.float32)
        except Exception as e: print('  !! levels', e); return b
    def shadows(s, x, C, A, la):
        for e in (x.effects or []):
            if type(e).__name__ != 'DropShadow' or not e.enabled: continue
            an, ds, sz, sp = np.deg2rad(float(e.angle)), float(e.distance), float(e.size), float(e.choke)
            sh = np.roll(la, (int(round(np.sin(an) * ds)), int(round(-np.cos(an) * ds))), (0, 1))[..., 0].copy()
            if sz > 0: sh = cv2.GaussianBlur(sh, (0, 0), sz / 2.2)
            sh = np.clip(sh / max(1 - sp / 100, .05), 0, 1)[..., None] * float(e.opacity) / 100
            cc = e.color; col = np.float32([num(v) / 255. for v in cc.values()][:3]) if hasattr(cc, 'values') else np.zeros(3, np.float32)
            m = getattr(e, 'blend_mode', b'Mltp'); md = {b'Mltp': 'MULTIPLY', b'Nrml': 'NORMAL', b'linearBurn': 'LINEAR_BURN'}.get(getattr(m, 'enum', m), 'MULTIPLY')
            C[:] = C * (1 - sh) + B(md, C, np.broadcast_to(col, C.shape)) * sh; A[:] = A + sh * (1 - A)
    def over(s, C, A, c, a, mode):
        """blend c,a on C,A in place (premult-free, general alpha)"""
        ao = a + A * (1 - a); mixc = (1 - A) * c + A * B(mode, C, c)
        C[:] = np.where(ao > 1e-6, (a * mixc + (1 - a) * A * C) / np.maximum(ao, 1e-6), 0); A[:] = ao
    def run(s, layers, C, A, pre=''):
        L = list(layers); i = 0
        while i < len(L):
            x = L[i]; clips = []; j = i + 1
            while j < len(L) and L[j].clipping: clips.append(L[j]); j += 1
            i = j; path = s.name(pre + x.name, x); vis = (x.visible or path in s.show) and path not in s.hide and x.name not in s.hide
            if not vis: continue
            mode = x.blend_mode.name; op = s.op.get(path, x.opacity / 255.)
            fo = 1.
            try: fo = x.fill_opacity / 255.
            except Exception: pass
            if not clips and path not in s.op: op *= fo
            if x.is_group():
                if mode == 'PASS_THROUGH' and not clips and not x.effects:
                    m = s.mask(x)
                    if op >= .999 and not isinstance(m, np.ndarray): s.run(x, C, A, path + '/')
                    else:
                        C2, A2 = C.copy(), A.copy(); s.run(x, C2, A2, path + '/'); w = m * op; C[:] = C * (1 - w) + C2 * w; A[:] = A * (1 - w) + A2 * w
                    continue
                c, a = np.zeros_like(C), np.zeros_like(A); s.run(x, c, a, path + '/'); a = a * s.mask(x)
            elif x.kind in ('curves', 'levels', 'huesaturation', 'brightnesscontrast', 'exposure', 'vibrance', 'colorbalance', 'blackandwhite', 'selectivecolor', 'photofilter', 'channelmixer', 'gradientmap', 'invert'):
                if x.kind in ('curves', 'levels'): w = s.mask(x) * op; r = getattr(s, x.kind)(x, C); C[:] = C * (1 - w) + r * w
                else: print('  !! skip adjustment', x.kind, path)
                continue
            else:
                c, a = s.layer(x, path)
                if c is None: print('  -- empty', path, x.kind); continue
            if clips:
                c = np.array(c, np.float32); one = np.ones_like(A)
                for y in clips:
                    yp = s.name(pre + y.name, y)
                    if not y.visible and yp not in s.show or yp in s.hide or y.name in s.hide: continue
                    if y.kind in ('curves', 'levels'): w = s.mask(y) * y.opacity / 255.; r = getattr(s, y.kind)(y, c); c = c * (1 - w) + r * w; continue
                    if y.is_group(): yc, ya = np.zeros_like(C), np.zeros_like(A); s.run(y, yc, ya, yp + '/')
                    else: yc, ya = s.layer(y, yp)
                    if yc is None: continue
                    s.over(c, one, yc, ya * s.op.get(yp, y.opacity / 255. * (y.fill_opacity if y.fill_opacity is not None else 255) / 255.), y.blend_mode.name)
            s.shadows(x, C, A, np.array(a, np.float32))
            s.over(C, A, c, a * op, mode)
    def go(s):
        C = np.ones((s.H, s.W, 3), np.float32); A = np.ones((s.H, s.W, 1), np.float32); s.run(s.p, C, A)
        return Image.fromarray((np.clip(C, 0, 1) * 255 + .5).astype(np.uint8))

def load(path): return np.asarray(Image.open(path).convert('RGBA'), np.float32) / 255.
def embedded(path, uid=None):
    """every smart object's own art, for checking the warp"""
    out = {}
    for x in PSDImage.open(path).descendants():
        if x.kind == 'smartobject': out[x.smart_object.unique_id] = x
    return out
