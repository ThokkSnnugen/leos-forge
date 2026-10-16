import { PNG } from 'pngjs';
import type { BodyType, FigureMetrics } from '../../src/avatar/types.ts';

export const FRAME = 64;
/** A folha `walk.png` tem 4 linhas: costas, esquerda, frente, direita. */
export const WALK_ROWS = 4;
export const FRONT_ROW = 2;
export const FRONT_COL = 0;

export interface LayerDef {
  zPos: number;
  custom_animation?: string;
  [body: string]: string | number | undefined;
}

export interface RecolorDef {
  material: string;
  base?: string;
  type_name?: string;
}

export interface CreditDef {
  file: string;
  notes?: string;
  authors: string[];
  licenses: string[];
  urls: string[];
}

export interface SheetDefinition {
  name: string;
  variants?: string[];
  recolors?: RecolorDef | Record<string, RecolorDef>;
  credits?: CreditDef[];
  [key: string]: unknown;
}

/** Igual ao `variantToFilename` do gerador LPC: espaços viram `_`. */
export function variantToFilename(variant: string): string {
  return variant.replace(/ /g, '_');
}

/** Camadas `layer_N` usadas no quadro de andar (sem animações especiais), na ordem de N. */
export function listLayers(def: SheetDefinition): LayerDef[] {
  return Object.keys(def)
    .filter((key) => /^layer_\d+$/.test(key))
    .sort((a, b) => Number(a.slice(6)) - Number(b.slice(6)))
    .map((key) => def[key] as LayerDef)
    .filter((layer) => !layer.custom_animation);
}

export function recolorsOf(def: SheetDefinition): RecolorDef[] {
  const r = def.recolors;
  if (!r) return [];
  if (typeof (r as RecolorDef).material === 'string') return [r as RecolorDef];
  return Object.values(r as Record<string, RecolorDef>);
}

/** Primeiro tipo de corpo da cadeia que a camada desenha (ex.: `muscular` cai para `male`). */
export function resolveBasePath(layer: LayerDef, chain: readonly BodyType[]): { body: BodyType; basePath: string } | null {
  for (const body of chain) {
    const basePath = layer[body];
    if (typeof basePath === 'string' && basePath !== '') return { body, basePath };
  }
  return null;
}

/** Mesma regra do `getSpritePath` do gerador: com troca de paleta é `walk.png`; sem, `walk/<variante>.png`. */
export function walkSpritePath(basePath: string, def: SheetDefinition, variant?: string): string {
  if (basePath.includes('${')) throw new Error(`caminho com modelo não suportado: ${basePath}`);
  if (def.recolors) return `spritesheets/${basePath}walk.png`;
  const chosen = variant ?? def.variants?.[0];
  if (!chosen) throw new Error(`"${def.name}" não tem variantes nem troca de paleta`);
  return `spritesheets/${basePath}walk/${variantToFilename(chosen)}.png`;
}

/** `spritesheets/hair/plain/adult/walk.png` → `assets/lpc/hair/plain/adult.png`. */
export function outputFileFor(spritePath: string): string {
  const relative = spritePath.replace(/^spritesheets\//, '');
  return `assets/lpc/${relative.replace(/\/walk\.png$/, '.png').replace('/walk/', '/')}`;
}

const ACCEPTED_LICENSE = /^(CC0|CC-BY-SA|CC-BY|OGA-BY)(?=\s|-?\d|$)/i;

/** Licenças que o app aceita: CC0, CC-BY, CC-BY-SA e OGA-BY (GPL sozinha não serve). */
export function acceptedLicenses(licenses: string[]): string[] {
  return licenses.filter((license) => ACCEPTED_LICENSE.test(license.trim()));
}

/** Crédito cujo `file` é o prefixo mais longo do caminho da imagem. */
export function pickCredit(credits: CreditDef[], spritePath: string): CreditDef | null {
  const relative = spritePath.replace(/^spritesheets\//, '');
  let best: CreditDef | null = null;
  for (const credit of credits) {
    const prefix = credit.file.replace(/\/+$/, '');
    const matches = relative === prefix || relative.startsWith(`${prefix}/`);
    if (matches && (!best || prefix.length > best.file.replace(/\/+$/, '').length)) best = credit;
  }
  return best;
}

/** Recorta o quadro "parado, de frente" (coluna 0, linha 2) de uma folha `walk.png` de 4 linhas. */
export function cropFrontFrame(sheet: PNG): PNG {
  if (sheet.height !== FRAME * WALK_ROWS || sheet.width < FRAME || sheet.width % FRAME !== 0) {
    throw new Error(`formato inesperado ${sheet.width}x${sheet.height} (esperado largura múltipla de 64 e altura 256)`);
  }
  const frame = new PNG({ width: FRAME, height: FRAME });
  PNG.bitblt(sheet, frame, FRONT_COL * FRAME, FRONT_ROW * FRAME, FRAME, FRAME, 0, 0);
  return frame;
}

/** Caixa dos pixels não transparentes, ou `null` se o quadro estiver vazio. */
export function opaqueBounds(png: PNG): FigureMetrics | null {
  let top = Infinity;
  let bottom = -1;
  let left = Infinity;
  let right = -1;
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      if (png.data[(y * png.width + x) * 4 + 3] === 0) continue;
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
  }
  return bottom < 0 ? null : { top, bottom, left, right };
}

export function mergeBounds(a: FigureMetrics | null, b: FigureMetrics | null): FigureMetrics | null {
  if (!a) return b;
  if (!b) return a;
  return {
    top: Math.min(a.top, b.top),
    bottom: Math.max(a.bottom, b.bottom),
    left: Math.min(a.left, b.left),
    right: Math.max(a.right, b.right),
  };
}
