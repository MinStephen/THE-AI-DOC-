import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
SAMPLES = int(os.environ.get("SAMPLES", 256)); SC = int(os.environ.get("SC", 100))
K = float(os.environ.get("K", 1.0))
s = reset(w=1350, h=1080, samples=SAMPLES); s.render.resolution_percentage = SC
world_color(srgb("#F2E6CC"), 0.08)
cyclorama(srgb("#D8B472"), srgb("#A87A33"), curve=0.6, rough=0.5)
T = 0.03
marble_slab(size=(1.0, 0.4, T), loc=(0, 0.05, T))
bottle("s35", os.path.join(REFS, "label-wrap.png"), loc=(-0.135, -0.01, T), H=0.19, R=0.033, rot=0.05)
bottle("s1l", os.path.join(TEX, "label-1l.png"), loc=(0.0, 0.03, T), H=0.26, R=0.0452, rot=0.0)
bottle("s50", os.path.join(TEX, "label-50cl.png"), loc=(0.14, -0.01, T), H=0.215, R=0.0373, rot=-0.05)
vanilla_pod("pod1", [(-0.25, -0.09, T+0.0042), (-0.18, -0.11, T+0.0042), (-0.10, -0.105, T+0.0042)])
vanilla_pod("pod2", [(0.12, -0.12, T+0.0042), (0.19, -0.105, T+0.0042), (0.26, -0.11, T+0.0042)])
camera((0.0, -0.95, 0.30), (0.0, 0, 0.15), lens=65, dof=0.95, fstop=8)
area("key", (-0.7, -0.6, 0.7), (0, 0, 0.13), 1.2, 30*K*0.3, color=(1, 0.95, 0.88))
area("fill", (0.7, -0.6, 0.35), (0, 0, 0.13), 1.0, 8*K*0.3, color=(1, 0.97, 0.93))
area("rimL", (-0.45, 0.35, 0.35), (0, 0, 0.13), 0.15, 20*K*0.3, size_y=1.0)
area("rimR", (0.45, 0.35, 0.35), (0, 0, 0.13), 0.15, 20*K*0.3, size_y=1.0)
area("top", (0, 0.1, 1.0), (0, 0, 0), 0.8, 8*K*0.3)
render(os.path.join(HERE, "renders", os.environ.get("OUT", "03-lineup.png")))
