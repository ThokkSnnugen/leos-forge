import type { AvatarSlot, BodyShape, Character } from '../character/types';
import { AVATAR_PRESETS, COLOR_FIELD, type AvatarPreset } from '../data/avatar';
import type { RaceId } from '../data/types';
import type { ColorChannel } from './types';

type Avatar = Character['avatar'];

/** Avatar com a cabeça pronta: sai o ajuste fino de rosto, cabelo e barba e entram a cor de cabelo e o corpo dela. */
export function withPreset(avatar: Avatar, preset: AvatarPreset): Avatar {
  const layers = { ...avatar.layers };
  delete layers.cabeca;
  delete layers.cabelo;
  delete layers.barba;
  return { ...avatar, presetId: preset.id, layers, hairColor: preset.hairColor, bodyShape: preset.body };
}

export function applyPreset(draft: Character, preset: AvatarPreset): void {
  draft.avatar = withPreset(draft.avatar, preset);
}

export function setPart(draft: Character, slot: AvatarSlot, partId: string): void {
  draft.avatar.layers[slot] = partId;
}

export function setBodyShape(draft: Character, shape: BodyShape): void {
  draft.avatar.bodyShape = shape;
}

export function setColor(draft: Character, channel: ColorChannel, variant: string): void {
  draft.avatar[COLOR_FIELD[channel]] = variant;
}

/** Avatar ao trocar de raça: cabeça pronta de outra raça sai e vale a padrão da nova raça. */
export function avatarForRace(avatar: Avatar, raceId: RaceId): Avatar {
  const preset = AVATAR_PRESETS.find((p) => p.id === avatar.presetId);
  if (!preset || preset.races.includes(raceId)) return avatar;
  return { ...avatar, presetId: null };
}
