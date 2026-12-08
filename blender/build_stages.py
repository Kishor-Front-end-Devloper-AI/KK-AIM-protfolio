"""
Blender 4.x Headless Diorama Generator (`blender/build_stages.py`)
Run:
  blender --background --python blender/build_stages.py
Exports stage_01.glb .. stage_05.glb into public/models/raw/
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector

OUTPUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "models", "raw")
)
os.makedirs(OUTPUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for mesh in list(bpy.data.meshes):
        bpy.data.meshes.remove(mesh, do_unlink=True)
    for mat in list(bpy.data.materials):
        bpy.data.materials.remove(mat, do_unlink=True)


def make_material(name, base_color, metallic=0.0, roughness=0.4, emission=None, emission_strength=0.0, transmission=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    elif "Transmission" in bsdf.inputs:
        bsdf.inputs["Transmission"].default_value = transmission
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
    if emission is not None:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
        elif "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def create_materials():
    return {
        "obsidian": make_material("ObsidianCore", (0.043, 0.055, 0.067), metallic=0.35, roughness=0.42),
        "slate": make_material("BrushedSlate", (0.086, 0.106, 0.133), metallic=0.72, roughness=0.28),
        "glass": make_material("FrostedGlass", (0.14, 0.22, 0.30), metallic=0.05, roughness=0.16, transmission=0.68, alpha=0.52),
        "cyan": make_material("EmissiveCyan", (0.22, 0.74, 0.97), roughness=0.2, emission=(0.22, 0.74, 0.97), emission_strength=2.6),
        "emerald": make_material("EmissiveEmerald", (0.06, 0.73, 0.51), roughness=0.2, emission=(0.06, 0.73, 0.51), emission_strength=2.4),
        "amber": make_material("EmissiveAmber", (0.96, 0.62, 0.04), roughness=0.2, emission=(0.96, 0.62, 0.04), emission_strength=2.4),
    }


def polish_mesh(obj, bevel_width=0.03, segments=3, subsurf_levels=0):
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.shade_smooth()
    if bevel_width > 0:
        bev = obj.modifiers.new(name="Bevel", type="BEVEL")
        bev.width = bevel_width
        bev.segments = segments
        bev.limit_method = "ANGLE"
        bev.angle_limit = math.radians(30)
    if subsurf_levels > 0:
        sub = obj.modifiers.new(name="Subsurf", type="SUBSURF")
        sub.levels = subsurf_levels
        sub.render_levels = subsurf_levels
    wn = obj.modifiers.new(name="WeightedNormal", type="WEIGHTED_NORMAL")
    wn.keep_sharp = True
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.02)
    bpy.ops.object.mode_set(mode="OBJECT")


def add_beveled_box(name, size, location, mat, bevel=0.04, segments=4):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    obj.data.materials.append(mat)
    polish_mesh(obj, bevel_width=bevel, segments=segments)
    return obj


def add_cylinder(name, radius, depth, vertices, location, mat, bevel=0.02):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    polish_mesh(obj, bevel_width=bevel, segments=3)
    return obj


def add_torus(name, major_r, minor_r, location, mat, major_seg=64, minor_seg=20):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_r,
        minor_radius=minor_r,
        major_segments=major_seg,
        minor_segments=minor_seg,
        location=location,
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    polish_mesh(obj, bevel_width=0.0)
    return obj


def build_base_pedestal(mats, width=10.0, depth=10.0, accent="cyan"):
    add_beveled_box("PedestalBase", (width, depth, 0.36), (0, 0, -0.18), mats["obsidian"], bevel=0.06, segments=4)
    add_beveled_box("PedestalGlassTop", (width - 0.35, depth - 0.35, 0.14), (0, 0, 0.05), mats["glass"], bevel=0.03, segments=3)
    add_beveled_box("PedestalTrim", (width - 0.12, depth - 0.12, 0.05), (0, 0, -0.01), mats[accent], bevel=0.01, segments=2)


def build_stage_01():
    clear_scene()
    mats = create_materials()
    build_base_pedestal(mats, 10.0, 10.0, "cyan")
    # Curved dual-monitor workstation desk
    add_beveled_box("DeskTop", (2.8, 1.15, 0.09), (0.2, 0.85, 0.78), mats["slate"], bevel=0.025, segments=4)
    add_beveled_box("DeskLegL", (0.1, 0.85, 0.76), (-1.0, 0.85, 0.38), mats["obsidian"], bevel=0.02)
    add_beveled_box("DeskLegR", (0.1, 0.85, 0.76), (1.4, 0.85, 0.38), mats["obsidian"], bevel=0.02)
    # Dual monitors angled symmetrically
    for idx, (x, rz) in enumerate([(-0.42, 0.22), (0.82, -0.22)]):
        mon = add_beveled_box(f"Monitor_{idx}", (1.12, 0.05, 0.64), (x, 1.12, 1.24), mats["slate"], bevel=0.015)
        mon.rotation_euler = (0, 0, rz)
        scr = add_beveled_box(f"Screen_{idx}", (1.04, 0.02, 0.56), (x, 1.09, 1.24), mats["cyan"], bevel=0.005)
        scr.rotation_euler = (0, 0, rz)
    # Ergonomic chair
    add_cylinder("ChairBase", 0.36, 0.06, 24, (0.2, -0.15, 0.06), mats["slate"], bevel=0.01)
    add_cylinder("ChairStem", 0.045, 0.42, 16, (0.2, -0.15, 0.28), mats["slate"], bevel=0.005)
    add_beveled_box("ChairSeat", (0.58, 0.54, 0.1), (0.2, -0.12, 0.52), mats["obsidian"], bevel=0.04, segments=4)
    back = add_beveled_box("ChairBack", (0.52, 0.09, 0.74), (0.2, -0.38, 0.94), mats["obsidian"], bevel=0.035, segments=4)
    back.rotation_euler = (-0.12, 0, 0)
    # Circuit traces on pedestal
    for x in (-3.2, -1.6, 1.6, 3.2):
        add_beveled_box(f"CircuitTrace_{x}", (0.06, 3.6, 0.02), (x, 0, 0.13), mats["cyan"], bevel=0.005)
    export_glb("stage_01.glb")


def build_stage_02():
    clear_scene()
    mats = create_materials()
    build_base_pedestal(mats, 10.0, 10.0, "amber")
    add_cylinder("EmitterDeck", 2.9, 0.22, 64, (0, 0.2, 0.22), mats["slate"], bevel=0.03)
    add_cylinder("EmitterGlass", 2.65, 0.08, 64, (0, 0.2, 0.35), mats["glass"], bevel=0.015)
    add_torus("EmitterRingOuter", 2.35, 0.045, (0, 0.2, 0.4), mats["cyan"])
    add_torus("EmitterRingInner", 1.45, 0.035, (0, 0.2, 0.42), mats["amber"])
    for angle_deg in range(0, 360, 60):
        rad = math.radians(angle_deg)
        c = add_beveled_box(
            f"Conduit_{angle_deg}",
            (0.1, 2.2, 0.04),
            (math.cos(rad) * 3.5, math.sin(rad) * 3.5 + 0.2, 0.14),
            mats["cyan"],
            bevel=0.008,
        )
        c.rotation_euler = (0, 0, rad + math.pi / 2)
    export_glb("stage_02.glb")


def build_stage_03():
    clear_scene()
    mats = create_materials()
    build_base_pedestal(mats, 10.0, 10.0, "emerald")
    # Cylindrical translucent glass watchtower
    add_cylinder("TowerPlinth", 1.65, 0.32, 64, (0, 0.6, 0.28), mats["slate"], bevel=0.04)
    add_cylinder("TowerGlassCylinder", 1.38, 3.1, 64, (0, 0.6, 1.95), mats["glass"], bevel=0.02)
    add_cylinder("TowerCap", 1.54, 0.22, 64, (0, 0.6, 3.56), mats["slate"], bevel=0.035)
    add_torus("TowerRingLow", 1.42, 0.035, (0, 0.6, 0.55), mats["cyan"])
    add_torus("TowerRingHigh", 1.42, 0.035, (0, 0.6, 3.35), mats["emerald"])
    # Sloped telemetry console
    add_beveled_box("ConsoleBase", (1.6, 0.9, 0.85), (0, -1.25, 0.52), mats["slate"], bevel=0.03)
    top = add_beveled_box("ConsoleDisplay", (1.44, 0.72, 0.06), (0, -1.25, 0.98), mats["cyan"], bevel=0.015)
    top.rotation_euler = (math.radians(24), 0, 0)
    # Dual inference (emerald) & quarantine (amber) chambers
    for side, name, col in [(-2.6, "InferenceChamber", "emerald"), (2.6, "QuarantineChamber", "amber")]:
        add_cylinder(f"{name}_Base", 0.78, 0.22, 48, (side, -0.2, 0.22), mats["slate"], bevel=0.025)
        add_cylinder(f"{name}_Glass", 0.64, 1.55, 48, (side, -0.2, 1.1), mats["glass"], bevel=0.015)
        add_torus(f"{name}_Ring", 0.68, 0.03, (side, -0.2, 1.88), mats[col])
    export_glb("stage_03.glb")


def build_stage_04():
    clear_scene()
    mats = create_materials()
    build_base_pedestal(mats, 10.6, 10.0, "emerald")
    # Curved gallery arc of 6 server plinths + beveled glass terminal frames
    count = 6
    radius = 3.25
    for i in range(count):
        t = -0.78 + (1.56 * i / (count - 1))
        x = math.sin(t) * radius
        y = math.cos(t) * radius - 1.1
        plinth = add_beveled_box(f"Plinth_{i}", (0.95, 0.95, 0.85), (x, y, 0.52), mats["slate"], bevel=0.035)
        plinth.rotation_euler = (0, 0, -t)
        halo = add_beveled_box(f"PlinthRing_{i}", (0.86, 0.86, 0.05), (x, y, 0.96), mats["emerald"], bevel=0.01)
        halo.rotation_euler = (0, 0, -t)
        frame = add_beveled_box(f"MonolithFrame_{i}", (0.98, 0.07, 1.25), (x, y, 1.78), mats["glass"], bevel=0.02)
        frame.rotation_euler = (0, 0, -t)
    export_glb("stage_04.glb")


def build_stage_05():
    clear_scene()
    mats = create_materials()
    build_base_pedestal(mats, 10.0, 10.0, "cyan")
    add_cylinder("MilestoneHubBase", 2.2, 0.28, 64, (0, 0, 0.24), mats["slate"], bevel=0.04)
    add_torus("MilestoneHubRing", 2.05, 0.04, (0, 0, 0.4), mats["emerald"])
    # Three milestone pillars: SSC (75%), Diploma (82%), AI Outreach
    positions = [(-2.5, 1.1, 1.1, "cyan"), (0.0, 1.85, 1.65, "emerald"), (2.5, 1.1, 1.35, "amber")]
    for idx, (px, py, h, col) in enumerate(positions):
        add_beveled_box(f"MilestonePillar_{idx}", (0.95, 0.95, h), (px, py, 0.12 + h / 2), mats["slate"], bevel=0.035)
        add_beveled_box(f"MilestoneCap_{idx}", (0.84, 0.84, 0.08), (px, py, 0.16 + h), mats[col], bevel=0.015)
    export_glb("stage_05.glb")


def export_glb(filename):
    out_path = os.path.join(OUTPUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_apply=True,
        export_materials="EXPORT",
        export_yup=True,
    )
    print(f"[build_stages] Exported {out_path}")


if __name__ == "__main__":
    build_stage_01()
    build_stage_02()
    build_stage_03()
    build_stage_04()
    build_stage_05()
