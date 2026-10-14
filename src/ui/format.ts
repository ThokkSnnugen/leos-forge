export function formatCost(cost: number): string {
  return cost > 0 ? `+${cost}` : String(cost);
}

export function formatDecimal(value: number, digits = 2): string {
  return value.toFixed(digits).replace('.', ',');
}

export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Converte o texto de um campo numérico; vazio ou inválido vira null, nunca NaN. */
export function numberOrNull(value: string): number | null {
  const trimmed = value.trim().replace(',', '.');
  if (trimmed === '') return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}
