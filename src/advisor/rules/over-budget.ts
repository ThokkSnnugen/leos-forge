import type { AdvisorRule } from '../types';

export const overBudget: AdvisorRule = {
  id: 'orcamento-estourado',
  steps: 'todas',
  evaluate: ({ sheet }) =>
    sheet.points.remaining >= 0
      ? []
      : [
          {
            id: 'orcamento-estourado',
            kind: 'alerta',
            text: `Você passou ${-sheet.points.remaining} pontos do orçamento de ${sheet.points.budget}. Tire pontos de algum lugar ou pegue uma desvantagem.`,
          },
        ],
};
