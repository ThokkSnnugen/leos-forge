import { findById } from '../../data';
import type { AdvisorRule } from '../types';

export const twoHandedWithShield: AdvisorRule = {
  id: 'duas-maos-escudo',
  steps: ['equipamento', 'revisao'],
  evaluate: ({ character, sheet, data }) => {
    const shield = findById(data.shields, character.equipment.shieldId);
    if (!shield || shield.blockMod === null) return [];
    return sheet.attacks
      .filter((a) => a.twoHanded)
      .map((a) => ({
        id: `duas-maos-escudo-${a.weaponId}`,
        kind: 'alerta' as const,
        text: `${a.name} usa as duas mãos: não dá para usar junto com ${shield.name}.`,
      }));
  },
};
