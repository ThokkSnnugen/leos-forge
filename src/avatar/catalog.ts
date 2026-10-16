import type { AvatarSlot } from '../character/types';
import creditsJson from '../data/avatar-credits.json';
import palettesJson from '../data/avatar-palettes.json';
import spritesJson from '../data/avatar-sprites.json';
import type { AvatarCredit, AvatarPartData, PaletteIndex, PaletteMaterial, SpriteIndex } from './types';

/** Arquivos gerados por `npm run lpc`; o teste `catalog.test.ts` confere o formato. */
export const SPRITES = spritesJson as unknown as SpriteIndex;
export const PALETTES = palettesJson as unknown as PaletteIndex;
export const CREDITS = creditsJson as unknown as AvatarCredit[];

export function findPart(id: string, sprites: SpriteIndex = SPRITES): AvatarPartData | undefined {
  return sprites.parts.find((p) => p.id === id);
}

export function partsForSlot(slot: AvatarSlot, sprites: SpriteIndex = SPRITES): AvatarPartData[] {
  return sprites.parts.filter((p) => p.slot === slot);
}

/** Cor do meio da paleta, usada na amostra clicável. */
export function swatchColor(material: PaletteMaterial, variant: string, palettes: PaletteIndex = PALETTES): string {
  const colors = palettes[material]?.variants[variant];
  return colors?.[Math.floor(colors.length / 2)] ?? '#888888';
}
