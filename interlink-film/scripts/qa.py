"""QA on the encoded film: exact duration, frame count, luminance flashes (<= 3 per second), audio loudness, a contact sheet from the MP4."""
import json, subprocess, sys, os
import numpy as np
from PIL import Image, ImageDraw

src, dst, sheet = sys.argv[1], sys.argv[2], sys.argv[3]
TL = json.load(open(os.path.join(os.path.dirname(__file__), '../src/timeline.json')))
D = float(sys.argv[4]) if len(sys.argv) > 4 else TL['dur']  # client cut: pass its length (the credit start)
# 1. exact container duration (video stream copied, audio trimmed)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-c:v', 'copy', '-af', f'atrim=0:{D}', '-c:a', 'aac', '-b:a', '256k', '-t', str(D), '-movflags', '+faststart', dst], check=True)
p = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames,duration', '-of', 'json', dst], capture_output=True, text=True).stdout)
print('format', p['format']['duration'], 's', round(int(p['format']['size']) / 1e6, 1), 'MB')
for s in p['streams']: print(' ', s.get('codec_name'), s.get('width'), s.get('height'), s.get('r_frame_rate'), 'frames', s.get('nb_frames'), 'dur', s.get('duration'))
# 2. luminance flashes: frame-mean luma, a flash = a jump of >= 20 % of full scale; count per 1 s window
y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', dst, '-vf', 'scale=54:96,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout, np.uint8)
y = y.reshape(-1, 96 * 54).mean(1) / 255; d = np.abs(np.diff(y)); ev = np.where(d >= 0.2)[0]
worst = max([((ev >= i) & (ev < i + 30)).sum() for i in range(len(y))] or [0])
print('luma jumps >= 20%:', [round(e / 30, 2) for e in ev], '| max in any 1 s:', worst, '(limit 3)')
# 3. loudness of the final file
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', dst, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
s = r[r.rindex('Summary:'):]; print('audio', ' '.join(s.split())[:200])
# 4. contact sheet from the encoded file (what the viewer gets)
ts = [1.2, 3.6, 6.2, 8.3, 11.5, 16.6, 19.6, 22.6, 25.8, 31.6, 34.6, 36.9, 39.6, 42.8, 45.4, 48.0, 50.4, 53.4, 56.4, 57.8, 59.8, 62.0, 66.2, 69.9, 73.0, 75.2, 77.2, 79.2, 81.6, 84.2, 87.2, 90.5, 92.6, 95.0]
ts = [t for t in ts if t < D - 0.05]
W, H = 216, 384; cols = 11; rows = (len(ts) + cols - 1) // cols
img = Image.new('RGB', (W * cols, (H + 20) * rows), (14, 14, 14)); dr = ImageDraw.Draw(img)
for i, t in enumerate(ts):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', dst, '-frames:v', '1', '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    fr = Image.frombytes('RGB', (W, H), raw); x, yy = (i % cols) * W, (i // cols) * (H + 20)
    img.paste(fr, (x, yy + 20)); dr.text((x + 5, yy + 4), f'{t:.1f}s', fill=(255, 200, 60))
img.save(sheet, quality=88); print('sheet', sheet)
