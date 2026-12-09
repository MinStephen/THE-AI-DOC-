"""Shakira Dairy - Blender (Cycles) studio product photography helpers.
Units: metres. Bottle profiles are in cm and scaled.
"""
import bpy, bmesh, math, os
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
REFS = os.path.join(HERE, "..", "refs")
TEX = os.path.join(HERE, "tex")

NAVY = (0.0080, 0.0242, 0.0762)      # #16294F linear
CREAM = (0.888, 0.791, 0.604)        # #F2E6CC linear
GOLD = (0.584, 0.323, 0.041)         # #C99A3A linear
MILK = (0.960, 0.930, 0.856)


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def reset(w=1080, h=1350, samples=256):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    try:
        s.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception:
        pass
    s.cycles.max_bounces = 16
    s.cycles.transmission_bounces = 16
    s.cycles.glossy_bounces = 8
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.cycles.blur_glossy = 1.0
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.resolution_percentage = 100
    s.render.image_settings.file_format = 'PNG'
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.film_transparent = False
    world = bpy.data.worlds.new("W")
    s.world = world
    world.use_nodes = True
    return s


def world_color(col, strength=0.4):
    nt = bpy.context.scene.world.node_tree
    bg = nt.nodes.get("Background")
    bg.inputs[0].default_value = (*col, 1)
    bg.inputs[1].default_value = strength


def mat(name, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    for k, v in kw.items():
        key = {"color": "Base Color", "rough": "Roughness", "metal": "Metallic",
               "trans": "Transmission Weight", "ior": "IOR", "sss": "Subsurface Weight",
               "sss_r": "Subsurface Radius", "spec": "Specular IOR Level",
               "coat": "Coat Weight", "coat_r": "Coat Roughness",
               "emit": "Emission Color", "emit_s": "Emission Strength", "alpha": "Alpha"}[k]
        if k == "color" or k == "emit":
            v = (*v, 1)
        p.inputs[key].default_value = v
    return m


def img_mat(name, path, rough=0.35, coat=0.0, bump=0.0, extension='REPEAT'):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(path)
    t.extension = extension
    t.interpolation = 'Cubic'
    nt.links.new(t.outputs[0], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = rough
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Coat Roughness"].default_value = 0.08
    if bump:
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = 900
        b = nt.nodes.new("ShaderNodeBump")
        b.inputs["Strength"].default_value = bump
        nt.links.new(n.outputs[0], b.inputs["Height"])
        nt.links.new(b.outputs[0], p.inputs["Normal"])
    return m, t


def link(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def lathe(name, prof, segs=128, cap_top=True, cap_bot=True, uv=False, smooth=True):
    """prof: list of (r, z) in metres, bottom to top."""
    bm = bmesh.new()
    rings = []
    for (r, z) in prof:
        ring = []
        for i in range(segs):
            a = 2 * math.pi * i / segs
            ring.append(bm.verts.new((r * math.sin(a), -r * math.cos(a), z)))
        rings.append(ring)
    uvl = bm.loops.layers.uv.new("UVMap") if uv else None
    zs = [p[1] for p in prof]
    z0, z1 = min(zs), max(zs)
    for j in range(len(rings) - 1):
        for i in range(segs):
            i2 = (i + 1) % segs
            f = bm.faces.new((rings[j][i], rings[j][i2], rings[j + 1][i2], rings[j + 1][i]))
            if uv:
                us = [i / segs, (i + 1) / segs, (i + 1) / segs, i / segs]
                vs = [j, j, j + 1, j + 1]
                for l, u_, jj in zip(f.loops, us, vs):
                    # u=0.5 faces camera (-Y). a=0 at -Y, so shift by 0.5
                    l[uvl].uv = ((u_ + 0.5) % 1.0 if not (u_ == 1.0) else 1.5 % 1.0 or 1.0,
                                 (prof[jj][1] - z0) / (z1 - z0))
    if cap_bot and prof[0][0] > 0:
        bm.faces.new(list(reversed(rings[0])))
    if cap_top and prof[-1][0] > 0:
        bm.faces.new(rings[-1])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    link(ob)
    if smooth:
        for poly in me.polygons:
            poly.use_smooth = True
    return ob


def label_cyl(name, r, z0, z1, segs=192):
    """Cylinder with seam-safe UVs: u in [0,1] going around, u=0.5 facing -Y (camera)."""
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new("UVMap")
    bot, top = [], []
    for i in range(segs + 1):
        a = 2 * math.pi * (i / segs - 0.5)  # i=segs/2 -> a=0 -> -Y
        x, y = r * math.sin(a), -r * math.cos(a)
        bot.append(bm.verts.new((x, y, z0)))
        top.append(bm.verts.new((x, y, z1)))
    for i in range(segs):
        f = bm.faces.new((bot[i], bot[i + 1], top[i + 1], top[i]))
        for l, uvv in zip(f.loops, [(i / segs, 0), ((i + 1) / segs, 0), ((i + 1) / segs, 1), (i / segs, 1)]):
            l[uvl].uv = uvv
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    link(ob)
    for poly in me.polygons:
        poly.use_smooth = True
    return ob


# ---------- bottle ----------
def bottle_profile(H=0.19, R=0.033):
    """Profile of a drinking-yoghurt PET bottle, scaled by height H and radius R (35cl defaults)."""
    k = H / 0.19
    pts_cm = [  # (r, z) cm for the 19cm bottle, outer surface
        (0.0, 0.0), (2.6, 0.0), (3.05, 0.15), (3.25, 0.5), (3.3, 1.0),
        (3.3, 2.6), (3.22, 2.9), (3.3, 3.2),            # small grip groove under label
        (3.3, 12.4), (3.22, 12.7), (3.3, 13.0),          # groove above label
        (3.3, 13.6), (3.2, 14.4), (2.95, 15.2), (2.55, 16.0), (2.1, 16.7),
        (1.75, 17.3), (1.55, 17.8), (1.5, 18.0), (1.5, 18.15),
        (1.78, 18.2), (1.78, 18.4), (1.5, 18.45), (1.5, 18.6)]
    sr = R / 0.033
    return [(r / 100 * sr, z / 100 * k) for r, z in pts_cm]


def materials():
    if "PET" in bpy.data.materials:
        return
    thin_plastic("PET")
    liq = mat("Yoghurt", color=srgb("#FFF5E1"), rough=0.4, sss=0.15, sss_r=(0.9, 0.75, 0.5))
    liq.node_tree.nodes["Principled BSDF"].inputs["Subsurface Scale"].default_value = 0.0015
    liq.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (*srgb("#FFF3DC"), 1)
    liq.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = float(os.environ.get("LIQGLOW", 0.18))
    cap = bpy.data.materials.new("Cap")
    cap.use_nodes = True
    nt = cap.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*srgb("#16294F"), 1)
    p.inputs["Roughness"].default_value = 0.32
    p.inputs["Coat Weight"].default_value = 0.3
    # vertical knurl ribs
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    mth = nt.nodes.new("ShaderNodeMath"); mth.operation = 'ARCTAN2'
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 60
    sn = nt.nodes.new("ShaderNodeMath"); sn.operation = 'SINE'
    b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = 0.35
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    nt.links.new(sep.outputs[1], mth.inputs[0]); nt.links.new(sep.outputs[0], mth.inputs[1])
    nt.links.new(mth.outputs[0], mul.inputs[0]); nt.links.new(mul.outputs[0], sn.inputs[0])
    nt.links.new(sn.outputs[0], b.inputs["Height"]); nt.links.new(b.outputs[0], p.inputs["Normal"])


def thin_plastic(name, tint=(1, 1, 1), rough=0.04, ior=1.5):
    """Thin clear film: fresnel mix of transparent + glossy (no refraction darkening)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != 'OUTPUT_MATERIAL':
            nt.nodes.remove(n)
    out = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'][0]
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); tr.inputs[0].default_value = (*tint, 1)
    gl = nt.nodes.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = rough
    fr = nt.nodes.new("ShaderNodeFresnel"); fr.inputs["IOR"].default_value = ior
    mx = nt.nodes.new("ShaderNodeMixShader")
    # boost reflection a bit so edges read as plastic
    mth = nt.nodes.new("ShaderNodeMath"); mth.operation = 'MULTIPLY'; mth.inputs[1].default_value = 1.6
    cl = nt.nodes.new("ShaderNodeClamp")
    nt.links.new(fr.outputs[0], mth.inputs[0]); nt.links.new(mth.outputs[0], cl.inputs[0])
    nt.links.new(cl.outputs[0], mx.inputs[0])
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs[0])
    return m


def bottle(name, label_png, loc=(0, 0, 0), H=0.19, R=0.033, rot=0.0, label_z=(0.036, 0.121),
           fill=0.90, drops=0):
    materials()
    prof = bottle_profile(H, R)
    shell = lathe(name + "_pet", prof)
    shell.data.materials.append(bpy.data.materials["PET"])
    # liquid: inset profile, up to fill height (fraction of bottle body to shoulder)
    zmax = prof[-1][1]
    zfill = zmax * fill
    lp = []
    for r, z in prof:
        if z <= zfill:
            lp.append((max(r - 0.0007 * (R / 0.033), 0), max(z, 0.0008)))
    # top of liquid
    import bisect
    rr = None
    for (r1, z1), (r2, z2) in zip(prof, prof[1:]):
        if z1 <= zfill <= z2 and z2 > z1:
            rr = r1 + (r2 - r1) * (zfill - z1) / (z2 - z1) - 0.0007
    lp.append((rr, zfill))
    lp[0] = (0.0, lp[0][1])
    liq = lathe(name + "_liq", lp)
    liq.data.materials.append(bpy.data.materials["Yoghurt"])
    # label (wraps the body)
    k = H / 0.19
    z0, z1 = label_z[0] * k, label_z[1] * k
    lab = label_cyl(name + "_lab", R + 0.0003 * (R / 0.033), z0, z1)
    lm, _ = img_mat(name + "_labmat", label_png, rough=0.28, coat=0.35, extension='EXTEND')
    lab.data.materials.append(lm)
    # cap
    capz0 = 0.1845 * k
    cap = lathe(name + "_cap", [(0, capz0), (0.0186 * (R / 0.033), capz0),
                                (0.0188 * (R / 0.033), capz0 + 0.003 * k),
                                (0.0188 * (R / 0.033), capz0 + 0.020 * k),
                                (0.0182 * (R / 0.033), capz0 + 0.0215 * k), (0.0, capz0 + 0.0218 * k)],
                segs=128)
    cap.data.materials.append(bpy.data.materials["Cap"])
    bev = cap.modifiers.new("bev", 'BEVEL'); bev.width = 0.0006; bev.segments = 3
    parts = [shell, liq, lab, cap]
    root = bpy.data.objects.new(name, None); link(root)
    for p_ in parts:
        p_.parent = root
    root.location = loc
    root.rotation_euler = (0, 0, rot)
    if drops:
        add_drops(shell, drops, R, prof=prof)
    return root


def add_drops(target, count, R, prof=None, seed=7, zrange=(0.012, 0.150), label_clear=(0.036, 0.121)):
    """Condensation: many small flattened spheres sitting on the bottle surface."""
    import random
    from mathutils import Matrix
    random.seed(seed)
    if "DropMat" not in bpy.data.materials:
        thin_plastic("DropMat", rough=0.02, ior=1.33)
    prof = prof or bottle_profile()
    def rad(z):
        for (r1, z1), (r2, z2) in zip(prof, prof[1:]):
            if z1 <= z <= z2 and z2 > z1:
                return r1 + (r2 - r1) * (z - z1) / (z2 - z1)
        return R
    import numpy as np
    # unit sphere template
    U, V = 12, 6
    tv = [(0, 0, -1)]
    for vi in range(1, V):
        th = -math.pi / 2 + math.pi * vi / V
        for ui in range(U):
            ph = 2 * math.pi * ui / U
            tv.append((math.cos(th) * math.cos(ph), math.cos(th) * math.sin(ph), math.sin(th)))
    tv.append((0, 0, 1))
    tv = np.array(tv)
    tf = []
    for ui in range(U):
        tf.append((0, 1 + (ui + 1) % U, 1 + ui))
    for vi in range(V - 2):
        for ui in range(U):
            a = 1 + vi * U + ui; b = 1 + vi * U + (ui + 1) % U
            tf.append((a, b, b + U, a + U))
    top = len(tv) - 1
    for ui in range(U):
        tf.append((1 + (V - 2) * U + ui, 1 + (V - 2) * U + (ui + 1) % U, top))
    verts, faces = [], []
    for k in range(count):
        a = random.uniform(-math.pi * 0.75, math.pi * 0.75)
        z = random.uniform(*zrange)
        # keep the front of the label mostly clear
        if label_clear and label_clear[0] < z < label_clear[1] and abs(a) < 0.9 and random.random() < 0.8:
            continue
        r = rad(z)
        size = 0.0007 * (R / 0.033) * (random.random() ** 3 * 1.8 + 0.3)
        n = Vector((math.sin(a), -math.cos(a), 0))
        pos = Vector((r * math.sin(a), -r * math.cos(a), z)) + n * size * 0.1
        q = n.to_track_quat('Z', 'Y').to_matrix()
        M = np.array(q) @ np.diag((size, size * random.uniform(1.0, 1.5), size * 0.5))
        vv = tv @ M.T + np.array(pos)
        off = len(verts)
        verts.extend(vv.tolist())
        faces.extend([tuple(x + off for x in f) for f in tf])
    me = bpy.data.meshes.new(target.name + "_drops")
    me.from_pydata(verts, [], faces)
    me.update()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(target.name + "_drops", me)
    link(ob)
    ob.data.materials.append(bpy.data.materials["DropMat"])
    ob.parent = target.parent
    return ob


# ---------- studio ----------
def cyclorama(col_floor, col_wall=None, size=4.0, curve=0.6, name="cyc", rough=0.6, marble=False):
    bm = bmesh.new()
    pts = []
    steps = 24
    # profile in Y-Z plane: floor from y=-size to 0, curve up radius curve, wall up to size
    for i in range(10):
        pts.append((-size + i * (size / 10), 0))
    for i in range(steps + 1):
        a = -math.pi / 2 + (math.pi / 2) * i / steps
        pts.append((curve * math.cos(a + math.pi / 2) * 0 + curve * math.sin(math.pi / 2 * i / steps), curve - curve * math.cos(math.pi / 2 * i / steps)))
    for i in range(1, 10):
        pts.append((curve, curve + i * size / 10))
    vs0, vs1 = [], []
    for (y, z) in pts:
        vs0.append(bm.verts.new((-size, y, z)))
        vs1.append(bm.verts.new((size, y, z)))
    for i in range(len(pts) - 1):
        bm.faces.new((vs0[i], vs1[i], vs1[i + 1], vs0[i + 1]))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    link(ob)
    for p in me.polygons:
        p.use_smooth = True
    m = bpy.data.materials.new(name + "_m")
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Roughness"].default_value = rough
    if col_wall is None:
        p.inputs["Base Color"].default_value = (*col_floor, 1)
    else:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs[1].default_value = 0.0
        mr.inputs[2].default_value = 1.2
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = (*col_floor, 1)
        ramp.color_ramp.elements[1].color = (*col_wall, 1)
        nt.links.new(tc.outputs["Object"], sep.inputs[0])
        nt.links.new(sep.outputs[2], mr.inputs[0])
        nt.links.new(mr.outputs[0], ramp.inputs[0])
        nt.links.new(ramp.outputs[0], p.inputs["Base Color"])
    ob.data.materials.append(m)
    return ob


def marble_slab(size=(0.9, 0.5, 0.03), loc=(0, 0, 0), base="#F3EDE3", vein="#D9CFC1"):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(loc[0], loc[1], loc[2] - size[2] / 2))
    ob = bpy.context.active_object
    ob.scale = size
    bev = ob.modifiers.new("b", 'BEVEL'); bev.width = 0.003; bev.segments = 4
    m = bpy.data.materials.new("marble")
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Roughness"].default_value = 0.12
    p.inputs["Coat Weight"].default_value = 0.4
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 4.0
    n.inputs["Detail"].default_value = 12
    n.inputs["Distortion"].default_value = 2.5
    w = nt.nodes.new("ShaderNodeTexWave")
    w.inputs["Scale"].default_value = 3.0
    w.inputs["Distortion"].default_value = 9.0
    w.inputs["Detail"].default_value = 6
    nt.links.new(n.outputs[0], w.inputs["Vector"]) if False else None
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (*srgb(vein), 1)
    ramp.color_ramp.elements[1].position = 0.06
    ramp.color_ramp.elements[1].color = (*srgb(base), 1)
    nt.links.new(w.outputs[1], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], p.inputs["Base Color"])
    ob.data.materials.append(m)
    return ob


def area(name, loc, target, size, power, color=(1, 1, 1), shape='RECTANGLE', size_y=None, visible=True):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.shape = shape
    ld.size = size
    if size_y:
        ld.size_y = size_y
    ld.energy = power
    ld.color = color
    ob = bpy.data.objects.new(name, ld)
    link(ob)
    ob.location = loc
    look_at(ob, target)
    ob.visible_camera = False
    return ob


def look_at(ob, target):
    d = Vector(target) - Vector(ob.location)
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def camera(loc, target, lens=85, dof=None, fstop=4.0, shift_y=0.0):
    cd = bpy.data.cameras.new("cam")
    cd.lens = lens
    cd.shift_y = shift_y
    ob = bpy.data.objects.new("cam", cd)
    link(ob)
    ob.location = loc
    look_at(ob, target)
    bpy.context.scene.camera = ob
    if dof:
        cd.dof.use_dof = True
        cd.dof.focus_distance = dof
        cd.dof.aperture_fstop = fstop
    return ob


def vanilla_pod(name, pts, r=0.0042):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 4
    cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
    # taper ends
    for i, bp in enumerate(sp.bezier_points):
        bp.radius = 0.35 if i in (0, len(pts) - 1) else 1.0
    ob = bpy.data.objects.new(name, cu)
    link(ob)
    if "PodMat" not in bpy.data.materials:
        m = bpy.data.materials.new("PodMat")
        m.use_nodes = True
        nt = m.node_tree
        p = nt.nodes["Principled BSDF"]
        p.inputs["Base Color"].default_value = (*srgb("#2A1A10"), 1)
        p.inputs["Roughness"].default_value = 0.42
        p.inputs["Coat Weight"].default_value = 0.25
        w = nt.nodes.new("ShaderNodeTexWave")
        w.wave_type = 'BANDS'
        w.inputs["Scale"].default_value = 90
        w.inputs["Distortion"].default_value = 4
        b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = 0.5
        nt.links.new(w.outputs[1], b.inputs["Height"])
        nt.links.new(b.outputs[0], p.inputs["Normal"])
    ob.data.materials.append(bpy.data.materials["PodMat"])
    return ob


def glass_of_yoghurt(loc, r=0.034, h=0.10, fill=0.8):
    g = bpy.data.materials.get("Glass") or thin_plastic("Glass", rough=0.0, ior=1.5)
    prof = [(0, 0), (r * 0.92, 0), (r * 0.95, 0.004), (r, h)]
    gl = lathe("glass", prof, cap_top=False)
    gl.data.materials.append(g)
    # thick base
    base = lathe("glassbase", [(0, 0.0005), (r * 0.9, 0.0005), (r * 0.9, 0.012), (0, 0.012)])
    base.data.materials.append(g)
    hl = h * fill
    lp = [(0, 0.0125), (r * 0.9 - 0.0005, 0.0125), (r * 0.92 + (r - r * 0.92) * hl / h - 0.0015, hl), (0, hl)]
    lq = lathe("glassliq", lp)
    lq.data.materials.append(bpy.data.materials["Yoghurt"])
    root = bpy.data.objects.new("glassroot", None); link(root)
    for o in (gl, base, lq):
        o.parent = root
    root.location = loc
    return root


def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("WROTE", path)


def quad(name, p0, p1, p2, p3, mats, thick=0.0035):
    """Panel with UV (0,0)->(1,1) from p0 (bottom-left seen from outside) counter-clockwise.
    mats: [outside, inside/edges]"""
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new("UVMap")
    vs = [bm.verts.new(p) for p in (p0, p1, p2, p3)]
    f = bm.faces.new(vs)
    for l, uv in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        l[uvl].uv = uv
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    link(ob)
    for m in mats:
        ob.data.materials.append(m)
    if thick:
        so = ob.modifiers.new("s", 'SOLIDIFY')
        so.thickness = thick
        so.offset = -1
        so.material_offset = 1
        so.material_offset_rim = 1
    return ob


def carton(loc, W=0.272, D=0.206, H=0.13, front_png=None, side_png=None, kraft_png=None, flaps=True):
    km, _ = img_mat("kraft", kraft_png, rough=0.85)
    fm, _ = img_mat("cfront", front_png, rough=0.8)
    sm, _ = img_mat("cside", side_png, rough=0.8)
    x0, x1, y0, y1 = -W / 2, W / 2, -D / 2, D / 2
    parts = [
        quad("c_front", (x0, y0, 0), (x1, y0, 0), (x1, y0, H), (x0, y0, H), [fm, km]),
        quad("c_back", (x1, y1, 0), (x0, y1, 0), (x0, y1, H), (x1, y1, H), [fm, km]),
        quad("c_right", (x1, y0, 0), (x1, y1, 0), (x1, y1, H), (x1, y0, H), [sm, km]),
        quad("c_left", (x0, y1, 0), (x0, y0, 0), (x0, y0, H), (x0, y1, H), [sm, km]),
        quad("c_floor", (x0, y1, 0.0), (x1, y1, 0.0), (x1, y0, 0.0), (x0, y0, 0.0), [km, km]),
    ]
    if flaps:
        import math as _m
        a = _m.radians(25)   # flaps folded outward, dropping 25deg below horizontal... open
        fl = D / 2 - 0.002
        # front flap: hinged at front top edge, swings out toward -y
        parts.append(quad("f_back", (x0, y1, H), (x1, y1, H),
                          (x1, y1 + fl * _m.cos(-0.2), H + fl * _m.sin(0.9)), (x0, y1 + fl * _m.cos(-0.2), H + fl * _m.sin(0.9)), [km, km]))
        sw = W / 2 - 0.004
        b = 0.5
        parts.append(quad("f_right", (x1, y1 - 0.004, H), (x1, y0 + 0.004, H),
                          (x1 + sw * _m.cos(b) * 0.55, y0 + 0.004, H + sw * _m.sin(b) * 0.55), (x1 + sw * _m.cos(b) * 0.55, y1 - 0.004, H + sw * _m.sin(b) * 0.55), [km, km]))
        parts.append(quad("f_left", (x0, y0 + 0.004, H), (x0, y1 - 0.004, H),
                          (x0 - sw * _m.cos(b) * 0.55, y1 - 0.004, H + sw * _m.sin(b) * 0.55), (x0 - sw * _m.cos(b) * 0.55, y0 + 0.004, H + sw * _m.sin(b) * 0.55), [km, km]))
    root = bpy.data.objects.new("carton", None); link(root)
    for p in parts:
        p.parent = root
    root.location = loc
    return root


def clone(root, loc, rot=0.0, name=None):
    """Linked duplicate of a bottle (or any empty with children)."""
    r2 = bpy.data.objects.new(name or root.name + "_c", None); link(r2)
    for ch in root.children:
        c = ch.copy()
        link(c)
        c.parent = r2
    r2.location = loc
    r2.rotation_euler = (0, 0, rot)
    return r2


def box(name, size, loc, material, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        b = ob.modifiers.new("b", 'BEVEL'); b.width = bevel; b.segments = 3
    ob.data.materials.append(material)
    return ob


def sheet(name, png, w, h, loc, rotz=0.0, thick=0.0004, rough=0.45, coat=0.0, back=(0.95, 0.95, 0.93)):
    fm, _ = img_mat(name + "_m", png, rough=rough, coat=coat, extension='EXTEND')
    bm_ = mat(name + "_b", color=back, rough=0.8)
    ob = quad(name, (-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0), [fm, bm_], thick=thick)
    ob.modifiers["s"].offset = -1
    ob.location = (loc[0], loc[1], loc[2] + thick)
    ob.rotation_euler = (0, 0, rotz)
    return ob


def linen(size=2.0, col="#EFE6D6"):
    m = bpy.data.materials.new("linen")
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*srgb(col), 1)
    p.inputs["Roughness"].default_value = 0.85
    p.inputs["Sheen Weight"].default_value = 0.3
    w1 = nt.nodes.new("ShaderNodeTexWave"); w1.inputs["Scale"].default_value = 900; w1.wave_type = 'BANDS'; w1.bands_direction = 'X'
    w2 = nt.nodes.new("ShaderNodeTexWave"); w2.inputs["Scale"].default_value = 900; w2.wave_type = 'BANDS'; w2.bands_direction = 'Y'
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 30
    mx = nt.nodes.new("ShaderNodeMath"); mx.operation = 'MULTIPLY'
    nt.links.new(w1.outputs[1], mx.inputs[0]); nt.links.new(w2.outputs[1], mx.inputs[1])
    b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = 0.15
    nt.links.new(mx.outputs[0], b.inputs["Height"]); nt.links.new(b.outputs[0], p.inputs["Normal"])
    return box("table", (size, size, 0.02), (0, 0, -0.01), m)
