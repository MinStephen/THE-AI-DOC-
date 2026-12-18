import json, wave, subprocess, numpy as np
from piper import PiperVoice
from piper.config import SynthesisConfig
V = PiperVoice.load('/tmp/claude-0/s/504185628636/scratchpad/voices/en_US-ryan-high.onnx')
cfg = SynthesisConfig(length_scale=1.12, noise_scale=0.6, noise_w_scale=0.7)
# (shot, text, gap_after)
L = [(1,"In seven days, the rain begins.",0.25),(1,"And only eight people will survive.",0.35),
(2,"The earth is full of violence.",0.3),(3,"But one man still walks with God.",0.25),(3,"His name is Noah. He is six hundred years old.",0.35),
(4,"God gives him the plan: a boat longer than a football field.",0.25),(5,"Three decks. Sealed with pitch, inside and out.",0.4),
(6,"Then they come. Animals, from everywhere.",0.25),(7,"Two of every kind...",0.15),(8,"and seven pairs of some.",0.35),
(9,"Noah's family steps inside.",0.2),(9,"And God himself shuts the door.",0.6),(10,"The deep bursts open.",0.2),
(11,"The sky breaks. Forty days and forty nights of rain.",0.25),(12,"The mountains disappear.",1.0),
(13,"Most people think it was over in forty days. It wasn't.",0.3),(14,"Noah's family lived inside that ark for more than a year.",0.45),
(15,"Then the sky gives a sign.",0.3),(16,"I set my rainbow in the cloud.",0.2),(16,"Genesis nine, thirteen.",0.4),
(17,"A promise that began... with seven days of warning.",0.8)]
sr = V.config.sample_rate
out=[]; t=0.6; times=[]; lead=np.zeros(int(sr*0.6),dtype=np.float32); out.append(lead)
for shot,text,gap in L:
    chunks=[np.frombuffer(c.audio_int16_bytes,dtype=np.int16) for c in V.synthesize(text, syn_config=cfg)]
    a=np.concatenate(chunks).astype(np.float32)/32768
    times.append({"shot":shot,"text":text,"start":round(t,3),"end":round(t+len(a)/sr,3)})
    out+= [a, np.zeros(int(sr*gap),dtype=np.float32)]; t+=len(a)/sr+gap
y=np.concatenate(out)
with wave.open('vo_raw.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes())
json.dump({"lines":times,"total":round(t,3)},open('vo.json','w'),indent=1)
print(round(t,2),"s")
for x in times: print(x["shot"],x["start"],x["text"])
