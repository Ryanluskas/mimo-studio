"""Modelos e imagens de estúdio originais. Execute com Blender em modo background."""
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
PROFILE = json.loads((ROOT / "src/config/mug-profile.json").read_text())
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = Path(ARGS[0]) if ARGS else ROOT / "renders"
OUT.mkdir(parents=True, exist_ok=True)
TAU = math.tau
PI = math.pi


def srgb(hex_color):
    color = hex_color.lstrip("#")
    rgb = [int(color[start:start + 2], 16) / 255 for start in (0, 2, 4)]
    return tuple(channel / 12.92 if channel < 0.04045 else ((channel + 0.055) / 1.055) ** 2.4
                 for channel in rgb)


def material(name, color, roughness=0.49, coat=0.0, metallic=0.0, grain=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.diffuse_color = (*srgb(color), 1)
    nodes = mat.node_tree.nodes
    shader = nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = mat.diffuse_color
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Coat Weight"].default_value = coat
    shader.inputs["Coat Roughness"].default_value = 0.23
    shader.inputs["Metallic"].default_value = metallic
    if grain:
        noise = nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 145
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = grain
        bump.inputs["Distance"].default_value = 0.016
        mat.node_tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        mat.node_tree.links.new(bump.outputs["Normal"], shader.inputs["Normal"])
    return mat


def mesh(name, vertices, faces, mat=None, smooth=False, parent=None):
    geometry = bpy.data.meshes.new(name)
    geometry.from_pydata(vertices, [], faces)
    geometry.update()
    obj = bpy.data.objects.new(name, geometry)
    bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    for polygon in obj.data.polygons:
        polygon.use_smooth = smooth
    if parent:
        obj.parent = parent
    return obj


def group(name, at=(0, 0, 0), rotation=(0, 0, 0), scale=1):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.location = at
    obj.rotation_euler = rotation
    obj.scale = (scale,) * 3
    return obj


def lathe(name, profile, mat, parent, segments=96, exterior=None):
    vertices = [(r * -math.sin(TAU * u / segments), -r * -math.cos(TAU * u / segments), h)
                for u in range(segments) for r, h in profile]
    n = len(profile)
    faces = []
    for u in range(segments):
        for v in range(n - 1):
            left = u * n + v
            right = (u + 1) % segments * n + v
            faces.append((left, right, right + 1, left + 1))
    obj = mesh(name, vertices, faces, mat, True, parent)
    if exterior:
        obj.data.materials.append(exterior.copy() if exterior == mat else exterior)
        uvs = obj.data.uv_layers.new(name="Estampa")
        for polygon in obj.data.polygons:
            u, v = divmod(polygon.index, n - 1)
            for loop, side, point in zip(polygon.loop_indices, (0, 1, 1, 0), (v, v, v + 1, v + 1)):
                uvs.data[loop].uv = ((u + side) / segments, (profile[point][1] + 1.01) / 2.025)
            if 9 <= v <= 16:
                polygon.material_index = 1
    return obj


def curve(name, points, radius, mat, parent, resolution=12, closed=False, handles="AUTO"):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.resolution_u = resolution
    data.bevel_resolution = 5
    data.bevel_depth = radius
    data.use_fill_caps = True
    spline = data.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for vertex, coordinates in zip(spline.bezier_points, points):
        vertex.co = coordinates
        vertex.handle_left_type = handles
        vertex.handle_right_type = handles
    spline.use_cyclic_u = closed
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.data.materials.append(mat)
    return obj


def cube(name, location, dimensions, mat, parent, bevel=0.04):
    bpy.ops.mesh.primitive_cube_add()
    obj = bpy.context.object
    obj.name = name
    obj.parent = parent
    obj.location = location
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    modifier = obj.modifiers.new("Arestas suavizadas", "BEVEL")
    modifier.width = bevel
    modifier.segments = 4
    obj.modifiers.new("Normais ponderadas", "WEIGHTED_NORMAL")
    return obj


def graphic(name, mat, parent, anchor, scale=1):
    x, y, z = anchor
    points = [(0, 1), (.22, .25), (1, .06), (.27, -.18), (0, -1), (-.2, -.22),
              (-1, -.08), (-.27, .2)]
    return mesh(name, [(x + px * scale, y, z + pz * scale) for px, pz in points],
                [tuple(range(len(points)))], mat, parent=parent)


def print_material(ceramic, texture):
    if not texture.is_file():
        return ceramic
    mat = ceramic.copy()
    mat.name = "Esmalte com impressão"
    nodes = mat.node_tree.nodes
    shader = nodes.get("Principled BSDF")
    paint = nodes.new("ShaderNodeTexImage")
    paint.image = bpy.data.images.load(str(texture), check_existing=True)
    paint.extension = "REPEAT"
    mix = nodes.new("ShaderNodeMixRGB")
    mix.inputs[1].default_value = shader.inputs["Base Color"].default_value
    mat.node_tree.links.new(paint.outputs["Alpha"], mix.inputs[0])
    mat.node_tree.links.new(paint.outputs["Color"], mix.inputs[2])
    mat.node_tree.links.new(mix.outputs[0], shader.inputs["Base Color"])
    return mat


def mug(name, at=(0, 0, 0), rotation=(0, 0, 0), scale=1, style=None, color="f8f3e9"):
    parent = group(name, at, rotation, scale)
    glaze = material("Esmalte acetinado", color, .24, .31, grain=.1)
    printed = print_material(glaze, OUT / ("print-" + style + ".png")) if style else None
    lathe("Parede, fundo e lábio", PROFILE["profile"], glaze, parent, exterior=printed)
    points = [(x, 0, y) for x, y in PROFILE["handle"]]
    handle = curve("Alça moldada", points, .114, glaze, parent)
    for index, point in enumerate(handle.data.splines[0].bezier_points):
        point.radius = (1.29, 1.15, 1.02, .98, .95, .95, 1.01, 1.16, 1.35)[index]
    return parent


def bottle(at, rotation, color, lid, scale=1):
    parent = group("Squeeze", at, rotation, scale)
    aluminum = material("Alumínio laqueado", color, .34, .23, .12, .13)
    cap = material("Tampa", lid, .48, grain=.18)
    body = [(0, -1.65), (.47, -1.65), (.55, -1.63), (.57, -1.55), (.57, .8),
            (.562, .92), (.52, 1.04), (.37, 1.15), (.34, 1.25), (.34, 1.39), (0, 1.39)]
    lathe("Corpo de alumínio", body, aluminum, parent)
    top = [(0, 1.22), (.355, 1.22), (.385, 1.26), (.385, 1.63), (.36, 1.68), (0, 1.68)]
    lathe("Tampa rosqueada", top, cap, parent)
    for index in range(24):
        angle = TAU * index / 24
        r = .383
        fx, fy = math.cos(angle) * r, math.sin(angle) * r
        curve("Ranhura", [(fx, fy, 1.31), (fx, fy, 1.59)], .013, cap, parent)
    curve("Passador", [(-.17, 0, 1.62), (-.19, 0, 1.86), (0, 0, 1.96),
                      (.19, 0, 1.86), (.17, 0, 1.62)], .06, cap, parent)
    graphic("Sinal de impressão", cap, parent, (0, -.578, -.1), .27)


def garment(at, rotation, scale=1):
    parent = group("Camiseta", at, rotation, scale)
    fabric = material("Malha de algodão", "eee5d9", .78, grain=.55)
    ink = material("Estampa terra", "bc4137", .74, grain=.3)
    collar = material("Viés da gola", "d7cbbd", .77, grain=.45)
    outlines = [(-.35, 1.5), (-.84, 1.44), (-1.68, 1.02), (-1.35, .33), (-.94, .52),
                (-.9, -1.36), (-.57, -1.45), (.67, -1.45), (.92, -1.35), (.94, .52),
                (1.37, .33), (1.68, 1.02), (.84, 1.44), (.35, 1.5)]
    outline = outlines + [(.25 * math.cos(angle), 1.47 - .28 * math.sin(angle))
                          for angle in (.4, .76, 1.12, 1.57, 2.02, 2.38, 2.72)]
    vertices = [(x, .03 * math.cos(x * 4) + .018 * math.sin(z * 8), z) for x, z in outline]
    obj = mesh("Frente da camiseta", vertices, [tuple(range(len(vertices)))], fabric, parent=parent)
    thickness = obj.modifiers.new("Espessura do tecido", "SOLIDIFY")
    thickness.thickness = .075
    bevel = obj.modifiers.new("Costuras suaves", "BEVEL")
    bevel.width = .045
    bevel.segments = 3
    collar_points = [(x, -.039, z) for x, z in outline[-8:]] + [(-.35, -.023, 1.5)]
    curve("Gola costurada", collar_points, .027, collar, parent)
    for sign in (-1, 1):
        curve("Costura da manga", [(sign * 1.66, -.023, 1.025), (sign * 1.335, -.039, .363)], .012, collar, parent)
    for x, z, factor in ((-.34, .44, .37), (.18, -.02, .45), (.53, .4, .17)):
        graphic("Motivo estampado", ink, parent, (x, -.068, z), factor)


def bag(at, rotation, scale=1):
    parent = group("Ecobag", at, rotation, scale)
    canvas = material("Lona natural", "e2c69d", .78, grain=.72)
    seam = material("Costura terracota", "a65339", .76, grain=.44)
    ink = material("Tinta escura", "332a27", .8, grain=.35)
    cube("Bolsa de lona", (0, 0, -.35), (2.1, .42, 2.09), canvas, parent, .15)
    curve("Costura frontal", [(-.94, -.217, .61), (-.94, -.222, -1.15),
                             (-.91, -.222, -1.23), (-.85, -.222, -1.25),
                             (.85, -.222, -1.25), (.91, -.222, -1.23),
                             (.94, -.222, -1.15), (.94, -.217, .61)], .010, seam, parent, handles="VECTOR")
    for y in (-.135, .135):
        curve("Alça de lona", [(-.57, y, .54), (-.6, y, 1.24), (-.37, y, 1.7),
                              (.04, y, 1.81), (.42, y, 1.68), (.59, y, 1.22),
                              (.55, y, .54)], .071, canvas, parent)
    graphic("Marca impressa", ink, parent, (-.12, -.212, -.26), .49)
    graphic("Marca pequena", seam, parent, (.56, -.212, -.7), .17)


def box(at, rotation, scale=1, color="d85d47", ribbon_color="e8cea2"):
    parent = group("Embalagem", at, rotation, scale)
    paper = material("Papel tingido", color, .68, grain=.4)
    tape = material("Fita plana", ribbon_color, .54, grain=.4)
    cube("Caixa", (0, 0, -.21), (2.05, 1.65, 1.04), paper, parent)
    cube("Tampa", (0, 0, .32), (2.17, 1.78, .27), paper, parent)
    cube("Faixa na tampa", (.13, 0, .459), (.2, 1.781, .016), tape, parent, .006)
    cube("Faixa na frente", (.13, -.894, .321), (.2, .012, .278), tape, parent, .006)
    cube("Faixa na base", (.13, -.831, -.218), (.2, .012, 1.03), tape, parent, .006)
    for side in (-1, 1):
        curve("Laço em fio", [(.13, -.14, .477), (.13 + side * .55, -.02, .655),
                            (.13 + side * .49, .24, .6), (.13, -.12, .48)], .023, tape, parent)
        curve("Ponta do laço", [(.13, -.12, .49), (.13 + side * .34, -.34, .46),
                              (.13 + side * .5, -.56, .45)], .023, tape, parent)
    return parent


def light(name, position, target, watts, size, color, size_y=None):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = watts
    data.shape = "RECTANGLE"
    data.size = size
    data.size_y = size_y or size
    data.color = srgb(color)
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = position
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def studio(target, camera, width, ratio):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 5
    scene.cycles.samples = 48
    scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 6
    scene.render.film_transparent = True
    scene.world = bpy.data.worlds.new("Estúdio")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (.55, .58, .63, 1)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value = .36
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.resolution_x = 880
    scene.render.resolution_y = round(880 / ratio)
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    camera_data = bpy.data.cameras.new("Câmera de estúdio")
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = width
    lens = bpy.data.objects.new("Câmera", camera_data)
    bpy.context.collection.objects.link(lens)
    lens.location = camera
    lens.rotation_euler = (Vector(target) - lens.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = lens
    light("Softbox principal", (-3.5, -4.6, 6), target, 415, 4.0, "fff0de", 5.0)
    light("Reflexo lateral", (4.6, -2, 3.3), target, 185, 2.6, "fffcf3", 4.4)
    light("Contraluz", (1.2, 4.1, 5.4), target, 330, 3.1, "e8edff", 3.8)
    light("Preenchimento difuso", (-3.2, .6, 1.2), target, 82, 3.4, "f5edff")
    return scene



def uv_pass(scene):
    blank = bpy.data.materials.new("Superfície sem impressão")
    blank.use_nodes = True
    shader = blank.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (0, 0, 0, 1)
    shader.inputs["Roughness"].default_value = 1

    marking = bpy.data.materials.new("Mapa UV da superfície")
    marking.use_nodes = True
    nodes = marking.node_tree.nodes
    links = marking.node_tree.links
    uv = nodes.new("ShaderNodeTexCoord")
    channels = nodes.new("ShaderNodeSeparateXYZ")
    color = nodes.new("ShaderNodeCombineColor")
    color.inputs["Blue"].default_value = 1
    emitter = nodes.new("ShaderNodeEmission")
    links.new(uv.outputs["UV"], channels.inputs[0])
    links.new(channels.outputs["X"], color.inputs["Red"])
    links.new(channels.outputs["Y"], color.inputs["Green"])
    links.new(color.outputs[0], emitter.inputs["Color"])
    links.new(emitter.outputs[0], nodes.get("Material Output").inputs[0])

    for obj in bpy.context.collection.objects:
        if obj.type in ("MESH", "CURVE") and obj.data.materials:
            obj.data.materials[0] = blank
            if len(obj.data.materials) > 1:
                obj.data.materials[1] = marking
    scene.view_settings.view_transform = "Raw"
    scene.view_settings.look = "None"
    scene.cycles.samples = 12
    scene.render.resolution_percentage = 50
    scene.render.filepath = str(OUT / "mug-frente-uv.png")
    bpy.ops.render.render(write_still=True)


def still(name, target, camera, width, ratio, composition):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    composition()
    scene = studio(target, camera, width, ratio)
    scene.render.filepath = str(OUT / (name + ".png"))
    bpy.ops.render.render(write_still=True)
    if name == "mug-frente":
        uv_pass(scene)


shots = {
    "mug-branca": ((.23, 0, 0), (0, -8, 2.4), 3.36, 1, lambda: mug("Cerâmica branca", rotation=(.09, -.24, -.40))),
    "mug-frente": ((.26, 0, 0), (0, -8.4, 1.7), 3.28, 1, lambda: mug("Cerâmica frontal", rotation=(0, 0, -.15), style="uv")),
    "mug-queda": ((.15, 0, 0), (0, -8.4, 2.1), 3.38, 1, lambda: mug("Cerâmica em queda", rotation=(-.13, .58, -1.18))),
    "mug-impacto": ((.15, 0, 0), (0, -8.4, 2.1), 3.38, 1, lambda: mug("Cerâmica no ar", rotation=(.16, -.45, -.48))),
    "mug-recorte": ((.26, 0, 0), (0, -8.4, 2.7), 3.36, 1, lambda: mug("Caneca Recorte", rotation=(.06, -.2, -.26), style="recorte")),
    "mug-final": ((.19, 0, 0), (0, -8.4, 2), 3.38, 1, lambda: mug("Caneca da campanha", rotation=(.02, -.33, -.26), style="festa")),
    "canecas": ((0, 0, -.03), (.1, -8, 3.25), 5.2, 1.29, lambda: (
        mug("Frente", (-.87, -.12, -.1), (.08, -.25, -.39), .9, "recorte"),
        mug("Fundo", (.91, .42, .1), (-.07, .38, 2.64), .91, "festa", "e8d2bd"))),
    "copos": ((0, 0, .1), (.05, -8, 1.7), 4.2, 1.07, lambda: (
        bottle((-.68, .34, .05), (0, -.22, .04), "e3b969", "513c36", .86),
        bottle((.67, 0, -.07), (0, .31, .06), "b66658", "3c302c", .94))),
    "camiseta": ((0, 0, .03), (.02, -8, 1.1), 4.2, 1.08, lambda: garment((0, 0, 0), (-.04, .17, -.16), .94)),
    "ecobag": ((0, 0, .25), (.4, -8, 2.1), 4.0, 1.20, lambda: bag((0, 0, .12), (0, -.18, -.21), .94)),
    "presentes": ((0, 0, .1), (3.3, -7.5, 6.4), 5.25, 1.33, lambda: (
        box((.65, .45, .04), (0, .03, .21), 1.24, "d06a55", "f1d6a2"),
        box((-.85, -.33, -.06), (0, 0, -.56), .86, "d7b779", "672e27"))),
    "kits": ((0, 0, .02), (1.8, -8, 4.7), 5.1, 1.23, lambda: (
        box((-.58, .47, -.22), (0, 0, .19), 1.12, "b2a2c6", "f4dac4"),
        mug("Peça do conjunto", (.8, -.47, .12), (.02, -.15, -.3), .65, "recorte"),
        box((-.96, -.77, -.36), (0, 0, -.25), .55, "a06355", "eadba4"))),
    "ocasioes": ((0, 0, .2), (1.5, -8, 4.9), 5.1, 1.02, lambda: (
        box((.42, .1, .14), (0, -.19, .48), 1.36, "dd795e", "f4d18d"),
        box((-.73, -.55, -.36), (0, .12, -.35), .83, "e6c7a5", "973f39"),
        box((-.99, .78, .4), (.04, .1, -.31), .63, "edc270", "8a3b33"))),
}

for key in ARGS[1:] or shots:
    still(key, *shots[key])
