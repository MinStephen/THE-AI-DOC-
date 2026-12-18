"""Collect CC/PD photo candidates per dish from Wikipedia article images (Commons-hosted),
then download 330px thumbnails for contact sheets.  Slow on purpose (Wikimedia rate limits).
usage: python3 fetch_candidates.py <outdir>"""
import json, os, re, sys, time
import requests
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dishes import DISHES

UA = 'NonGMOCookbookLayout/1.0 (offline print layout; python-requests)'
API = 'https://en.wikipedia.org/w/api.php'
OUT = sys.argv[1]
S = requests.Session(); S.headers['User-Agent'] = UA
BAD = re.compile(r'(logo|icon|symbol|flag|map|svg|commons-|wiki|edit-clear|question_book|ambox|padlock|shackle|portal|stub|crystal|nuvola|disambig|locator|coat_of_arms|text-x|folder|sound|audio|speaker|\.gif$|\.tif|\.webm|\.ogg|\.ogv|\.pdf|\.djvu)', re.I)
OKLIC = re.compile(r'^(cc[- ]by(-sa)?( \d\.\d)?|cc0|public domain|pd|cc-zero|cc by(-sa)? \d\.\d)', re.I)

def api(params, tries=6):
    params = dict(params, format='json', maxlag=5)
    for k in range(tries):
        try:
            r = S.get(API, params=params, timeout=40)
            if r.text.startswith('{'):
                d = r.json()
                if 'error' in d and d['error'].get('code') == 'maxlag':
                    time.sleep(8); continue
                return d
            print('  non-json', r.status_code, r.text[:80].replace('\n', ' '), flush=True)
        except Exception as e:
            print('  err', e, flush=True)
        time.sleep(15 * (k + 1))
    return None

def fix(u):
    # the API hands out thumb.wikimedia.org links (blocked here); the same path works on upload.wikimedia.org
    u = u.split('?')[0]
    return u.replace('https://thumb.wikimedia.org/', 'https://upload.wikimedia.org/')

def article_images(title):
    d = api({'action': 'query', 'titles': title, 'prop': 'images', 'imlimit': 100, 'redirects': 1})
    time.sleep(2.5)
    if not d: return []
    out = []
    for p in d['query']['pages'].values():
        for i in p.get('images', []):
            t = i['title']
            if not BAD.search(t): out.append(t)
    return out

def info(titles):
    res = {}
    for k in range(0, len(titles), 40):
        chunk = titles[k:k + 40]
        d = api({'action': 'query', 'titles': '|'.join(chunk), 'prop': 'imageinfo', 'iiprop': 'url|size|mime|extmetadata',
                 'iiurlwidth': 330, 'iiextmetadatafilter': 'LicenseShortName|Artist|ObjectName|LicenseUrl|Credit|ImageDescription'})
        time.sleep(2.5)
        if not d: continue
        for p in d['query']['pages'].values():
            ii = (p.get('imageinfo') or [None])[0]
            if not ii: continue
            m = ii.get('extmetadata', {})
            lic = (m.get('LicenseShortName', {}).get('value') or '').strip()
            res[p['title']] = dict(title=p['title'], w=ii['width'], h=ii['height'], mime=ii['mime'], url=ii['url'],
                                   thumb=ii.get('thumburl'), page=ii.get('descriptionurl'), license=lic,
                                   license_url=re.sub('<[^>]+>', '', m.get('LicenseUrl', {}).get('value') or ''),
                                   artist=re.sub('<[^>]+>', '', m.get('Artist', {}).get('value') or '').strip(),
                                   name=re.sub('<[^>]+>', '', m.get('ObjectName', {}).get('value') or '').strip())
    return res

os.makedirs(OUT, exist_ok=True)
for key, spec in DISHES.items():
    jf = os.path.join(OUT, key + '.json')
    if os.path.exists(jf): continue
    titles = []
    for a in spec['articles']:
        for t in article_images(a):
            if t not in titles: titles.append(t)
    meta = info(titles) if titles else {}
    cands = [m for m in meta.values() if OKLIC.search(m['license']) and m['mime'] in ('image/jpeg', 'image/png')
             and min(m['w'], m['h']) >= 600]
    d = os.path.join(OUT, key); os.makedirs(d, exist_ok=True)
    for i, c in enumerate(cands):
        fn = os.path.join(d, f'{i:02d}.jpg'); c['local'] = fn
        if c['thumb']: c['thumb'] = fix(c['thumb'])
        if os.path.exists(fn) or not c['thumb']: continue
        for k in range(4):
            try:
                r = S.get(c['thumb'], timeout=40)
                if r.status_code == 200: open(fn, 'wb').write(r.content); break
                print('  thumb', r.status_code, flush=True)
            except Exception as e: print('  thumb err', e, flush=True)
            time.sleep(10 * (k + 1))
        time.sleep(1.2)
    json.dump(cands, open(jf, 'w'), indent=1)
    print(f'{key}: {len(titles)} files, {len(cands)} usable', flush=True)
print('DONE', flush=True)
