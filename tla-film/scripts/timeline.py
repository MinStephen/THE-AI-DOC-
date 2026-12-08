"""The one timing table for picture and sound -> src/timeline.json.
Act I runs on the voiceover. From the twist on, cuts sit on the beat grid of the Act III track (Kemet),
whose drop (track 9.424 s) lands on film DROP, the first word of the mission line."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
vo_d = json.load(open(os.path.join(H, '..', 'audio', 'vo', 'durations.json')))['dur']

BEAT = 0.5803            # Kemet, 103.4 BPM (onset autocorrelation; the drop kick sits on this grid)
DROP = 46.2              # film time of the drop
TRACK_DROP = 9.424       # track time of the drop
b = lambda n: round(DROP + n * BEAT, 3)   # film time of beat n (n=0 is the drop)

VO = {  # line start times (s)
    'L01': 1.3, 'L02': 6.0, 'L03': 11.0, 'L04': 15.0, 'L05': 20.0, 'L06': 25.4, 'L07': 28.4, 'L08': 33.6, 'L09': 35.0,
    'L10': 40.5, 'L11': 43.6,
    'L12': 46.4, 'L13': 52.15, 'L14': 56.9, 'L15': 65.55, 'L16': 74.25, 'L17': 84.7, 'L18': 86.9,
    'L19': 92.15, 'L20': 93.75,
}
keys = sorted(VO)
for a, c in zip(keys, keys[1:]):
    assert VO[a] + vo_d[a] + 0.25 <= VO[c], (a, c, VO[a] + vo_d[a], VO[c])

LOGO = b(75)
CREDIT = 97.0
SC = {
    'cold': [0, 5.4], 'subject': [5.4, 10.6], 'econ': [10.6, 19.6], 'roles': [19.6, 28.0], 'motive': [28.0, 34.6], 'file': [34.6, 39.4],
    'twist': [39.4, DROP],
    'mission': [DROP, b(10)], 'brk': [b(10), b(18)], 'pillars': [b(18), b(33)], 'impact': [b(33), b(48)], 'community': [b(48), b(66)],
    'invite': [b(66), LOGO], 'logo': [LOGO, CREDIT], 'credit': [CREDIT, 100.6],
}
# Act III track: enters soft during the twist, then one 4-bar repeat to cover the credit
BAR = 4 * BEAT
ENTER = 40.4
off = DROP - TRACK_DROP                      # film = track + off (before the repeat)
J_TRACK = TRACK_DROP + 8 * BAR               # jump point (a bar line) ...
BACK = 4 * BAR                               # ... back 4 bars
J_FILM = J_TRACK + off
music = {
    'actI': {'id': 868504, 'file': 'research/music/fs_868504.mp3', 'film': [0, 39.4], 'from': 0.0, 'fadeOut': 0.25},
    'actIII': {'id': 788623, 'file': 'research/music/fs_788623.mp3',
               'edits': [[ENTER, ENTER - off, J_TRACK], [J_FILM, J_TRACK - BACK, 57.27]],  # [filmStart, trackFrom, trackTo]
               'fadeIn': [ENTER, 2.8]},
}
# ---------------------------------------------------------------- named cues (picture and sound both read these)
WORDS = json.load(open(os.path.join(H, '..', 'src', 'vo_words.json')))
W = lambda line, i: round(VO[line] + WORDS[line][i][1], 3)
CUE = {
    # cold open: lamp flickers on, the case file is typed, CLASSIFIED stamp, camera-flash cut to the board
    'lampOn': 0.25, 'type': [[0.7, 'CASE FILE No. TLA-2019'], [1.8, 'SUBJECT:'], [2.95, 'WISDOM ESEH ARONG'], [3.75, 'STATUS:  ACTIVE']], 'typeCps': 27,
    'stamp': 4.55, 'flash': 5.4,
    # board: pins slap on as the voice names each fact; red string runs pin to pin
    'pinP1': 5.62, 'pinC0': 6.5, 'strP1C0': W('L02', 3) - 0.15, 'strMap': W('L02', 4) + 0.1,
    'pinE1': W('L03', 1), 'strE1': W('L03', 1) + 0.35, 'hlE1': W('L03', 6) - 0.05,
    'pinE2': W('L04', 0), 'strE2': W('L04', 0) + 0.35, 'hlE2': W('L04', 3) - 0.05,
    'whipE3': 19.65, 'pinE3': W('L05', 1), 'strE3': W('L05', 1) + 0.35, 'hlE3': W('L05', 4) - 0.05,
    'whipE4': W('L05', 6) - 0.4, 'pinE4': W('L05', 7), 'strE4': W('L05', 7) + 0.3,
    'whipE5': W('L06', 0) - 0.4, 'pinE5': W('L06', 1), 'strE5': W('L06', 1) + 0.3,
    'pinP2': W('L06', 3), 'strP2': W('L06', 3) + 0.3,
    'wideRoles': 26.85, 'pinClip': 27.9, 'toClip': 30.45, 'strClip': 31.0, 'hlGap': 31.45, 'hlTussle': 31.95,
    'why': 33.3, 'whyCircle': 33.85,
    'pullBack': 34.6, 'pinEnv': W('L09', 1), 'stamp2019': W('L09', 1) + 0.42, 'reroute': W('L09', 2), 'pushEnv': 37.3, 'flap': 37.6, 'cardOut': 38.05,
    # twist
    'lampOff': 39.4, 'pullOut': 39.55, 'glow': 39.8, 'morph': 41.0, 'morphEnd': 43.3, 'drop': DROP,
    # Act III
    'kicker': W('L12', 0),
    'empower': [W('L12', i) for i in range(6, 13)],
    'brk': [W('L13', 1), W('L13', 2), W('L13', 3), W('L13', 4), W('L13', 5), W('L13', 7)],
    'pil': [W('L14', 1), W('L14', 2), W('L14', 4), W('L14', 5), W('L14', 9), W('L14', 10), W('L14', 12)],
    'imp': [W('L15', 0), W('L15', 1), W('L15', 2), W('L15', 5), W('L15', 8), W('L15', 11), W('L15', 13)],
    'com': [W('L16', 1), W('L16', 3), W('L16', 9), W('L16', 12), W('L16', 14), W('L16', 17), W('L16', 18), W('L16', 20)],
    'team': round(W('L16', 14) - 0.26, 3),  # the five team rows start just before 'driving'
    'inv': [W('L17', 0), W('L18', 2), W('L18', 4)],
    'logoWords': [W('L19', 0), W('L20', 0), W('L20', 1), W('L20', 2)],
}
TL = {'dur': SC['credit'][1], 'clientDur': CREDIT + 0.6, 'beat': BEAT, 'drop': DROP, 'scenes': SC, 'vo': VO, 'voDur': vo_d, 'music': music,
      'logoHits': [b(76), b(77), b(78), b(79)], 'cue': CUE}
json.dump(TL, open(os.path.join(H, '..', 'src', 'timeline.json'), 'w'), indent=1)
print(json.dumps({k: v for k, v in SC.items()}))
print('logo hits', TL['logoHits'], 'jump film', round(J_FILM, 3), 'track end film', round(57.27 - (J_TRACK - BACK) + J_FILM, 2))
