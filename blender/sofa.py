# Диван «Акрам» под новый логотип: сборка по кадрам и 5 цветов ткани.
# blender -b --factory-startup -P blender/sofa.py -- preview|all [кадры...]
import bpy, bmesh, math, os, sys
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = sys.argv[sys.argv.index("--") + 1:]
MODE = ARGS[0]
FRAMES = 32
FABRICS = {"emerald": "#0a6b54", "blue": "#1d4aa5", "wine": "#8a1930", "cream": "#d9c8aa", "graphite": "#4c515a"}

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c) + (1,)


def material(name, color, rough, metal=0.0, sheen=0.0, bump=0.0, spec=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Specular IOR Level"].default_value = spec
    if sheen:
        b.inputs["Sheen Weight"].default_value = sheen
        b.inputs["Sheen Roughness"].default_value = .35
        b.inputs["Sheen Tint"].default_value = lin(color)
    if bump:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 260
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = bump
        bp.inputs["Distance"].default_value = .004
        nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"], bp.inputs["Height"])
        nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


velvet = material("velvet", FABRICS["emerald"], .72, sheen=.45, bump=.35, spec=.25)
pillow_mat = material("pillow", "#b98a5c", .8, sheen=.4, bump=.6, spec=.2)
bronze = material("bronze", "#d9ab74", .27, metal=1.0)
bronze_face = material("bronze_face", "#f0cd9a", .34, metal=1.0)
_b = next(n for n in bronze_face.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
_b.inputs["Emission Color"].default_value = lin("#c99a66")
_b.inputs["Emission Strength"].default_value = .22  # чтобы буквы читались на тёмной царге

groups = []  # (empty, смещение, поворот, начало, конец)


def group(name, off, rot=(0, 0, 0), t0=0.0, t1=1.0):
    e = bpy.data.objects.new(name, None)
    scene.collection.objects.link(e)
    groups.append((e, Vector(off), rot, t0, t1))
    return e


def add(obj, parent, mat):
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.data.materials.append(mat)
    return obj


def box(parent, mat, center, size, radius, seg=4, rot=(0, 0, 0)):
    me = bpy.data.meshes.new("box")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new("box", me)
    o.location = center
    o.rotation_euler = rot
    add(o, parent, mat)
    mod = o.modifiers.new("bevel", "BEVEL")
    mod.width = min(radius, min(size) * .49)
    mod.segments = seg
    if seg > 1:
        for p in me.polygons:
            p.use_smooth = True
        o.modifiers.new("wn", "WEIGHTED_NORMAL").keep_sharp = True
    return o


def bar(parent, center, size):
    """бронзовый профиль с фаской, как штрихи букв"""
    return box(parent, bronze, center, size, min(size) * .32, seg=1)


def leg(parent, x, y):
    me = bpy.data.meshes.new("leg")
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=4, radius1=.028, radius2=.062, depth=.15)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new("leg", me)
    o.location = (x, y, .075)
    o.rotation_euler.z = math.pi / 4
    add(o, parent, bronze)


def pillow(parent, center, rot):
    me = bpy.data.meshes.new("pillow")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=14, use_grid_fill=True)
    for v in bm.verts:
        x, z = v.co.x * 2, v.co.z * 2
        puff = max(0, (1 - x ** 4) * (1 - z ** 4)) ** .45
        v.co.y = (1 if v.co.y > 0 else -1) * (.008 + .075 * puff) * (1 if abs(v.co.y) > .49 else abs(v.co.y) * 2)
        v.co.x *= .42 * (1 - .07 * (1 - z * z))
        v.co.z *= .34 * (1 - .07 * (1 - x * x))
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new("pillow", me)
    o.location = center
    o.rotation_euler = rot
    add(o, parent, pillow_mat)


# ---------- основание ----------
base = group("base", (0, 0, -.22), t0=0, t1=.3)
box(base, velvet, (0, 0, .265), (2.18, .9, .21), .035)
bar(base, (0, -.462, .158), (2.2, .03, .03))

legs = group("legs", (0, 0, -.45), t0=.05, t1=.35)
for x in (-1.3, -.42, .42, 1.3):
    for y in (-.38, .38):
        leg(legs, x, y)

# ---------- подлокотники: бронзовый «портал» ----------
for side in (-1, 1):
    a = group("arm%d" % side, (side * 1.0, 0, .12), (0, side * .35, side * .25), .08, .45)
    x = side * 1.23
    box(a, velvet, (x, 0, .43), (.31, .93, .555), .028)
    for dx in (-.15, .15):
        bar(a, (x + dx, -.47, .425), (.034, .046, .55))
        bar(a, (x + dx, .47, .425), (.034, .046, .55))
        bar(a, (x + dx, 0, .713), (.034, .986, .034))
    for y in (-.47, .47):
        bar(a, (x, y, .713), (.334, .046, .034))

# ---------- спинка: вертикальные каналы и прямой карниз ----------
back = group("back", (0, .5, .75), (-.5, 0, 0), .16, .55)
box(back, velvet, (0, .37, .67), (2.16, .17, .66), .05)
N = 11
for i in range(N):
    w = 2.14 / N
    box(back, velvet, (-1.07 + w * (i + .5), .265, .72), (w - .008, .13, .56), .058, seg=6)
crest = group("crest", (0, .2, .7), t0=.4, t1=.66)
bar(crest, (0, .34, 1.035), (2.2, .2, .032))
bar(crest, (0, .24, 1.0), (1.5, .012, .012))

# ---------- сиденья ----------
for i in range(3):
    s = group("seat%d" % i, ((i - 1) * .25, -.35, .9 + i * .12), (.35, (i - 1) * .3, 0), .42 + i * .07, .7 + i * .07)
    w = 2.17 / 3
    box(s, velvet, (-1.085 + w * (i + .5), -.11, .455), (w - .012, .7, .17), .06, seg=6)

# ---------- подушки ----------
for side, t in ((-1, .72), (1, .78)):
    p = group("pil%d" % side, (side * .55, -.3, 1.0), (.8, side * .9, side * .5), t, t + .22)
    pillow(p, (side * .83, .1, .70), (-.22, side * .13, side * .16))

# ---------- логотип на царге: те же контуры, что и в новом лого ----------
BIG = [
    ["342,781 405,781 515,1050 452,1050 430,991 313,991 291,1050 232,1050", "371,845 411,942 333,942"],
    ["563,781 621,781 621,887 653,887 731,781 794,781 703,914 797,1050 732,1050 653,941 621,941 621,1050 563,1050"],
    ["847,781 978,781 1008,786 1034,800 1052,822 1062,850 1063,885 1054,917 1037,942 1012,960 984,969 955,971 903,971 903,1050 847,1050",
     "903,832 962,832 988,838 1003,854 1008,875 1002,896 988,911 966,919 903,919"],
    ["1184,781 1246,781 1356,1050 1295,1050 1272,991 1156,991 1133,1050 1074,1050", "1216,845 1255,942 1177,942"],
    ["1404,781 1459,781 1554,934 1638,781 1698,781 1698,1050 1637,1050 1637,894 1569,1016 1542,1018 1463,894 1463,1050 1404,1050"],
]
K = .125 / 269
CH = .0052
for i, letter in enumerate(BIG):
    g = group("let%d" % i, (0, -.7 - i * .05, .25 + .1 * (i % 2)), (1.6, 0, (i - 2) * .5), .2 + i * .06, .58 + i * .06)
    cu = bpy.data.curves.new("letter", "CURVE")
    cu.dimensions = "2D"
    cu.fill_mode = "BOTH"
    cu.extrude = .006
    cu.bevel_depth = CH
    cu.bevel_resolution = 0
    cu.offset = -CH
    for contour in letter:
        pts = [tuple(map(float, q.split(","))) for q in contour.split()]
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for n, (px, py) in enumerate(pts):
            sp.points[n].co = ((px - 965) * K, (1050 - py) * K, 0, 1)
        sp.use_cyclic_u = True
    o = bpy.data.objects.new("letter", cu)
    o.location = (0, -.464, .205)
    o.rotation_euler.x = math.pi / 2
    add(o, g, bronze_face)
lines = group("lines", (0, -.35, 0), t0=.55, t1=.8)
for side in (-1, 1):
    bar(lines, (side * .67, -.455, .268), (.5, .014, .012))

# ---------- пол, свет, камера ----------
floor_me = bpy.data.meshes.new("floor")
floor_me.from_pydata([(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [], [(0, 1, 2, 3)])
floor = bpy.data.objects.new("floor", floor_me)
scene.collection.objects.link(floor)
floor_me.materials.append(material("floor", "#050403", .16, spec=.22))

world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs["Color"].default_value = (0, 0, 0, 1)


def area(name, loc, target, power, size, color, size_y=None):
    l = bpy.data.lights.new(name, "AREA")
    l.energy = power
    l.color = color
    l.size = size
    if size_y:
        l.shape = "RECTANGLE"
        l.size_y = size_y
    o = bpy.data.objects.new(name, l)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = False
    scene.collection.objects.link(o)
    return o


area("key", (-2.6, -2.8, 3.0), (0, 0, .4), 95, 1.6, (1, .93, .84))
area("fill", (3.0, -2.2, 1.2), (0, 0, .4), 26, 2.0, (1, .86, .70))
area("top", (0, -.3, 2.8), (0, .1, .4), 34, 3.0, (1, .95, .9), .7)
area("rim_l", (-2.4, 1.8, 1.7), (-.6, 0, .6), 70, .5, (1, .72, .45))
area("rim_r", (2.4, 1.6, 1.6), (.6, 0, .6), 80, .5, (1, .72, .45))

cam = bpy.data.cameras.new("cam")
cam.lens = 70
co = bpy.data.objects.new("cam", cam)
scene.collection.objects.link(co)
scene.camera = co
az, el, dist = math.radians(13), math.radians(12), 6.65
target = Vector((0, 0, .57))
co.location = target + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * dist
co.rotation_euler = (target - co.location).to_track_quat("-Z", "Y").to_euler()

scene.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "CUDA"
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == "CUDA"
scene.cycles.device = "GPU"
print("DEVICES", [(d.name, d.type, d.use) for d in prefs.devices])
scene.cycles.samples = 24
scene.cycles.adaptive_threshold = .03
scene.cycles.denoising_use_gpu = True
scene.cycles.use_adaptive_sampling = True
scene.cycles.max_bounces = 6
scene.cycles.use_denoising = True
scene.cycles.denoiser = "OPENIMAGEDENOISE"
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.quality = 88
scene.render.use_persistent_data = True
scene.view_settings.view_transform = "Standard"


def ease(t):
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) ** 3


def pose(p):
    for e, off, rot, t0, t1 in groups:
        k = 1 - ease((p - t0) / (t1 - t0))
        pivot = Vector((0, 0, 0))
        if e.children:
            pivot = sum((c.location for c in e.children), Vector()) / len(e.children)
        r = Vector(rot) * k
        e.rotation_euler = r
        e.location = pivot - e.rotation_euler.to_matrix() @ pivot + off * k


def shot(path):
    scene.render.filepath = path
    import time
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print("SHOT", os.path.basename(path), round(time.time() - t, 1), flush=True)


def fabric(name):
    c = lin(FABRICS[name])
    b = next(n for n in velvet.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = c
    b.inputs["Sheen Tint"].default_value = c


if MODE == "preview":
    out = ARGS[1]
    for p in map(float, ARGS[2:]):
        pose(p)
        shot(os.path.join(out, "prev_%.2f.webp" % p))
else:
    for i in range(FRAMES):
        pose(i / (FRAMES - 1))
        shot(os.path.join(ROOT, "assets", "frames", "%03d.webp" % i))
    pose(1)
    for name in FABRICS:
        fabric(name)
        shot(os.path.join(ROOT, "assets", "fabrics", name + ".webp"))
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, "blender", "sofa.blend"))
print("DONE")
