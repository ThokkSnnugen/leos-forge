import type { AdvisorRule } from '../types';

export const weaponWithoutSkill: AdvisorRule = {
  id: 'sem-pericia',
  steps: ['pericias', 'equipamento', 'revisao'],
  evaluate: ({ sheet }) =>
    sheet.attacks
      .filter((a) => a.baseLevel === null)
      .map((a) => ({
        id: `sem-pericia-${a.weaponId}`,
        kind: 'alerta' as const,
        text: `Você equipou ${a.name}, mas não tem pontos em ${a.skillName}. Sem a perícia você erra muito e não consegue aparar.`,
        action: { label: 'Ir para Perícias', step: 'pericias' as const },
      })),
};
