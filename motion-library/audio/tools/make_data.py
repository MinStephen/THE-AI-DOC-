"""Copy processed audio into the site and write site/audio-data.js + CREDITS.md.
Usage: python3 -I make_data.py out/ sfx_final.json music_final.json site_dir lib_dir
"""
import json, os, re, shutil, sys
out, sfxmf, musmf, site, lib = sys.argv[1:6]

FAM = {
 'Transitions': ['whoosh', 'swoosh', 'swipe', 'reverse', 'riser', 'tape', 'static', 'glitch'],
 'Impacts': ['impact', 'boom', 'explosion', 'braam', 'subdrop', 'hit', 'thud'],
 'UI and pops': ['pop', 'click', 'mouse', 'ui', 'typing', 'notification', 'ding', 'vibrate', 'shutter', 'beep', 'coin', 'cash'],
 'Reactions': ['success', 'tada', 'sparkle', 'error', 'wrong', 'scratch', 'applause', 'crowd', 'laugh', 'drumroll'],
 'Tension': ['tick', 'heartbeat', 'paper', 'reveal'],
}
fam_of = {c: f for f, cs in FAM.items() for c in cs}
USE = {
 'whoosh': 'Any cut, slide or zoom. Put the sync point on the cut frame.',
 'swoosh': 'Longer moves: a graphic flying in, a slow push.',
 'swipe': 'Fast, small moves: a card flick, a text wipe.',
 'reverse': 'Builds into a cut. The loudest moment is at the end: line it up with the cut.',
 'riser': 'Tension before a reveal. End it on the reveal frame, then hit an impact.',
 'tape': 'A stop or rewind gag: freeze frame, "wait, go back".',
 'static': 'A channel-change cut or a glitch transition.',
 'glitch': 'Digital or AI topics, data errors, a glitch transition.',
 'impact': 'The big reveal, a title slam, the end card.',
 'explosion': 'Comedy beats, "mind blown".',
 'braam': 'Trailer-style weight on a serious claim.',
 'subdrop': 'Low weight under a title or zoom, felt more than heard.',
 'hit': 'Word slams and hard cuts on punchlines.',
 'thud': 'Something landing: a box, a stat, a full stop.',
 'pop': 'Each word, icon or bubble that pops in.',
 'click': 'Small UI moves, toggles, checkmarks.',
 'mouse': 'Screen recordings: put it on each cursor click.',
 'ui': 'App and menu moves, selecting items.',
 'typing': 'Typed text, search bars, code.',
 'notification': 'A message or alert popping on screen.',
 'ding': 'A right answer, an idea landing.',
 'vibrate': 'A phone buzzing in shot or in a graphic.',
 'shutter': 'A freeze frame, a screenshot, a photo popping in.',
 'beep': 'Censoring a word.',
 'coin': 'Small money moments, points scored.',
 'cash': 'Money, sales, prices.',
 'success': 'A tick, a win, a task done.',
 'tada': 'A playful reveal.',
 'sparkle': 'Something new or magic appearing.',
 'error': 'A wrong move, a cross mark.',
 'wrong': 'A myth busted, a wrong answer.',
 'scratch': 'A hard stop: "record scratch, freeze frame".',
 'applause': 'A win, a sarcastic "well done".',
 'crowd': 'A big win, a hype moment.',
 'laugh': 'A sitcom-style joke beat.',
 'drumroll': 'Before a number or a result is revealed.',
 'tick': 'Time pressure, a countdown, a running clock.',
 'heartbeat': 'Tension before a reveal.',
 'paper': 'Page turns, documents, lists.',
 'reveal': 'Data or a chart filling in.',
}
MOOD = {
 'upbeat': 'Upbeat', 'funky': 'Funky', 'jazz': 'Jazz', 'corporate': 'Corporate', 'lofi': 'Lo-fi',
 'trap': 'Trap', 'hiphop': 'Hip hop', 'electronic': 'Electronic', 'gaming': 'Gaming', 'epic': 'Epic',
 'cinematic': 'Cinematic', 'suspense': 'Suspense', 'documentary': 'Documentary', 'sad': 'Sad', 'comedy': 'Comedy'}

def clean(t): return re.sub(r'\.(wav|aif|aiff|mp3|flac|m4a)$', '', t, flags=re.I).strip()

for d in ('sfx', 'music'):
    os.makedirs(os.path.join(site, 'audio', d), exist_ok=True)

sfx = []
for e in json.load(open(sfxmf)):
    shutil.copy(os.path.join(out, 'sfx', e['file']), os.path.join(site, 'audio', 'sfx', e['file']))
    sfx.append(dict(f=e['file'], c=e['category'], fam=fam_of[e['category']], t=clean(e['title']), a=e['author'],
                    d=e['duration'], s=e['sync'], dl=e['downloads'], src=e['source'], w=e['wave']))
music = []
for e in json.load(open(musmf)):
    shutil.copy(os.path.join(out, 'music', e['file']), os.path.join(site, 'audio', 'music', e['file']))
    music.append(dict(f=e['file'], m=e['mood'], t=clean(e['title']), a=e['author'], d=e['duration'],
                      bpm=e['bpm_detected'], lic=e['license'], dl=e['downloads'], src=e['source'],
                      tags=e['tags'], beats=e['beats'], w=e['wave']))
music.sort(key=lambda e: (list(MOOD).index(e['m']), -e['dl']))
sfx.sort(key=lambda e: (list(FAM).index(e['fam']), FAM[e['fam']].index(e['c']), -e['dl']))

js = 'window.AUDIO=' + json.dumps(dict(music=music, sfx=sfx, use=USE, mood=MOOD, fam=list(FAM)),
                                    separators=(',', ':'), ensure_ascii=False) + ';\n'
open(os.path.join(site, 'audio-data.js'), 'w').write(js)

# credits + machine-readable manifest for edits
L = ['# Audio credits', '',
     'Every file here is free to use in videos, including monetised ones.',
     'CC0 files need no credit. CC BY 4.0 files need the credit line below in the video description.', '',
     '## Music', '', '| File | Title | Author | Licence | Credit line |', '|---|---|---|---|---|']
for e in music:
    cr = '"%s" by %s (%s), %s' % (e['t'], e['a'], e['src'], e['lic']) if e['lic'] != 'CC0 1.0' else 'Not needed'
    L.append('| %s | %s | [%s](%s) | %s | %s |' % (e['f'], e['t'].replace('|', '/'), e['a'], e['src'], e['lic'], cr.replace('|', '/')))
L += ['', '## Sound effects (all CC0 1.0)', '', '| File | Title | Author |', '|---|---|---|']
for e in sfx:
    L.append('| %s | %s | [%s](%s) |' % (e['f'], e['t'].replace('|', '/'), e['a'], e['src']))
open(os.path.join(lib, 'audio', 'CREDITS.md'), 'w').write('\n'.join(L) + '\n')
man = dict(music=[{k: v for k, v in e.items() if k != 'w'} for e in music],
           sfx=[{k: v for k, v in e.items() if k != 'w'} for e in sfx])
json.dump(man, open(os.path.join(lib, 'audio', 'audio.json'), 'w'), indent=1, ensure_ascii=False)
print(len(music), 'music,', len(sfx), 'sfx')
