"""Prepare round-2 photos for the film: team head-and-shoulders crops, and scene photos (Lanczos + mild sharpening only:
faithful to the original, no AI detail added to faces)."""
from PIL import Image, ImageFilter, ImageEnhance
R1, R2, OUT = 'corrections/round1/', 'corrections/round2/', 'public/img/'
def save(im, name, size=None):
    if size: im = im.resize(size, Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2))
    im.convert('RGB').save(OUT + name, quality=94); print(name, im.size)
# team (crop boxes: x0, y0, side) — order on screen: Patrick, Ele, Mary-Magdalene, Peace, Faith
TEAM = [('t1', R1 + 'team_patrick_abua.jpg', (474, 790, 520)), ('t2', R1 + 'team_ele_bassey.jpg', (150, 40, 640)),
        ('t3', R1 + 'team_mary_magdalene_isika.jpg', (120, 150, 640)), ('t4', R1 + 'team_peace_archibong.jpg', (240, 190, 380)),
        ('t5', 'research/faith_original.jpg', (460, 70, 360))]
for n, f, (x, y, s) in TEAM:
    im = Image.open(f).convert('RGB').crop((x, y, x + s, y + s))
    if n == 't5': im = ImageEnhance.Brightness(im).enhance(1.05)
    save(im, n + '.jpg', (480, 480))
# scene photos keep their own names (p02..p18 = round2 file numbers)
import glob, os
for f in sorted(glob.glob(R2 + '[0-9][0-9]_*.jpg')):
    k = os.path.basename(f)[:2]
    if k in ('00', '01'): continue
    save(Image.open(f).convert('RGB'), f'p{k}.jpg')
# round 4 (q01..q10 = round4 file numbers); q04s is the session polaroid, cropped close on the speaker
R4 = 'corrections/round4/'
for k in ('01', '02', '06', '07', '10'):
    f = glob.glob(R4 + k + '_*.jpg')[0]; save(Image.open(f).convert('RGB'), f'q{k}.jpg')
save(Image.open(glob.glob(R4 + '04_*.jpg')[0]).convert('RGB').crop((600, 90, 1180, 531)), 'q04s.jpg')
