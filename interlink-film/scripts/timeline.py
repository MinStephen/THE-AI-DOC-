"""Builds src/timeline.json: music bar grid + edits, scene windows and voice-over start times.
Picture (src/*.ts) and sound (scripts/audio.py) both read it, so a retime moves both together.
Music: "Free Uplifting Music" by Seth_Makes_Sounds, Freesound 670819, CC0. 104.0 bpm, drop 1 at 24.613 s, drop 2 at 98.459 s (32 bars later)."""
import json
B = 4 * 60 / 104.0                       # one bar, seconds
D = lambda k: 24.613 + (k - 10) * B      # track time of downbeat k (drop 1 is k=10, drop 2 k=42)
F = lambda b: round(b * B, 3)            # film time of bar b (film 0 = track downbeat k=7)
dur = json.load(open('audio/vo/durations.json'))
edits = [[0.0, D(7), D(26)], [F(19), D(40), D(42)], [F(21), D(42), D(54)], [F(33), D(62), 160.0]]
scenes = {
    'hook': [0, F(3)], 'title': [F(3), F(5)],
    'verify': [F(5), 16.3], 'earn': [16.3, 21.55], 'group': [21.55, 26.62], 'send': [26.62, 32.05], 'spend': [32.05, 38.85], 'dapps': [38.85, F(19)],
    'tox': [F(19), F(21)], 'x': [F(21), F(30)], 'itlg': [F(30), F(33)], 'end': [F(33), 83.0],
}
# line -> (earliest start, gap between its sentences)
plan = [('L01', 0.35, 0.25), ('L02', 4.55, 0), ('L03', 7.05, 0.28), ('L04', 11.75, 0.25), ('L05', 16.5, 0.25), ('L06', 21.75, 0.25),
        ('L08', 26.85, 0.25), ('L09', 32.25, 0.25), ('L10', 39.05, 0), ('L11', 44.15, 0.3),
        ('L14', 49.0, 0), ('L13', 52.2, 0), ('L12', 54.8, 0), ('L15', 59.35, 0.25), ('L16', 64.15, 0), ('L17', 69.45, 0.25), ('L18', 76.45, 0.35)]
vo, end = {}, 0
for k, t0, gap in plan:
    assert t0 >= end + 0.35, (k, t0, end)
    s, t = [], t0
    for d in dur[k]: s.append([round(t - t0, 3), round(t - t0 + d, 3)]); t += d + gap
    vo[k] = {'at': t0, 'seg': s}; end = t0 + s[-1][1]
    print(k, t0, '->', round(end, 2))
json.dump({'dur': 83.0, 'bar': B, 'music': {'id': 670819, 'title': 'Free Uplifting Music', 'by': 'Seth_Makes_Sounds', 'license': 'CC0',
           'file': 'research/music/fs_670819.mp3', 'edits': [[round(a, 3), round(b, 3), round(c, 3)] for a, b, c in edits],
           'hits': {'drop1': F(3), 'drop2': F(21), 'final': F(35)}}, 'scenes': {k: [round(a, 3), round(b, 3)] for k, (a, b) in scenes.items()}, 'vo': vo},
          open('src/timeline.json', 'w'), indent=1)
