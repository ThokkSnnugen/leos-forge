import { formatPercent, successChance } from '../../rules/probability';
import type { AdvisorRule } from '../types';

export const weakDefense: AdvisorRule = {
  id: 'defesa-fraca',
  steps: ['atributos', 'equipamento', 'revisao'],
  evaluate: ({ sheet }) => {
    const best = Math.max(sheet.defenses.dodge, sheet.defenses.bestParry ?? 0, sheet.defenses.block ?? 0);
    if (best >= 9 || sheet.points.remaining > 10) return [];
    return [
      {
        id: 'defesa-fraca',
        kind: 'sugestao',
        text: `Sua melhor defesa é ${best}: você só defende ${formatPercent(successChance(best))} dos golpes. Um escudo, a perícia da arma ou mais DX/HT ajudam.`,
      },
    ];
  },
};
