export interface EncumbranceLevel {
  level: 0 | 1 | 2 | 3 | 4;
  name: string;
  multiplier: number;
  moveFactor: number;
  dodgePenalty: number;
}

export interface EncumbranceRow extends EncumbranceLevel {
  maxKg: number;
  move: number;
  dodge: number;
}

/** Tabela de carga da Planilha Devir v2.6. */
export const ENCUMBRANCE_LEVELS: readonly EncumbranceLevel[] = [
  { level: 0, name: 'Nenhuma', multiplier: 1, moveFactor: 1, dodgePenalty: 0 },
  { level: 1, name: 'Leve', multiplier: 2, moveFactor: 0.8, dodgePenalty: -1 },
  { level: 2, name: 'Média', multiplier: 3, moveFactor: 0.6, dodgePenalty: -2 },
  { level: 3, name: 'Pesada', multiplier: 6, moveFactor: 0.4, dodgePenalty: -3 },
  { level: 4, name: 'Muito Pesada', multiplier: 10, moveFactor: 0.2, dodgePenalty: -4 },
];

/** BC = ST × ST ÷ 10 kg, arredondada para inteiro a partir de 10 kg. */
export function basicLiftKg(st: number): number {
  const raw = (st * st) / 10;
  return raw >= 10 ? Math.round(raw) : Math.round(raw * 10) / 10;
}

export function encumbranceTable(st: number, move: number, dodgeValue: number): EncumbranceRow[] {
  const bl = basicLiftKg(st);
  return ENCUMBRANCE_LEVELS.map((lvl) => ({
    ...lvl,
    maxKg: Math.round(bl * lvl.multiplier * 10) / 10,
    move: Math.max(1, Math.floor(move * lvl.moveFactor)),
    dodge: dodgeValue + lvl.dodgePenalty,
  }));
}
