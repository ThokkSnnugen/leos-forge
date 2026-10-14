import type { AdvisorRule, Tip } from '../types';

export const raceContext: AdvisorRule = {
  id: 'contexto-racial',
  steps: ['raca', 'atributos'],
  evaluate: ({ sheet, step }) => {
    const tips: Tip[] = [];
    if (sheet.race.provisional && step === 'raca') {
      tips.push({
        id: 'raca-provisoria',
        kind: 'contexto',
        text: `${sheet.race.name} usa um modelo provisório: confirme os números com o mestre.`,
      });
    }
    const count = step === 'raca' ? 2 : 1;
    sheet.race.tips.slice(0, count).forEach((text, index) => {
      tips.push({ id: `raca-${sheet.race.id}-${index}`, kind: 'contexto', text });
    });
    return tips;
  },
};
