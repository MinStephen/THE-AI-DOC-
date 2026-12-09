"""Branded box delivery truck, outdoors (Nishita sky + sun)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
SAMPLES = int(os.environ.get("SAMPLES", 256)); SC = int(os.environ.get("SC", 100))
s = reset(w=1620, h=1080, samples=SAMPLES); s.render.resolution_percentage = SC
s.view_settings.look = 'AgX - Base Contrast'
# sky
nt = s.world.node_tree
sky = nt.nodes.new("ShaderNodeTexSky")
try:
    sky.sky_type = 'NISHITA'
except Exception:
    pass
sky.sun_elevation = math.radians(38)
sky.sun_rotation = math.radians(200)
nt.links.new(sky.outputs[0], nt.nodes["Background"].inputs[0])
nt.nodes["Background"].inputs[1].default_value = float(os.environ.get("SKY", 0.25))
sun = bpy.data.lights.new("sun", 'SUN'); sun.energy = float(os.environ.get("SUN", 3.5)); sun.angle = math.radians(1.5)
so = bpy.data.objects.new("sun", sun); link(so)
so.rotation_euler = (math.radians(52), 0, math.radians(200 + 90))

paint = mat("paint", color=srgb("#F4F4F1"), rough=0.25, coat=1.0, coat_r=0.05)
dark = mat("dark", color=srgb("#1A1C1F"), rough=0.5)
rubber = mat("rubber", color=srgb("#151515"), rough=0.85)
metal = mat("metal", color=(0.7, 0.7, 0.7), rough=0.25, metal=1.0)
glass = mat("winglass", color=srgb("#0A0F14"), rough=0.02, coat=1.0, coat_r=0.0)
lamp = mat("lamp", color=(0.9, 0.9, 0.9), rough=0.05, metal=0.6)
navy = mat("navyPaint", color=srgb("#16294F"), rough=0.3, coat=1.0)

# ground: asphalt + kerb + pavement
asp = bpy.data.materials.new("asphalt"); asp.use_nodes = True
a = asp.node_tree; p = a.nodes["Principled BSDF"]
nz = a.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 400; nz.inputs["Detail"].default_value = 8
rp = a.nodes.new("ShaderNodeValToRGB")
rp.color_ramp.elements[0].color = (*srgb("#2C2C2E"), 1); rp.color_ramp.elements[1].color = (*srgb("#5A5856"), 1)
a.links.new(nz.outputs[0], rp.inputs[0]); a.links.new(rp.outputs[0], p.inputs["Base Color"])
p.inputs["Roughness"].default_value = 0.9
bp = a.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.3
a.links.new(nz.outputs[0], bp.inputs["Height"]); a.links.new(bp.outputs[0], p.inputs["Normal"])
box("road", (80, 40, 0.02), (0, -12, -0.01), asp)
pave = mat("pave", color=srgb("#A9A398"), rough=0.85)
box("kerb", (80, 0.3, 0.15), (0, 3.2, 0.075), mat("kerbm", color=srgb("#C9C4BA"), rough=0.8))
box("pavement", (80, 4, 0.15), (0, 5.35, 0.075), pave)
# backdrop buildings (soft, out of focus)
import random
random.seed(3)
cols = ["#D9CBB3", "#E7DFD0", "#C7B79C", "#EDE6DA", "#BFA98A", "#E2D3BC"]
x = -22
while x < 22:
    w = random.uniform(4, 9); h = random.uniform(4, 11)
    box(f"bld{x:.0f}", (w, 6, h), (x + w / 2, 10.5, h / 2), mat(f"bm{x:.0f}", color=srgb(random.choice(cols)), rough=0.9))
    x += w + random.uniform(0.2, 1.5)
# a few palm-ish green blobs (trees) for an Uyo street feel
leaf = mat("leaf", color=srgb("#4E6B35"), rough=0.8)
for tx in (-14, -5, 6, 15):
    box(f"trunk{tx}", (0.25, 0.25, 4), (tx, 6.5, 2), mat(f"tr{tx}", color=srgb("#6B5A45"), rough=0.9))
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.8, location=(tx, 6.5, 4.6))
    o = bpy.context.active_object; o.scale = (1.3, 1.3, 0.8); o.data.materials.append(leaf)

# ---- truck ----
L0, L1 = -3.3, 1.1          # box x range
BZ0, BZ1 = 1.05, 3.25       # box z range
HW = 1.08                   # half width of box
box("cargo", (L1 - L0, 2 * HW, BZ1 - BZ0), ((L0 + L1) / 2, 0, (BZ0 + BZ1) / 2), paint, 0.04)
# side art (faces -Y) and the other side
art, _ = img_mat("truckart", os.path.join(TEX, "truck-art.png"), rough=0.3, coat=0.8)
quad("side_art", (L0 + 0.05, -HW - 0.003, BZ0 + 0.05), (L1 - 0.05, -HW - 0.003, BZ0 + 0.05),
     (L1 - 0.05, -HW - 0.003, BZ1 - 0.05), (L0 + 0.05, -HW - 0.003, BZ1 - 0.05), [art], thick=0)
# front face of box above cab: navy with logo
hdr, _ = img_mat("boxfront", os.path.join(TEX, "truck-front.png"), rough=0.3, coat=0.8)
quad("box_front", (L1 + 0.003, -HW + 0.05, 3.0), (L1 + 0.003, HW - 0.05, 3.0), (L1 + 0.003, HW - 0.05, BZ1 - 0.05), (L1 + 0.003, -HW + 0.05, BZ1 - 0.05), [hdr], thick=0)
# rails along box bottom
box("rail", (L1 - L0, 2 * HW + 0.02, 0.08), ((L0 + L1) / 2, 0, BZ0 - 0.02), dark)
# chassis
box("chassis_l", (5.6, 0.12, 0.25), (-0.6, -0.45, 0.85), dark)
box("chassis_r", (5.6, 0.12, 0.25), (-0.6, 0.45, 0.85), dark)
# cab
C0, C1 = 1.15, 2.85
box("cab", (C1 - C0, 2.0, 2.05), ((C0 + C1) / 2, 0, 0.75 + 2.05 / 2), paint, 0.12)
box("cab_low", (C1 - C0 + 0.02, 2.02, 0.35), ((C0 + C1) / 2 + 0.01, 0, 0.92), navy, 0.05)
# windscreen + side window
quad("windscreen", (C1 + 0.004, -0.92, 1.85), (C1 + 0.004, 0.92, 1.85), (C1 + 0.004, 0.88, 2.65), (C1 + 0.004, -0.88, 2.65), [glass], thick=0)
quad("sidewin", (C0 + 0.75, -1.004, 1.85), (C1 - 0.12, -1.004, 1.85), (C1 - 0.12, -1.004, 2.6), (C0 + 0.85, -1.004, 2.6), [glass], thick=0)
# door decal (brand mark)
dm, _ = img_mat("doormark", os.path.join(TEX, "door-mark.png"), rough=0.3, coat=0.8)
dm.blend_method = 'BLEND' if hasattr(dm, "blend_method") else None
quad("doormark", (C0 + 0.95, -1.005, 1.25), (C0 + 1.45, -1.005, 1.25), (C0 + 1.45, -1.005, 1.75), (C0 + 0.95, -1.005, 1.75), [dm], thick=0)
# grille, lamps, bumper
box("grille", (0.03, 1.2, 0.45), (C1 + 0.01, 0, 1.38), dark)
box("lampL", (0.04, 0.32, 0.18), (C1 + 0.01, -0.78, 1.42), lamp)
box("lampR", (0.04, 0.32, 0.18), (C1 + 0.01, 0.78, 1.42), lamp)
box("bumper", (0.2, 2.05, 0.28), (C1 + 0.05, 0, 0.75), dark, 0.03)
# mirrors
for sy in (-1, 1):
    box(f"marm{sy}", (0.05, 0.25, 0.04), (C1 - 0.05, sy * 1.12, 2.3), dark)
    box(f"mirror{sy}", (0.06, 0.1, 0.38), (C1 - 0.08, sy * 1.25, 2.2), dark, 0.02)


def wheel(x, y, w=0.28, r=0.42):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=r, depth=w, location=(x, y, r), rotation=(math.pi / 2, 0, 0))
    t = bpy.context.active_object; t.data.materials.append(rubber)
    b = t.modifiers.new("b", 'BEVEL'); b.width = 0.07; b.segments = 6
    for pg in t.data.polygons: pg.use_smooth = True
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r * 0.58, depth=w + 0.02, location=(x, y, r), rotation=(math.pi / 2, 0, 0))
    rim = bpy.context.active_object; rim.data.materials.append(metal)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r * 0.2, depth=w + 0.06, location=(x, y, r), rotation=(math.pi / 2, 0, 0))
    bpy.context.active_object.data.materials.append(dark)


for x in (2.05, -1.55):
    wheel(x, -0.9)
    wheel(x, 0.9)
# arch shadows
box("arch_f", (1.0, 0.05, 0.35), (2.05, -1.0, 0.95), dark)

camera((7.4, -8.6, 1.45), (-0.4, 0, 1.75), lens=40, dof=11.3, fstop=7.1)
render(os.path.join(HERE, "renders", os.environ.get("OUT", "07-truck.png")))
