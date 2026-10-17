import type { Character } from './types';

/** Cores do avatar de um personagem novo (variantes das paletas ulpc do LPC). */
export const DEFAULT_AVATAR_COLORS = {
  skinTone: 'light',
  hairColor: 'dark_brown',
  clothColor: 'tan',
  legsColor: 'brown',
  feetColor: 'leather',
  hatColor: 'black',
  capeColor: 'maroon',
} as const;

export function newId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function createCharacter(): Character {
  const now = nowIso();
  return {
    schemaVersion: 1,
    id: newId(),
    createdAt: now,
    updatedAt: now,
    finalizedAt: null,
    identity: {
      name: 'Novo Aventureiro',
      player: '',
      concept: '',
      age: null,
      heightCm: null,
      weightKg: null,
      appearanceNotes: '',
    },
    raceId: 'humano',
    archetypeId: null,
    budget: { base: 100, disadvantageLimit: -40 },
    attributes: { ST: 10, DX: 10, IQ: 10, HT: 10 },
    secondaryDeltas: { HP: 0, Will: 0, Per: 0, FP: 0, SpeedQuarters: 0, Move: 0 },
    advantages: [],
    disadvantages: [],
    customAdvantages: [],
    customDisadvantages: [],
    quirks: [],
    skills: [],
    customSkills: [],
    equipment: { weaponIds: [], armorId: 'nenhuma', shieldId: 'nenhum', parryOverrides: {} },
    avatar: { presetId: null, layers: {}, bodyShape: 'masculino', ...DEFAULT_AVATAR_COLORS },
    play: {
      hpCurrent: null,
      fpCurrent: null,
      maneuver: 'ataque',
      evaluateBonus: 0,
      stunned: false,
      inventory: [],
      money: 0,
      notes: [],
    },
    xp: [],
  };
}
