import { findById } from '../../data';
import type { AdvisorRule } from '../types';

export const shieldWithoutSkill: AdvisorRule = {
  id: 'escudo-sem-pericia',
  steps: ['pericias', 'equipamento', 'revisao'],
  evaluate: ({ character, sheet, data }) => {
    const shield = findById(data.shields, character.equipment.shieldId);
    if (!shield || shield.blockMod === null) return [];
    if (sheet.skills.some((s) => s.id === 'escudo')) return [];
    return [
      {
        id: 'escudo-sem-pericia',
        kind: 'alerta',
        text: `Você tem ${shield.name}, mas nenhum ponto em Escudo: sem a perícia o escudo não bloqueia.`,
        action: { label: 'Ir para Perícias', step: 'pericias' },
      },
    ];
  },
};
