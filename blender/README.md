# Blender 4.x Asset & Mixamo NLA Pipeline

## Prerequisites
1. Install **Blender 4.2+** (`https://www.blender.org/download/` or `winget install BlenderFoundation.Blender`).
2. *(Optional for studio Mixamo character)* Download a rigged character + 5 FBX animations (With Skin on the first clip) from `https://www.mixamo.com` into `blender/mixamo/`:
   - `desk_coding.fbx`
   - `graph_inspecting.fbx`
   - `console_monitoring.fbx`
   - `dossier_reading.fbx`
   - `overview_idle.fbx`

## Build & Export Commands
From the project root (`kishor-3d-portfolio`):

```powershell
# 1. Build sculpted beveled dioramas (stage_01.glb .. stage_05.glb)
blender --background --python blender/build_stages.py

# 2. Merge 5 Mixamo clips into one NLA-rigged engineer.glb
blender --background --python blender/merge_mixamo_nla.py

# 3. Bake Cycles Ambient Occlusion maps onto pedestals
blender --background --python blender/bake_and_export.py

# 4. Apply Draco compression and enforce <3MB / <40k tri WebGL budget
npm run optimize-models
```

All compressed `.glb` outputs are placed in `public/models/` and loaded automatically by the Next.js + React Three Fiber app. You can also drag-and-drop any `.glb` directly onto the 3D viewport in the browser to hot-swap your character live!
