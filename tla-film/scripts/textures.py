"""Procedural textures: a seamless cork-board tile, film-grain frames, and a manila-paper tile. Writes public/tex/*."""
import os
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'tex')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def periodic_noise(n, beta):
    """Seamless 1/f^beta noise in [0,1] (FFT-filtered white noise wraps at the edges)."""
    f = np.fft.fftfreq(n)
    fx, fy = np.meshgrid(f, f)
    r = np.sqrt(fx ** 2 + fy ** 2); r[0, 0] = 1
    spec = np.fft.fft2(rng.standard_normal((n, n))) / r ** beta
    x = np.real(np.fft.ifft2(spec))
    return (x - x.min()) / (x.max() - x.min())

# ---------- cork: warm brown base, clustered granules (blurred speckle), dark pores, light flecks
N = 1024
base = periodic_noise(N, 1.7)
def blobs(sigma_px, density):
    w = (rng.random((N, N)) < density).astype(float)
    f = np.fft.fftfreq(N); fx, fy = np.meshgrid(f, f)
    g = np.exp(-2 * (np.pi * sigma_px) ** 2 * (fx ** 2 + fy ** 2))
    b = np.real(np.fft.ifft2(np.fft.fft2(w) * g)); return (b - b.min()) / (b.max() - b.min())
gran = 0.55 * blobs(2.2, 0.05) + 0.45 * blobs(1.0, 0.12)
gran = (gran - gran.mean()) / gran.std()
c_dark, c_light = np.array([88, 55, 28]), np.array([205, 158, 104])
t = np.clip(0.52 + 0.18 * (base - 0.5) * 2 + 0.16 * gran, 0, 1)[..., None]
img = c_dark * (1 - t) + c_light * t
fine = rng.random((N, N))
img[fine < 0.035] *= 0.55
img[fine > 0.985] = img[fine > 0.985] * 0.5 + np.array([226, 190, 140]) * 0.5
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'cork.jpg'), quality=90)

# ---------- manila folder paper
P = 512
p = 0.7 * periodic_noise(P, 1.2) + 0.3 * periodic_noise(P, 0.5)
man = np.array([214, 186, 132]) * (0.9 + 0.12 * p[..., None])
Image.fromarray(np.clip(man, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'manila.jpg'), quality=90)

# ---------- note paper (index cards, clipping)
q = periodic_noise(P, 1.0)
paper = np.array([246, 241, 228]) * (0.95 + 0.06 * q[..., None])
Image.fromarray(np.clip(paper, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'paper.jpg'), quality=92)

# ---------- film grain: 8 frames, mid-grey centred (use with mix-blend-mode: overlay)
for i in range(8):
    g = rng.normal(128, 30, (960, 540))
    g = np.clip(g, 0, 255).astype(np.uint8)
    Image.fromarray(g, 'L').save(os.path.join(OUT, f'grain{i}.png'))
print('textures ->', OUT)
