export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface ColorPair {
  from: Rgb;
  to: Rgb;
}

/** `#AABBCC` → { r, g, b }. Aceita minúsculas; devolve null se o texto não for uma cor. */
export function hexToRgb(hex: string): Rgb | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const n = parseInt(match[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Liga cada cor da paleta de origem à cor na mesma posição da paleta de destino. */
export function buildColorPairs(source: readonly string[], target: readonly string[]): ColorPair[] {
  const pairs: ColorPair[] = [];
  const count = Math.min(source.length, target.length);
  for (let i = 0; i < count; i++) {
    const from = hexToRgb(source[i]);
    const to = hexToRgb(target[i]);
    if (from && to) pairs.push({ from, to });
  }
  return pairs;
}

/** Tolerância por canal, igual à do gerador LPC (±1). */
export const COLOR_TOLERANCE = 1;

/**
 * Troca as cores de uma imagem RGBA no lugar. Um pixel muda quando os três canais estão
 * a no máximo ±1 de uma cor de origem; a transparência não muda; pixels transparentes são ignorados.
 */
export function recolorPixels(data: Uint8ClampedArray, pairs: readonly ColorPair[]): void {
  if (pairs.length === 0) return;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    for (const { from, to } of pairs) {
      if (
        Math.abs(r - from.r) <= COLOR_TOLERANCE &&
        Math.abs(g - from.g) <= COLOR_TOLERANCE &&
        Math.abs(b - from.b) <= COLOR_TOLERANCE
      ) {
        data[i] = to.r;
        data[i + 1] = to.g;
        data[i + 2] = to.b;
        break;
      }
    }
  }
}
