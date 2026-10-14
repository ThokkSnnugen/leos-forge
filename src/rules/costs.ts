import type { AttrKey } from './types';

export type SecondaryKey = 'HP' | 'Will' | 'Per' | 'FP' | 'SpeedQuarters' | 'Move';

export const ATTR_COST_PER_LEVEL: Record<AttrKey, number> = { ST: 10, DX: 20, IQ: 20, HT: 10 };

export const SECONDARY_COST_PER_LEVEL: Record<SecondaryKey, number> = {
  HP: 2,
  Will: 5,
  Per: 5,
  FP: 3,
  SpeedQuarters: 5,
  Move: 5,
};

export function attributeCost(attr: AttrKey, value: number): number {
  return (value - 10) * ATTR_COST_PER_LEVEL[attr];
}

export function secondaryCost(key: SecondaryKey, delta: number): number {
  return delta * SECONDARY_COST_PER_LEVEL[key];
}
