"""
Generates smooth-beveled PBR diorama `.glb` files (`stage_01.glb` .. `stage_05.glb`)
and a sculpted, 15-bone rigged + 5-clip animated humanoid (`engineer.glb`)
directly in glTF 2.0 binary format so the portfolio runs out-of-the-box before
running full Blender Cycles AO baking or Mixamo FBX merging.

Run:
  python scripts/generate_starter_glbs.py
"""

import json
import math
import os
import struct

OUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "models", "raw")
)
os.makedirs(OUT_DIR, exist_ok=True)


def normalize3(v):
    l = math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
    if l < 1e-8:
        return (0.0, 1.0, 0.0)
    return (v[0] / l, v[1] / l, v[2] / l)


def sub3(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def cross3(a, b):
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )


def add3(a, b):
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def quat_from_euler_xyz(rx, ry, rz):
    cx, sx = math.cos(rx * 0.5), math.sin(rx * 0.5)
    cy, sy = math.cos(ry * 0.5), math.sin(ry * 0.5)
    cz, sz = math.cos(rz * 0.5), math.sin(rz * 0.5)
    qw = cx * cy * cz - sx * sy * sz
    qx = sx * cy * cz + cx * sy * sz
    qy = cx * sy * cz - sx * cy * sz
    qz = cx * cy * sz + sx * sy * cz
    return (qx, qy, qz, qw)


class MeshBuilder:
    def __init__(self, material_idx=0, skinned=False):
        self.material_idx = material_idx
        self.skinned = skinned
        self.positions = []
        self.normals = []
        self.indices = []
        self.joints = []
        self.weights = []

    def add_vertex(self, pos, norm=(0.0, 1.0, 0.0), j=(0, 0, 0, 0), w=(1.0, 0.0, 0.0, 0.0)):
        idx = len(self.positions)
        self.positions.append((float(pos[0]), float(pos[1]), float(pos[2])))
        self.normals.append(normalize3(norm))
        if self.skinned:
            s = w[0] + w[1] + w[2] + w[3]
            if s < 1e-6:
                w = (1.0, 0.0, 0.0, 0.0)
            else:
                w = (w[0] / s, w[1] / s, w[2] / s, w[3] / s)
            self.joints.append(j)
            self.weights.append(w)
        return idx

    def compute_smooth_normals(self):
        acc = [[0.0, 0.0, 0.0] for _ in range(len(self.positions))]
        for k in range(0, len(self.indices), 3):
            ia, ib, ic = self.indices[k], self.indices[k + 1], self.indices[k + 2]
            va, vb, vc = self.positions[ia], self.positions[ib], self.positions[ic]
            fn = cross3(sub3(vb, va), sub3(vc, va))
            for idx in (ia, ib, ic):
                acc[idx][0] += fn[0]
                acc[idx][1] += fn[1]
                acc[idx][2] += fn[2]
        self.normals = [normalize3(tuple(n)) for n in acc]

    def add_loft(self, rings, closed_caps=True, j_rings=None, w_rings=None, transform=None):
        """
        Loft a smooth surface through a list of rings [(x,y,z), ...].
        All rings must have equal radial vertex count M.
        """
        n_rings = len(rings)
        m = len(rings[0])
        base = len(self.positions)

        def tx(p):
            return transform(p) if transform else p

        for r_i, ring in enumerate(rings):
            for c_i, p in enumerate(ring):
                j = j_rings[r_i][c_i] if j_rings else (0, 0, 0, 0)
                w = w_rings[r_i][c_i] if w_rings else (1.0, 0.0, 0.0, 0.0)
                self.add_vertex(tx(p), (0, 1, 0), j, w)

        for r_i in range(n_rings - 1):
            for c_i in range(m):
                cn = (c_i + 1) % m
                a = base + r_i * m + c_i
                b = base + r_i * m + cn
                c = base + (r_i + 1) * m + cn
                d = base + (r_i + 1) * m + c_i
                self.indices.extend([a, c, b, a, d, c])

        if closed_caps:
            # Bottom cap
            c_bot = (
                sum(p[0] for p in rings[0]) / m,
                sum(p[1] for p in rings[0]) / m,
                sum(p[2] for p in rings[0]) / m,
            )
            jb = j_rings[0][0] if j_rings else (0, 0, 0, 0)
            wb = w_rings[0][0] if w_rings else (1.0, 0.0, 0.0, 0.0)
            ib = self.add_vertex(tx(c_bot), (0, -1, 0), jb, wb)
            for c_i in range(m):
                cn = (c_i + 1) % m
                self.indices.extend([ib, base + c_i, base + cn])
            # Top cap
            c_top = (
                sum(p[0] for p in rings[-1]) / m,
                sum(p[1] for p in rings[-1]) / m,
                sum(p[2] for p in rings[-1]) / m,
            )
            jt = j_rings[-1][0] if j_rings else (0, 0, 0, 0)
            wt = w_rings[-1][0] if w_rings else (1.0, 0.0, 0.0, 0.0)
            it = self.add_vertex(tx(c_top), (0, 1, 0), jt, wt)
            top_base = base + (n_rings - 1) * m
            for c_i in range(m):
                cn = (c_i + 1) % m
                self.indices.extend([it, top_base + cn, top_base + c_i])

    def add_beveled_prism(self, sx, sy, sz, center=(0, 0, 0), rot_y=0.0, rot_x=0.0, radius=0.04, corner_seg=4):
        """Smooth rounded-corner beveled prism along Y axis."""
        hx = max(0.01, sx * 0.5 - radius)
        hz = max(0.01, sz * 0.5 - radius)
        r = min(radius, sx * 0.45, sz * 0.45)
        b = min(radius * 0.65, sy * 0.25)

        # Build 2D rounded rectangle perimeter
        profile_2d = []
        corners = [(hx, hz, 0), (-hx, hz, math.pi * 0.5), (-hx, -hz, math.pi), (hx, -hz, math.pi * 1.5)]
        for cx, cz, start_ang in corners:
            for s in range(corner_seg + 1):
                a = start_ang + (math.pi * 0.5) * (s / corner_seg)
                profile_2d.append((cx + math.cos(a) * r, cz + math.sin(a) * r))

        # Vertical bevel levels (chamfer bottom -> body -> chamfer top)
        hy = sy * 0.5
        levels = [
            (-hy, 1.0 - (b / max(hx + r, 0.01)) * 0.35),
            (-hy + b, 1.0),
            (hy - b, 1.0),
            (hy, 1.0 - (b / max(hx + r, 0.01)) * 0.35),
        ]

        ca, sa = math.cos(rot_y), math.sin(rot_y)
        cx_r, sx_r = math.cos(rot_x), math.sin(rot_x)

        def tx(p):
            x, y, z = p
            # Rotate X then Y
            y1 = y * cx_r - z * sx_r
            z1 = y * sx_r + z * cx_r
            x2 = x * ca + z1 * sa
            z2 = -x * sa + z1 * ca
            return (x2 + center[0], y1 + center[1], z2 + center[2])

        rings = []
        for y_val, scale_xz in levels:
            rings.append([(px * scale_xz, y_val, pz * scale_xz) for px, pz in profile_2d])

        self.add_loft(rings, closed_caps=True, transform=tx)

    def add_cylinder(self, radius, height, center=(0, 0, 0), seg=48, bevel=0.025, rot_x=0.0, rot_z=0.0):
        hy = height * 0.5
        b = min(bevel, hy * 0.3, radius * 0.25)
        levels = [
            (-hy, radius - b * 0.55),
            (-hy + b, radius),
            (hy - b, radius),
            (hy, radius - b * 0.55),
        ]
        cx_r, sx_r = math.cos(rot_x), math.sin(rot_x)
        cz_r, sz_r = math.cos(rot_z), math.sin(rot_z)

        def tx(p):
            x, y, z = p
            # Rotate Z then X
            x1 = x * cz_r - y * sz_r
            y1 = x * sz_r + y * cz_r
            y2 = y1 * cx_r - z * sx_r
            z2 = y1 * sx_r + z * cx_r
            return (x1 + center[0], y2 + center[1], z2 + center[2])

        rings = []
        for y_val, rad in levels:
            rings.append([
                (math.cos(2 * math.pi * i / seg) * rad, y_val, math.sin(2 * math.pi * i / seg) * rad)
                for i in range(seg)
            ])
        self.add_loft(rings, closed_caps=True, transform=tx)

    def add_torus(self, major_r, minor_r, center=(0, 0, 0), major_seg=56, minor_seg=18):
        rings = []
        for i in range(major_seg):
            theta = 2 * math.pi * i / major_seg
            ct, st = math.cos(theta), math.sin(theta)
            ring = []
            for j in range(minor_seg):
                phi = -2 * math.pi * j / minor_seg
                r = major_r + math.cos(phi) * minor_r
                y = math.sin(phi) * minor_r
                ring.append((ct * r + center[0], y + center[1], st * r + center[2]))
            rings.append(ring)
        # Close loop around major circle
        rings.append(rings[0])
        self.add_loft(rings, closed_caps=False)


def export_gltf_binary(out_path, materials, builders, nodes, scenes, skins=None, animations=None):
    bin_data = bytearray()
    buffer_views = []
    accessors = []

    def append_bytes(raw_bytes, target=None):
        pad = (4 - (len(bin_data) % 4)) % 4
        if pad:
            bin_data.extend(b"\x00" * pad)
        offset = len(bin_data)
        bin_data.extend(raw_bytes)
        bv = {"buffer": 0, "byteOffset": offset, "byteLength": len(raw_bytes)}
        if target is not None:
            bv["target"] = target
        idx = len(buffer_views)
        buffer_views.append(bv)
        return idx

    def add_vec3_accessor(vec_list, target=34962, with_minmax=True):
        raw = bytearray()
        mins = [1e9, 1e9, 1e9]
        maxs = [-1e9, -1e9, -1e9]
        for x, y, z in vec_list:
            raw.extend(struct.pack("<fff", x, y, z))
            if x < mins[0]: mins[0] = x
            if y < mins[1]: mins[1] = y
            if z < mins[2]: mins[2] = z
            if x > maxs[0]: maxs[0] = x
            if y > maxs[1]: maxs[1] = y
            if z > maxs[2]: maxs[2] = z
        bv_idx = append_bytes(raw, target)
        acc = {
            "bufferView": bv_idx,
            "componentType": 5126,
            "count": len(vec_list),
            "type": "VEC3",
        }
        if with_minmax:
            acc["min"] = mins
            acc["max"] = maxs
        idx = len(accessors)
        accessors.append(acc)
        return idx

    def add_vec4_float_accessor(vec_list, target=None):
        raw = bytearray()
        for a, b, c, d in vec_list:
            raw.extend(struct.pack("<ffff", a, b, c, d))
        bv_idx = append_bytes(raw, target)
        idx = len(accessors)
        accessors.append({
            "bufferView": bv_idx,
            "componentType": 5126,
            "count": len(vec_list),
            "type": "VEC4",
        })
        return idx

    def add_vec4_ushort_accessor(vec_list, target=34962):
        raw = bytearray()
        for a, b, c, d in vec_list:
            raw.extend(struct.pack("<HHHH", a, b, c, d))
        bv_idx = append_bytes(raw, target)
        idx = len(accessors)
        accessors.append({
            "bufferView": bv_idx,
            "componentType": 5123,
            "count": len(vec_list),
            "type": "VEC4",
        })
        return idx

    def add_scalar_float_accessor(vals, with_minmax=True):
        raw = bytearray()
        for v in vals:
            raw.extend(struct.pack("<f", v))
        bv_idx = append_bytes(raw)
        acc = {
            "bufferView": bv_idx,
            "componentType": 5126,
            "count": len(vals),
            "type": "SCALAR",
        }
        if with_minmax:
            acc["min"] = [min(vals)]
            acc["max"] = [max(vals)]
        idx = len(accessors)
        accessors.append(acc)
        return idx

    def add_mat4_accessor(mat_list):
        raw = bytearray()
        for m in mat_list:
            raw.extend(struct.pack("<16f", *m))
        bv_idx = append_bytes(raw)
        idx = len(accessors)
        accessors.append({
            "bufferView": bv_idx,
            "componentType": 5126,
            "count": len(mat_list),
            "type": "MAT4",
        })
        return idx

    def add_indices_accessor(idx_list):
        raw = bytearray()
        for v in idx_list:
            raw.extend(struct.pack("<H", v))
        bv_idx = append_bytes(raw, 34963)
        idx = len(accessors)
        accessors.append({
            "bufferView": bv_idx,
            "componentType": 5123,
            "count": len(idx_list),
            "type": "SCALAR",
        })
        return idx

    primitives = []
    for b in builders:
        b.compute_smooth_normals()
        pos_acc = add_vec3_accessor(b.positions, 34962, True)
        norm_acc = add_vec3_accessor(b.normals, 34962, False)
        ind_acc = add_indices_accessor(b.indices)
        attrs = {"POSITION": pos_acc, "NORMAL": norm_acc}
        if b.skinned:
            attrs["JOINTS_0"] = add_vec4_ushort_accessor(b.joints, 34962)
            attrs["WEIGHTS_0"] = add_vec4_float_accessor(b.weights, 34962)
        primitives.append({
            "attributes": attrs,
            "indices": ind_acc,
            "material": b.material_idx,
        })

    gltf = {
        "asset": {"version": "2.0", "generator": "KishorPortfolioGLB/1.0"},
        "scene": 0,
        "scenes": scenes,
        "nodes": nodes,
        "meshes": [{"name": "Mesh", "primitives": primitives}],
        "materials": materials,
        "buffers": [{"byteLength": 0}],
        "bufferViews": buffer_views,
        "accessors": accessors,
    }

    if skins:
        built_skins = []
        for sk in skins:
            ibm_acc = add_mat4_accessor(sk["ibms"])
            built_skins.append({
                "name": sk["name"],
                "skeleton": sk["skeleton"],
                "joints": sk["joints"],
                "inverseBindMatrices": ibm_acc,
            })
        gltf["skins"] = built_skins

    if animations:
        built_anims = []
        for anim in animations:
            samplers = []
            channels = []
            for ch in anim["channels"]:
                t_acc = add_scalar_float_accessor(ch["times"], True)
                if ch["path"] == "rotation":
                    v_acc = add_vec4_float_accessor(ch["values"])
                else:
                    v_acc = add_vec3_accessor(ch["values"], None, False)
                s_idx = len(samplers)
                samplers.append({
                    "input": t_acc,
                    "output": v_acc,
                    "interpolation": "LINEAR",
                })
                channels.append({
                    "sampler": s_idx,
                    "target": {"node": ch["node"], "path": ch["path"]},
                })
            built_anims.append({
                "name": anim["name"],
                "samplers": samplers,
                "channels": channels,
            })
        gltf["animations"] = built_anims

    pad_bin = (4 - (len(bin_data) % 4)) % 4
    if pad_bin:
        bin_data.extend(b"\x00" * pad_bin)
    gltf["buffers"][0]["byteLength"] = len(bin_data)

    json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    pad_json = (4 - (len(json_bytes) % 4)) % 4
    if pad_json:
        json_bytes += b" " * pad_json

    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_data)
    header = struct.pack("<III", 0x46546C67, 2, total_len)
    json_chunk = struct.pack("<II", len(json_bytes), 0x4E4F534A) + json_bytes
    bin_chunk = struct.pack("<II", len(bin_data), 0x004E4942) + bin_data

    with open(out_path, "wb") as f:
        f.write(header)
        f.write(json_chunk)
        f.write(bin_chunk)
    print(f"[generate_starter_glbs] Wrote {out_path} ({total_len} bytes)")


def stage_materials():
    return [
        {"name": "ObsidianCore", "pbrMetallicRoughness": {"baseColorFactor": [0.032, 0.042, 0.055, 1.0], "metallicFactor": 0.42, "roughnessFactor": 0.46}},
        {"name": "BrushedSlate", "pbrMetallicRoughness": {"baseColorFactor": [0.072, 0.092, 0.118, 1.0], "metallicFactor": 0.75, "roughnessFactor": 0.28}},
        {"name": "FrostedGlass", "pbrMetallicRoughness": {"baseColorFactor": [0.055, 0.082, 0.112, 0.72], "metallicFactor": 0.14, "roughnessFactor": 0.22}, "alphaMode": "BLEND"},
        {"name": "EmissiveCyan", "pbrMetallicRoughness": {"baseColorFactor": [0.22, 0.74, 0.97, 1.0], "metallicFactor": 0.1, "roughnessFactor": 0.2}, "emissiveFactor": [0.22, 0.74, 0.97]},
        {"name": "EmissiveEmerald", "pbrMetallicRoughness": {"baseColorFactor": [0.06, 0.73, 0.51, 1.0], "metallicFactor": 0.1, "roughnessFactor": 0.2}, "emissiveFactor": [0.06, 0.73, 0.51]},
        {"name": "EmissiveAmber", "pbrMetallicRoughness": {"baseColorFactor": [0.96, 0.62, 0.04, 1.0], "metallicFactor": 0.1, "roughnessFactor": 0.2}, "emissiveFactor": [0.96, 0.62, 0.04]},
    ]


def build_stage_pedestal(builders, accent_mat=3):
    # Beveled obsidian slab + frosted glass top + glowing trim
    builders[0].add_beveled_prism(9.6, 0.34, 9.6, center=(0, -0.17, 0), radius=0.45, corner_seg=5)
    builders[2].add_beveled_prism(9.2, 0.12, 9.2, center=(0, 0.06, 0), radius=0.38, corner_seg=5)
    builders[accent_mat].add_beveled_prism(9.45, 0.045, 9.45, center=(0, 0.0, 0), radius=0.42, corner_seg=5)


def export_stage(idx, builder_fn):
    mats = stage_materials()
    builders = [MeshBuilder(i, skinned=False) for i in range(len(mats))]
    builder_fn(builders)
    non_empty = [b for b in builders if len(b.positions) > 0]
    nodes = [{"name": f"Stage0{idx}", "mesh": 0}]
    scenes = [{"nodes": [0]}]
    export_gltf_binary(os.path.join(OUT_DIR, f"stage_0{idx}.glb"), mats, non_empty, nodes, scenes)


def build_s1(b):
    build_stage_pedestal(b, accent_mat=3)
    # Sleek beveled workstation desk
    b[1].add_beveled_prism(3.0, 0.09, 1.18, center=(0.2, 0.78, -0.9), radius=0.14, corner_seg=4)
    b[0].add_beveled_prism(0.12, 0.74, 0.86, center=(-1.05, 0.38, -0.9), radius=0.04, corner_seg=3)
    b[0].add_beveled_prism(0.12, 0.74, 0.86, center=(1.45, 0.38, -0.9), radius=0.04, corner_seg=3)
    # Dual curved-angle monitors
    for x, ry in [(-0.46, 0.24), (0.86, -0.24)]:
        b[1].add_beveled_prism(1.18, 0.66, 0.06, center=(x, 1.24, -1.18), rot_y=ry, radius=0.03, corner_seg=3)
        b[3].add_beveled_prism(1.08, 0.56, 0.025, center=(x, 1.24, -1.145), rot_y=ry, radius=0.015, corner_seg=3)
        b[1].add_cylinder(0.045, 0.42, center=(x, 0.96, -1.2), seg=20, bevel=0.01)
    # Ergonomic sculpted chair
    b[1].add_cylinder(0.38, 0.06, center=(0.2, 0.14, 0.15), seg=28, bevel=0.02)
    b[1].add_cylinder(0.045, 0.38, center=(0.2, 0.34, 0.15), seg=18, bevel=0.01)
    b[0].add_beveled_prism(0.62, 0.1, 0.56, center=(0.2, 0.54, 0.12), radius=0.1, corner_seg=4)
    b[0].add_beveled_prism(0.54, 0.72, 0.09, center=(0.2, 0.94, 0.38), rot_x=-0.12, radius=0.09, corner_seg=4)
    # Glowing circuit floor inlays
    for x in (-3.1, -1.7, 2.1, 3.3):
        b[3].add_beveled_prism(0.06, 0.025, 4.4, center=(x, 0.13, 0.0), radius=0.01, corner_seg=2)


def build_s2(b):
    build_stage_pedestal(b, accent_mat=5)
    b[1].add_cylinder(2.85, 0.24, center=(0, 0.22, -0.2), seg=56, bevel=0.04)
    b[2].add_cylinder(2.6, 0.09, center=(0, 0.36, -0.2), seg=56, bevel=0.02)
    b[3].add_torus(2.35, 0.045, center=(0, 0.42, -0.2), major_seg=56, minor_seg=14)
    b[5].add_torus(1.42, 0.035, center=(0, 0.44, -0.2), major_seg=48, minor_seg=14)
    for deg in range(0, 360, 60):
        rad = math.radians(deg)
        b[3].add_beveled_prism(
            0.09, 0.04, 1.9,
            center=(math.cos(rad) * 3.4, 0.14, math.sin(rad) * 3.4 - 0.2),
            rot_y=-rad + math.pi * 0.5,
            radius=0.015,
            corner_seg=2,
        )


def build_s3(b):
    build_stage_pedestal(b, accent_mat=4)
    # Cylindrical translucent glass watchtower
    b[1].add_cylinder(1.62, 0.32, center=(0, 0.26, -0.7), seg=56, bevel=0.04)
    b[2].add_cylinder(1.36, 2.95, center=(0, 1.85, -0.7), seg=56, bevel=0.03)
    b[1].add_cylinder(1.52, 0.22, center=(0, 3.42, -0.7), seg=56, bevel=0.04)
    b[3].add_torus(1.4, 0.035, center=(0, 0.55, -0.7), major_seg=56, minor_seg=14)
    b[4].add_torus(1.4, 0.035, center=(0, 3.22, -0.7), major_seg=56, minor_seg=14)
    # Sloped telemetry console
    b[1].add_beveled_prism(1.68, 0.86, 0.92, center=(0, 0.52, 1.08), radius=0.08, corner_seg=4)
    b[3].add_beveled_prism(1.46, 0.06, 0.68, center=(0, 0.98, 1.08), rot_x=0.38, radius=0.025, corner_seg=3)
    # Inference (emerald) & quarantine (amber) chambers
    for side, mat_idx in [(-2.65, 4), (2.65, 5)]:
        b[1].add_cylinder(0.76, 0.22, center=(side, 0.22, 0.2), seg=40, bevel=0.03)
        b[2].add_cylinder(0.62, 1.5, center=(side, 1.06, 0.2), seg=40, bevel=0.02)
        b[mat_idx].add_torus(0.66, 0.032, center=(side, 1.82, 0.2), major_seg=40, minor_seg=12)


def build_s4(b):
    build_stage_pedestal(b, accent_mat=4)
    count = 6
    radius = 3.55
    for i in range(count):
        t = -0.90 + (1.80 * i / (count - 1))
        x = math.sin(t) * radius
        z = -math.cos(t) * radius + 1.25
        b[1].add_beveled_prism(0.88, 0.78, 0.88, center=(x, 0.48, z), rot_y=-t, radius=0.08, corner_seg=4)
        b[4].add_beveled_prism(0.80, 0.045, 0.80, center=(x, 0.89, z), rot_y=-t, radius=0.05, corner_seg=3)
        b[2].add_beveled_prism(0.92, 1.18, 0.06, center=(x, 1.66, z), rot_y=-t, radius=0.03, corner_seg=3)


def build_s5(b):
    build_stage_pedestal(b, accent_mat=3)
    b[1].add_cylinder(2.15, 0.26, center=(0, 0.24, 0), seg=56, bevel=0.04)
    b[4].add_torus(1.98, 0.04, center=(0, 0.39, 0), major_seg=56, minor_seg=14)
    pillars = [(-2.5, 1.15, -1.1, 3), (0.0, 1.7, -1.85, 4), (2.5, 1.38, -1.1, 5)]
    for px, h, pz, mat_idx in pillars:
        b[1].add_beveled_prism(0.95, h, 0.95, center=(px, 0.12 + h * 0.5, pz), radius=0.09, corner_seg=4)
        b[mat_idx].add_beveled_prism(0.84, 0.08, 0.84, center=(px, 0.16 + h, pz), radius=0.05, corner_seg=3)


def build_sculpted_engineer():
    """
    Build a smooth, contoured, 15-bone rigged human engineer (NOT stick tubes/cubes)
    with sculpted head/hair/jaw, collared charcoal bomber jacket, tailored obsidian slacks,
    sneakers, and 5 named animation clips.
    """
    mats = [
        {"name": "SkinWarm", "pbrMetallicRoughness": {"baseColorFactor": [0.56, 0.37, 0.26, 1.0], "metallicFactor": 0.02, "roughnessFactor": 0.55}},
        {"name": "HairObsidian", "pbrMetallicRoughness": {"baseColorFactor": [0.045, 0.048, 0.058, 1.0], "metallicFactor": 0.05, "roughnessFactor": 0.62}},
        {"name": "CharcoalJacket", "pbrMetallicRoughness": {"baseColorFactor": [0.11, 0.13, 0.16, 1.0], "metallicFactor": 0.12, "roughnessFactor": 0.68}},
        {"name": "ObsidianSlacks", "pbrMetallicRoughness": {"baseColorFactor": [0.055, 0.065, 0.082, 1.0], "metallicFactor": 0.08, "roughnessFactor": 0.72}},
        {"name": "SneakerSole", "pbrMetallicRoughness": {"baseColorFactor": [0.16, 0.18, 0.22, 1.0], "metallicFactor": 0.15, "roughnessFactor": 0.48}},
        {"name": "CyanAccentTrim", "pbrMetallicRoughness": {"baseColorFactor": [0.22, 0.74, 0.97, 1.0], "metallicFactor": 0.2, "roughnessFactor": 0.25}, "emissiveFactor": [0.14, 0.48, 0.68]},
    ]

    # Joint tree (indices 1..15; node 0 is EngineerMesh, node 16 is EngineerArmature root)
    # World bind positions (standing, Y-up, ~1.76m tall)
    bones = [
        ("Hips", None, (0.0, 0.93, 0.0)),            # 0 -> node 1
        ("Spine", 0, (0.0, 1.08, 0.0)),              # 1 -> node 2
        ("Chest", 1, (0.0, 1.28, 0.0)),              # 2 -> node 3
        ("Neck", 2, (0.0, 1.47, 0.0)),               # 3 -> node 4
        ("Head", 3, (0.0, 1.56, 0.01)),              # 4 -> node 5
        ("UpperArm_L", 2, (0.20, 1.42, 0.0)),        # 5 -> node 6
        ("Forearm_L", 5, (0.23, 1.16, 0.02)),        # 6 -> node 7
        ("Hand_L", 6, (0.24, 0.92, 0.04)),           # 7 -> node 8
        ("UpperArm_R", 2, (-0.20, 1.42, 0.0)),       # 8 -> node 9
        ("Forearm_R", 8, (-0.23, 1.16, 0.02)),       # 9 -> node 10
        ("Hand_R", 9, (-0.24, 0.92, 0.04)),          # 10 -> node 11
        ("Thigh_L", 0, (0.10, 0.91, 0.0)),           # 11 -> node 12
        ("Shin_L", 11, (0.105, 0.49, 0.0)),          # 12 -> node 13
        ("Thigh_R", 0, (-0.10, 0.91, 0.0)),          # 13 -> node 14
        ("Shin_R", 13, (-0.105, 0.49, 0.0)),         # 14 -> node 15
    ]

    builders = [MeshBuilder(i, skinned=True) for i in range(len(mats))]

    def add_sculpted_tube(builder, profile, seg=24):
        """
        profile: list of (cx, cy, cz, rx, rz, jaw_or_flare, bone_a, bone_b, wa)
        Generates smooth elliptical/anatomical cross-sections with blended bone skinning.
        """
        rings = []
        j_rings = []
        w_rings = []
        for cx, cy, cz, rx, rz, pinch, ba, bb, wa in profile:
            ring = []
            jr = []
            wr = []
            for i in range(seg):
                ang = 2 * math.pi * i / seg
                ca, sa = math.cos(ang), math.sin(ang)
                # Subtle organic shaping (front/back asymmetry)
                z_mod = rz * (1.0 + pinch * max(0.0, sa))
                ring.append((cx + ca * rx, cy, cz + sa * z_mod))
                jr.append((ba, bb, 0, 0))
                wr.append((wa, 1.0 - wa, 0.0, 0.0))
            rings.append(ring)
            j_rings.append(jr)
            w_rings.append(wr)
        builder.add_loft(rings, closed_caps=True, j_rings=j_rings, w_rings=w_rings)

    # 1. Bomber Jacket Torso + Collar (builders[2])
    torso_profile = [
        (0.0, 0.91, 0.0, 0.165, 0.105, 0.08, 0, 1, 0.7),
        (0.0, 1.00, 0.005, 0.158, 0.102, 0.08, 1, 0, 0.7),
        (0.0, 1.12, 0.008, 0.168, 0.112, 0.10, 1, 2, 0.55),
        (0.0, 1.26, 0.010, 0.195, 0.125, 0.12, 2, 1, 0.8),
        (0.0, 1.38, 0.008, 0.215, 0.128, 0.08, 2, 2, 1.0),
        (0.0, 1.46, 0.002, 0.162, 0.105, 0.02, 2, 3, 0.85),
        (0.0, 1.505, -0.006, 0.082, 0.078, -0.08, 3, 2, 0.65),
        (0.0, 1.535, -0.01, 0.075, 0.072, -0.10, 3, 2, 0.75),
    ]
    add_sculpted_tube(builders[2], torso_profile, seg=28)

    # Subtle jacket cyan zipper strip
    zip_profile = [
        (0.0, 0.93, 0.112, 0.011, 0.008, 0.0, 0, 1, 0.6),
        (0.0, 1.15, 0.120, 0.011, 0.008, 0.0, 1, 2, 0.5),
        (0.0, 1.44, 0.116, 0.011, 0.008, 0.0, 2, 3, 0.8),
    ]
    add_sculpted_tube(builders[5], zip_profile, seg=10)

    # 2. Neck & Sculpted Head (builders[0])
    neck_head_profile = [
        (0.0, 1.45, 0.0, 0.056, 0.056, 0.0, 3, 2, 0.6),
        (0.0, 1.54, 0.005, 0.052, 0.054, 0.0, 3, 4, 0.5),
        (0.0, 1.57, 0.018, 0.068, 0.084, 0.14, 4, 3, 0.9),   # chin / jaw
        (0.0, 1.63, 0.022, 0.084, 0.098, 0.12, 4, 4, 1.0),   # cheeks
        (0.0, 1.69, 0.018, 0.088, 0.102, 0.10, 4, 4, 1.0),   # brow
        (0.0, 1.75, 0.008, 0.082, 0.095, 0.02, 4, 4, 1.0),   # forehead
        (0.0, 1.79, -0.005, 0.052, 0.062, 0.0, 4, 4, 1.0),   # crown
    ]
    add_sculpted_tube(builders[0], neck_head_profile, seg=28)

    # 3. Sculpted Swept Hair Cap (builders[1])
    hair_profile = [
        (0.0, 1.64, -0.016, 0.088, 0.092, -0.15, 4, 4, 1.0),
        (0.0, 1.72, -0.008, 0.093, 0.102, -0.05, 4, 4, 1.0),
        (0.0, 1.77, 0.012, 0.091, 0.106, 0.10, 4, 4, 1.0),
        (0.0, 1.815, 0.008, 0.072, 0.086, 0.08, 4, 4, 1.0),
        (0.0, 1.835, -0.006, 0.036, 0.046, 0.0, 4, 4, 1.0),
    ]
    add_sculpted_tube(builders[1], hair_profile, seg=24)

    # 4. Left & Right Jacket Sleeves + Hands
    for side, ba, bb, bc in [(1.0, 5, 6, 7), (-1.0, 8, 9, 10)]:
        sleeve_profile = [
            (side * 0.195, 1.42, 0.0, 0.068, 0.068, 0.0, ba, 2, 0.75),
            (side * 0.220, 1.29, 0.01, 0.062, 0.062, 0.0, ba, bb, 0.85),
            (side * 0.230, 1.16, 0.02, 0.054, 0.054, 0.0, bb, ba, 0.65),
            (side * 0.238, 1.04, 0.03, 0.048, 0.048, 0.0, bb, bb, 1.0),
            (side * 0.242, 0.95, 0.038, 0.042, 0.042, 0.0, bb, bc, 0.8),
        ]
        add_sculpted_tube(builders[2], sleeve_profile, seg=20)
        hand_profile = [
            (side * 0.242, 0.945, 0.038, 0.031, 0.026, 0.0, bc, bb, 0.8),
            (side * 0.244, 0.895, 0.042, 0.034, 0.022, 0.0, bc, bc, 1.0),
            (side * 0.244, 0.845, 0.044, 0.024, 0.016, 0.0, bc, bc, 1.0),
        ]
        add_sculpted_tube(builders[0], hand_profile, seg=16)

    # 5. Tailored Obsidian Slacks + Sneakers
    pelvis_profile = [
        (0.0, 0.83, 0.0, 0.158, 0.102, 0.0, 0, 0, 1.0),
        (0.0, 0.93, 0.0, 0.162, 0.104, 0.0, 0, 1, 0.85),
    ]
    add_sculpted_tube(builders[3], pelvis_profile, seg=24)

    for side, ba, bb in [(1.0, 11, 12), (-1.0, 13, 14)]:
        leg_profile = [
            (side * 0.098, 0.90, 0.0, 0.086, 0.088, 0.0, ba, 0, 0.75),
            (side * 0.102, 0.70, 0.0, 0.076, 0.078, 0.0, ba, ba, 1.0),
            (side * 0.104, 0.49, 0.0, 0.064, 0.066, 0.0, bb, ba, 0.6),
            (side * 0.105, 0.28, -0.004, 0.058, 0.060, 0.0, bb, bb, 1.0),
            (side * 0.105, 0.10, -0.005, 0.048, 0.050, 0.0, bb, bb, 1.0),
        ]
        add_sculpted_tube(builders[3], leg_profile, seg=20)
        # Sneaker
        shoe_profile = [
            (side * 0.105, 0.0, 0.032, 0.054, 0.125, 0.2, bb, bb, 1.0),
            (side * 0.105, 0.045, 0.028, 0.052, 0.118, 0.18, bb, bb, 1.0),
            (side * 0.105, 0.095, 0.002, 0.046, 0.062, 0.0, bb, bb, 1.0),
        ]
        add_sculpted_tube(builders[4], shoe_profile, seg=20)

    # Assemble glTF Nodes & Skin
    # Node 0 = CharacterMesh, Node 1..15 = Bones, Node 16 = EngineerArmature
    nodes = [{"name": "EngineerMesh", "mesh": 0, "skin": 0}]
    joint_node_indices = []
    ibms = []

    for b_idx, (b_name, parent_idx, world_pos) in enumerate(bones):
        node_idx = b_idx + 1
        joint_node_indices.append(node_idx)
        if parent_idx is None:
            rel = world_pos
        else:
            p_pos = bones[parent_idx][2]
            rel = sub3(world_pos, p_pos)
        node = {
            "name": b_name,
            "translation": [rel[0], rel[1], rel[2]],
            "rotation": [0.0, 0.0, 0.0, 1.0],
        }
        nodes.append(node)
        # Column-major inverse bind translation matrix
        ibms.append([
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            -world_pos[0], -world_pos[1], -world_pos[2], 1,
        ])

    # Wire child lists on bones
    for b_idx, (_, parent_idx, _) in enumerate(bones):
        if parent_idx is not None:
            p_node = nodes[parent_idx + 1]
            p_node.setdefault("children", []).append(b_idx + 1)

    # Armature root node (16) -> parent of Hips (1)
    nodes.append({"name": "EngineerArmature", "children": [1]})
    skins = [{"name": "EngineerSkin", "skeleton": 1, "joints": joint_node_indices, "ibms": ibms}]

    # Build 5 smooth keyframed NLA animation clips
    def make_clip(name, pose_fn, duration=2.4, steps=12):
        times = [duration * s / steps for s in range(steps + 1)]
        ch_map = {}
        for s_idx, t in enumerate(times):
            phase = 2.0 * math.pi * (s_idx / steps)
            bone_rots, hips_pos = pose_fn(phase)
            ch_map.setdefault((1, "translation"), []).append(hips_pos)
            for b_node_idx, eul in bone_rots.items():
                ch_map.setdefault((b_node_idx, "rotation"), []).append(quat_from_euler_xyz(*eul))
        channels = []
        for (node_i, path_type), vals in ch_map.items():
            channels.append({"node": node_i, "path": path_type, "times": times, "values": vals})
        return {"name": name, "channels": channels}

    def pose_desk_coding(p):
        # Seated typing pose with subtle breathing & finger/forearm typing motion
        return {
            2: (0.14 + 0.02 * math.sin(p), 0.0, 0.0),      # Spine lean forward
            3: (0.08, 0.0, 0.0),                           # Chest
            5: (-0.08, 0.04 * math.sin(p * 0.5), 0.0),     # Head toward dual monitors
            6: (-0.52, 0.0, -0.14),                        # UpperArm_L
            7: (-0.98 + 0.08 * math.sin(p * 3), 0.0, 0.08),# Forearm_L typing
            9: (-0.52, 0.0, 0.14),                         # UpperArm_R
            10: (-0.98 - 0.08 * math.sin(p * 3), 0.0, -0.08),
            12: (-1.42, 0.0, 0.04),                        # Thigh_L seated
            13: (1.42, 0.0, 0.0),                          # Shin_L
            14: (-1.42, 0.0, -0.04),                       # Thigh_R seated
            15: (1.42, 0.0, 0.0),                          # Shin_R
        }, (0.0, 0.58, 0.0)

    def pose_graph_inspecting(p):
        # Standing analytical gesture inspecting 3D graph volume
        return {
            2: (0.03 + 0.015 * math.sin(p), 0.08, 0.0),
            5: (-0.05, -0.14 + 0.06 * math.sin(p), 0.0),
            6: (-0.42 + 0.06 * math.sin(p), 0.12, -0.18),  # Left arm raised toward graph
            7: (-0.65, 0.0, 0.2),
            9: (-0.12, 0.0, 0.10),
            10: (-0.35 + 0.04 * math.sin(p), 0.0, 0.0),
        }, (0.0, 0.93, 0.0)

    def pose_console_monitoring(p):
        # Standing over sloped telemetry console operating controls
        return {
            2: (0.12 + 0.02 * math.sin(p), 0.0, 0.0),
            5: (0.14, 0.05 * math.sin(p), 0.0),
            6: (-0.48 + 0.05 * math.sin(p * 2), 0.0, -0.12),
            7: (-0.72, 0.0, 0.14),
            9: (-0.46 - 0.05 * math.sin(p * 2), 0.0, 0.12),
            10: (-0.70, 0.0, -0.14),
        }, (0.0, 0.93, 0.0)

    def pose_dossier_reading(p):
        # Holding & inspecting glowing holographic tablet (matches vision mockup!)
        return {
            2: (0.04 + 0.015 * math.sin(p), -0.06, 0.0),
            5: (0.18, 0.06 * math.sin(p), 0.0),
            6: (-0.52, -0.12, -0.15),
            7: (-0.88 + 0.03 * math.sin(p), 0.18, 0.24),
            9: (-0.50, 0.12, 0.15),
            10: (-0.86 + 0.03 * math.sin(p), -0.18, -0.24),
        }, (0.0, 0.93, 0.0)

    def pose_overview_idle(p):
        # Calm upright stance with gentle breathing
        return {
            2: (0.02 * math.sin(p), 0.0, 0.0),
            5: (0.02 * math.cos(p), 0.04 * math.sin(p), 0.0),
            6: (0.04 * math.sin(p), 0.0, -0.11),
            7: (-0.18, 0.0, 0.04),
            9: (-0.04 * math.sin(p), 0.0, 0.11),
            10: (-0.18, 0.0, -0.04),
        }, (0.0, 0.93 + 0.008 * math.sin(p), 0.0)

    animations = [
        make_clip("desk_coding", pose_desk_coding),
        make_clip("graph_inspecting", pose_graph_inspecting),
        make_clip("console_monitoring", pose_console_monitoring),
        make_clip("dossier_reading", pose_dossier_reading),
        make_clip("overview_idle", pose_overview_idle),
    ]

    non_empty = [b for b in builders if len(b.positions) > 0]
    scenes = [{"nodes": [0, 16]}]
    export_gltf_binary(
        os.path.join(OUT_DIR, "engineer.glb"),
        mats,
        non_empty,
        nodes,
        scenes,
        skins=skins,
        animations=animations,
    )


if __name__ == "__main__":
    export_stage(1, build_s1)
    export_stage(2, build_s2)
    export_stage(3, build_s3)
    export_stage(4, build_s4)
    export_stage(5, build_s5)
    build_sculpted_engineer()
