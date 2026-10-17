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
  | 'capa'
  | 'cabeca'
  | 'barba'
  | 'cabelo'
  | 'elmo'
  | 'acessorio'
  | 'escudo'
  | 'arma';

export type BodyShape = 'masculino' | 'feminino';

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
  /** Estilo escolhido nas sugestões (ver data/archetypes.ts). Só guia as dicas; não muda nenhuma regra. */
  archetypeId: string | null;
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
    /** Cabeça pronta escolhida; null = a padrão da raça. */
    presetId: string | null;
    /** Peças trocadas no ajuste fino; valem mais que a cabeça pronta. `nenhum` tira a peça. */
    layers: Partial<Record<AvatarSlot, string>>;
    /** Corpo do boneco; o Anão masculino usa o corpo largo. */
    bodyShape: BodyShape;
    /** Variantes das paletas do LPC: pele (body), cabelo e barba (hair), roupas, calçado, chapéu e capa (cloth). */
    skinTone: string;
    hairColor: string;
    clothColor: string;
    legsColor: string;
    feetColor: string;
    hatColor: string;
    capeColor: string;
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
