"""Scrape Freesound search pages (CC0 only, most downloaded first) and list candidates.
Usage: python3 -I fs_scrape.py out.json
"""
import json, re, subprocess, sys, html, time, urllib.parse

UA = 'ClaudeCodeEditTest/0.1 (https://claude.ai/code; single file download) curl/8.5'

# (category, query, max duration s, how many to keep)
CATS = [
  ('whoosh',      'whoosh',               2.5, 6),
  ('swoosh',      'swoosh transition',    3,   4),
  ('swipe',       'swipe',                1.5, 3),
  ('riser',       'riser',                12,  5),
  ('reverse',     'reverse cymbal',       6,   3),
  ('impact',      'cinematic impact',     8,   5),
  ('boom',        'boom',                 6,   4),
  ('braam',       'braam',                10,  3),
  ('subdrop',     'sub drop',             6,   3),
  ('hit',         'punch',                1.5, 3),
  ('pop',         'pop',                  1,   4),
  ('click',       'click',                0.6, 4),
  ('mouse',       'mouse click',          1,   2),
  ('typing',      'keyboard typing',      8,   3),
  ('ding',        'ding',                 3,   4),
  ('notification','notification',         3,   4),
  ('success',     'success',              4,   3),
  ('error',       'error',                2,   3),
  ('shutter',     'camera shutter',       2,   3),
  ('glitch',      'glitch',               3,   4),
  ('scratch',     'record scratch',       3,   3),
  ('cash',        'cash register',        3,   2),
  ('coin',        'coin',                 2,   3),
  ('beep',        'censor beep',          2,   2),
  ('tick',        'clock tick',           6,   2),
  ('heartbeat',   'heartbeat',            8,   2),
  ('sparkle',     'magic sparkle',        4,   3),
  ('applause',    'applause',             10,  2),
  ('crowd',       'crowd cheer',          10,  2),
  ('laugh',       'crowd laugh',          8,   2),
  ('paper',       'page turn',            2,   2),
  ('vibrate',     'phone vibrate',        3,   2),
  ('drumroll',    'drum roll',            8,   2),
  ('tada',        'tada',                 4,   2),
  ('wrong',       'wrong buzzer',         3,   2),
  ('thud',        'thud',                 2,   2),
  ('static',      'tv static',            4,   2),
  ('tape',        'tape stop',            3,   2),
]

ATTR = re.compile(r'data-([a-z0-9-]+)="([^"]*)"')

def fetch(q, maxdur, page=1):
    f = 'license:"Creative Commons 0" duration:[0.05 TO %s]' % maxdur
    url = 'https://freesound.org/search/?' + urllib.parse.urlencode(
        {'q': q, 'f': f, 's': 'Downloads (most first)', 'page': page})
    return subprocess.run(['curl', '-s', '-m', '30', '-A', UA, url], capture_output=True, text=True).stdout

def parse(h):
    out = []
    for m in re.finditer(r'<div\s+class="bw-player"(.*?)tabindex', h, re.S):
        a = dict(ATTR.findall(m.group(1)))
        if 'sound-id' not in a: continue
        out.append({
          'id': int(a['sound-id']), 'user': a.get('username'),
          'title': html.unescape(a.get('title', '')),
          'duration': float(a.get('duration', 0)),
          'downloads': int(a.get('num-downloads', 0) or 0),
          'preview': a.get('mp3', '').replace('-lq.mp3', '-hq.mp3'),
        })
    return out

res = {}
seen = set()
for cat, q, maxdur, keep in CATS:
    items = [x for x in parse(fetch(q, maxdur)) if x['id'] not in seen]
    items = items[:keep]
    for x in items: seen.add(x['id'])
    res[cat] = {'query': q, 'items': items}
    print(cat, len(items), [(x['title'][:28], x['downloads']) for x in items], flush=True)
    time.sleep(1.5)
json.dump(res, open(sys.argv[1], 'w'), indent=1)
