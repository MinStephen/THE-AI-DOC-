import json, sys, soundfile as sf
from kokoro_onnx import Kokoro
S=sys.argv[1]; voice=sys.argv[2]
k=Kokoro(f"{S}/tts/kokoro-v1.0.onnx", f"{S}/tts/voices-v1.0.bin")
lines=json.load(open(f"{S}/build/lines.json"))
out=[]
for i,t in enumerate(lines):
    a,sr=k.create(t, voice=voice, speed=0.9, lang="en-us")
    sf.write(f"{S}/build/vo/{i:02d}.wav", a, sr)
    out.append(len(a)/sr); print(i, round(len(a)/sr,2), flush=True)
json.dump(out, open(f"{S}/build/vo/durations.json","w"))
