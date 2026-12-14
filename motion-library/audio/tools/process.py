"""Prepare library audio.
sfx:   trim leading silence, peak-normalise to -1 dBFS, 10 ms fade-out, mp3 192k; find sync point; waveform.
music: loudness-normalise to -16 LUFS / -1.5 dBTP, mp3 192k; BPM + beat times; waveform.
Usage: wenv/bin/python -I process.py sfx|music manifest.json srcdir outdir out_manifest.json
"""
import json, os, subprocess, sys
import numpy as np

kind, mf, src, dst, outmf = sys.argv[1:6]
os.makedirs(dst, exist_ok=True)
SR = 44100

def pcm(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.float32)

def wave(x, n=72):
    if len(x) == 0: return [0] * n
    b = np.array_split(np.abs(x), n)
    v = np.array([c.max() if len(c) else 0 for c in b])
    v = v / (v.max() or 1)
    return [round(float(a), 2) for a in v]

def run(args):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args, capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stderr)

out = []
for e in json.load(open(mf)):
    i, o = os.path.join(src, e['file']), os.path.join(dst, e['file'])
    x = pcm(i)
    if kind == 'sfx':
        # leading silence: first sample above -50 dBFS relative to the sound's own peak
        pk = np.abs(x).max() or 1
        on = int(np.argmax(np.abs(x) > pk * 10 ** (-40 / 20)))
        start = max(0, on - int(0.003 * SR)) / SR
        dur = len(x) / SR - start
        vd = subprocess.run(['ffmpeg', '-hide_banner', '-i', i, '-af', 'volumedetect', '-f', 'null', '-'],
                            capture_output=True, text=True).stderr
        gain = -1.2 - float(vd.split('max_volume:')[1].split('dB')[0])
        run(['-i', i, '-af',
             'atrim=start=%.4f,asetpts=PTS-STARTPTS,volume=%.2fdB,alimiter=limit=0.87:level=false:attack=1,afade=t=out:st=%.4f:d=0.01' % (start, gain, max(0, dur - 0.01)),
             '-ar', str(SR), '-b:a', '192k', o])
        y = pcm(o)
        # sync point: centre of the loudest 10 ms window
        w = int(0.01 * SR)
        env = np.sqrt(np.convolve(y ** 2, np.ones(w) / w, mode='same'))
        e.update(duration=round(len(y) / SR, 2), sync=round(float(np.argmax(env)) / SR, 3),
                 trimmed=round(start, 3), wave=wave(y))
    else:
        import librosa
        run(['-i', i, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', str(SR), '-b:a', '128k', o])
        y = pcm(o)
        tempo, beats = librosa.beat.beat_track(y=y.astype(np.float32), sr=SR, units='time')
        tempo = float(np.atleast_1d(tempo)[0])
        e.update(duration=round(len(y) / SR, 2), bpm_detected=round(tempo),
                 beats=[round(float(b), 3) for b in beats], wave=wave(y, 120))
    e.pop('lufs', None); e.pop('peak', None)
    out.append(e)
    print(e['file'], e['duration'], e.get('sync', e.get('bpm_detected')), flush=True)
json.dump(out, open(outmf, 'w'), indent=1)
