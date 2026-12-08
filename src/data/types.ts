import type { AttrKey, Difficulty, SkillAttr } from '../rules/types';
import type { SecondaryKey } from '../rules/costs';

export type Source = 'combate-lite' | 'gerador' | 'planilha' | 'basico' | 'mesa' | 'provisorio';

export const SOURCE_LABEL: Record<Source, string> = {
  'combate-lite': 'Combate Lite',
  gerador: 'Gerador antigo',
  planilha: 'Planilha Devir',
  basico: 'Módulo Básico',
  mesa: 'Regra da mesa',
  provisorio: 'Provisório',
};

export type ProfileAxis = 'corpo' | 'distancia' | 'defesa' | 'furtividade' | 'social' | 'conhecimento';

export const PROFILE_AXES: readonly ProfileAxis[] = ['corpo', 'distancia', 'defesa', 'furtividade', 'social', 'conhecimento'];

export const PROFILE_LABEL: Record<ProfileAxis, string> = {
  corpo: 'Corpo a corpo',
  distancia: 'Distância',
  defesa: 'Defesa',
  furtividade: 'Furtividade',
  social: 'Social',
  conhecimento: 'Conhecimento',
};

export const PROFILE_SHORT_LABEL: Record<ProfileAxis, string> = {
  corpo: 'Corpo',
  distancia: 'Distância',
  defesa: 'Defesa',
  furtividade: 'Furtiv.',
  social: 'Social',
  conhecimento: 'Saber',
};

export type SkillGroup = 'armas' | 'combate' | 'furtividade' | 'social' | 'conhecimento' | 'sobrevivencia';

export const SKILL_GROUPS: readonly SkillGroup[] = ['armas', 'combate', 'furtividade', 'social', 'conhecimento', 'sobrevivencia'];

export const SKILL_GROUP_LABEL: Record<SkillGroup, string> = {
  armas: 'Armas',
  combate: 'Combate',
  furtividade: 'Furtividade',
  social: 'Social',
  conhecimento: 'Conhecimento',
  sobrevivencia: 'Sobrevivência',
};

export interface SkillDef {
  id: string;
  name: string;
  attr: SkillAttr;
  diff: Difficulty;
  group: SkillGroup;
  profile: ProfileAxis;
  summary: string;
  source: Source;
}

interface WeaponBase {
  id: string;
  name: string;
  skillId: string;
  twoHanded: boolean;
  damageType: string;
  source: Source;
}

export interface MeleeWeaponDef extends WeaponBase {
  kind: 'melee';
  basis: 'thrust' | 'swing';
  delta: number;
  stMin: number;
  parry: number | null;
}

export interface BowDef extends WeaponBase {
  kind: 'bow';
  delta: number;
  stCap: number;
}

export interface FixedRangedDef extends WeaponBase {
  kind: 'fixed';
  damage: string;
  stMin: number;
  range: string;
  reload: string;
}

export type WeaponDef = MeleeWeaponDef | BowDef | FixedRangedDef;
export type WeaponKind = WeaponDef['kind'];

export const WEAPON_KIND_LABEL: Record<WeaponKind, string> = {
  melee: 'Corpo a corpo',
  bow: 'Arcos',
  fixed: 'Bestas e armas de fogo',
};

export interface ArmorDef {
  id: string;
  name: string;
  dr: number;
  source: Source;
}

export interface ShieldDef {
  id: string;
  name: string;
  blockMod: number | null;
  dr: number;
  source: Source;
}

export type TraitCategory = 'fisica' | 'mental' | 'social' | 'sobrenatural';

export const TRAIT_CATEGORIES: readonly TraitCategory[] = ['fisica', 'mental', 'social', 'sobrenatural'];

export const TRAIT_CATEGORY_LABEL: Record<TraitCategory, string> = {
  fisica: 'Física',
  mental: 'Mental',
  social: 'Social',
  sobrenatural: 'Sobrenatural',
};

export interface TraitEffects {
  naturalDr?: number;
  activeDefenseBonus?: number;
}

export interface TraitDef {
  id: string;
  name: string;
  cost: number;
  category: TraitCategory;
  summary: string;
  why: string;
  caution: string;
  source: Source;
  effects?: TraitEffects;
  /** Traços do mesmo grupo são níveis da mesma coisa: a ficha só pode ter um (ex.: `aparencia`). */
  exclusiveGroup?: string;
}

/** Nome do grupo de escolha única, para as mensagens. */
export const EXCLUSIVE_GROUP_LABEL: Record<string, string> = {
  aparencia: 'Aparência',
};

export type RaceId = 'humano' | 'anao';

export interface RaceDef {
  id: RaceId;
  name: string;
  summary: string;
  attrMods: Partial<Record<AttrKey, number>>;
  secondaryMods: Partial<Record<SecondaryKey, number>>;
  traitIds: string[];
  tips: string[];
  provisional: boolean;
  source: Source;
}

export interface GameData {
  skills: SkillDef[];
  weapons: WeaponDef[];
  armors: ArmorDef[];
  shields: ShieldDef[];
  advantages: TraitDef[];
  disadvantages: TraitDef[];
  races: RaceDef[];
}
