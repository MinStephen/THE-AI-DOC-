#!/usr/bin/env python3
"""Prints the real Giftarious Empire logo and artwork onto real photos (free Pexels photos).
Ink is multiplied into the surface so the fabric, paper and light of the photo show through.
Run from photo-mockups/:  python3 src/composite.py"""
import os, cv2, numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = lambda *a: os.path.join(ROOT, *a)
OUT = P('out'); os.makedirs(OUT, exist_ok=True)
HEX = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
RASP, BUTTER, BERRY, CREAM = HEX('#A3122B'), HEX('#F3E2A6'), HEX('#4A0614'), HEX('#FFFAEB')

# logo ink: how much "ink" each pixel of the real logo carries (0 = paper, 1 = full colour)
_l = np.asarray(Image.open(P('../../assets/logo-raspberry.png')).convert('RGBA')).astype(float) / 255
INK = np.clip((0.95 - _l[..., 1]) / 0.88, 0, 1) * _l[..., 3]


def load(fid):
    return np.asarray(Image.open(P('photos', f'{fid}.jpg')).convert('RGB')).astype(float) / 255


def save(img, name):
    Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype('uint8')).save(os.path.join(OUT, name + '.jpg'), quality=95, subsampling=0)
    print('mockup', name, img.shape[1], 'x', img.shape[0])


def logo_alpha(width, angle=0, cylinder=0.0, blur=0.7):
    h = int(INK.shape[0] * width / INK.shape[1])
    a = cv2.resize(INK, (width, h), interpolation=cv2.INTER_AREA)
    if cylinder:  # wrap around a round object: squeeze towards the edges
        R = width / 2 / np.sin(cylinder)
        xs = np.arange(width) - width / 2
        src = R * np.arcsin(np.clip(xs * np.sin(cylinder) / (width / 2), -1, 1)) * (width / 2) / (R * cylinder) + width / 2
        mx = np.tile(src.astype(np.float32), (h, 1)); my = np.tile(np.arange(h, dtype=np.float32)[:, None], (1, width))
        a = cv2.remap(a.astype(np.float32), mx, my, cv2.INTER_LINEAR)
    if angle:
        M = cv2.getRotationMatrix2D((width / 2, h / 2), angle, 1)
        a = cv2.warpAffine(a.astype(np.float32), M, (width, h))
    return cv2.GaussianBlur(a.astype(np.float32), (0, 0), blur)


def place(img, a, cx, cy, color, mode='multiply', strength=.96):
    h, w = a.shape; x0, y0 = int(cx - w / 2), int(cy - h / 2)
    reg = img[y0:y0 + h, x0:x0 + w]; a3 = (a * strength)[..., None]
    if mode == 'multiply':          # dark ink on a light surface
        reg[:] = reg * (1 - a3 + a3 * color)
    else:                           # light ink on a dark surface: keep the fabric's texture
        lum = reg.mean(2, keepdims=True); tex = np.clip(lum / max(lum.mean(), 1e-3), .55, 1.35)
        reg[:] = reg * (1 - a3) + a3 * np.clip(color * (.78 + .22 * tex), 0, 1)
    return img


def warp(img, design_png, quad, mode='multiply', mask=None, keep_alpha=False):
    d = np.asarray(Image.open(P('designs', design_png)).convert('RGBA')).astype(np.float32) / 255
    h, w = d.shape[:2]
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32(quad))
    H, W = img.shape[:2]
    dw = cv2.warpPerspective(d, M, (W, H), flags=cv2.INTER_AREA if w > 1500 else cv2.INTER_LINEAR)
    rgb, al = dw[..., :3], dw[..., 3:4]
    if mask is not None: al = al * mask[..., None]
    if mode == 'multiply':          # printed paper: take the surface's light and shadows
        lum = img.mean(2, keepdims=True); inside = al[..., 0] > .5
        ref = np.percentile(lum[inside], 92) if inside.any() else 1
        shade = np.clip(lum / ref, 0, 1.04)
        img = img * (1 - al) + al * rgb * shade
    else:                           # a lit screen
        img = img * (1 - al) + al * rgb
    return img


def bright_mask(img, quad, grow=0):
    m = np.zeros(img.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(quad)], 1)
    hsv = cv2.cvtColor((img * 255).astype('uint8'), cv2.COLOR_RGB2HSV)
    white = ((hsv[..., 2] > 190) & (hsv[..., 1] < 45)).astype(np.uint8)
    m = m & cv2.morphologyEx(white, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.2)


# 1. delivery van: decal on the cargo panel
im = load(27959932)
place(im, logo_alpha(600), 1585, 520, RASP)
t = np.asarray(Image.open(P('designs', 'van_text.png')).convert('RGBA')).astype(float) / 255
t = cv2.resize(t, (760, 163), interpolation=cv2.INTER_AREA); x0, y0 = 1585 - 380, 800
reg = im[y0:y0 + 163, x0:x0 + 760]; a3 = t[..., 3:4] * .96
reg[:] = reg * (1 - a3 + a3 * t[..., :3])
save(im, '01-delivery-van')

# 2. tote bag
im = load(6786907); place(im, logo_alpha(860, angle=1.5), 790, 2470, RASP); save(im, '02-tote-bag')
# 3. cap front panel
im = load(9558763); place(im, logo_alpha(420, cylinder=.55), 1090, 1150, RASP, strength=.93); save(im, '03-cap')
# 4. t-shirt chest print
im = load(9558752); place(im, logo_alpha(640, angle=-2), 1190, 1960, RASP, strength=.92); save(im, '04-t-shirt')
# 5. paper coffee cup
im = load(7792287); place(im, logo_alpha(600, cylinder=.9), 1135, 1930, RASP); save(im, '05-coffee-cup')
# 6. cake box with flowers
im = load(35871147); place(im, logo_alpha(470), 1240, 2045, RASP, strength=.93); save(im, '06-cake-box')
# 7. baker's apron: cream ink on denim
im = load(6694321); place(im, logo_alpha(560), 925, 1210, CREAM, mode='light', strength=.9); save(im, '07-apron')
# 8. paper shopping bags
im = load(12024975)
place(im, logo_alpha(390), 820, 1080, RASP); place(im, logo_alpha(470), 1548, 930, RASP); save(im, '08-paper-bags')

# 9. business cards: front (cream) and back (raspberry)
im = load(5706018)
c1 = [[577, 765], [917, 513], [1310, 1048], [968, 1302]]
c2 = [[1005, 463], [1347, 212], [1736, 743], [1392, 995]]
im = warp(im, 'card_front.png', c1, mask=bright_mask(im, c1)); im = warp(im, 'card_back.png', c2, mask=bright_mask(load(5706018), c2))
save(im, '09-business-cards')

# 10. street billboard
im = load(8655746); im = warp(im, 'billboard.png', [[805, 600], [1880, 618], [1906, 2265], [806, 2263]]); save(im, '10-billboard')
# 11. bus-shelter poster
im = load(40952519); im = warp(im, 'shelter.png', [[968, 708], [1970, 739], [1952, 2291], [974, 2386]]); save(im, '11-bus-shelter')
# 12. cafe easel board
im = load(37440972); q = [[481, 1326], [982, 1313], [1002, 2010], [491, 2020]]
im = warp(im, 'easel.png', q, mask=bright_mask(im, q)); save(im, '12-easel-board')
# 13. shop-front wall sign
im = load(12883028); im = warp(im, 'banner.png', [[343, 457], [2049, 454], [2050, 1180], [344, 1182]]); save(im, '13-wall-sign')
# 14. the live website on a phone
im = load(6373210); q = [[940, 265], [1311, 231], [1356, 1053], [997, 1100]]
im = warp(im, 'site-phone.png', q, mode='screen', mask=bright_mask(im, q)); save(im, '14-phone-website')
