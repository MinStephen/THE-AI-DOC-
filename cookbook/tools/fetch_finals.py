"""Download the chosen photo for each dish at full size and record its credit.
usage: python3 -I fetch_finals.py <candidate dir> <picks.json> <photos_dir>   (adds to <photos_dir>/credits.json)
picks.json maps a dish key to its index in <candidate dir>/<key>.json (picks.json: Openverse, picks_commons.json: Commons)"""
import json, os, re, sys, time
import requests
OV, PICKS, OUT = sys.argv[1:4]
UA = 'NonGMOCookbookLayout/1.0 (offline print layout; python-requests)'
S = requests.Session(); S.headers['User-Agent'] = UA
picks = json.load(open(PICKS))
cf = os.path.join(OUT, 'credits.json')
credits = json.load(open(cf)) if os.path.exists(cf) else {}

def wm_thumb(url, w):
    m = re.match(r'https://upload\.wikimedia\.org/wikipedia/commons/(\w)/(\w\w)/([^?]+)', url)
    if not m: return None
    a, b, name = m.groups()
    return f'https://upload.wikimedia.org/wikipedia/commons/thumb/{a}/{b}/{name}/{w}px-{name}' + ('.jpg' if name.lower().endswith(('.tif', '.tiff')) else '')

for key, idx in picks.items():
    fn = os.path.join(OUT, key + '.jpg')
    x = json.load(open(os.path.join(OV, key + '.json')))[idx]
    if not (os.path.exists(fn) and credits.get(key, {}).get('id') == x['id']):
        if x['source'] == 'wikimedia':
            w0 = x.get('width') or 99999
            # Wikimedia serves only its standard thumbnail widths to tools (originals answer 429), so take the
            # largest standard width below the original, and the original itself only as a last resort
            urls = [wm_thumb(x['url'], w) for w in (1920, 1280, 960, 500) if w < w0] + [x['url']]
        else:
            urls = [f'https://api.openverse.org/v1/images/{x["id"]}/thumb/?full_size=true', x['thumbnail']]
        ok = False
        for u in urls:
            if not u: continue
            for k in range(3):
                try:
                    r = S.get(u, timeout=90)
                except Exception as e:
                    print(key, 'err', str(e)[:80]); r = None; break
                if r.status_code != 429:
                    break
                time.sleep(20 * (k + 1))
            if r is None:
                continue
            if r.status_code == 200 and r.content[:3] in (b'\xff\xd8\xff', b'\x89PN', b'RIF', b'GIF'):
                open(fn, 'wb').write(r.content); ok = True; break
            print(key, r.status_code, u[:80]); time.sleep(3)
        if not ok:
            print(key, 'FAILED'); continue
        time.sleep(1)
    credits[key] = {k: x.get(k) for k in ('id', 'title', 'creator', 'creator_url', 'license', 'license_version', 'license_url', 'source', 'foreign_landing_url')}
    print(key, 'ok', os.path.getsize(fn))
json.dump(credits, open(cf, 'w'), indent=1, ensure_ascii=False)
