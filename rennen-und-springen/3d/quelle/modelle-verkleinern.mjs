// Verkleinert die Tiere und die Waldteile aus dem privaten Repo 3d4m3 fürs Spiel:
// Texturen als WebP, Geometrie und Animationen quantisiert.
// Aufruf: node modelle-verkleinern.mjs <3d4m3>/tierrennen ../
// (npm: @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions sharp meshoptimizer)
// Im Spiel entpackt der MeshoptDecoder von three.js die Geometrie.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt, prune, dedup, resample, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import { readdirSync } from 'node:fs';
const [src, out] = process.argv.slice(2);
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
for (const f of readdirSync(src + '/tiere').filter(f => f.endsWith('.glb'))) {
  const doc = await io.read(`${src}/tiere/${f}`);
  // Nur Drehungen bewegen das Skelett; Größe bleibt gleich, Verschiebung nur an root und hips.
  for (const a of doc.getRoot().listAnimations()) for (const c of a.listChannels()) {
    const path = c.getTargetPath(), name = c.getTargetNode()?.getName() ?? '';
    if (path === 'scale' || (path === 'translation' && !/^(root|hips)$/.test(name))) { c.getSampler().dispose(); c.dispose(); }
  }
  await doc.transform(resample(), dedup(), prune(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 78, resize: [512, 512] }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(`${out}/tiere/${f}`, doc);
}
const doc = await io.read(`${src}/umgebung.glb`);
// Jedes Teil an den Ursprung: im Spiel zählt nur die Form, die Quantisierung legt ihren Versatz in den Knoten.
for (const n of doc.getRoot().listNodes()) if (n.getMesh()) n.setTranslation([0, 0, 0]);
await doc.transform(dedup(), weld(), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(`${out}/umgebung.glb`, doc);
