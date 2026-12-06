"""Find speech segments (split at pauses) in each voiceover line, so picture cues can land on the words."""
import json, os, wave, numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'vo')
meta = json.load(open(os.path.join(D, 'durations.json'))); out = {}
for k in meta['dur']:
    import soundfile as sf
    a, sr = sf.read(os.path.join(D, k + '.wav')); hop = int(sr * 0.01)
    e = np.sqrt(np.convolve(a ** 2, np.ones(hop) / hop, 'same'))[::hop]
    on = e > max(e.max() * 0.03, 1e-3)
    segs = []; i = 0; n = len(on)
    while i < n:
        if on[i]:
            j = i
            while j < n and (on[j] or (j + 1 < n and not on[j] and any(on[j:j + 14]))): j += 1  # bridge gaps < 140 ms
            segs.append([round(i / 100, 2), round(j / 100, 2)]); i = j
        else: i += 1
    out[k] = segs; print(k, segs)
json.dump(out, open(os.path.join(D, 'segments.json'), 'w'))
