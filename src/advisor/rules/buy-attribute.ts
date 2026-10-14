import { ATTR_COST_PER_LEVEL } from '../../rules/costs';
import { costToRaiseSkill } from '../../rules/skills';
import type { SkillAttr } from '../../rules/types';
import type { AdvisorRule } from '../types';

function makeBuyAttributeRule(attr: 'DX' | 'IQ'): AdvisorRule {
  const covered: SkillAttr[] = attr === 'DX' ? ['DX'] : ['IQ', 'Will', 'Per'];
  const extra = attr === 'DX' ? 'e ainda melhora a Vel. Básica' : 'e ainda sobe Vontade e Percepção';
  const id = `comprar-${attr.toLowerCase()}`;
  return {
    id,
    steps: ['atributos', 'pericias'],
    evaluate: ({ sheet }) => {
      const skills = sheet.skills.filter((s) => covered.includes(s.attr));
      const cost = skills.reduce((sum, s) => sum + costToRaiseSkill(s.points), 0);
      const attrCost = ATTR_COST_PER_LEVEL[attr];
      if (skills.length < 2 || cost <= attrCost) return [];
      return [
        {
          id,
          kind: 'sugestao',
          text: `Subir +1 nas suas ${skills.length} perícias de ${attr} custaria ${cost} pontos. +1 ${attr} custa ${attrCost}, sobe todas de uma vez ${extra}.`,
          action: { label: 'Ir para Atributos', step: 'atributos' },
        },
      ];
    },
  };
}

export const buyDx = makeBuyAttributeRule('DX');
export const buyIq = makeBuyAttributeRule('IQ');
