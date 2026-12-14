"""Re-file, download and measure the chosen Freesound CC0 sounds.
Usage: python3 -I fs_get.py fs_cands.json outdir manifest.json
"""
import json, os, re, subprocess, sys, time

UA = 'ClaudeCodeEditTest/0.1 (https://claude.ai/code; single file download) curl/8.5'
cands, outdir, mf = sys.argv[1], sys.argv[2], sys.argv[3]
d = json.load(open(cands))

DROP = {'Car Crash'}
MOVE = {  # title -> new category
  'Rewind': 'tape', 'Mouse click sounds': 'mouse', 'Data Reveal Sound': 'reveal',
  'iPhone Camera Capture.wav': 'shutter', 'Glitch': 'glitch', 'punch.wav': 'hit',
  'UI Cute Select Major 6th': 'ui', 'Menu Selection Click': 'ui',
  'Videogame Menu BUTTON CLICK': 'ui', 'hint.wav': 'ui', 'Button Tick': 'click',
  'Sick Dance Bass.wav': 'subdrop', 'sub bass 4 secondsssss.wav': 'subdrop',
  'Hard_Subby_Kick.mp3': 'hit', 'bad explosion': 'explosion', 'Explosion': 'explosion',
  'Correct.mp3': 'success', 'correct': 'success', 'Electricity Sound': 'glitch',
  'Champagne Cork': 'pop', 'Money Bag': 'cash', 'coin object': 'coin',
  'Powerup/success.wav': 'success', 'Short Success Sound Glockens': 'success',
}

def slug(s):
    s = re.sub(r'\.(wav|aif|aiff|mp3|flac)$', '', s, flags=re.I)
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:32]

def probe(p):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af',
                        'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', r)
    pk = re.findall(r'Peak:\s+(-?[\d.inf]+) dBFS', r)
    return (float(i[-1]) if i else None), (pk[-1] if pk else None)

out = []
for cat, v in d.items():
    for x in v['items']:
        if x['title'] in DROP: continue
        c = MOVE.get(x['title'], cat)
        name = '%s_%s_%d.mp3' % (c, slug(x['title']), x['id'])
        p = os.path.join(outdir, name)
        if not os.path.exists(p):
            subprocess.run(['curl', '-s', '-f', '-m', '60', '-A', UA, '-o', p, x['preview']], check=True)
            time.sleep(0.4)
        lufs, peak = probe(p)
        out.append(dict(file=name, category=c, title=x['title'], author=x['user'],
                        duration=round(x['duration'], 2), downloads=x['downloads'],
                        license='CC0 1.0', source='https://freesound.org/people/%s/sounds/%d/' % (x['user'], x['id']),
                        lufs=lufs, peak=peak))
out.sort(key=lambda e: (e['category'], -e['downloads']))
json.dump(out, open(mf, 'w'), indent=1)
print(len(out), 'sounds;', len({e['category'] for e in out}), 'categories')
