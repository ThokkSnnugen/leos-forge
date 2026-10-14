import type { EncumbranceRow } from '../rules/encumbrance';
import type { AttrKey, Difficulty, SkillAttr } from '../rules/types';
import type { ProfileAxis, RaceDef, WeaponKind } from '../data/types';

export type IssueSeverity = 'erro' | 'aviso';

export interface Issue {
  code: string;
  message: string;
  severity: IssueSeverity;
}

export interface SheetTrait {
  id: string;
  name: string;
  cost: number;
  fromRace: boolean;
  custom: boolean;
}

export interface SheetSkill {
  id: string;
  name: string;
  attr: SkillAttr;
  diff: Difficulty;
  points: number;
  level: number;
  relative: string;
  profile: ProfileAxis | null;
  custom: boolean;
}

export interface SheetAttack {
  weaponId: string;
  name: string;
  kind: WeaponKind;
  skillId: string;
  skillName: string;
  /** NH da perícia, sem penalidades; null sem pontos na perícia. */
  baseLevel: number | null;
  stShortfall: number;
  /** NH efetivo, já com a falta de ST. */
  level: number | null;
  damage: string;
  damageType: string;
  damageCapped: boolean;
  parry: number | null;
  parryNote: string;
  twoHanded: boolean;
  stMin: number | null;
  stCap: number | null;
  range: string | null;
  reload: string | null;
  critMax: number | null;
}

export interface SheetDefenses {
  dodge: number;
  bestParry: number | null;
  block: number | null;
  blockNote: string;
  bonus: number;
}

export interface SheetDr {
  armor: number;
  shield: number;
  natural: number;
  /** Armadura + RD natural. A RD do escudo vale só na área coberta e fica separada. */
  total: number;
}

export interface PointsBreakdown {
  race: number;
  attributes: number;
  secondary: number;
  advantages: number;
  disadvantages: number;
  quirks: number;
  skills: number;
  total: number;
  budget: number;
  remaining: number;
  disadvantageLimit: number;
}

export interface SheetSecondary {
  HP: number;
  Will: number;
  Per: number;
  FP: number;
  basicSpeed: number;
  basicMove: number;
  dodge: number;
}

export interface Sheet {
  race: RaceDef;
  attributes: Record<AttrKey, number>;
  secondary: SheetSecondary;
  damage: { thrust: string; swing: string };
  encumbrance: EncumbranceRow[];
  dr: SheetDr;
  armorName: string;
  shieldName: string;
  advantages: SheetTrait[];
  disadvantages: SheetTrait[];
  quirks: string[];
  skills: SheetSkill[];
  attacks: SheetAttack[];
  defenses: SheetDefenses;
  points: PointsBreakdown;
  profile: Record<ProfileAxis, number>;
  issues: Issue[];
  canFinalize: boolean;
}
