import sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
SAMPLES = int(os.environ.get("SAMPLES", 256)); SC = int(os.environ.get("SC", 100))
K = float(os.environ.get("K", 0.45))
random.seed(4)
s = reset(samples=SAMPLES); s.render.resolution_percentage = SC
world_color(srgb("#EDE3D2"), 0.15)
# shop: floor + wall
floor = mat("floor", color=srgb("#B8B0A4"), rough=0.35)
wall = mat("wall", color=srgb("#E8DCC6"), rough=0.9)
box("floor", (6, 6, 0.02), (0, 0, -0.01), floor)
box("wall", (6, 0.05, 3), (0, 0.45, 1.5), wall)
navy = mat("navyMetal", color=srgb("#16294F"), rough=0.45, coat=0.1)
white = mat("whitePlastic", color=srgb("#F4F4F2"), rough=0.5)
steel = mat("steel", color=(0.6, 0.6, 0.6), rough=0.3, metal=1.0)
led = mat("led", color=(1, 1, 1), emit=(0.92, 0.96, 1.0), emit_s=12.0)
W, D, Hh = 0.64, 0.55, 1.95
y0, y1 = -D / 2, D / 2
# cabinet shell
box("side_l", (0.03, D, Hh), (-W / 2 + 0.015, 0.15, Hh / 2), navy, 0.004)
box("side_r", (0.03, D, Hh), (W / 2 - 0.015, 0.15, Hh / 2), navy, 0.004)
box("back", (W, 0.03, Hh), (0, 0.15 + D / 2 - 0.015, Hh / 2), white)
box("bottom", (W, D, 0.16), (0, 0.15, 0.08), navy, 0.004)
box("top", (W, D, 0.04), (0, 0.15, Hh - 0.02), navy, 0.004)
# interior side liners
box("lin_l", (0.005, D - 0.05, Hh - 0.4), (-W / 2 + 0.033, 0.15, Hh / 2), white)
box("lin_r", (0.005, D - 0.05, Hh - 0.4), (W / 2 - 0.033, 0.15, Hh / 2), white)
# header (lit sign)
hm, _ = img_mat("hdr", os.path.join(TEX, "fridge-header.png"), rough=0.3, coat=0.4)
hn = hm.node_tree.nodes; pb = hn["Principled BSDF"]
hm.node_tree.links.new(hn["Image Texture"].outputs[0], pb.inputs["Emission Color"])
pb.inputs["Emission Strength"].default_value = 0.6
fy = 0.15 - D / 2
quad("header", (-W / 2, fy - 0.002, Hh - 0.24), (W / 2, fy - 0.002, Hh - 0.24), (W / 2, fy - 0.002, Hh - 0.04), (-W / 2, fy - 0.002, Hh - 0.04), [hm, navy], thick=0)
box("hdr_box", (W, 0.02, 0.22), (0, fy + 0.01, Hh - 0.14), navy)
# door frame + glass
z0, z1 = 0.17, Hh - 0.25
box("df_l", (0.04, 0.04, z1 - z0), (-W / 2 + 0.02, fy - 0.02, (z0 + z1) / 2), navy, 0.003)
box("df_r", (0.04, 0.04, z1 - z0), (W / 2 - 0.02, fy - 0.02, (z0 + z1) / 2), navy, 0.003)
box("df_b", (W, 0.04, 0.04), (0, fy - 0.02, z0 + 0.02), navy, 0.003)
box("df_t", (W, 0.04, 0.04), (0, fy - 0.02, z1 - 0.02), navy, 0.003)
glass = thin_plastic("doorGlass", tint=(0.97, 0.98, 1.0), rough=0.0, ior=1.52)
quad("glass", (-W / 2 + 0.04, fy - 0.02, z0 + 0.04), (W / 2 - 0.04, fy - 0.02, z0 + 0.04), (W / 2 - 0.04, fy - 0.02, z1 - 0.04), (-W / 2 + 0.04, fy - 0.02, z1 - 0.04), [glass], thick=0)
box("handle", (0.018, 0.03, 0.5), (W / 2 - 0.06, fy - 0.06, 1.0), steel, 0.005)
# LED strips inside the front, both sides
box("led_l", (0.01, 0.01, z1 - z0 - 0.1), (-W / 2 + 0.04, fy + 0.03, (z0 + z1) / 2), led)
box("led_r", (0.01, 0.01, z1 - z0 - 0.1), (W / 2 - 0.04, fy + 0.03, (z0 + z1) / 2), led)
# shelves + bottles
shelf = thin_plastic("shelfGlass", rough=0.05)
lab = os.path.join(REFS, "label-wrap.png")
t35 = bottle("t35", lab, loc=(0, 0, -10))
t50 = bottle("t50", os.path.join(TEX, "label-50cl.png"), loc=(0, 0, -10), H=0.215, R=0.0373)
t1l = bottle("t1l", os.path.join(TEX, "label-1l.png"), loc=(0, 0, -10), H=0.26, R=0.0452)
levels = [(0.20, t1l, 0.0452), (0.52, t50, 0.0373), (0.82, t35, 0.033), (1.10, t35, 0.033), (1.38, t50, 0.0373)]
n = 0
for (z, tpl, R) in levels:
    box(f"shelf{z}", (W - 0.07, D - 0.06, 0.008), (0, 0.15, z - 0.004), shelf)
    box(f"lip{z}", (W - 0.07, 0.008, 0.018), (0, fy + 0.04, z + 0.006), mat(f"lipm{z}", color=srgb("#C99A3A"), rough=0.4))
    cols = int((W - 0.08) // (2 * R + 0.004))
    for i in range(cols):
        x = -(cols - 1) * (2 * R + 0.004) / 2 + i * (2 * R + 0.004)
        for j in range(3):
            y = fy + 0.07 + j * (2 * R + 0.006)
            clone(tpl, (x + random.uniform(-0.002, 0.002), y, z), rot=random.uniform(-0.12, 0.12), name=f"cl{n}")
            n += 1
cam = camera((-0.75, -2.25, 1.25), (0.02, 0.1, 1.02), lens=40, dof=2.3, fstop=5.6)
area("shop", (-1.5, -2.0, 2.6), (0, 0, 1.0), 2.0, 260*K, color=(1, 0.93, 0.84))
area("shop2", (1.6, -1.5, 2.2), (0, 0, 1.0), 1.5, 90*K, color=(1, 0.95, 0.88))
area("inside", (0, 0.1, Hh - 0.3), (0, 0.1, 0), 0.4, 25*K, color=(0.93, 0.96, 1.0))
render(os.path.join(HERE, "renders", os.environ.get("OUT", "05-fridge.png")))
