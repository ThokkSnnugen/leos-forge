import { findById } from '../data';
import type { ArmorDef, GameData, ShieldDef, WeaponDef } from '../data/types';
import { criticalHitMax, stShortfall } from '../rules/combat';
import { bowDamage, formatDice, meleeDamage, meleeDamageCapped } from '../rules/damage';
import { blockValue, dodge, parryValue } from '../rules/defense';
import type { Issue, SheetAttack, SheetDefenses, SheetDr, SheetSkill } from './sheet-types';
import type { Character } from './types';

export interface CombatInput {
  st: number;
  skills: SheetSkill[];
  speed: number;
  defenseBonus: number;
  naturalDr: number;
}

export interface CombatResult {
  attacks: SheetAttack[];
  defenses: SheetDefenses;
  dr: SheetDr;
  armorName: string;
  shieldName: string;
  issues: Issue[];
}

const NO_ARMOR: ArmorDef = { id: 'nenhuma', name: 'Nenhuma', dr: 0, source: 'gerador' };
const NO_SHIELD: ShieldDef = { id: 'nenhum', name: 'Nenhum', blockMod: null, dr: 0, source: 'gerador' };

function signed(n: number): string {
  return `${n >= 0 ? '+' : '−'} ${Math.abs(n)}`;
}

function buildAttack(c: Character, w: WeaponDef, input: CombatInput, data: GameData): SheetAttack {
  const skill = input.skills.find((s) => s.id === w.skillId) ?? null;
  const baseLevel = skill ? skill.level : null;
  const common = {
    weaponId: w.id,
    name: w.name,
    kind: w.kind,
    skillId: w.skillId,
    skillName: skill?.name ?? findById(data.skills, w.skillId)?.name ?? w.skillId,
    baseLevel,
    damageType: w.damageType,
    twoHanded: w.twoHanded,
  };

  if (w.kind === 'melee') {
    const shortfall = stShortfall(input.st, w.stMin);
    const level = baseLevel === null ? null : baseLevel - shortfall;
    const override: number | null | undefined = c.equipment.parryOverrides[w.id];
    const parryMod = override !== undefined ? override : w.parry;
    let parry: number | null = null;
    let parryNote: string;
    if (parryMod === null) parryNote = 'não apara';
    else if (level === null) parryNote = 'sem pontos na perícia';
    else {
      parry = parryValue(level, parryMod) + input.defenseBonus;
      parryNote = `3 + ${level}÷2 ${signed(parryMod)}${input.defenseBonus ? ` ${signed(input.defenseBonus)}` : ''}`;
    }
    return {
      ...common,
      stShortfall: shortfall,
      level,
      damage: formatDice(meleeDamage(w, input.st)),
      damageCapped: meleeDamageCapped(w, input.st),
      parry,
      parryNote,
      stMin: w.stMin,
      stCap: 3 * w.stMin,
      range: null,
      reload: null,
      critMax: level === null ? null : criticalHitMax(level),
    };
  }

  if (w.kind === 'bow') {
    return {
      ...common,
      stShortfall: 0,
      level: baseLevel,
      damage: formatDice(bowDamage(w, input.st)),
      damageCapped: input.st > w.stCap,
      parry: null,
      parryNote: 'não apara (à distância)',
      stMin: null,
      stCap: w.stCap,
      range: null,
      reload: null,
      critMax: baseLevel === null ? null : criticalHitMax(baseLevel),
    };
  }

  const shortfall = stShortfall(input.st, w.stMin);
  const level = baseLevel === null ? null : baseLevel - shortfall;
  return {
    ...common,
    stShortfall: shortfall,
    level,
    damage: w.damage,
    damageCapped: false,
    parry: null,
    parryNote: 'não apara (à distância)',
    stMin: w.stMin,
    stCap: null,
    range: w.range,
    reload: w.reload,
    critMax: level === null ? null : criticalHitMax(level),
  };
}

export function deriveCombat(c: Character, input: CombatInput, data: GameData): CombatResult {
  const issues: Issue[] = [];
  const attacks: SheetAttack[] = [];
  for (const weaponId of c.equipment.weaponIds) {
    const weapon = findById(data.weapons, weaponId);
    if (!weapon) {
      issues.push({ code: 'ref-arma', severity: 'aviso', message: `Arma "${weaponId}" não existe mais nos dados e foi ignorada.` });
      continue;
    }
    attacks.push(buildAttack(c, weapon, input, data));
  }

  let armor = findById(data.armors, c.equipment.armorId);
  if (!armor) {
    issues.push({ code: 'ref-armadura', severity: 'aviso', message: `Armadura "${c.equipment.armorId}" não existe mais; contando como nenhuma.` });
    armor = findById(data.armors, 'nenhuma') ?? NO_ARMOR;
  }
  let shield = findById(data.shields, c.equipment.shieldId);
  if (!shield) {
    issues.push({ code: 'ref-escudo', severity: 'aviso', message: `Escudo "${c.equipment.shieldId}" não existe mais; contando como nenhum.` });
    shield = findById(data.shields, 'nenhum') ?? NO_SHIELD;
  }

  let block: number | null = null;
  let blockNote = 'sem escudo';
  if (shield.blockMod !== null) {
    const shieldSkill = input.skills.find((s) => s.id === 'escudo');
    if (!shieldSkill) blockNote = 'sem pontos em Escudo';
    else {
      block = blockValue(shieldSkill.level, shield.blockMod) + input.defenseBonus;
      blockNote = `3 + ${shieldSkill.level}÷2 ${signed(shield.blockMod)}${input.defenseBonus ? ` ${signed(input.defenseBonus)}` : ''}`;
    }
  }

  const parries = attacks.map((a) => a.parry).filter((p): p is number => p !== null);
  return {
    attacks,
    defenses: {
      dodge: dodge(input.speed) + input.defenseBonus,
      bestParry: parries.length > 0 ? Math.max(...parries) : null,
      block,
      blockNote,
      bonus: input.defenseBonus,
    },
    dr: {
      armor: armor.dr,
      shield: shield.blockMod !== null ? shield.dr : 0,
      natural: input.naturalDr,
      total: armor.dr + input.naturalDr,
    },
    armorName: armor.name,
    shieldName: shield.name,
    issues,
  };
}
