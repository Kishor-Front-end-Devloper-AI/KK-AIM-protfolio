# KK-AIM Portfolio — 3D Spatial AI & ML Engineer Portfolio

Interactive Next.js 15 + React Three Fiber + Blender 4.x 3D portfolio for **Kamarthi Kishor** (`SBTET AP C-23` AI & ML Diploma Student | Web & AI Builder).

## Highlights
- **5 Interactive 3D Diorama Stages:**
  1. **01. Foundations (`/`)** — Core CS, BST/SQL Data Cube Sorter (`InstancedMesh`), Java OOP, DBMS/MongoDB
  2. **02. AI & ML Lab (`/ai-ml-lab`)** — Interactive 3D A\* Search Graph & live SVM / Fuzzy Logic Hyperplane slider
  3. **03. Neural & IoT (`/neural-iot`)** — **AURA** Watchtower streaming NLP + IoT telemetry into clean Emerald vs. Amber quarantine chambers
  4. **04. Live Archives (`/archives`)** — Raycasted holographic project plinths (**AIO OS**, **AURA**, **AI Outreach Hub**, **Vijay Eye Hospital**, **Dream Docu-Flow**, **GPB Portal**)
  5. **05. About & Outreach (`/about`)** — Academic timeline (`82.0%` Diploma, `75.0%` SSC), School AI Awareness outreach, and drag-and-drop `.glb` hot-swap
- **Custom GLSL Shaders & Post-Processing:** Obsidian spatial grid floor, animated fiber-optic conduits, studio `<Environment>` reflections, and adaptive `<Bloom>`.
- **1-Click Classic Resume Mode:** Top-right `[ 3D WORLD | CLASSIC RESUME ]` toggle with print-ready A4 styling.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Blender 4.x & Mixamo Asset Pipeline
See [blender/README.md](./blender/README.md) for running `build_stages.py`, `merge_mixamo_nla.py`, `bake_and_export.py`, and `npm run optimize-models` (Draco compression). You can also drag and drop any exported `.glb` directly onto the 3D scene to preview it live.
