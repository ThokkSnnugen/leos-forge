import type { AdvisorRule } from '../types';

/** Códigos que já têm regra própria com texto melhor. */
const HANDLED = new Set(['orcamento', 'limite-desvantagens']);

export const sheetIssues: AdvisorRule = {
  id: 'problemas-da-ficha',
  steps: ['revisao'],
  evaluate: ({ sheet }) =>
    sheet.issues
      .filter((issue) => !HANDLED.has(issue.code))
      .map((issue, index) => ({ id: `problema-${issue.code}-${index}`, kind: 'alerta' as const, text: issue.message })),
};
