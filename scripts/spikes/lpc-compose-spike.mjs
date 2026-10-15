import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { PNG } from 'pngjs';

const [out, colArg, rowArg, ...layers] = process.argv.slice(2);
if (!out || layers.length === 0) {
  console.error('uso: node scripts/spikes/lpc-compose-spike.mjs <saida.png> <coluna> <linha> <camada1.png> [camada2.png ...]');
  process.exit(1);
}

const FRAME = 64;
const SCALE = 4;
const col = Number(colArg);
const row = Number(rowArg);
const canvas = new PNG({ width: FRAME * SCALE, height: FRAME * SCALE });

for (const file of layers) {
  const img = PNG.sync.read(readFileSync(file));
  if ((col + 1) * FRAME > img.width || (row + 1) * FRAME > img.height) {
    console.error(`${file}: quadro (${col}, ${row}) fora da imagem ${img.width}x${img.height}`);
    process.exit(1);
  }
  for (let y = 0; y < FRAME; y++) {
    for (let x = 0; x < FRAME; x++) {
      const src = ((row * FRAME + y) * img.width + (col * FRAME + x)) * 4;
      const alpha = img.data[src + 3] / 255;
      if (alpha === 0) continue;
      for (let dy = 0; dy < SCALE; dy++) {
        for (let dx = 0; dx < SCALE; dx++) {
          const dst = ((y * SCALE + dy) * canvas.width + (x * SCALE + dx)) * 4;
          for (let c = 0; c < 3; c++) {
            canvas.data[dst + c] = Math.round(img.data[src + c] * alpha + canvas.data[dst + c] * (1 - alpha));
          }
          canvas.data[dst + 3] = Math.max(canvas.data[dst + 3], img.data[src + 3]);
        }
      }
    }
  }
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, PNG.sync.write(canvas));
console.log('ok:', out);
