# v2 picture pieces. A-roll: clean part of the source (above the burned-in captions) fills the frame, its bottom fades into a
# blurred copy of itself. B-roll: centre crop to 9:16, slow push-in, same grade. All 1080x1920, 30 fps.
import json, subprocess, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import numpy as np
d = json.load(open('data.json')); SRC = '/tmp/claude-0/s/676519686802/scratchpad/fl/dl/rise.mp4'
os.makedirs('clips', exist_ok=True); os.makedirs('bclips', exist_ok=True)
GRADE = "eq=contrast=1.08:saturation=1.08:brightness=0.01:gamma=0.98,colorbalance=rm=0.02:bm=-0.03:rh=0.02:bh=-0.02"
CW, FH = 520, 1484                     # crop width in the source, height of the sharp picture in the frame
m = np.full((FH, 1080), 255, np.uint8); m[FH - 340:] = (255 * (1 - np.linspace(0, 1, 340)) ** 1.4).astype(np.uint8)[:, None]
Image.fromarray(m).save('mask.png')
def run(cmd): subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *cmd], check=True)
def aroll(i, c):
    z = 1.0 if c['z'] <= 1.0 else 1.07          # gentler punch-in than v1: the frame is already close
    cw, ch = CW / z, 714 / z; x = 360 - cw / 2; y = min(max(0, 368 - ch / 2), 714 - ch) if z > 1 else 0
    fc = (f"[0:v]crop=720:714:0:172,split[a][b];"
          f"[a]scale=1936:1920,crop=1080:1920,boxblur=34:2,eq=brightness=-0.12:saturation=0.9[bg];"
          f"[b]crop={cw:.1f}:{ch:.1f}:{x:.1f}:{y:.1f},scale=1080:{FH}:flags=lanczos,unsharp=5:5:0.7,{GRADE},format=rgba[f0];"
          f"[1:v]format=gray[m];[f0][m]alphamerge[fg];[bg][fg]overlay=0:0,fps=30,format=yuv420p,setsar=1[v];"
          f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.02,afade=t=out:st={c['d'] - 0.03:.3f}:d=0.03[au]")
    run(['-ss', f"{c['a']:.3f}", '-i', SRC, '-loop', '1', '-i', 'mask.png', '-t', f"{c['d']:.3f}", '-filter_complex', fc,
         '-map', '[v]', '-map', '[au]', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-c:a', 'pcm_s16le', f'clips/c{i:02d}.mkv'])
def broll(i, b):
    dur = b['b'] - b['a']; w, h = map(int, subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', b['f']], capture_output=True, text=True).stdout.strip().split(','))
    if h > w: crop = f"scale=1080:1920"
    else: cw = h * 9 / 16; x = min(max(0, w * b['fx'] - cw / 2), w - cw); crop = f"crop={cw:.1f}:{h}:{x:.1f}:0,scale=1080:1920:flags=lanczos"
    z = b['z']
    vf = (f"{crop},fps=30,scale=w='trunc(1080*(1+{z}*t/{dur:.3f})/2)*2':h=-2:eval=frame:flags=lanczos,crop=1080:1920,setsar=1,"
          f"unsharp=5:5:0.5,{GRADE},vignette=angle=0.5,format=yuv420p")
    run(['-ss', str(b['ss']), '-i', b['f'], '-t', f'{dur:.3f}', '-an', '-vf', vf, '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', f'bclips/b{i:02d}.mkv'])
with ThreadPoolExecutor(4) as ex:
    list(ex.map(lambda ic: aroll(*ic), enumerate(d['prog']))); list(ex.map(lambda ib: broll(*ib), enumerate(d['broll'])))
print('ok', len(d['prog']), 'a-roll', len(d['broll']), 'b-roll')
