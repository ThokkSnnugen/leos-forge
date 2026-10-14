import type { AdvisorRule } from '../types';

export const lowHt: AdvisorRule = {
  id: 'ht-baixo',
  steps: ['atributos'],
  evaluate: ({ sheet }) =>
    sheet.attributes.HT > 9
      ? []
      : [
          {
            id: 'ht-baixo',
            kind: 'contexto',
            text: `HT ${sheet.attributes.HT} é baixo: HT define seus PF, metade da Vel. Básica e os testes para não desmaiar e não morrer.`,
          },
        ],
};
