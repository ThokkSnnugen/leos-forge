import { formatPercent, successChance } from '../../rules/probability';
import { ATTR_KEYS } from '../../rules/types';
import type { AdvisorRule, Tip } from '../types';

export const extremeAttribute: AdvisorRule = {
  id: 'atributo-extremo',
  steps: ['atributos'],
  evaluate: ({ sheet }) => {
    const tips: Tip[] = [];
    for (const k of ATTR_KEYS) {
      const value = sheet.attributes[k];
      if (value > 14) {
        tips.push({
          id: `atributo-alto-${k}`,
          kind: 'contexto',
          text: `${k} ${value}: acima de 14 cada ponto pesa muito no orçamento. Veja se não vale espalhar pontos.`,
        });
      } else if (value < 8) {
        tips.push({
          id: `atributo-baixo-${k}`,
          kind: 'contexto',
          text: `${k} ${value}: você só passa em ${formatPercent(successChance(value))} dos testes diretos de ${k}.`,
        });
      }
    }
    return tips;
  },
};
