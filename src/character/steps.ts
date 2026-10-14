export type StepId =
  | 'identidade'
  | 'raca'
  | 'aparencia'
  | 'atributos'
  | 'secundarias'
  | 'vantagens'
  | 'desvantagens'
  | 'pericias'
  | 'equipamento'
  | 'revisao';

export interface StepInfo {
  id: StepId;
  label: string;
}

export const STEPS: readonly StepInfo[] = [
  { id: 'identidade', label: 'Identidade' },
  { id: 'raca', label: 'Raça' },
  { id: 'aparencia', label: 'Aparência' },
  { id: 'atributos', label: 'Atributos' },
  { id: 'secundarias', label: 'Secundárias' },
  { id: 'vantagens', label: 'Vantagens' },
  { id: 'desvantagens', label: 'Desvantagens' },
  { id: 'pericias', label: 'Perícias' },
  { id: 'equipamento', label: 'Equipamento' },
  { id: 'revisao', label: 'Revisão' },
];

export function isStepId(value: string): value is StepId {
  return STEPS.some((s) => s.id === value);
}

export function adjacentStep(step: StepId, direction: 1 | -1): StepId | null {
  const index = STEPS.findIndex((s) => s.id === step);
  const next = STEPS[index + direction];
  return next ? next.id : null;
}

export function stepLabel(step: StepId): string {
  return STEPS.find((s) => s.id === step)?.label ?? step;
}
