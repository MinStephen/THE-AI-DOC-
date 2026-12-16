import sys, json, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
m=WhisperModel('small.en', device='cpu', compute_type='int8')
for f in sys.argv[1:]:
    y,sr=sf.read(f,dtype='float32'); n=int(len(y)*16000/sr); y=np.interp(np.linspace(0,len(y)-1,n),np.arange(len(y)),y).astype(np.float32)
    segs,_=m.transcribe(y, word_timestamps=True, beam_size=5)
    words=[]; txt=[]
    for s in segs:
        txt.append(s.text)
        for w in s.words: words.append(dict(w=w.word.strip(), s=round(w.start,3), e=round(w.end,3), p=round(w.probability,2)))
    json.dump(words, open(f.replace('.wav','_words.json'),'w'))
    print('==',f); print(''.join(txt))
    low=[w for w in words if w['p']<0.6]; print('LOW CONF:', [(w['w'],w['p']) for w in low])
