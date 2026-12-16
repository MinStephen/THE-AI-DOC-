# A-roll pieces: clean picture area of the source (above the burned-in captions), punch-in, graded panel over a blurred background
import json, subprocess, os
d = json.load(open('data.json')); SRC = '/tmp/claude-0/s/676519686802/scratchpad/fl/dl/rise.mp4'
os.makedirs('clips', exist_ok=True)
GRADE = "eq=contrast=1.08:saturation=1.08:brightness=0.01:gamma=0.98,colorbalance=rm=0.02:bm=-0.03:rh=0.02:bh=-0.02,unsharp=5:5:0.6"
PY = 340
HOOK = ',boxblur=26:3,eq=brightness=-0.10'   # hides the source's own intro text on the hook                     # panel top in the 1080x1920 frame; panel is 1080x1072
def run(i, c):
    z = c['z']; cw, ch = 720 / z, 714 / z
    x = 360 - cw / 2; y = min(max(172, 172 + 368 - ch / 2), 886 - ch)
    fc = (f"[0:v]crop=720:714:0:172,split[a][b];"
          f"[a]scale=1940:1924,crop=1080:1920,boxblur=28:2,eq=brightness={-0.42 if i < 2 else -0.22}:saturation={0.3 if i < 2 else 0.7}[bg];"
          f"[b]crop={cw:.1f}:{ch:.1f}:{x - 0:.1f}:{y - 172:.1f},scale=1080:1072:flags=lanczos,{GRADE}{HOOK if i < 2 else ''}[fg];"
          f"[bg][fg]overlay=0:{PY},fps=30,format=yuv420p,setsar=1[v];"
          f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.02,afade=t=out:st={c['d'] - 0.03:.3f}:d=0.03[au]")
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', f"{c['a']:.3f}", '-i', SRC, '-t', f"{c['d']:.3f}", '-filter_complex', fc,
                    '-map', '[v]', '-map', '[au]', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-c:a', 'pcm_s16le', f'clips/c{i:02d}.mkv'], check=True)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda ic: run(*ic), enumerate(d['prog'])))
print('ok', len(d['prog']))
