import { deriveSheet } from '../character/derive';
import type { StepId } from '../character/steps';
import type { Character } from '../character/types';
import { GAME_DATA } from '../data';
import type { AdvisorContext, AdvisorRule } from './types';

export function contextFor(character: Character, step: StepId): AdvisorContext {
  return { character, sheet: deriveSheet(character), step, data: GAME_DATA };
}

export function tipIds(rule: AdvisorRule, character: Character, step: StepId): string[] {
  return rule.evaluate(contextFor(character, step)).map((t) => t.id);
}
