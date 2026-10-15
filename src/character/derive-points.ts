import { findTrait } from '../data';
import type { GameData, RaceDef } from '../data/types';
import { ATTR_COST_PER_LEVEL, attributeCost, secondaryCost, type SecondaryKey } from '../rules/costs';
import { ATTR_KEYS } from '../rules/types';
import type { PointsBreakdown, SheetTrait } from './sheet-types';
import type { Character } from './types';

export function raceCost(race: RaceDef, data: GameData): number {
  let total = 0;
  for (const k of ATTR_KEYS) total += (race.attrMods[k] ?? 0) * ATTR_COST_PER_LEVEL[k];
  for (const [key, value] of Object.entries(race.secondaryMods) as [SecondaryKey, number][]) {
    total += secondaryCost(key, value);
  }
  for (const id of race.traitIds) total += findTrait(data, id)?.cost ?? 0;
  return total;
}

export function derivePoints(
  c: Character,
  race: RaceDef,
  traits: { advantages: SheetTrait[]; disadvantages: SheetTrait[] },
  data: GameData,
): PointsBreakdown {
  const racePoints = raceCost(race, data);
  const attributes = ATTR_KEYS.reduce((sum, k) => sum + attributeCost(k, c.attributes[k]), 0);
  const secondary = (Object.keys(c.secondaryDeltas) as SecondaryKey[]).reduce(
    (sum, k) => sum + secondaryCost(k, c.secondaryDeltas[k]),
    0,
  );
  const advantages = traits.advantages.filter((t) => !t.fromRace).reduce((sum, t) => sum + t.cost, 0);
  const disadvantages = traits.disadvantages.filter((t) => !t.fromRace).reduce((sum, t) => sum + t.cost, 0);
  const quirks = -c.quirks.length;
  // Perícia que sumiu dos dados não custa pontos, como acontece com traços (ver deriveSkills).
  const customSkillIds = new Set(c.customSkills.map((s) => s.id));
  const skills = c.skills
    .filter((p) => customSkillIds.has(p.id) || data.skills.some((s) => s.id === p.id))
    .reduce((sum, p) => sum + Math.max(0, p.points), 0);
  const total = racePoints + attributes + secondary + advantages + disadvantages + quirks + skills;
  const budget = c.budget.base + c.xp.reduce((sum, x) => sum + x.points, 0);
  return {
    race: racePoints,
    attributes,
    secondary,
    advantages,
    disadvantages,
    quirks,
    skills,
    total,
    budget,
    remaining: budget - total,
    disadvantageLimit: c.budget.disadvantageLimit,
  };
}
