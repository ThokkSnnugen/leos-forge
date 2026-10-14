const DISTRIBUTION: number[] = (() => {
  const counts = new Array<number>(19).fill(0);
  for (let a = 1; a <= 6; a++) {
    for (let b = 1; b <= 6; b++) {
      for (let c = 1; c <= 6; c++) counts[a + b + c] += 1;
    }
  }
  return counts;
})();

/** Chance de sucesso em 3d6 contra um alvo: 3–4 sempre passam, 17–18 sempre falham. */
export function successChance(target: number): number {
  const effective = Math.min(16, Math.max(4, Math.floor(target)));
  let hits = 0;
  for (let roll = 3; roll <= effective; roll++) hits += DISTRIBUTION[roll];
  return hits / 216;
}

export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}
