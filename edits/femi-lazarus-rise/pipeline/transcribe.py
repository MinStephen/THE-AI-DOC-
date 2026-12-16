import json,sys
from faster_whisper import WhisperModel
m=WhisperModel("small.en",download_root="/tmp/claude-0/s/676519686802/scratchpad/wmodels",device="cpu",compute_type="int8")
import numpy as np,wave
wf=wave.open(sys.argv[1]);A=np.frombuffer(wf.readframes(wf.getnframes()),np.int16).astype(np.float32)/32768
segs,_=m.transcribe(A,word_timestamps=True,beam_size=5)
out=[]
for s in segs:
  print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}")
  out.append({"s":s.start,"e":s.end,"t":s.text,"w":[[w.start,w.end,w.word] for w in s.words]})
json.dump(out,open("tr.json","w"))
