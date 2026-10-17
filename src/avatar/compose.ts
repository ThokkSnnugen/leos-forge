import type { AvatarSlot, Character } from '../character/types';
import { DEFAULT_AVATAR_COLORS } from '../character/factory';
import {
  ARMOR_PARTS,
  AVATAR_PRESETS,
  COLOR_FIELD,
  DEFAULT_OUTFIT,
  NO_PART,
  RACE_BODY,
  RACE_DEFAULT_PRESET,
  SHIELD_PARTS,
  WEAPON_PARTS,
  type AvatarPreset,
} from '../data/avatar';
import type { RaceId } from '../data/types';
import { PALETTES, SPRITES } from './catalog';
import type { BodyType, ColorChannel, ColorRole, PaletteIndex, SpriteIndex, SpriteRecolor } from './types';

/** O que o desenho precisa saber do personagem. */
export interface AvatarSource {
  raceId: RaceId;
  avatar: Character['avatar'];
  equipment: Pick<Character['equipment'], 'weaponIds' | 'armorId' | 'shieldId'>;
}

export interface ColorMapping {
  source: string[];
  target: string[];
}

export interface ComposedLayer {
  partId: string;
  slot: AvatarSlot;
  file: string;
  z: number;
  recolor: ColorMapping[];
}

/** Ordem da spec; desempata camadas com o mesmo `z`. */
export const SLOT_ORDER: readonly AvatarSlot[] = [
  'corpo',
  'pernas',
  'pes',
  'tronco',
  'armadura',
  'cabeca',
  'barba',
  'cabelo',
  'elmo',
  'escudo',
  'arma',
];

export function bodyTypeFor(raceId: RaceId): BodyType {
  return RACE_BODY[raceId] ?? 'male';
}

export function findPreset(id: string | null): AvatarPreset | undefined {
  return id === null ? undefined : AVATAR_PRESETS.find((p) => p.id === id);
}

/** Cabeça pronta em uso: a escolhida, ou a padrão da raça. */
export function activePreset(source: Pick<AvatarSource, 'raceId' | 'avatar'>): AvatarPreset | undefined {
  return findPreset(source.avatar.presetId) ?? findPreset(RACE_DEFAULT_PRESET[source.raceId]);
}

export interface SelectedPart {
  slot: AvatarSlot;
  partId: string;
}

/** Peças do boneco, na ordem de SLOT_ORDER, já sem `nenhum` e sem ids que não existem no índice. */
export function selectedParts(source: AvatarSource, sprites: SpriteIndex = SPRITES): SelectedPart[] {
  const known = new Set(sprites.parts.map((p) => p.id));
  const usable = (id: string | null | undefined): id is string => typeof id === 'string' && id !== NO_PART && known.has(id);
  const preset = activePreset(source);
  // Escolha do ajuste fino; `nenhum` tira a peça; id que não existe mais volta para o padrão.
  const look = (slot: AvatarSlot, fallback: string | undefined): string | undefined => {
    const chosen = source.avatar.layers[slot];
    if (chosen === NO_PART) return undefined;
    return usable(chosen) ? chosen : fallback;
  };
  // Só chaves próprias: "constructor" ou "toString" vindos de um arquivo importado não podem virar peça.
  const own = <T,>(table: Record<string, T>, id: string): T | undefined => (Object.hasOwn(table, id) ? table[id] : undefined);
  const weapon = source.equipment.weaponIds.map((id) => own(WEAPON_PARTS, id)).find(usable);
  const picked: Record<AvatarSlot, (string | null | undefined)[]> = {
    corpo: ['corpo'],
    pernas: [look('pernas', DEFAULT_OUTFIT.pernas)],
    pes: [look('pes', DEFAULT_OUTFIT.pes)],
    tronco: [look('tronco', DEFAULT_OUTFIT.tronco)],
    armadura: own(ARMOR_PARTS, source.equipment.armorId) ?? [],
    cabeca: [look('cabeca', preset?.cabeca) ?? 'cabeca-homem'],
    barba: [look('barba', preset?.barba)],
    cabelo: [look('cabelo', preset?.cabelo)],
    elmo: [look('elmo', undefined)],
    escudo: [own(SHIELD_PARTS, source.equipment.shieldId)],
    arma: [weapon],
  };
  return SLOT_ORDER.flatMap((slot) => picked[slot].filter(usable).map((partId) => ({ slot, partId })));
}

function colorVariant(source: AvatarSource, channel: ColorChannel): string {
  const field = COLOR_FIELD[channel];
  return source.avatar[field] ?? DEFAULT_AVATAR_COLORS[field];
}

function targetVariant(role: ColorRole, source: AvatarSource): string {
  return role.startsWith('fixed:') ? role.slice('fixed:'.length) : colorVariant(source, role as ColorChannel);
}

function mappingFor(recolor: SpriteRecolor, source: AvatarSource, palettes: PaletteIndex): ColorMapping | null {
  const set = palettes[recolor.material];
  if (!set) return null;
  const from = set.variants[recolor.base];
  let target = targetVariant(recolor.role, source);
  if (!set.variants[target] && !recolor.role.startsWith('fixed:')) {
    target = DEFAULT_AVATAR_COLORS[COLOR_FIELD[recolor.role as ColorChannel]];
  }
  const to = set.variants[target];
  if (!from || !to || target === recolor.base) return null;
  return { source: from, target: to };
}

/** Camadas do boneco em ordem de desenho (de trás para a frente). Nunca lança exceção. */
export function composeAvatar(
  source: AvatarSource,
  sprites: SpriteIndex = SPRITES,
  palettes: PaletteIndex = PALETTES,
): ComposedLayer[] {
  const body = bodyTypeFor(source.raceId);
  const layers: ComposedLayer[] = [];
  for (const { slot, partId } of selectedParts(source, sprites)) {
    const part = sprites.parts.find((p) => p.id === partId);
    for (const sprite of part?.layers[body] ?? []) {
      const recolor = sprite.recolor
        .map((r) => mappingFor(r, source, palettes))
        .filter((m): m is ColorMapping => m !== null);
      layers.push({ partId, slot, file: sprite.file, z: sprite.z, recolor });
    }
  }
  // sort é estável: empates de z mantêm a ordem de SLOT_ORDER.
  return layers.sort((a, b) => a.z - b.z);
}
