import { GAME_DATA, findById } from '../data';
import type { GameData } from '../data/types';
import type { Character } from './types';

/** Tira do personagem tudo que aponta para dados que não existem mais (ex.: item renomeado em data/). */
export function pruneBrokenReferences(c: Character, data: GameData = GAME_DATA): void {
  const customSkillIds = new Set(c.customSkills.map((s) => s.id));
  c.skills = c.skills.filter((s) => customSkillIds.has(s.id) || findById(data.skills, s.id) !== undefined);
  c.advantages = c.advantages.filter((t) => findById(data.advantages, t.id) !== undefined);
  c.disadvantages = c.disadvantages.filter((t) => findById(data.disadvantages, t.id) !== undefined);
  c.equipment.weaponIds = c.equipment.weaponIds.filter((id) => findById(data.weapons, id) !== undefined);
  for (const id of Object.keys(c.equipment.parryOverrides)) {
    if (!c.equipment.weaponIds.includes(id)) delete c.equipment.parryOverrides[id];
  }
  if (!findById(data.armors, c.equipment.armorId)) c.equipment.armorId = 'nenhuma';
  if (!findById(data.shields, c.equipment.shieldId)) c.equipment.shieldId = 'nenhum';
}
