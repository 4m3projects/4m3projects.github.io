// Verkleinert hamster.glb aus dem privaten Repo 3d4m3 fürs Spiel: Felltextur nur als Platzhalter, Geometrie quantisiert.
// Aufruf: node modell-verkleinern.mjs <3d4m3>/hamster/hamster.glb ../hamster.glb  (npm: @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions sharp)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { quantize, prune, dedup, resample } from '@gltf-transform/functions';
import sharp from 'sharp';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(process.argv[2]);
// Fell-Textur wird im Spiel je Hamsterart nachgeladen; im Modell bleibt nur ein winziger Platzhalter.
for (const t of doc.getRoot().listTextures()) t.setImage(await sharp(Buffer.from(t.getImage())).resize(8, 8).png().toBuffer());
await doc.transform(resample(), dedup(), prune(), quantize({quantizePosition:14, quantizeNormal:10, quantizeTexcoord:12}));
await io.write(process.argv[3], doc);
