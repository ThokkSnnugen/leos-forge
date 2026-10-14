import { PROFILE_AXES, PROFILE_LABEL, type ProfileAxis } from '../../data/types';
import type { AdvisorRule } from '../types';

const ROLE: Record<ProfileAxis, string> = {
  corpo: 'guerreiro de linha de frente',
  distancia: 'atirador',
  defesa: 'defensor',
  furtividade: 'batedor',
  social: 'negociador',
  conhecimento: 'explorador',
};

export const profileDetected: AdvisorRule = {
  id: 'perfil',
  steps: ['pericias', 'revisao'],
  evaluate: ({ sheet }) => {
    const total = PROFILE_AXES.reduce((sum, axis) => sum + sheet.profile[axis], 0);
    if (total < 6) return [];
    const max = Math.max(...PROFILE_AXES.map((axis) => sheet.profile[axis]));
    const leaders = PROFILE_AXES.filter((axis) => sheet.profile[axis] === max);
    const text =
      leaders.length > 1
        ? 'Suas perícias estão bem espalhadas: seu personagem está com cara de versátil.'
        : `Suas perícias puxam para ${PROFILE_LABEL[leaders[0]]}: seu personagem está com cara de ${ROLE[leaders[0]]}.`;
    return [{ id: 'perfil', kind: 'contexto', text }];
  },
};
