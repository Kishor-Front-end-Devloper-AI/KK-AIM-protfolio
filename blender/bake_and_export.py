"""
Blender 4.x Cycles Ambient Occlusion Baker & Exporter (`blender/bake_and_export.py`)

Bakes contact AO maps onto pedestal meshes using Cycles GPU (OPTIX/CUDA with CPU fallback)
so stages get grounded studio contact shadows at zero WebGL runtime cost.

Run:
  blender --background --python blender/bake_and_export.py
"""

import os
import bpy

RAW_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "models", "raw")
)
TEXTURE_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "textures")
)
os.makedirs(TEXTURE_DIR, exist_ok=True)


def configure_cycles():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.cycles.bake_type = "AO"

    prefs = bpy.context.preferences.addons.get("cycles")
    if prefs:
        cprefs = prefs.preferences
        for dev_type in ("OPTIX", "CUDA", "HIP", "NONE"):
            try:
                cprefs.compute_device_type = dev_type
                cprefs.get_devices()
                if dev_type != "NONE" and any(d.type == dev_type for d in cprefs.devices):
                    scene.cycles.device = "GPU"
                    for d in cprefs.devices:
                        d.use = True
                    print(f"[bake_and_export] Using Cycles GPU backend: {dev_type}")
                    return
            except Exception:
                continue
    scene.cycles.device = "CPU"
    print("[bake_and_export] Using Cycles CPU fallback.")


def bake_stage_ao(glb_name):
    glb_path = os.path.join(RAW_DIR, glb_name)
    if not os.path.exists(glb_path):
        print(f"[bake_and_export] Skipping missing {glb_path}")
        return

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb_path)
    configure_cycles()

    pedestal = bpy.data.objects.get("PedestalBase")
    if pedestal and pedestal.data.materials:
        img_name = glb_name.replace(".glb", "_ao")
        img = bpy.data.images.new(img_name, width=1024, height=1024)
        mat = pedestal.data.materials[0]
        mat.use_nodes = True
        nt = mat.node_tree
        tex_node = nt.nodes.new("ShaderNodeTexImage")
        tex_node.image = img
        nt.nodes.active = tex_node

        bpy.ops.object.select_all(action="DESELECT")
        pedestal.select_set(True)
        bpy.context.view_layer.objects.active = pedestal
        bpy.ops.object.bake(type="AO")

        ao_out = os.path.join(TEXTURE_DIR, f"{img_name}.webp")
        img.filepath_raw = ao_out
        img.file_format = "WEBP"
        img.save()
        print(f"[bake_and_export] Baked AO map -> {ao_out}")

        # Connect AO into base color multiplier before re-export
        bsdf = nt.nodes.get("Principled BSDF")
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 0.65
        mix.inputs[6].default_value = bsdf.inputs["Base Color"].default_value
        nt.links.new(tex_node.outputs["Color"], mix.inputs[7])
        nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])

    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        export_apply=True,
        export_yup=True,
    )
    print(f"[bake_and_export] Updated {glb_path}")


if __name__ == "__main__":
    for idx in range(1, 6):
        bake_stage_ao(f"stage_0{idx}.glb")
