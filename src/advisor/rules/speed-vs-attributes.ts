import type { AdvisorRule } from '../types';

export const speedVsAttributes: AdvisorRule = {
  id: 'velocidade-comprada',
  steps: ['secundarias'],
  evaluate: ({ character }) =>
    character.secondaryDeltas.SpeedQuarters <= 0
      ? []
      : [
          {
            id: 'velocidade-comprada',
            kind: 'contexto',
            text: 'Cada +0,25 de Vel. Básica custa 5 pontos. +1 HT (10 pontos) também dá +0,25 e ainda soma PF e resistência; +1 DX (20) dá +0,25 e sobe todas as perícias de DX.',
          },
        ],
};
