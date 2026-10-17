// Gera o ícone do app (build/icon.png, 256×256): bigorna e martelo em pixel art.
// Uso: npm run icon
import { mkdirSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

type Color = 'bg' | 'edge' | 'outline' | 'light' | 'steel' | 'dark' | 'wood' | 'spark' | 'ember';

const GRID = 32;
const SCALE = 8;
const RGBA: Record<Color, [number, number, number]> = {
  bg: [0x24, 0x1a, 0x11],
  edge: [0xe0, 0xa9, 0x4a],
  outline: [0x0d, 0x09, 0x05],
  light: [0xd8, 0xdc, 0xe2],
  steel: [0x9a, 0x9f, 0xa8],
  dark: [0x5c, 0x60, 0x69],
  wood: [0x9a, 0x62, 0x2e],
  spark: [0xff, 0xe8, 0x9a],
  ember: [0xe0, 0xa9, 0x4a],
};
const OUTLINED: ReadonlySet<Color> = new Set(['light', 'steel', 'dark', 'wood']);

const grid: (Color | null)[] = new Array(GRID * GRID).fill(null);
const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < GRID && y < GRID ? grid[y * GRID + x] : null);
const set = (x: number, y: number, color: Color) => {
  grid[y * GRID + x] = color;
};
const rect = (x0: number, y0: number, x1: number, y1: number, color: Color) => {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, color);
};

// Fundo: quadrado de cantos arredondados com borda na cor de destaque do app.
const RADIUS = 5;
const inside = (x: number, y: number) => {
  const cx = Math.min(Math.max(x, RADIUS), GRID - 1 - RADIUS);
  const cy = Math.min(Math.max(y, RADIUS), GRID - 1 - RADIUS);
  return (x - cx) ** 2 + (y - cy) ** 2 <= RADIUS ** 2 + 1;
};
for (let y = 0; y < GRID; y++) {
  for (let x = 0; x < GRID; x++) {
    if (!inside(x, y)) continue;
    const border = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
    set(x, y, border ? 'edge' : 'bg');
  }
}

// Bigorna: face com chifre à esquerda, cintura e base.
rect(4, 15, 25, 15, 'light');
rect(6, 16, 25, 16, 'steel');
rect(8, 17, 25, 17, 'dark');
rect(12, 18, 19, 21, 'steel');
rect(12, 18, 12, 21, 'light');
rect(19, 18, 19, 21, 'dark');
rect(10, 22, 21, 22, 'steel');
rect(8, 23, 23, 23, 'steel');
rect(7, 24, 24, 24, 'dark');

// Martelo erguido sobre a bigorna.
rect(17, 3, 18, 8, 'wood');
rect(14, 9, 21, 12, 'steel');
rect(14, 9, 21, 9, 'light');
rect(14, 12, 21, 12, 'dark');

// Contorno escuro em volta do metal e da madeira.
const outline: [number, number][] = [];
for (let y = 0; y < GRID; y++) {
  for (let x = 0; x < GRID; x++) {
    if (at(x, y) !== 'bg') continue;
    const neighbors = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
    if (neighbors.some((c) => c !== null && OUTLINED.has(c))) outline.push([x, y]);
  }
}
for (const [x, y] of outline) set(x, y, 'outline');

// Faíscas saindo para os lados, entre o martelo e a bigorna.
for (const [x, y] of [[11, 13], [10, 12], [9, 11], [24, 13], [25, 12], [26, 11]] as const) set(x, y, 'ember');
for (const [x, y] of [[12, 14], [23, 14], [8, 10], [27, 10]] as const) set(x, y, 'spark');

const png = new PNG({ width: GRID * SCALE, height: GRID * SCALE });
for (let y = 0; y < png.height; y++) {
  for (let x = 0; x < png.width; x++) {
    const color = at(Math.floor(x / SCALE), Math.floor(y / SCALE));
    const i = (y * png.width + x) * 4;
    const [r, g, b] = color ? RGBA[color] : [0, 0, 0];
    png.data[i] = r;
    png.data[i + 1] = g;
    png.data[i + 2] = b;
    png.data[i + 3] = color ? 255 : 0;
  }
}
mkdirSync('build', { recursive: true });
writeFileSync('build/icon.png', PNG.sync.write(png));
console.log('build/icon.png');
