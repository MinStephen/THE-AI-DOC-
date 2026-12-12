import json, re, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
SUBS = [(r"\bELIZA\b", "Eliza"), (r"\bWeizenbaum\b", "Wyzenbaum"), (r"\bMIT\b", "M-I-T")]
S = [("So how did it get people to open up?", 16.09, 17.931),
     ("The answer is in his own printout, kept in his papers at MIT.", 18.531, 22.368),
     ("ELIZA scanned each sentence for a keyword.", 22.968, 25.275),
     ("Then it cut the sentence apart and turned it around.", 25.525, 28.057),
     ("My became your.", 28.307, 29.269),
     ("Me became you.", 29.519, 30.477),
     ("If it found nothing, it had stock lines, like please go on.", 30.727, 33.9),
     ("And it played a therapist, where answering a question with a question sounds normal.", 34.15, 38.699)]
k = Kokoro("tts/kokoro-v1.0.onnx", "tts/voices-v1.0.bin")
out = []
for i, (txt, a, b) in enumerate(S):
    t = txt
    for p, r in SUBS: t = re.sub(p, r, t)
    x, sr = k.create(t, voice="am_michael", speed=1.05, lang="en-us")
    idx = np.where(np.abs(x) > 0.012)[0]; x = x[max(0, idx[0]-int(.02*sr)): idx[-1]+int(.06*sr)]
    raw = f"recut/vo/s{i}_raw.wav"; sf.write(raw, x, sr)
    gen, tgt = len(x)/sr, b - a
    ratio = gen / tgt
    subprocess.run(["ffmpeg","-v","error","-y","-i",raw,"-af",f"aresample=48000,rubberband=tempo={ratio:.5f}:pitchq=quality", f"recut/vo/s{i}.wav"], check=True)
    out.append({"i": i, "text": txt, "b_start": a, "b_end": b, "gen": round(gen,3), "tempo": round(ratio,3)})
    print(i, round(gen,2), round(tgt,2), round(ratio,3))
json.dump(out, open("recut/vo/b_lines.json","w"), indent=1)
