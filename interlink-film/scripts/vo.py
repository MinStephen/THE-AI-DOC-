# Kokoro-82M (ONNX, Apache-2.0) voice-over: one take per sentence, trimmed, with exact durations.
import json, sys, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = '/home/user/kokoro'
voices = {n[:-4]: np.fromfile(f'{K}/{n}', dtype=np.float32).reshape(-1, 1, 256) for n in os.listdir(K) if n.endswith('.bin')}
np.savez(f'{K}/voices.npz', **voices)
S = json.load(open('scripts/script.json'))
voice = sys.argv[1] if len(sys.argv) > 1 else S['voice']; speed = float(sys.argv[2]) if len(sys.argv) > 2 else S['speed']
only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
k = Kokoro(f'{K}/model.onnx', f'{K}/voices.npz')
out = 'audio/vo'; os.makedirs(out, exist_ok=True)
dur = json.load(open(f'{out}/durations.json')) if os.path.exists(f'{out}/durations.json') else {}
def trim(a, sr, th=0.006):
    idx = np.where(np.abs(a) > th)[0]
    if not len(idx): return a
    s = max(0, idx[0] - int(0.015 * sr)); e = min(len(a), idx[-1] + int(0.05 * sr)); return a[s:e]
for lid, parts in S['lines'].items():
    if only and lid not in only: continue
    dur[lid] = []
    for i, txt in enumerate(parts):
        a, sr = k.create(txt, voice=voice, speed=speed, lang='en-us'); a = trim(a, sr)
        sf.write(f'{out}/{lid}_{i}.wav', a, sr); dur[lid].append(round(len(a) / sr, 3))
    print(lid, dur[lid], flush=True)
json.dump(dur, open(f'{out}/durations.json', 'w'), indent=1)
print('total speech', round(sum(sum(v) for v in dur.values()), 2))
