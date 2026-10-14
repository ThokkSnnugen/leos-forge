import type { AdvisorRule } from '../types';

export const disadvantageLimit: AdvisorRule = {
  id: 'limite-desvantagens',
  steps: ['desvantagens', 'revisao'],
  evaluate: ({ sheet }) =>
    sheet.points.disadvantages >= sheet.points.disadvantageLimit
      ? []
      : [
          {
            id: 'limite-desvantagens',
            kind: 'alerta',
            text: `Suas desvantagens somam ${sheet.points.disadvantages}; o limite da mesa é ${sheet.points.disadvantageLimit}. Remova alguma antes de finalizar.`,
            action: { label: 'Ver desvantagens', step: 'desvantagens' },
          },
        ],
};
