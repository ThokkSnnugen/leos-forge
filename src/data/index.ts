import { ARMORS, SHIELDS, WEAPONS } from './equipment';
import { RACES } from './races';
import { SKILLS } from './skills';
import { ADVANTAGES, DISADVANTAGES } from './traits';
import type { GameData, TraitDef } from './types';

export const GAME_DATA: GameData = {
  skills: SKILLS,
  weapons: WEAPONS,
  armors: ARMORS,
  shields: SHIELDS,
  advantages: ADVANTAGES,
  disadvantages: DISADVANTAGES,
  races: RACES,
};

export function findById<T extends { id: string }>(list: readonly T[], id: string): T | undefined {
  return list.find((item) => item.id === id);
}

export function findTrait(data: GameData, id: string): TraitDef | undefined {
  return findById(data.advantages, id) ?? findById(data.disadvantages, id);
}
