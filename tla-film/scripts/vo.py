"""Voiceover for "The Arong File" (Take Lead Africa). Kokoro-82M (Apache-2.0), run locally.
Usage: python3 vo.py <voice> <speed> <outdir> [L01,L02,...]
Spoken spellings: "twenty nineteen" for 2019, TLA written plainly (spaced or dotted letters made long pauses);
LET is written "L E T" so it is spelled out as letters (Whisper hears "L.E.T.")."""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = os.path.dirname(os.path.abspath(__file__))
LINES = [
 ('L01', 'Every investigation starts with a name.'),
 ('L02', 'Wisdom Eseh Arong. Economist. Calabar, Nigeria.'),
 ('L03', 'A degree in Economics, from the University of Calabar.'),
 ('L04', "President of the Nigerian Economics Students' Association."),
 ('L05', 'A supervisor across Cross River State. A tech lead, at a military base.'),
 ('L06', 'An author. A public speaker.'),
 ('L07', 'Different roles. Different rooms. But every lead points to the same question.'),
 ('L08', 'Why?'),
 ('L09', 'In twenty nineteen, every thread led to one file.'),
 ('L10', 'But this was never a case about one man.'),
 ('L11', "It's a case about a continent."),
 ('L12', 'Take Lead Africa was founded to empower the next generation of African leaders,'),
 ('L13', 'to break decades of decadence, underdevelopment, and poverty.'),
 ('L14', "Through training, collaboration and innovation, unlocking Africa's potential in leadership, economy, and technology."),
 ('L15', 'Since twenty nineteen, TLA has recorded milestone achievements with school students and young people across Nigeria.'),
 ('L16', 'A community of young men and women, from the classroom to the L E T Conference, driving change in leadership, business, and technology.'),
 ('L17', 'The movement is still growing.'),
 ('L18', 'And the next leader, could be you.'),
 ('L19', 'Take Lead Africa.'),
 ('L20', 'Discover. Grow. Lead.'),
]
if __name__ == '__main__':
    voice, speed, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
    only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
    k = Kokoro(os.path.join(K, 'model.onnx'), os.path.join(K, 'voices.npz'))
    os.makedirs(out, exist_ok=True); meta = {}
    for i, t in LINES:
        if only and i not in only: continue
        sp = speed - 0.04 if int(i[1:]) <= 11 else speed  # Act I a touch slower (suspense)
        a, sr = k.create(t, voice=voice, speed=sp, lang='en-us')
        sf.write(os.path.join(out, i + '.wav'), a, sr)
        meta[i] = round(len(a) / sr, 3)
        print(i, meta[i], 'peak', round(float(np.abs(a).max()), 3), t, flush=True)
    json.dump({'voice': voice, 'speed': speed, 'dur': meta, 'text': dict(LINES)}, open(os.path.join(out, 'durations.json'), 'w'), indent=1)
    print('total', round(sum(meta.values()), 2))
