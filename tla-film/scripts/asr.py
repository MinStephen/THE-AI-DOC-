"""Transcribe voiceover takes with Whisper to check every word is spoken clearly. Usage: python3 asr.py dir1 [dir2 ...]"""
import sys, glob, os, json, subprocess
import numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8')
for d in sys.argv[1:]:
    meta = json.load(open(os.path.join(d, 'durations.json')))
    print('==', d, meta['voice'])
    for f in sorted(glob.glob(os.path.join(d, 'L*.wav'))):
        k = os.path.basename(f)[:-4]
        pcm = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout, np.float32)
        segs, _ = m.transcribe(pcm, beam_size=5, word_timestamps=True)
        words = [w for s in segs for w in s.words]
        txt = ''.join(w.word for w in words).strip()
        print(f'{k}  heard: {txt}')
        print(f'{k}  meant: {meta["text"][k]}')
        json.dump([[w.word.strip(), round(w.start, 3), round(w.end, 3)] for w in words], open(os.path.join(d, k + '.words.json'), 'w'))
