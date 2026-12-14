# Cuts the A-roll to the program, grades it, blurs it under full-screen graphics, lays the overlay frames on top,
# cleans and levels the voice, adds whooshes and pops. Output: after.mp4
import json, subprocess
D = '/tmp/claude-0/s/676519686802/scratchpad/edit/'
data = json.load(open(D + 'data.json')); prog = data['prog']; T = data['total']; ev = data['ev']; cut = ev['cut']
src = D + 'teacher720.webm'
import os; os.makedirs(D + 'clips', exist_ok=True)
fc = []; vl = []; al = []; ins = []
for i, c in enumerate(prog):
    f = D + f'clips/c{i:02d}.mkv'
    if c['k'] == 'a':
        W = round(1920 * c['z'] / 2) * 2; Hh = round(W * 9 / 16 / 2) * 2
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(c['a']), '-i', src, '-t', f"{c['d']:.3f}", '-vf', f"fps=30,scale={W}:{Hh}:flags=lanczos,crop=1920:1080,setsar=1",
                        '-af', f"aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.012,afade=t=out:st={c['d'] - .015:.3f}:d=0.015", '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', f], check=True)
    else:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f"color=c=black:s=1920x1080:r=30:d={c['d']}", '-f', 'lavfi', '-i', f"anullsrc=r=48000:cl=stereo", '-t', f"{c['d']:.3f}",
                        '-vf', 'setsar=1', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', f], check=True)
    ins += ['-i', f]; vl.append(f"[{i}:v]"); al.append(f"[{i}:a]")
n = len(prog)
fc.append(''.join(f"{vl[i]}{al[i]}" for i in range(n)) + f"concat=n={n}:v=1:a=1[cv][ca]")
blur = '+'.join(f"between(t,{cut[k][0]:.3f},{cut[k][1]:.3f})" for k in ('timeline', 'headline'))
fc.append(f"[cv]eq=contrast=1.07:saturation=1.14:brightness=0.012:gamma=0.97,colorbalance=rm=0.03:bm=-0.03:rh=0.02:bh=-0.02,vignette=angle=0.55,"
          f"boxblur=luma_radius=22:luma_power=2:enable='{blur}',format=yuv420p[g]")
fc.append(f"[{n}:v]format=rgba[ov]")
fc.append("[g][ov]overlay=0:0:format=auto,format=yuv420p[vout]")
# voice: rumble cut, light denoise, compression, presence lift
fc.append("[ca]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=85,afftdn=nr=8:nf=-35,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3dB,equalizer=f=3200:t=q:w=1.2:g=2.5[vo]")
# sound design
sfx = []
for j, t0 in enumerate(ev['whoosh']):
    fc.append(f"anoisesrc=d=0.55:c=pink:a=0.6,highpass=f=350,lowpass=f=6000,afade=t=in:d=0.32:curve=exp,afade=t=out:st=0.32:d=0.23,volume=0.28,adelay={int(max(0, t0) * 1000)}|{int(max(0, t0) * 1000)},aformat=sample_rates=48000:channel_layouts=stereo[w{j}]"); sfx.append(f"[w{j}]")
pops = [cut['embrace'][0] + .33, cut['endcard'][0] + .02, cut['endcard'][0] + 1.45]
for j, t0 in enumerate(pops):
    fc.append(f"sine=f=720:d=0.09,afade=t=out:d=0.09:curve=exp,volume=0.35,adelay={int(t0 * 1000)}|{int(t0 * 1000)},aformat=sample_rates=48000:channel_layouts=stereo[p{j}]"); sfx.append(f"[p{j}]")
fc.append(f"[vo]{''.join(sfx)}amix=inputs={1 + len(sfx)}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=9[aout]")
cmd = ['ffmpeg', '-v', 'error', '-y', *ins, '-framerate', '30', '-i', D + 'ovf/f_%05d.png', '-filter_complex', ';'.join(fc),
       '-map', '[vout]', '-map', '[aout]', '-t', f'{T:.3f}', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-threads', '4', '-pix_fmt', 'yuv420p',
       '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', D + 'after.mp4']
subprocess.run(cmd, check=True); print('ok')
