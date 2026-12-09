"""Transparent-background bottle renders, used inside print artwork (billboard, truck, scooter box)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
SAMPLES = int(os.environ.get("SAMPLES", 192))
s = reset(w=900, h=1600, samples=SAMPLES)
s.render.film_transparent = True
world_color(srgb("#F2E6CC"), 0.15)
bottle("b1", os.path.join(REFS, "label-wrap.png"), loc=(0, 0, 0), rot=0.0, drops=int(os.environ.get("DROPS", 0)))
camera((0.0, -0.9, 0.105), (0.0, 0, 0.1035), lens=135)
area("key", (-0.55, -0.6, 0.4), (0, 0, 0.1), 0.8, 9, color=(1, 0.96, 0.9))
area("fill", (0.6, -0.6, 0.2), (0, 0, 0.1), 0.8, 3)
area("rimL", (-0.3, 0.25, 0.2), (0, 0, 0.1), 0.1, 6, size_y=0.8)
area("rimR", (0.3, 0.25, 0.2), (0, 0, 0.1), 0.1, 6, size_y=0.8)
render(os.path.join(HERE, "tex", os.environ.get("OUT", "bottle-cutout.png")))
