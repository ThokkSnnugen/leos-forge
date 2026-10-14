import type { SecondaryKey } from '../rules/costs';
import type { AttrKey } from '../rules/types';

export const ATTR_INFO: Record<AttrKey, { name: string; feeds: string }> = {
  ST: { name: 'Força', feeds: 'PV, dano corpo a corpo e carga' },
  DX: { name: 'Destreza', feeds: 'perícias de arma e físicas, Vel. Básica' },
  IQ: { name: 'Inteligência', feeds: 'perícias mentais, Vontade e Percepção' },
  HT: { name: 'Vitalidade', feeds: 'PF, Vel. Básica e resistência' },
};

export const SECONDARY_LABEL: Record<SecondaryKey, string> = {
  HP: 'PV',
  Will: 'Vontade',
  Per: 'Percepção',
  FP: 'PF',
  SpeedQuarters: 'Vel. Básica',
  Move: 'Deslocamento',
};
