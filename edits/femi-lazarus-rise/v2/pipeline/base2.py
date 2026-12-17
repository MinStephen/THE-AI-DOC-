# v2 base picture + voice: A-roll concat, padded under the outro, B-roll laid on top at its program times
import json, subprocess
d = json.load(open('data.json')); T = d['total']; n = len(d['prog'])
ins, fc = [], []
for i in range(n): ins += ['-i', f'clips/c{i:02d}.mkv']
fc.append(''.join(f'[{i}:v][{i}:a]' for i in range(n)) + f'concat=n={n}:v=1:a=1[cv][ca]')
fc.append(f'[cv]tpad=stop_mode=clone:stop_duration=4,trim=0:{T:.3f},setpts=PTS-STARTPTS[v0]'); last = 'v0'; k = n
for i, b in enumerate(d['broll']):
    ins += ['-i', f'bclips/b{i:02d}.mkv']
    fc.append(f"[{k}:v]setpts=PTS-STARTPTS+{b['a']:.3f}/TB[b{i}]")
    fc.append(f"[{last}][b{i}]overlay=0:0:eof_action=pass:enable='between(t,{b['a']:.3f},{b['b'] - .001:.3f})'[v{i + 1}]"); last = f'v{i + 1}'; k += 1
fc.append(f'[ca]apad=whole_dur={T:.3f}[aa]')
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fc), '-map', f'[{last}]', '-map', '[aa]', '-t', f'{T:.3f}',
                '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-c:a', 'pcm_s16le', 'base.mkv'], check=True)
print('ok')
