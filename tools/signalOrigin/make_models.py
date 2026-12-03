"""SIGNAL / ORIGIN: the spacecraft and structures, modelled in Blender and exported as glTF for the page.
Run:  blender-gpu -b --factory-startup -P tools/signalOrigin/make_models.py -- [--preview]
Writes public/games/signal-origin/<name>.glb (and with --preview, tools/signalOrigin/preview/<name>.png renders).
Every model is built from parts the way real spacecraft are: a structure (truss), tanks, an engine, radiators
(the only way to shed heat in space, so every machine has big ones, kept edge-on to the star), antennas, and
foil blankets (multi-layer insulation, the crinkly gold or silver wrap on real probes). Units: metres.
see docs/wiki/signal-origin.md ("The models")"""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'games', 'signal-origin')
PREV = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'preview')
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []

# ---- materials: glTF carries base colour, metalness, roughness and glow; keep each part one honest material ----
MATS = {}
def mat(name, rgb, metal=0.0, rough=0.5, emit=None, strength=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = strength
    MATS[name] = m; return m
def M():
    return dict(
        hull=mat('hull', (0.82, 0.82, 0.80), 0.1, 0.45),            # white thermal paint
        gold=mat('mli_gold', (0.95, 0.66, 0.22), 1.0, 0.32),        # gold-coloured insulation blanket
        silver=mat('mli_silver', (0.85, 0.86, 0.88), 1.0, 0.28),    # silver insulation blanket
        truss=mat('truss', (0.12, 0.12, 0.13), 0.2, 0.6),           # carbon-fibre struts
        steel=mat('steel', (0.55, 0.56, 0.58), 1.0, 0.35),
        radiator=mat('radiator', (0.06, 0.06, 0.07), 0.0, 0.75),    # black, high-emissivity radiator coating
        rib=mat('radiator_rib', (0.35, 0.35, 0.37), 0.8, 0.4),      # heat-pipe ribs
        cell=mat('solar_cell', (0.04, 0.07, 0.18), 0.3, 0.18),      # dark blue photovoltaic
        mirror=mat('mirror', (0.96, 0.96, 0.97), 1.0, 0.14),    # thin-film mirrors are slightly hazy
        copper=mat('copper', (0.86, 0.48, 0.30), 1.0, 0.3),
        engine=mat('engine_glow', (1, 0.6, 0.3), 0.0, 0.5, emit=(1.0, 0.55, 0.25), strength=6.0),
        laser=mat('laser_glow', (0.4, 1, 0.5), 0.0, 0.3, emit=(0.4, 1.0, 0.55), strength=8.0),
        tank=mat('tank', (0.70, 0.71, 0.73), 0.9, 0.3),
    )

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()

def obj(mesh_op, material, name='part', **kw):
    mesh_op(**kw)
    o = bpy.context.active_object; o.name = name
    o.data.materials.clear(); o.data.materials.append(material)
    for p in o.data.polygons: p.use_smooth = True
    return o
def cyl(r, depth, loc, rot=(0, 0, 0), m=None, verts=24, cap=True):
    return obj(bpy.ops.mesh.primitive_cylinder_add, m, vertices=verts, radius=r, depth=depth, location=loc, rotation=rot, end_fill_type='NGON' if cap else 'NOTHING')
def box(size, loc, m, rot=(0, 0, 0)):
    o = obj(bpy.ops.mesh.primitive_cube_add, m, size=1, location=loc, rotation=rot); o.scale = size
    for p in o.data.polygons: p.use_smooth = False
    return o
def sphere(r, loc, m, seg=24):
    return obj(bpy.ops.mesh.primitive_uv_sphere_add, m, segments=seg, ring_count=seg // 2, radius=r, location=loc)
def cone(r1, r2, depth, loc, m, rot=(0, 0, 0), verts=32):
    return obj(bpy.ops.mesh.primitive_cone_add, m, vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot, end_fill_type='NOTHING')
def torus(R, r, loc, m, rot=(0, 0, 0), maj=64, mn=16):
    return obj(bpy.ops.mesh.primitive_torus_add, m, major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=maj, minor_segments=mn)

def strut(a, b, r, m):
    a, b = Vector(a), Vector(b); d = b - a
    o = cyl(r, d.length, (a + b) / 2, m=m, verts=8)
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    return o
def truss(length, width, bays, m, axis_z=True):
    """A square lattice beam along z: four long rods and diagonal braces, like a crane's arm."""
    parts, h = [], width / 2
    corners = [(-h, -h), (h, -h), (h, h), (-h, h)]
    for (x, y) in corners: parts.append(strut((x, y, -length / 2), (x, y, length / 2), width * 0.04, m))
    for i in range(bays):
        z0 = -length / 2 + length * i / bays; z1 = z0 + length / bays
        for k in range(4):
            (x0, y0), (x1, y1) = corners[k], corners[(k + 1) % 4]
            parts.append(strut((x0, y0, z0), (x1, y1, z1), width * 0.025, m))
            parts.append(strut((x0, y0, z1), (x1, y1, z1), width * 0.025, m))
    return parts
def radiator(w, l, loc, M, ribs=14, rot=(0, 0, 0)):
    """A radiator wing: a thin black panel with heat-pipe ribs running along it."""
    parts = [box((w, 0.08, l), loc, M['radiator'], rot)]
    for i in range(ribs):
        x = -w / 2 + w * (i + 0.5) / ribs
        rib = box((0.06, 0.14, l * 0.98), (loc[0] + x, loc[1], loc[2]), M['rib'], rot)
        parts.append(rib)
    return parts
def solar_wing(w, l, loc, M, cells=(6, 10)):
    parts = [box((w, 0.05, l), loc, M['cell'])]
    for i in range(cells[0] + 1):
        x = loc[0] - w / 2 + w * i / cells[0]; parts.append(box((0.04, 0.07, l), (x, loc[1], loc[2]), M['steel']))
    for j in range(cells[1] + 1):
        z = loc[2] - l / 2 + l * j / cells[1]; parts.append(box((w, 0.07, 0.04), (loc[0], loc[1], z), M['steel']))
    return parts
def join(parts, name):
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    # smooth only across gentle bends (curved tanks, rings), keep hard edges sharp (a flat mirror's face against its
    # rim): smoothing everything bent the light on flat faces into false highlights
    bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
    return o

# ---- the models ------------------------------------------------------------------------------------------------
def hauler():
    """~70 m cargo hauler: spine truss, six gold-wrapped cargo pods, tanks, engine, two radiator wings."""
    M_ = M(); p = []
    p += truss(56, 3, 14, M_['truss'])
    for k in range(6):
        a = k / 6 * math.tau
        p.append(cyl(2.2, 14, (math.cos(a) * 4.2, math.sin(a) * 4.2, 8), m=M_['gold']))
        p.append(cyl(2.3, 0.4, (math.cos(a) * 4.2, math.sin(a) * 4.2, 15), m=M_['steel']))
    p.append(cyl(3.4, 8, (0, 0, 24), m=M_['hull']))                  # command module
    p.append(sphere(3.4, (0, 0, 28), M_['hull']))
    dish = sphere(4, (0, 0, 33.5), M_['silver']); dish.scale = (1, 1, 0.25); p.append(dish)
    for z in (-10, -16):
        p.append(sphere(3.6, (0, 0, z), M_['tank']))
    p.append(cyl(1.6, 4, (0, 0, -21.5), m=M_['steel']))                 # engine block
    p.append(cone(1.2, 3.6, 6, (0, 0, -26.5), M_['steel']))             # engine bell
    p.append(cone(0.9, 3.2, 5.4, (0, 0, -26.6), M_['engine']))          # glowing throat inside
    p += radiator(16, 30, (11.5, 0, -2), M_)
    p += radiator(16, 30, (-11.5, 0, -2), M_)
    for z in (19, -19): p += rcs((0, 3.6, z), M_) + rcs((0, -3.6, z), M_)
    p += greebles(M_, (19.5, 27), 3.5, 12, 3)
    p.append(strut((0, 0, 30), (0, 6, 31), 0.12, M_['steel'])); p.append(sphere(0.5, (0, 6, 31), M_['hull']))   # antenna mast
    return join(p, 'hauler')

def tanker():
    """~90 m propellant tanker: four big spherical tanks on a spine, engine, radiators."""
    M_ = M(); p = []
    p += truss(80, 3.5, 16, M_['truss'])
    for z in (-24, -8, 8, 24):
        p.append(sphere(7, (0, 0, z), M_['tank']))
        p.append(torus(7.05, 0.35, (0, 0, z), M_['steel'], rot=(0, 0, 0)))
    p.append(cyl(3, 6, (0, 0, 37), m=M_['gold']))
    p.append(cone(1.4, 4.2, 7, (0, 0, -40), M_['steel']))
    p.append(cone(1.1, 3.8, 6.4, (0, 0, -40.1), M_['engine']))
    p += radiator(10, 24, (9.5, 0, 0), M_, ribs=10)
    p += radiator(10, 24, (-9.5, 0, 0), M_, ribs=10)
    for z in (33, -33): p += rcs((0, 3.2, z), M_, 1.2) + rcs((0, -3.2, z), M_, 1.2)
    for z in (-16, 0, 16): p.append(cyl(0.5, 14, (2.4, 0, z), m=M_['steel'], verts=10))   # transfer pipes
    p += greebles(M_, (34, 39), 3.1, 8, 5)
    return join(p, 'tanker')

def relay():
    """~12 m relay satellite: foil-wrapped bus, two solar wings, four laser terminals."""
    M_ = M(); p = []
    p.append(box((2.4, 2.4, 2.4), (0, 0, 0), M_['gold']))
    p.append(box((2.5, 2.5, 0.2), (0, 0, 1.3), M_['steel']))
    for s in (1, -1):
        p.append(strut((s * 1.2, 0, 0), (s * 2.4, 0, 0), 0.08, M_['steel']))
        p += solar_wing(7, 2.6, (s * 6, 0, 0), M_, cells=(8, 3))
    for (x, y) in ((0.9, 0.9), (-0.9, 0.9), (0.9, -0.9), (-0.9, -0.9)):
        p.append(cyl(0.32, 0.8, (x, y, 1.8), m=M_['steel'], verts=16))
        p.append(cyl(0.22, 0.06, (x, y, 2.22), m=M_['laser'], verts=16))
    return join(p, 'relay')

def statite():
    """A statite: a vast, very thin mirror held up by sunlight, ribbed for stiffness, with a control unit."""
    M_ = M(); p = []
    d = cyl(40, 0.15, (0, 0, 0), m=M_['mirror'], verts=96); p.append(d)
    for k in range(12):
        a = k / 12 * math.tau
        p.append(strut((0, 0, 0.2), (math.cos(a) * 39.5, math.sin(a) * 39.5, 0.2), 0.25, M_['steel']))
    p.append(torus(39.8, 0.35, (0, 0, 0), M_['steel'], maj=96, mn=8))
    p.append(cyl(3, 2.5, (0, 0, -1.4), m=M_['gold']))
    for k in range(4):
        a = k / 4 * math.tau + 0.3
        p += radiator(2, 5, (math.cos(a) * 5, math.sin(a) * 5, -2), M_, ribs=4)
    return join(p, 'statite')

def lifter():
    """A star-lifting station: superconducting magnet ring, mirror heat-shield facing the star, radiator fins."""
    M_ = M(); p = []
    p.append(torus(30, 3.2, (0, 0, 0), M_['copper'], maj=96, mn=24))
    p.append(torus(30, 3.6, (0, 0, 0), M_['steel'], maj=48, mn=6))      # outer cryostat cage
    for k in range(16):
        a = k / 16 * math.tau
        p.append(strut((math.cos(a) * 30, math.sin(a) * 30, 0), (math.cos(a) * 30, math.sin(a) * 30, 14), 0.6, M_['truss']))
    sh = cone(34, 26, 4, (0, 0, -6), M_['mirror'], verts=96); p.append(sh)                   # shield toward the star
    for k in range(16):
        a = (k + 0.5) / 16 * math.tau
        fin = box((10, 0.4, 28), (math.cos(a) * 42, math.sin(a) * 42, 10), M_['radiator'], rot=(0, 0, a + math.pi / 2))
        p.append(fin)
    p.append(cyl(5, 10, (0, 0, 16), m=M_['hull']))
    return join(p, 'lifter')

def collector():
    """A collector panel: dark photovoltaic film in a hexagonal frame, with a little control pod."""
    M_ = M(); p = []
    film = cyl(10, 0.04, (0, 0, 0), m=M_['cell'], verts=6); p.append(film)
    p.append(torus(10, 0.12, (0, 0, 0), M_['steel'], maj=6, mn=6, rot=(0, 0, math.pi / 6)))   # (torus corners sit 30° off a hexagonal disc's)
    for k in range(6):
        a = k / 6 * math.tau + math.pi / 6   # spokes to the corners
        p.append(strut((0, 0, 0.05), (math.cos(a) * 9.9, math.sin(a) * 9.9, 0.05), 0.06, M_['steel']))
    p.append(box((0.8, 0.8, 0.5), (0, 0, 0.35), M_['gold']))
    return join(p, 'collector')

def rcs(loc, M_, size=1.0):
    """A thruster cluster (reaction control): four small nozzles on a block, for turning and nudging."""
    p = [box((0.9 * size, 0.9 * size, 0.9 * size), loc, M_['steel'])]
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        p.append(cone(0.08 * size, 0.22 * size, 0.4 * size, (loc[0] + dx * 0.6 * size, loc[1] + dy * 0.6 * size, loc[2]), M_['truss'],
                      rot=(math.pi / 2 * dy, -math.pi / 2 * dx, 0), verts=10))
    return p
def greebles(M_, zs, rad, n=10, seed=1):
    """Equipment boxes and small tanks scattered on a hull: the clutter that makes real spacecraft look real."""
    import random
    rr = random.Random(seed); p = []
    for i in range(n):
        a = rr.random() * math.tau; z = rr.uniform(*zs)
        s = rr.uniform(0.5, 1.3)
        m = rr.choice([M_['hull'], M_['silver'], M_['gold'], M_['steel']])
        p.append(box((s, s * rr.uniform(0.6, 1.4), s * rr.uniform(0.8, 2.2)), (math.cos(a) * rad, math.sin(a) * rad, z), m, rot=(0, 0, a)))
    return p

MODELS = dict(hauler=hauler, tanker=tanker, relay=relay, statite=statite, lifter=lifter, collector=collector)

def export(o, name):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    o.location = (0, 0, 0)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', use_selection=True,
                              export_apply=True, export_yup=True)
    v = sum(len(p.vertices) for p in [o.data.polygons]) if False else len(o.data.vertices)
    print(f'{name}: {v} vertices, {os.path.getsize(os.path.join(OUT, name + ".glb")) // 1024} KB')

def preview(o, name):
    """A quick Cycles render against black with one hard 'star' light, to judge the model by eye."""
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.device = 'GPU'
    try:
        prefs = bpy.context.preferences.addons['cycles'].preferences; prefs.compute_device_type = 'OPTIX'; prefs.get_devices()
        for d in prefs.devices: d.use = True
    except Exception: pass
    sc.render.resolution_x, sc.render.resolution_y = 800, 500
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.004, 0.005, 0.008, 1); sc.world = w
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(50), math.radians(10), math.radians(40))); bpy.context.active_object.data.energy = 6
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(-120), 0, math.radians(-60))); bpy.context.active_object.data.energy = 0.4
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
    centre = sum(bb, Vector()) / 8; r = max(o.dimensions) * 1.5
    bpy.ops.object.camera_add(location=centre + Vector((r * 0.9, -r * 1.1, r * 0.55)))
    cam = bpy.context.active_object; sc.camera = cam; cam.data.lens = 40
    cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = (centre - cam.location).to_track_quat('-Z', 'Y')
    os.makedirs(PREV, exist_ok=True); sc.render.filepath = os.path.join(PREV, name + '.png')
    bpy.ops.render.render(write_still=True)

os.makedirs(OUT, exist_ok=True)
for name, fn in MODELS.items():
    reset(); o = fn(); export(o, name)
    if '--preview' in ARGS: preview(o, name)
