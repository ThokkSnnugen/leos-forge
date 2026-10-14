export type AttrKey = 'ST' | 'DX' | 'IQ' | 'HT';
export type SkillAttr = AttrKey | 'Will' | 'Per';
export type Difficulty = 'F' | 'M' | 'D' | 'MD';

export interface Dice {
  nd: number;
  mod: number;
}

export const ATTR_KEYS: readonly AttrKey[] = ['ST', 'DX', 'IQ', 'HT'];

export const SKILL_ATTR_LABEL: Record<SkillAttr, string> = {
  ST: 'ST',
  DX: 'DX',
  IQ: 'IQ',
  HT: 'HT',
  Will: 'Vont',
  Per: 'Per',
};
