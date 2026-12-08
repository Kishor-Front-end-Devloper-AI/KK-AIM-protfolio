"""
Blender 4.x Mixamo NLA Rig Merger (`blender/merge_mixamo_nla.py`)

Usage:
  1. Place your base rigged Mixamo character + 5 animation FBX files in `blender/mixamo/`:
       - desk_coding.fbx       (Seated typing pose)
       - graph_inspecting.fbx  (Standing analytical / pointing pose)
       - console_monitoring.fbx (Operating control console pose)
       - dossier_reading.fbx   (Holding/reading tablet pose)
       - overview_idle.fbx     (Confident relaxed idle stance)
  2. Run:
       blender --background --python blender/merge_mixamo_nla.py
  3. Outputs: `public/models/raw/engineer.glb`
"""

import os
import bpy

BASE_DIR = os.path.dirname(__file__)
MIXAMO_DIR = os.path.join(BASE_DIR, "mixamo")
OUTPUT_PATH = os.path.abspath(
    os.path.join(BASE_DIR, "..", "public", "models", "raw", "engineer.glb")
)
os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)

CLIPS = [
    ("desk_coding", "desk_coding.fbx"),
    ("graph_inspecting", "graph_inspecting.fbx"),
    ("console_monitoring", "console_monitoring.fbx"),
    ("dossier_reading", "dossier_reading.fbx"),
    ("overview_idle", "overview_idle.fbx"),
]


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def find_armature(objects):
    for obj in objects:
        if obj.type == "ARMATURE":
            return obj
    return None


def main():
    clear_scene()
    base_fbx = os.path.join(MIXAMO_DIR, CLIPS[0][1])
    if not os.path.exists(base_fbx):
        raise FileNotFoundError(
            f"Missing Mixamo FBX files in {MIXAMO_DIR}. Download the 5 FBX clips named in CLIPS first."
        )

    bpy.ops.import_scene.fbx(filepath=base_fbx, automatic_bone_orientation=True)
    main_armature = find_armature(bpy.context.selected_objects)
    if not main_armature:
        raise RuntimeError("No Armature found inside base Mixamo FBX.")

    main_armature.name = "EngineerArmature"
    if not main_armature.animation_data:
        main_armature.animation_data_create()

    # Convert base action into first named NLA track
    base_action = main_armature.animation_data.action
    if base_action:
        base_action.name = CLIPS[0][0]
        track = main_armature.animation_data.nla_tracks.new()
        track.name = CLIPS[0][0]
        track.strips.new(CLIPS[0][0], int(base_action.frame_range[0]), base_action)
        main_armature.animation_data.action = None

    # Import remaining animations and push each into its own NLA track
    for clip_name, filename in CLIPS[1:]:
        path = os.path.join(MIXAMO_DIR, filename)
        if not os.path.exists(path):
            print(f"[merge_mixamo_nla] Warning: skipping missing {path}")
            continue

        before = set(bpy.data.objects)
        bpy.ops.import_scene.fbx(filepath=path, automatic_bone_orientation=True)
        imported = [o for o in bpy.data.objects if o not in before]
        temp_arm = find_armature(imported)

        if temp_arm and temp_arm.animation_data and temp_arm.animation_data.action:
            act = temp_arm.animation_data.action.copy()
            act.name = clip_name
            track = main_armature.animation_data.nla_tracks.new()
            track.name = clip_name
            track.strips.new(clip_name, int(act.frame_range[0]), act)

        # Clean up duplicate meshes & temp armature
        for obj in imported:
            bpy.data.objects.remove(obj, do_unlink=True)

    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=OUTPUT_PATH,
        export_format="GLB",
        export_animations=True,
        export_nla_strips=True,
        export_nla_strips_merged_animation_name="",
        export_apply=False,
        export_yup=True,
    )
    print(f"[merge_mixamo_nla] Exported rigged NLA engineer to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
