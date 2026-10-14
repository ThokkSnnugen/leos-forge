import type { Sheet } from '../character/sheet-types';
import type { StepId } from '../character/steps';
import type { Character } from '../character/types';
import type { GameData } from '../data/types';

export type TipKind = 'alerta' | 'sugestao' | 'contexto';

export interface Tip {
  id: string;
  kind: TipKind;
  text: string;
  action?: { label: string; step: StepId };
}

export interface AdvisorContext {
  character: Character;
  sheet: Sheet;
  step: StepId;
  data: GameData;
}

export interface AdvisorRule {
  id: string;
  steps: readonly StepId[] | 'todas';
  evaluate(ctx: AdvisorContext): Tip[];
}
