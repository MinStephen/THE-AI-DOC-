"""Real-ESRGAN x4plus (BSD-3, ONNX export) upscaler, tiled. usage: upscale.py MODEL IN OUT [maxside]
Output is the 4x result resized (Lanczos) so its long side is at most maxside (default 3000)."""
import sys, numpy as np, onnxruntime as ort
from PIL import Image
model, src, dst = sys.argv[1:4]; maxside = int(sys.argv[4]) if len(sys.argv) > 4 else 3000
so = ort.SessionOptions(); so.intra_op_num_threads = 4
s = ort.InferenceSession(model, so, providers=['CPUExecutionProvider'])
im = np.asarray(Image.open(src).convert('RGB'), dtype=np.float32) / 255.0
H, W, _ = im.shape; T, P = 256, 16; out = np.zeros((H * 4, W * 4, 3), np.float32)
for y in range(0, H, T):
    for x in range(0, W, T):
        y0, x0, y1, x1 = max(0, y - P), max(0, x - P), min(H, y + T + P), min(W, x + T + P)
        tile = im[y0:y1, x0:x1].transpose(2, 0, 1)[None]
        r = s.run(None, {'input': tile})[0][0].transpose(1, 2, 0)
        ty, tx = (y - y0) * 4, (x - x0) * 4; th, tw = (min(H, y + T) - y) * 4, (min(W, x + T) - x) * 4
        out[y * 4:y * 4 + th, x * 4:x * 4 + tw] = r[ty:ty + th, tx:tx + tw]
o = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))
k = min(1.0, maxside / max(o.size))
if k < 1: o = o.resize((round(o.width * k), round(o.height * k)), Image.LANCZOS)
o.save(dst, quality=93); print(dst, o.size)
