import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
SAMPLES = int(os.environ.get("SAMPLES", 256)); SC = int(os.environ.get("SC", 100))
K = float(os.environ.get("K", 1.0))
s = reset(samples=SAMPLES); s.render.resolution_percentage = SC
world_color(srgb("#F2E6CC"), 0.1)
cyclorama(srgb("#E9DCC4"), srgb("#CDB48A"), curve=0.8, rough=0.7)
lab = os.path.join(REFS, "label-wrap.png")
c = carton((0, 0.02, 0), front_png=os.path.join(TEX, "carton-front.png"), side_png=os.path.join(TEX, "carton-side.png"),
           kraft_png=os.path.join(TEX, "kraft.png"))
d = 0.0665
for i in range(4):
    for j in range(3):
        bottle(f"cb{i}{j}", lab, loc=(-1.5 * d + i * d, 0.02 - d + j * d, 0.004), rot=0.4 * i + 0.9 * j)
bottle("out1", lab, loc=(0.215, -0.11, 0), rot=0.0)
bottle("out2", lab, loc=(0.285, -0.035, 0), rot=0.6)
camera((-0.26, -0.80, 0.36), (0.06, 0.0, 0.085), lens=46, dof=0.92, fstop=8)
area("key", (-0.8, -0.5, 0.9), (0, 0, 0.1), 1.2, 30*K*0.3, color=(1, 0.95, 0.88))
area("fill", (0.8, -0.7, 0.4), (0, 0, 0.1), 1.0, 8*K*0.3, color=(1, 0.97, 0.93))
area("rim", (0.3, 0.7, 0.6), (0, 0, 0.1), 0.6, 15*K*0.3)
render(os.path.join(HERE, "renders", os.environ.get("OUT", "04-carton.png")))
