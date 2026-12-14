# Version 2 of the test edit: the first edit's A-roll cuts + B-roll + overlay frames + library SFX + music bed.
import json, os, subprocess
D = '/tmp/claude-0/s/676519686802/scratchpad/edit/'; O = '/tmp/claude-0/s/676519686802/scratchpad/edit2/'
d = json.load(open(O + 'data2.json')); prog = d['prog']; T = d['total']; ev = d['ev']; cut = ev['cut']
lib = json.load(open('/home/user/THE-AI-DOC-/motion-library/audio/audio.json'))
SYNC = {e['f']: e['s'] for e in lib['sfx']}
GRADE = "eq=contrast=1.07:saturation=1.14:brightness=0.012:gamma=0.97,colorbalance=rm=0.03:bm=-0.03:rh=0.02:bh=-0.02"
run = lambda a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)

# 1. B-roll pieces: 1080p30, slow push-in, same grade, no sound
os.makedirs(O + 'bclips', exist_ok=True)
for i, b in enumerate(d['broll']):
    dur = b['b'] - b['a']; f = O + f'bclips/b{i:02d}.mkv'
    z = b['z']
    run(['-ss', str(b['ss']), '-i', b['f'], '-t', f'{dur:.3f}', '-an', '-vf',
         f"fps=30,scale=w='trunc(1920*(1+{z}*t/{dur:.3f})/2)*2':h=-2:eval=frame:flags=lanczos,crop=1920:1080,setsar=1,{GRADE},format=yuv420p",
         '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', f])

# 2. picture: A-roll concat (clips cut by the first edit) -> grade + vignette -> B-roll on top -> overlay frames
ins = []; fc = []
n = len(prog)
for i in range(n): ins += ['-i', D + f'clips/c{i:02d}.mkv']
fc.append(''.join(f"[{i}:v][{i}:a]" for i in range(n)) + f"concat=n={n}:v=1:a=1[cv][ca]")
fc.append(f"[cv]{GRADE},vignette=angle=0.55,format=yuv420p[v0]")
k = n; last = 'v0'
for i, b in enumerate(d['broll']):
    ins += ['-i', O + f'bclips/b{i:02d}.mkv']
    fc.append(f"[{k}:v]setpts=PTS-STARTPTS+{b['a']:.3f}/TB,vignette=angle=0.5[b{i}]")
    fc.append(f"[{last}][b{i}]overlay=0:0:eof_action=pass:enable='between(t,{b['a']:.3f},{b['b'] - .001:.3f})'[v{i + 1}]")
    last = f'v{i + 1}'; k += 1
ins += ['-framerate', '30', '-i', O + 'ovf/f_%05d.png']
fc.append(f"[{k}:v]format=rgba[ov]"); fc.append(f"[{last}][ov]overlay=0:0:format=auto,format=yuv420p[vout]"); k += 1

# 3. sound: cleaned voice + library SFX (sync point on the beat) + ducked music bed
# MODE: 'none' = no sound effects; 'ducked' = effects 12 dB quieter and pushed down further whenever he talks
MODE = os.environ.get('MODE', 'ducked'); OUT = os.environ.get('OUT', 'after_v2.mp4')
if MODE == 'none': d['sfx'] = []
fc.append("[ca]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=85,afftdn=nr=8:nf=-35,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3dB,equalizer=f=3200:t=q:w=1.2:g=2.5,asplit=3[vo][key][key2]")
mix = ['[vo]']
for j, (f, t, g) in enumerate(d['sfx']):
    st = max(0, t - SYNC[os.path.basename(f)]); ms = int(st * 1000)
    ins += ['-i', f]
    fc.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={g - 12}dB,adelay={ms}|{ms}[s{j}]"); k += 1
if d['sfx']:
    n_s = len(d['sfx'])
    fc.append(''.join(f'[s{j}]' for j in range(n_s)) + f"amix=inputs={n_s}:normalize=0[sfxbus]")
    fc.append("[sfxbus][key2]sidechaincompress=threshold=0.03:ratio=6:attack=5:release=250[sfxd]"); mix.append('[sfxd]')
else:
    fc.append('[key2]anullsink')
m = d['music']; lift = '+'.join(f"between(t,{a:.2f},{b:.2f})" for a, b in (cut['embrace'], cut['endcard']))
ins += ['-i', m['f']]
fc.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{T:.3f},"
          f"volume='if({lift},{10 ** (m['lift'] / 20):.4f},{10 ** (m['bed'] / 20):.4f})':eval=frame,afade=t=in:d=0.4,afade=t=out:st={T - 1.4:.2f}:d=1.4[mus]")
fc.append("[mus][key]sidechaincompress=threshold=0.04:ratio=4:attack=15:release=350[duck]"); mix.append('[duck]'); k += 1
fc.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=9[aout]")
run([*ins, '-filter_complex', ';'.join(fc), '-map', '[vout]', '-map', '[aout]', '-t', f'{T:.3f}',
     '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-threads', '4', '-pix_fmt', 'yuv420p',
     '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', O + OUT])
print('ok')
