"""Openverse search (commercial + modification licences only) per dish, then contact-sheet thumbnails.
Flickr & other hosts come through Openverse's own thumbnail proxy; Wikimedia files through upload.wikimedia.org thumbs.
usage: python3 fetch_openverse.py <outdir> [key ...]"""
import json, os, re, sys, time, urllib.parse
import requests
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dishes import DISHES

UA = 'NonGMOCookbookLayout/1.0 (offline print layout; python-requests)'
OUT = sys.argv[1]; ONLY = sys.argv[2:]
S = requests.Session(); S.headers['User-Agent'] = UA
API = 'https://api.openverse.org/v1/images/'

def wm_thumb(url, w=330):
    m = re.match(r'https://upload\.wikimedia\.org/wikipedia/commons/(\w)/(\w\w)/([^?]+)', url)
    if not m: return None
    a, b, name = m.groups()
    t = f'https://upload.wikimedia.org/wikipedia/commons/thumb/{a}/{b}/{name}/{w}px-{name}'
    return t + ('.jpg' if name.lower().endswith(('.tif', '.tiff')) else '')

def get(url, tries=4, pause=8, **kw):
    for k in range(tries):
        try:
            r = S.get(url, timeout=60, **kw)
            if r.status_code == 200: return r
            print('   ', r.status_code, url[:90], flush=True)
            if r.status_code in (404, 424, 400): return None
        except Exception as e:
            print('    err', str(e)[:120], flush=True)
        time.sleep(pause * (k + 1))
    return None

os.makedirs(OUT, exist_ok=True)
for key, spec in DISHES.items():
    if ONLY and key not in ONLY: continue
    jf = os.path.join(OUT, key + '.json')
    if os.path.exists(jf):
        data = json.load(open(jf))
    else:
        qs = spec.get('qs') or [spec['q']]
        data = []
        for q in qs:
            r = get(API + '?' + urllib.parse.urlencode({'q': q, 'license_type': 'commercial,modification', 'page_size': 20, 'mature': 'false'}))
            if r is None: continue
            avail = r.headers.get('x-ratelimit-available-anon_sustained')
            res = r.json().get('results', [])
            print(f'{key}: "{q}" -> {len(res)} results (quota left {avail})', flush=True)
            for x in res:
                if any(x['id'] == y['id'] for y in data): continue
                data.append({k: x.get(k) for k in ('id', 'title', 'creator', 'creator_url', 'license', 'license_version', 'license_url',
                                                    'source', 'provider', 'foreign_landing_url', 'url', 'thumbnail', 'width', 'height', 'attribution')})
            if avail is not None and int(avail) < 3:
                print('quota nearly gone, stopping', flush=True); json.dump(data, open(jf, 'w'), indent=1); sys.exit(0)
            time.sleep(1.5)
        json.dump(data, open(jf, 'w'), indent=1)
    # top up: if few non-Wikimedia candidates, search again excluding Wikimedia (its image host rate-limits this network)
    aug = os.path.join(OUT, key + '.aug')
    if sum(x['source'] != 'wikimedia' for x in data) < 8 and not os.path.exists(aug):
        for q in (spec.get('qs') or [spec['q']])[:4]:
            r = get(API + '?' + urllib.parse.urlencode({'q': q, 'license_type': 'commercial,modification', 'page_size': 20, 'mature': 'false', 'excluded_source': 'wikimedia'}))
            if r is None: continue
            avail = r.headers.get('x-ratelimit-available-anon_sustained')
            res = r.json().get('results', [])
            new = [x for x in res if not any(x['id'] == y['id'] for y in data)]
            print(f'{key}: +"{q}" (no wikimedia) -> {len(res)} results, {len(new)} new (quota left {avail})', flush=True)
            for x in new:
                data.append({k: x.get(k) for k in ('id', 'title', 'creator', 'creator_url', 'license', 'license_version', 'license_url',
                                                    'source', 'provider', 'foreign_landing_url', 'url', 'thumbnail', 'width', 'height', 'attribution')})
            json.dump(data, open(jf, 'w'), indent=1)
            if avail is not None and int(avail) < 3:
                print('quota nearly gone, stopping', flush=True); sys.exit(0)
            time.sleep(1.5)
        open(aug, 'w').write('1')
    d = os.path.join(OUT, key); os.makedirs(d, exist_ok=True)
    for i, x in enumerate(data):
        fn = os.path.join(d, f'ov_{i:02d}.jpg')
        if os.path.exists(fn): continue
        if x['source'] == 'wikimedia':
            u = wm_thumb(x['url']); 
            if not u: continue
            r = get(u, tries=1); time.sleep(4)  # Wikimedia rate-limits this network: one polite try, a later run retries
        else:
            r = get(x['thumbnail'], pause=4); time.sleep(0.3)
        if r is not None and r.content[:3] in (b'\xff\xd8\xff', b'\x89PN', b'GIF', b'RIF'):
            open(fn, 'wb').write(r.content)
    print(f'  {key}: thumbs {len([f for f in os.listdir(d) if f.startswith("ov_")])}/{len(data)}', flush=True)
print('DONE', flush=True)
