// Felle aus 3d4m3/hamster/texturen als 512er WebP fürs Spiel (npm: sharp).
// Aufruf: node felle-verkleinern.mjs <3d4m3>/hamster/texturen ../fell
import sharp from 'sharp';
const [quelle, ziel] = process.argv.slice(2);
const arten = { gold: 'goldhamster', dsungare: 'dsungare', robo: 'roborowski' };
for (const [art, datei] of Object.entries(arten))
  await sharp(`${quelle}/hamster_${datei}.png`).resize(512, 512).webp({ quality: 82 }).toFile(`${ziel}/${art}.webp`);
