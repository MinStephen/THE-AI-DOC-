import json, re, subprocess, sys, html, time, urllib.parse
UA = 'ClaudeCodeEditTest/0.1 (https://claude.ai/code; single file download) curl/8.5'
ATTR = re.compile(r'data-([a-z0-9-]+)="([^"]*)"')
LIC = re.compile(r'title="(Creative Commons 0|Attribution(?: [^"]*)?|Attribution NonCommercial[^"]*)"')
Q = sys.argv[2:]
def fetch(q, lic, mn, mx):
    f = 'license:"%s" duration:[%s TO %s] tag:music' % (lic, mn, mx)
    url = 'https://freesound.org/search/?' + urllib.parse.urlencode({'q': q, 'f': f, 's': 'Downloads (most first)'})
    return subprocess.run(['curl', '-s', '-m', '30', '-A', UA, url], capture_output=True, text=True).stdout
res = []
for q in Q:
    for lic in ('Creative Commons 0', 'Attribution'):
        h = fetch(q, lic, 20, 400)
        for m in re.finditer(r'<div\s+class="bw-player"(.*?)tabindex', h, re.S):
            a = dict(ATTR.findall(m.group(1)))
            res.append(dict(q=q, lic=lic, id=int(a['sound-id']), user=a['username'], title=html.unescape(a['title']),
                            duration=round(float(a['duration']), 1), downloads=int(a.get('num-downloads') or 0),
                            preview=a['mp3'].replace('-lq.mp3', '-hq.mp3')))
        time.sleep(1.2)
json.dump(res, open(sys.argv[1], 'w'), indent=1)
for r in res: print(r['q'][:10], r['lic'][:4], r['id'], r['duration'], r['downloads'], r['user'], '|', r['title'][:50])
