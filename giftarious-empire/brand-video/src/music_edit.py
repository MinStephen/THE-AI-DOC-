# Edit a real recorded track to the video: play its opening, then splice into its
# real ending so the final chord lands on the logo pop.
# python3 music_edit.py <track.mp3> <video_seconds> <out.wav>
# Track: "Moonlight" by Scott Buckley (CC BY 4.0), www.scottbuckley.com.au
import sys, subprocess, numpy as np, wave
src, L, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
SR = 48000
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                     capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)

FINAL_TRACK, FINAL_VIDEO = 233.31, 57.30      # last chord in the track -> logo pop in the video
OFF = FINAL_TRACK - FINAL_VIDEO                # outro: video t = track t - OFF
XF0, XF1, BODY_END = 53.95, 54.22, 55.10       # outro fades in XF0->XF1, body fades out XF0->BODY_END

n = int(L * SR); t = np.arange(n) / SR
y = np.zeros((n, 2))
# body: track 0 -> BODY_END
nb = int(BODY_END * SR); y[:nb] += x[:nb] * np.clip((BODY_END - t[:nb]) / (BODY_END - XF0), 0, 1)[:, None] ** .5
# outro from XF0 onward
i0 = int(XF0 * SR); j0 = int((XF0 + OFF) * SR); m = min(n - i0, len(x) - j0)
g = np.clip((t[i0:i0 + m] - XF0) / (XF1 - XF0), 0, 1) ** .5
# lift the (quieter) ending a little at the join, easing back to its own level by the final chord
lift = 10 ** (4.5 * np.clip((56.8 - t[i0:i0 + m]) / (56.8 - XF1), 0, 1) / 20)
y[i0:i0 + m] += x[j0:j0 + m] * (g * lift)[:, None]
# gentle tail fade so the ringing chord ends with the picture
fo = np.clip((L - t) / 2.2, 0, 1); y *= (fo ** 1.5)[:, None]
y[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR))[:, None]
pk = np.abs(y).max(); y *= min(1, 0.89 / pk)
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
print(out, L, 'peak', pk)
