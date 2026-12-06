"""Voiceover: Kokoro-82M (Apache-2.0), voice af_heart. Run with the Kokoro venv: /home/user/kokoro/venv/bin/python scripts/vo.py
Spellings for the voice: naira -> nyra, cedis -> seedies, Vsion -> Vision (said 'vision')."""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = '/home/user/kokoro'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'vo')
LINES = [
 ('L01', 'One life. Fifteen apps.'),
 ('L02', 'Chat here. Pay there. Trade somewhere else.'),
 ('L03', 'What if the whole world lived on one street?'),
 ('L04', 'This is WorldStreet. One account. Fifteen platforms.'),
 ('L05', 'And Vivid, your own AI, to show you around.'),
 ('L06', 'Connect Avenue. Find your people on WorldSpace.'),
 ('L07', 'And call up to a thousand of them, free, on WorldMeet.'),
 ('L08', 'Entertainment Boulevard. Go live, and get backed, on Xstream.'),
 ('L09', 'Watch films together on Vision. Direct your first film in AI Studio. And play for the streak, in Arcade.'),
 ('L10', 'Lifestyle Street. Buy and sell safely, on WorldStore.'),
 ('L11', 'Find trades near you, on Worldwork. Learn a skill, at Mastery Academy.'),
 ('L12', 'See a doctor, anywhere, on WorldHealth. And get your visa sorted, on E-Embassy.'),
 ('L13', 'Markets Row. Trade the pairs that move the world, and crypto, round the clock.'),
 ('L14', 'Or call what happens next, on Prediction Market.'),
 ('L15', 'And every exit pays into one wallet.'),
 ('L16', 'Dollars, pounds, euros, nyra, seedies. Hold. Send. Convert.'),
 ('L17', 'Lost? Just ask Vivid. It knows every platform.'),
 ('L18', 'No more switching apps.'),
 ('L19', 'The world, on one street.'),
 ('L20', 'WorldStreet. From here to everywhere.'),
]
if __name__ == '__main__':
    voice = sys.argv[1] if len(sys.argv) > 1 else 'af_heart'
    speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
    k = Kokoro(os.path.join(K, 'model.onnx'), os.path.join(K, 'voices.npz'))
    os.makedirs(OUT, exist_ok=True); meta = {}
    for i, t in LINES:
        a, sr = k.create(t, voice=voice, speed=speed, lang='en-us')
        sf.write(os.path.join(OUT, i + '.wav'), a, sr)
        meta[i] = round(len(a) / sr, 3)
        print(i, meta[i], 'peak', round(float(np.abs(a).max()), 3), t)
    json.dump({'voice': voice, 'speed': speed, 'dur': meta}, open(os.path.join(OUT, 'durations.json'), 'w'), indent=1)
    print('total', round(sum(meta.values()), 2), 'words', sum(len(t.split()) for _, t in LINES))
