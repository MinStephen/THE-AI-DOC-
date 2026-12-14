# Adds B-roll, photo cards, library SFX and music to the first edit's plan -> data.js / data2.json
import json
D = '/tmp/claude-0/s/676519686802/scratchpad/edit/'; O = '/tmp/claude-0/s/676519686802/scratchpad/edit2/'
d = json.load(open(D + 'data.json')); cut = d['ev']['cut']
B = O + 'broll/'
# (program in, program out, file, source start, push-in amount)
BR = [
 (1.60, 3.44, '18069166.mp4', 3.0, .07),   # "You have to embrace it" - AI artwork (Google DeepMind on Pexels)
 (11.03, 12.79, '5198159.mp4', 1.0, .06),  # "what it can do for education" - teacher and class
 (12.79, 15.30, '4498849.mp4', 1.5, .06),  # "accelerate how people learn" - online class
 (15.30, 17.50, '4690486.mp4', 6.0, .05),  # "co-pilot?" - cockpit
 (cut['timeline'][0], cut['timeline'][1], '18069166.mp4', 6.0, .04),  # behind the timeline graphic
 (27.80, 28.90, '6563849.mp4', 2.0, .06),  # "work"
 (28.90, 29.82, '6774633.mp4', 1.0, .06),  # "and business"
 (29.82, 31.38, '7293963.mp4', 3.0, .06),  # "and play"
 (cut['headline'][0], 37.34, '18069166.mp4', 9.5, .04),  # behind the headline
 (37.34, cut['headline'][1], 'paint.mp4', 4.0, .06),  # "true creativity" - artist painting
 (39.63, 41.16, '5199627.mp4', 1.0, .06),  # "difference in their lives" - teacher and students smiling
]
d['broll'] = [dict(a=a, b=b, f=B + f, ss=ss, z=z) for a, b, f, ss, z in BR]
d['ev']['card'] = [6.62, 8.70]          # school photo card on "at Lake Lure Classical Academy"
hl = {w.lower().strip('.,'): p for w, p in d['ev']['hl']}
d['ev']['starry'] = hl.get('true', 37.36) - .02   # Starry Night behind "true creativity"
L = '/home/user/THE-AI-DOC-/motion-library/site/audio/'
d['sfx'] = [  # (file, program time of its sync point, gain dB)
  *[(L + 'sfx/whoosh_whoosh_60013.mp3', t, -9) for t in (1.60, 11.03, 27.80, 39.63)],
  *[(L + 'sfx/swipe_swipe-whoosh_60007.mp3', t, -14) for t in (12.79, 15.30, 28.90, 29.82)],
  *[(L + 'sfx/swoosh_whoosh-stereo-light-transition_701104.mp3', t + .12, -10) for t in d['ev']['whoosh']],
  *[(L + 'sfx/pop_plop_447910.mp3', 6.66 + k * .28, -13) for k in range(3)],
  (L + 'sfx/pop_plop_447910.mp3', cut['embrace'][0] + .33, -12),
  (L + 'sfx/sparkle_heal-rpg_562292.mp3', d['ev']['starry'], -16),
  (L + 'sfx/impact_cinematic-impact_177242.mp3', cut['endcard'][0] + .02, -8),
  (L + 'sfx/ding_ringing-bell-happy_116779.mp3', d['ev']['count'][0] + .75, -18),
]
d['music'] = dict(f=L + 'music/corporate_corporate-company-introduction-video_524308.mp3', bed=-23, lift=-13)
open(O + 'data.js', 'w').write('const DATA = ' + json.dumps(d) + ';\n'); json.dump(d, open(O + 'data2.json', 'w'), indent=1)
print('ok', len(BR), 'broll', len(d['sfx']), 'sfx', d['ev']['card'], d['ev']['starry'])
