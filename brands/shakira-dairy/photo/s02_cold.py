import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
SAMPLES = int(os.environ.get("SAMPLES", 256)); SC = int(os.environ.get("SC", 100))
K = float(os.environ.get("K", 1.0))
s = reset(samples=SAMPLES); s.render.resolution_percentage = SC
world_color(srgb("#0B1630"), 0.0)
cyc = cyclorama(srgb("#0C1733"), srgb("#03060F"), curve=0.5, rough=0.25)
lab = os.path.join(REFS, "label-wrap.png")
bottle("b1", lab, loc=(0, 0, 0), rot=0.12, drops=int(os.environ.get("DROPS", 3500)))
bottle("b2", lab, loc=(0.10, 0.26, 0), rot=-0.3, drops=1500)
bottle("b3", lab, loc=(-0.11, 0.33, 0), rot=0.4, drops=1500)
# a couple of pods leaning
camera((0.0, -0.50, 0.075), (0.0, 0, 0.108), lens=75, dof=0.468, fstop=5.0)
area("key", (-0.45, -0.5, 0.3), (0, 0, 0.1), 0.5, 7*K, color=(1, 0.96, 0.9))
area("front", (0.35, -0.55, 0.12), (0, 0, 0.1), 0.35, 1.2*K, color=(1, 0.97, 0.92))
area("bgspot", (0, 0.25, 0.05), (0, 0.6, 0.35), 0.15, 2.0*K, color=(0.6, 0.7, 1.0))
area("rimL", (-0.28, 0.22, 0.2), (0, 0, 0.1), 0.08, 18*K, size_y=0.7, color=(1.0, 0.78, 0.42))
area("rimR", (0.28, 0.22, 0.2), (0, 0, 0.1), 0.08, 18*K, size_y=0.7, color=(1.0, 0.78, 0.42))
area("top", (0, 0.0, 0.6), (0, 0, 0), 0.3, 4*K)
s.render.use_border = bool(os.environ.get("BORDER"))
s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = 0.35, 0.65, 0.35, 0.65
s.render.use_crop_to_border = True
render(os.path.join(HERE, "renders", os.environ.get("OUT", "02-cold.png")))
