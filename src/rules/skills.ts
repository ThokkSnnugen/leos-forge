import type { Difficulty } from './types';

export const DIFFICULTY_MOD: Record<Difficulty, number> = { F: 0, M: -1, D: -2, MD: -3 };

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  F: 'Fácil',
  M: 'Média',
  D: 'Difícil',
  MD: 'Muito Difícil',
};

/** Nível relativo ao atributo (ex.: -1 para "DX-1"), ou null sem pontos. */
export function skillRelativeLevel(points: number, diff: Difficulty): number | null {
  if (points <= 0) return null;
  let bonus: number;
  if (points === 1) bonus = 0;
  else if (points < 4) bonus = 1;
  else bonus = 2 + Math.floor((points - 4) / 4);
  return DIFFICULTY_MOD[diff] + bonus;
}

export function skillLevel(points: number, attrValue: number, diff: Difficulty): number | null {
  const relative = skillRelativeLevel(points, diff);
  return relative === null ? null : attrValue + relative;
}

export function formatRelative(attrLabel: string, relative: number): string {
  if (relative === 0) return attrLabel;
  return `${attrLabel}${relative > 0 ? '+' : ''}${relative}`;
}

/** Próximo degrau da tabela de custo: 0, 1, 2, 4, 8, 12, 16... */
export function stepSkillPoints(points: number, direction: 1 | -1): number {
  if (direction === 1) {
    if (points < 1) return 1;
    if (points < 2) return 2;
    if (points < 4) return 4;
    return Math.floor(points / 4) * 4 + 4;
  }
  if (points <= 1) return 0;
  if (points <= 2) return 1;
  if (points <= 4) return 2;
  return Math.ceil(points / 4) * 4 - 4;
}

export function costToRaiseSkill(points: number): number {
  return stepSkillPoints(points, 1) - points;
}
