"""(CHECK_ONLY=1: skip the encode and check dst as it is.) Delivery encode (H.264 CRF 18, max 14 Mbit/s) + QA on it: exact duration, frame count, luminance flashes (<= 3 per second), audio loudness, a contact sheet from the MP4."""
import json, subprocess, sys, os
import numpy as np
from PIL import Image, ImageDraw

src, dst, sheet = sys.argv[1], sys.argv[2], sys.argv[3]
TL = json.load(open(os.path.join(os.path.dirname(__file__), '../src/timeline.json')))
D = float(sys.argv[4]) if len(sys.argv) > 4 else TL['dur']  # client cut: pass its length (the credit start)
# 1. exact container duration (video stream copied, audio trimmed)
if os.environ.get('CHECK_ONLY') != '1': subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-maxrate', '14M', '-bufsize', '28M', '-pix_fmt', 'yuv420p', '-tune', 'grain', '-af', f'atrim=0:{D}', '-c:a', 'aac', '-b:a', '256k', '-t', str(D), '-movflags', '+faststart', dst], check=True)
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
ts = [1.0, 3.0, 4.9, 6.6, 9.0, 12.5, 16.5, 20.6, 23.6, 26.9, 28.6, 31.8, 34.0, 35.7, 38.6, 40.0, 41.6, 42.6, 44.8, 46.6, 47.2, 51.5, 53.7, 55.9, 57.6, 60.8, 63.5, 66.2, 69.2, 72.8, 75.9, 77.0, 78.6, 83.0, 85.5, 88.9, 90.6, 91.7, 92.5, 95.9, 98.6]
ts = [t for t in ts if t < D - 0.05]
W, H = 216, 384; cols = 11; rows = (len(ts) + cols - 1) // cols
img = Image.new('RGB', (W * cols, (H + 20) * rows), (14, 14, 14)); dr = ImageDraw.Draw(img)
for i, t in enumerate(ts):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', dst, '-frames:v', '1', '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    fr = Image.frombytes('RGB', (W, H), raw); x, yy = (i % cols) * W, (i // cols) * (H + 20)
    img.paste(fr, (x, yy + 20)); dr.text((x + 5, yy + 4), f'{t:.1f}s', fill=(255, 200, 60))
img.save(sheet, quality=88); print('sheet', sheet)
