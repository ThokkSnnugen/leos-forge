import type { SecondaryKey } from '../rules/costs';
import type { AttrKey, Difficulty, SkillAttr } from '../rules/types';
import type { RaceId } from '../data/types';

export interface TraitPick {
  id: string;
}

export interface CustomTrait {
  id: string;
  name: string;
  cost: number;
}

export interface SkillPick {
  id: string;
  points: number;
}

export interface CustomSkill {
  id: string;
  name: string;
  attr: SkillAttr;
  diff: Difficulty;
}

export interface InventoryItem {
  id: string;
  name: string;
  qty: number;
  weightKg: number;
  cost: number;
}

export interface SessionNote {
  id: string;
  date: string;
  text: string;
}

export interface XpEntry {
  id: string;
  date: string;
  points: number;
  reason: string;
}

export type AvatarSlot =
  | 'corpo'
  | 'pernas'
  | 'pes'
  | 'tronco'
  | 'armadura'
  | 'cabeca'
  | 'barba'
  | 'cabelo'
  | 'elmo'
  | 'escudo'
  | 'arma';

export interface Character {
  schemaVersion: 1;
  id: string;
  createdAt: string;
  updatedAt: string;
  finalizedAt: string | null;
  identity: {
    name: string;
    player: string;
    concept: string;
    age: number | null;
    heightCm: number | null;
    weightKg: number | null;
    appearanceNotes: string;
  };
  raceId: RaceId;
  budget: { base: number; disadvantageLimit: number };
  /** Valores comprados, sem o bônus racial. */
  attributes: Record<AttrKey, number>;
  secondaryDeltas: Record<SecondaryKey, number>;
  advantages: TraitPick[];
  disadvantages: TraitPick[];
  customAdvantages: CustomTrait[];
  customDisadvantages: CustomTrait[];
  quirks: string[];
  skills: SkillPick[];
  customSkills: CustomSkill[];
  equipment: {
    weaponIds: string[];
    armorId: string;
    shieldId: string;
    parryOverrides: Record<string, number | null>;
  };
  avatar: {
    presetId: string | null;
    layers: Partial<Record<AvatarSlot, string>>;
    skinTone: string;
  };
  play: {
    hpCurrent: number | null;
    fpCurrent: number | null;
    maneuver: string;
    evaluateBonus: number;
    stunned: boolean;
    inventory: InventoryItem[];
    money: number;
    notes: SessionNote[];
  };
  xp: XpEntry[];
}

export type CharacterRecipe = (draft: Character) => void;
