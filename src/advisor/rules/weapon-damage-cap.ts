import type { AdvisorRule } from '../types';

export const weaponDamageCap: AdvisorRule = {
  id: 'teto-dano',
  steps: ['atributos', 'equipamento'],
  evaluate: ({ sheet }) =>
    sheet.attacks
      .filter((a) => a.damageCapped && a.stCap !== null)
      .map((a) => ({
        id: `teto-dano-${a.weaponId}`,
        kind: 'sugestao' as const,
        text:
          a.kind === 'bow'
            ? `${a.name} só aproveita ST até ${a.stCap}: força acima disso não aumenta o dano.`
            : `${a.name} já está no teto de dano (ST ${a.stCap}): com ST ${sheet.attributes.ST}, mais ST não aumenta o dano dela.`,
      })),
};
