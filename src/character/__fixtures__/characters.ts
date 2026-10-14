import { createCharacter } from '../factory';
import type { Character } from '../types';

/** Kael, do guia Combate Lite: mercenário com Espada Larga e couro. */
export function kael(): Character {
  const c = createCharacter();
  c.identity.name = 'Kael';
  c.identity.concept = 'Mercenário';
  c.attributes = { ST: 12, DX: 13, IQ: 10, HT: 11 };
  c.skills = [{ id: 'lamina-larga', points: 4 }];
  c.equipment = { weaponIds: ['espada-larga'], armorId: 'couro', shieldId: 'nenhum', parryOverrides: {} };
  return c;
}

/** Draven, do guia Combate Lite: batedor de bolso com Faca, sem armadura. */
export function draven(): Character {
  const c = createCharacter();
  c.identity.name = 'Draven';
  c.identity.concept = 'Batedor de bolso';
  c.attributes = { ST: 10, DX: 15, IQ: 11, HT: 10 };
  c.skills = [{ id: 'faca', points: 2 }];
  c.equipment = { weaponIds: ['faca'], armorId: 'nenhuma', shieldId: 'nenhum', parryOverrides: {} };
  return c;
}
