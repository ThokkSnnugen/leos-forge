import type { AdvisorRule } from '../types';

export const stBelowWeapon: AdvisorRule = {
  id: 'st-baixa',
  steps: ['atributos', 'equipamento', 'revisao'],
  evaluate: ({ sheet }) =>
    sheet.attacks
      .filter((a) => a.stShortfall > 0)
      .map((a) => ({
        id: `st-baixa-${a.weaponId}`,
        kind: 'alerta' as const,
        text: `Sua ST está ${a.stShortfall} abaixo do mínimo de ${a.name} (ST ${a.stMin}): −${a.stShortfall} no NH com ela. Suba ST ou escolha uma arma mais leve.`,
      })),
};
