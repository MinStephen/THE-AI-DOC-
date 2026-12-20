import json, sys, re, soundfile as sf
from kokoro_onnx import Kokoro
S=sys.argv[1]
k=Kokoro(f"{S}/tts/kokoro-v1.0.onnx", f"{S}/tts/voices-v1.0.bin")
lines=json.load(open(f"{S}/b2/lines.json"))
fix={"tʃən":"tsiˈjoʊn","kɹˈoʊsəs":"kɹˈiːsəs","ˈɔɪɐkhˌɪloʊm":"ˌoʊjɑːkiˈloʊmeɪ","bˈæŋkoʊ":"bˈɑːŋkoʊ"}
d=[]
for i,t in enumerate(lines):
    ph=k.tokenizer.phonemize(t,"en-us")
    for a,b in fix.items(): ph=re.sub(r"(?<!\S)"+re.escape(a)+r"(?=[\s.,?!]|$)",b,ph)
    a,sr=k.create(ph, voice="af_heart", speed=0.9, lang="en-us", is_phonemes=True)
    sf.write(f"{S}/b2/vo/{i:02d}.wav", a, sr); d.append(len(a)/sr); print(i, round(d[-1],2), ph[:60])
json.dump(d,open(f"{S}/b2/vo/durations.json","w")); print("total",sum(d))
