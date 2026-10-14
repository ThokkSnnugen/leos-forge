import type { AdvisorRule } from '../types';

export const pointsLeft: AdvisorRule = {
  id: 'pontos-sobrando',
  steps: ['revisao'],
  evaluate: ({ sheet }) =>
    sheet.points.remaining <= 0
      ? []
      : [
          {
            id: 'pontos-sobrando',
            kind: 'contexto',
            text: `Sobraram ${sheet.points.remaining} pontos. Você pode guardá-los ou gastar em perícias baratas: 1 ponto já dá NH.`,
          },
        ],
};
