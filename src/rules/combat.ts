/** Cada ponto de ST abaixo do mínimo da arma dá −1 no NH (Combate Lite). */
export function stShortfall(st: number, stMin: number): number {
  return Math.max(0, stMin - st);
}

/** Maior resultado que ainda é golpe fulminante: 4, ou 5 com NH 15+, ou 6 com NH 16+. */
export function criticalHitMax(effectiveSkill: number): number {
  if (effectiveSkill >= 16) return 6;
  if (effectiveSkill >= 15) return 5;
  return 4;
}
