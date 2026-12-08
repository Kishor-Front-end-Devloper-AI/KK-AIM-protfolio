import fs from "node:fs";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, draco, prune, weld } from "@gltf-transform/functions";
import draco3d from "draco3dgltf";

const RAW_DIR = path.resolve("public/models/raw");
const OUT_DIR = path.resolve("public/models");
const MAX_BYTES = 3 * 1024 * 1024;
const MAX_TRIANGLES = 40000;

function countTriangles(document) {
  let tris = 0;
  for (const mesh of document.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const indices = prim.getIndices();
      if (indices) {
        tris += indices.getCount() / 3;
      } else {
        const pos = prim.getAttribute("POSITION");
        if (pos) tris += pos.getCount() / 3;
      }
    }
  }
  return Math.round(tris);
}

async function run() {
  const sourceDir = fs.existsSync(RAW_DIR) && fs.readdirSync(RAW_DIR).some((f) => f.endsWith(".glb"))
    ? RAW_DIR
    : OUT_DIR;

  const files = fs
    .readdirSync(sourceDir)
    .filter((f) => f.endsWith(".glb"))
    .sort();

  if (files.length === 0) {
    console.log("No .glb files found to optimize.");
    return;
  }

  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      "draco3d.decoder": await draco3d.createDecoderModule(),
      "draco3d.encoder": await draco3d.createEncoderModule(),
    });

  for (const file of files) {
    const inPath = path.join(sourceDir, file);
    const outPath = path.join(OUT_DIR, file);
    const doc = await io.read(inPath);

    await doc.transform(
      dedup(),
      prune(),
      weld({ tolerance: 0.0001 }),
      draco({ method: "edgebreaker" })
    );

    await io.write(outPath, doc);

    const bytes = fs.statSync(outPath).size;
    const tris = countTriangles(doc);
    const mb = (bytes / (1024 * 1024)).toFixed(2);
    const status = bytes <= MAX_BYTES && tris <= MAX_TRIANGLES ? "OK" : "OVER BUDGET";
    console.log(`[optimize-models] ${file} -> ${mb} MB | ${tris} tris | ${status}`);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
