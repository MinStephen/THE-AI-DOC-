"""Collect reusable photos from the Wikipedia articles about each dish (the files live on Wikimedia Commons).
usage: python3 -I fetch_wiki.py <outdir> key=Article[|Article...] ...
writes <outdir>/<key>.json (candidate list, same fields as the Openverse fetcher) and <outdir>/<key>/cm_NN.jpg previews"""
import json, os, re, sys, time
import requests

UA = 'NonGMOCookbookLayout/1.0 (offline print layout; python-requests)'
S = requests.Session(); S.headers['User-Agent'] = UA
WP = 'https://en.wikipedia.org'
OUT = sys.argv[1]
OK_LIC = re.compile(r'^(cc[- ]by(-sa)?[- ]?[\d.]*|cc0|public domain)', re.I)


def get(url, **kw):
    for i in range(4):
        r = S.get(url, timeout=60, **kw)
        if r.status_code != 429:
            return r
        time.sleep(15 * (i + 1))
    return r


def thumb(url, w=330):
    m = re.match(r'https://upload\.wikimedia\.org/wikipedia/commons/(\w)/(\w\w)/([^?]+)', url)
    a, b, name = m.groups()
    return f'https://upload.wikimedia.org/wikipedia/commons/thumb/{a}/{b}/{name}/{w}px-{name}'


def clean(html):
    return re.sub(r'<[^>]+>', '', html or '').strip()


for arg in sys.argv[2:]:
    key, arts = arg.split('=', 1)
    os.makedirs(os.path.join(OUT, key), exist_ok=True)
    jf = os.path.join(OUT, key + '.json')
    data = json.load(open(jf)) if os.path.exists(jf) else []
    seen = {d['id'] for d in data}
    titles = []
    for art in arts.split('|'):
        r = get(f'{WP}/api/rest_v1/page/media-list/{art.replace(" ", "_")}')
        if r.status_code != 200:
            print(key, art, r.status_code); continue
        titles += [it['title'] for it in r.json().get('items', []) if it.get('type') == 'image' and it['title'] not in titles]
        time.sleep(1)
    titles = [t for t in titles if t not in seen and re.search(r'\.(jpe?g|png)$', t, re.I)]
    for i in range(0, len(titles), 40):
        r = get(f'{WP}/w/api.php', params={'action': 'query', 'format': 'json', 'titles': '|'.join(titles[i:i + 40]), 'prop': 'imageinfo',
                                           'iiprop': 'url|size|extmetadata|mime', 'iiextmetadatafilter': 'LicenseShortName|Artist|LicenseUrl'})
        for p in r.json().get('query', {}).get('pages', {}).values():
            ii = (p.get('imageinfo') or [{}])[0]
            md = ii.get('extmetadata', {})
            lic = clean(md.get('LicenseShortName', {}).get('value'))
            if not OK_LIC.match(lic) or min(ii.get('width', 0), ii.get('height', 0)) < 500 or 'upload.wikimedia.org/wikipedia/commons/' not in ii.get('url', ''):
                continue
            url = ii['url'].split('?')[0]
            m = re.match(r'cc[- ]by(-sa)?[- ]?([\d.]*)', lic, re.I)
            data.append({'id': p['title'], 'title': p['title'][5:].rsplit('.', 1)[0], 'creator': clean(md.get('Artist', {}).get('value'))[:80],
                         'creator_url': None, 'license': ('by-sa' if m.group(1) else 'by') if m else ('cc0' if 'cc0' in lic.lower() else 'pdm'),
                         'license_version': (m.group(2) or None) if m else None, 'license_url': md.get('LicenseUrl', {}).get('value'),
                         'source': 'wikimedia', 'foreign_landing_url': ii.get('descriptionurl'), 'url': url,
                         'thumbnail': thumb(url), 'width': ii.get('width'), 'height': ii.get('height')})
        time.sleep(1)
    for i, d in enumerate(data):
        fn = os.path.join(OUT, key, f'cm_{i:02d}.jpg')
        if os.path.exists(fn):
            continue
        r = get(d['thumbnail'])
        if r.status_code == 200 and r.content[:3] in (b'\xff\xd8\xff', b'\x89PN'):
            open(fn, 'wb').write(r.content)
        else:
            print(key, i, r.status_code)
        time.sleep(.8)
    json.dump(data, open(jf, 'w'), indent=1, ensure_ascii=False)
    print(key, len(data), 'candidates', flush=True)
