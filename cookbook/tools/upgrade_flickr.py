"""Replace Flickr dish photos with a larger size of the same photo, for sharper print.
usage: python3 -I upgrade_flickr.py <photos_dir> <work_dir>
Reads credits.json, opens each Flickr photo page, takes the largest size up to about 2048 px (k, then h, 3k, o),
and saves it over the current file only when it is wider. The photo (and so its credit) does not change.
Originals larger than 2400 px are scaled down to 2400 px so the PDF stays a sensible size."""
import io, json, os, re, sys, time
import requests
from PIL import Image, ImageOps

OUT, WORK = sys.argv[1], sys.argv[2]
UA = 'NonGMOCookbookLayout/1.0 (offline print layout; python-requests)'
S = requests.Session(); S.headers['User-Agent'] = UA
ORDER = ('k', 'h', '3k', 'o', '4k', '5k', '6k')
MAX = 2400
os.makedirs(WORK, exist_ok=True)
credits = json.load(open(os.path.join(OUT, 'credits.json')))

for key, c in sorted(credits.items()):
    if c.get('source') != 'flickr':
        continue
    fn = os.path.join(OUT, key + '.jpg')
    if not os.path.exists(fn):
        continue
    w0 = Image.open(fn).width
    page = c['foreign_landing_url']
    try:
        html = S.get(page, timeout=60).text
    except requests.RequestException as e:
        print(key, 'page failed', str(e)[:60]); continue
    m = re.search(r'/photos/[^/]+/(\d+)', page)
    pid = m.group(1) if m else ''
    urls = {}
    for u, sz in re.findall(r'"url":"((?:\\/|/){2}live\.staticflickr\.com(?:\\/|/)[^"]*?' + pid + r'_[0-9a-f]+_([a-z0-9]{1,2})\.jpg)"', html):
        urls.setdefault(sz, 'https:' + u.replace('\\/', '/'))
    pick = next((urls[s] for s in ORDER if s in urls), None)
    if not pick:
        print(key, 'no larger size listed (' + ','.join(sorted(urls)) + ')'); continue
    r = S.get(pick, timeout=120)
    if r.status_code != 200 or r.content[:3] != b'\xff\xd8\xff':
        print(key, 'download', r.status_code); continue
    im = Image.open(io.BytesIO(r.content))
    im.load()
    if im.width <= w0:
        print(key, 'not larger', im.size); continue
    open(os.path.join(WORK, key + '_orig.jpg'), 'wb').write(r.content)
    im = ImageOps.exif_transpose(im).convert('RGB')   # bake in camera rotation, as Flickr's own resized copies do
    if max(im.size) > MAX:
        k = MAX / max(im.size)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    os.replace(fn, os.path.join(WORK, key + '_old.jpg'))
    im.save(fn, quality=93, subsampling=0, optimize=True)
    print(key, w0, '->', im.size, flush=True)
    time.sleep(1.5)
