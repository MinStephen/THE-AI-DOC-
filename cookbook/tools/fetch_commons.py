"""Search Wikimedia Commons (or list a Commons category) for dish photos with a reusable licence, and save small preview thumbnails.
usage: python3 -I fetch_commons.py [--previews=N] [--min=PX] <outdir> key=query|Category:Name[|...] ...
--previews: download previews only for the N largest candidates of each dish (Wikimedia throttles image requests)
--min: skip candidates whose shorter side is under PX (default 600)
writes <outdir>/<key>.json (candidate list, same fields as the Openverse fetcher) and <outdir>/<key>/cm_NN.jpg"""
import json, os, re, sys, time
import requests

UA = 'NonGMOCookbookLayout/1.0 (offline print layout; python-requests)'
S = requests.Session(); S.headers['User-Agent'] = UA
API = 'https://commons.wikimedia.org/w/api.php'
OPT = {a[2:].split('=')[0]: int(a.split('=')[1]) for a in sys.argv[1:] if a.startswith('--')}
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OUT = ARGS[0]
MIN = OPT.get('min', 600)
OK_LIC = re.compile(r'^(cc[- ]by(-sa)?[- ]?[\d.]*|cc0|public domain|pd)', re.I)


def search(q, n=30):
    """q is a search phrase, or 'Category:Name' to list the files in that Commons category"""
    if q.startswith('Category:'):
        gen = {'generator': 'categorymembers', 'gcmtitle': q, 'gcmtype': 'file', 'gcmlimit': 60}
    else:
        gen = {'generator': 'search', 'gsrsearch': f'{q} filetype:bitmap', 'gsrnamespace': 6, 'gsrlimit': n}
    for i in range(4):
        r = S.get(API, params=dict(gen, action='query', format='json', prop='imageinfo', iiprop='url|size|extmetadata|mime',
                                   iiurlwidth=330, iiextmetadatafilter='LicenseShortName|Artist|LicenseUrl'), timeout=60)
        if r.status_code != 429:
            break
        time.sleep(20 * (i + 1))
    r.raise_for_status()
    pages = r.json().get('query', {}).get('pages', {})
    return sorted(pages.values(), key=lambda p: p.get('index', 0))


def thumb(url, w=330):
    """standard-size thumbnail on upload.wikimedia.org (the API now points thumbnails at another host)"""
    a, b, name = re.match(r'https://upload\.wikimedia\.org/wikipedia/commons/(\w)/(\w\w)/([^?]+)', url).groups()
    return f'https://upload.wikimedia.org/wikipedia/commons/thumb/{a}/{b}/{name}/{w}px-{name}'


def clean(html):
    return re.sub(r'<[^>]+>', '', html or '').strip()


for arg in ARGS[1:]:
    key, qs = arg.split('=', 1)
    os.makedirs(os.path.join(OUT, key), exist_ok=True)
    jf = os.path.join(OUT, key + '.json')
    data = json.load(open(jf)) if os.path.exists(jf) else []
    seen = {d['id'] for d in data}
    for q in qs.split('|'):
        try:
            found = search(q)
        except requests.RequestException as e:
            print(key, q, 'failed:', e); continue
        for p in found:
            ii = (p.get('imageinfo') or [{}])[0]
            md = ii.get('extmetadata', {})
            lic = clean(md.get('LicenseShortName', {}).get('value'))
            if p['title'] in seen or not OK_LIC.match(lic) or ii.get('mime') not in ('image/jpeg', 'image/png'):
                continue
            if min(ii.get('width', 0), ii.get('height', 0)) < MIN or 'upload.wikimedia.org/wikipedia/commons/' not in ii.get('url', ''):
                continue
            seen.add(p['title'])
            m = re.match(r'cc[- ]by(-sa)?[- ]?([\d.]*)', lic, re.I)
            data.append({'id': p['title'], 'title': p['title'][5:].rsplit('.', 1)[0], 'creator': clean(md.get('Artist', {}).get('value'))[:80],
                         'creator_url': None, 'license': ('by-sa' if m.group(1) else 'by') if m else ('cc0' if 'cc0' in lic.lower() else 'pdm'),
                         'license_version': (m.group(2) or None) if m else None, 'license_url': md.get('LicenseUrl', {}).get('value'),
                         'source': 'wikimedia', 'foreign_landing_url': ii.get('descriptionurl'), 'url': ii['url'].split('?')[0],
                         'thumbnail': thumb(ii['url'].split('?')[0]), 'width': ii.get('width'), 'height': ii.get('height'), 'q': q})
        time.sleep(3)
    json.dump(data, open(jf, 'w'), indent=1, ensure_ascii=False)
    order = sorted(range(len(data)), key=lambda i: -(data[i]['width'] or 0) * (data[i]['height'] or 0))[:OPT.get('previews', 999)]
    for i in sorted(order):
        d = data[i]
        fn = os.path.join(OUT, key, f'cm_{i:02d}.jpg')
        if os.path.exists(fn) or not d.get('thumbnail'):
            continue
        r = None
        for k in range(4):
            try:
                r = S.get(d['thumbnail'], timeout=60)
            except requests.RequestException as e:
                print(key, i, 'failed:', str(e)[:120]); break
            if r.status_code != 429:
                break
            time.sleep(20 * (k + 1))
        if r is not None and r.status_code == 200 and r.content[:3] in (b'\xff\xd8\xff', b'\x89PN'):
            open(fn, 'wb').write(r.content)
        elif r is not None:
            print(key, i, r.status_code)
        time.sleep(.7)
    json.dump(data, open(jf, 'w'), indent=1, ensure_ascii=False)
    print(key, len(data), 'candidates', flush=True)
