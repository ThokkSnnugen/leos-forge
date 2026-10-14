import type { Dice } from './types';

/** Golpe de ponta (GdP) pela tabela de dano do GURPS 4E. */
export function thrustDice(st: number): Dice {
  const s = Math.max(1, st);
  const level = Math.floor((s - 1) / 2);
  if (level <= 8) return { nd: 1, mod: -6 + level };
  const n = level - 9;
  return { nd: 2 + Math.floor(n / 4), mod: (n % 4) - 1 };
}

/** Golpe em balanço (GeB) pela tabela de dano do GURPS 4E. */
export function swingDice(st: number): Dice {
  const s = Math.max(1, st);
  if (s <= 8) return { nd: 1, mod: -5 + Math.floor((s - 1) / 2) };
  const idx = 4 + (s - 9);
  if (idx < 8) return { nd: 1, mod: -5 + idx };
  const n = idx - 8;
  return { nd: 2 + Math.floor(n / 4), mod: (n % 4) - 1 };
}

export function addMod(d: Dice, mod: number): Dice {
  return { nd: d.nd, mod: d.mod + mod };
}

export function formatDice(d: Dice): string {
  if (d.mod > 0) return `${d.nd}d+${d.mod}`;
  if (d.mod < 0) return `${d.nd}d${d.mod}`;
  return `${d.nd}d`;
}

export interface MeleeDamageInput {
  basis: 'thrust' | 'swing';
  delta: number;
  stMin: number;
}

/** A ST usada no dano nunca passa do triplo da ST mínima da arma (Combate Lite). */
export function meleeDamage(w: MeleeDamageInput, st: number): Dice {
  const effective = Math.min(st, 3 * w.stMin);
  const base = w.basis === 'thrust' ? thrustDice(effective) : swingDice(effective);
  return addMod(base, w.delta);
}

export function meleeDamageCapped(w: { stMin: number }, st: number): boolean {
  return st > 3 * w.stMin;
}

export interface BowDamageInput {
  delta: number;
  stCap: number;
}

/** Arcos escalam com a ST só até o "ST útil máx." do arco. */
export function bowDamage(w: BowDamageInput, st: number): Dice {
  return addMod(thrustDice(Math.min(st, w.stCap)), w.delta);
}
