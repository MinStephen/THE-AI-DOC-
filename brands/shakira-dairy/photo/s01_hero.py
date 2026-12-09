import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
SAMPLES = int(os.environ.get("SAMPLES", 256)); SC = int(os.environ.get("SC", 100))
K = float(os.environ.get("K", 0.3))
s = reset(samples=SAMPLES); s.render.resolution_percentage = SC
world_color(srgb("#F2E6CC"), 0.12)
cyclorama(srgb("#E2C99C"), srgb("#B98F4E"), curve=0.6)
T = 0.03
marble_slab(size=(0.7, 0.36, T), loc=(0, 0.08, T))
lab = os.path.join(REFS, "label-wrap.png")
bottle("b1", lab, loc=(0.03, 0, T), rot=0.0)
glass_of_yoghurt((-0.075, 0.11, T))
vanilla_pod("pod1", [(-0.13, -0.055, T+0.0035), (-0.07, -0.07, T+0.0035), (-0.01, -0.062, T+0.0035)])
vanilla_pod("pod2", [(-0.14, -0.03, T+0.0035), (-0.09, -0.042, T+0.0035), (-0.035, -0.05, T+0.0035)])
camera((0.0, -0.62, 0.17), (-0.005, 0, 0.122), lens=80, dof=0.62, fstop=5.0)
area("key", (-0.6, -0.5, 0.6), (0, 0, 0.12), 1.0, 22*K, color=(1, 0.95, 0.88))
area("fill", (0.6, -0.55, 0.3), (0, 0, 0.12), 0.9, 6*K, color=(1, 0.97, 0.93))
area("rimL", (-0.3, 0.3, 0.3), (0, 0, 0.12), 0.12, 14*K, size_y=0.9)
area("rimR", (0.3, 0.3, 0.3), (0, 0, 0.12), 0.12, 14*K, size_y=0.9)
area("top", (0, 0.1, 0.9), (0, 0, 0), 0.6, 6*K)
render(os.path.join(HERE, "renders", os.environ.get("OUT", "01-hero.png")))
