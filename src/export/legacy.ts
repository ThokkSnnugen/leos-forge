import { createCharacter, newId } from '../character/factory';
import type { Character, CustomSkill, CustomTrait, TraitPick } from '../character/types';
import { GAME_DATA } from '../data';
import type { GameData, TraitDef } from '../data/types';
import { ATTR_KEYS, type Difficulty, type SkillAttr } from '../rules/types';

/** Formato salvo pelo ficha-gerador_4.html. */
export interface LegacyState {
  name?: string;
  role?: string;
  player?: string;
  budget?: number;
  attrs?: Partial<Record<'ST' | 'DX' | 'IQ' | 'HT', number>>;
  sec?: Partial<Record<'HP' | 'Will' | 'Per' | 'FP' | 'Speed' | 'Move', number>>;
  adv?: Record<string, boolean>;
  disadv?: Record<string, boolean>;
  advCustom?: { name: string; cost: number }[];
  disCustom?: { name: string; cost: number }[];
  skills?: Record<string, number>;
  skillsCustom?: { key: string; name: string; attr: string; diff: string }[];
  eq?: { weapon?: string; weaponClass?: string; armor?: string; shield?: string; parryAdj?: number | null };
}

export function isLegacyGerador(raw: unknown): raw is LegacyState {
  return typeof raw === 'object' && raw !== null && 'attrs' in raw && 'sec' in raw && !('schemaVersion' in raw);
}

const LEGACY_SKILL_IDS: Record<string, string> = {
  faca: 'faca',
  espadacurta: 'espada-curta',
  espada: 'florete',
  laminalarga: 'lamina-larga',
  duasmaos: 'duas-maos',
  machadomaca: 'machado-maca',
  mangual: 'mangual',
  lanca: 'lanca',
  cajado: 'cajado',
  haste: 'haste',
  arco: 'arco',
  besta: 'besta',
  armafogo: 'arma-fogo',
  escudo: 'escudo',
  furtividade: 'furtividade',
  escalar: 'escalar',
  primeirossocorros: 'primeiros-socorros',
  navegacao: 'navegacao',
  sobrevivencia: 'sobrevivencia',
  diplomacia: 'diplomacia',
  persuasao: 'persuasao',
  intimidacao: 'intimidacao',
  cavalgar: 'cavalgar',
  nadar: 'nadar',
  punga: 'punga',
  arrombamento: 'arrombamento',
  etiqueta: 'etiqueta',
  comerciar: 'comerciar',
  tatica: 'tatica',
  lideranca: 'lideranca',
  disfarce: 'disfarce',
  jogosdeazar: 'jogos-azar',
};

const LEGACY_DIFF: Record<string, Difficulty | undefined> = { E: 'F', A: 'M', H: 'D', VH: 'MD' };
const SKILL_ATTRS: readonly string[] = ['ST', 'DX', 'IQ', 'HT', 'Will', 'Per'];

function convertTraits(list: TraitDef[], picks: Record<string, boolean> | undefined) {
  const known: TraitPick[] = [];
  const unknown: CustomTrait[] = [];
  for (const [name, on] of Object.entries(picks ?? {})) {
    if (!on) continue;
    const def = list.find((d) => d.name === name);
    if (def) known.push({ id: def.id });
    else unknown.push({ id: newId(), name: `${name} (verificar custo)`, cost: 0 });
  }
  return { known, unknown };
}

export function convertLegacyGerador(raw: LegacyState, data: GameData = GAME_DATA): Character {
  const c = createCharacter();
  c.identity.name = raw.name?.trim() || c.identity.name;
  c.identity.concept = raw.role ?? '';
  c.identity.player = raw.player ?? '';
  if (typeof raw.budget === 'number') c.budget.base = raw.budget;
  for (const k of ATTR_KEYS) {
    const value = raw.attrs?.[k];
    if (typeof value === 'number') c.attributes[k] = Math.round(value);
  }
  const sec = raw.sec ?? {};
  c.secondaryDeltas = {
    HP: sec.HP ?? 0,
    Will: sec.Will ?? 0,
    Per: sec.Per ?? 0,
    FP: sec.FP ?? 0,
    SpeedQuarters: sec.Speed ?? 0,
    Move: sec.Move ?? 0,
  };

  const advantages = convertTraits(data.advantages, raw.adv);
  const disadvantages = convertTraits(data.disadvantages, raw.disadv);
  c.advantages = advantages.known;
  c.disadvantages = disadvantages.known;
  c.customAdvantages = [
    ...advantages.unknown,
    ...(raw.advCustom ?? []).map((t) => ({ id: newId(), name: t.name, cost: Math.abs(t.cost) })),
  ];
  c.customDisadvantages = [
    ...disadvantages.unknown,
    ...(raw.disCustom ?? []).map((t) => ({ id: newId(), name: t.name, cost: -Math.abs(t.cost) })),
  ];

  const customIds = new Map<string, string>();
  c.customSkills = (raw.skillsCustom ?? []).map((s): CustomSkill => {
    const id = `custom-${newId()}`;
    customIds.set(`c_${s.key}`, id);
    return {
      id,
      name: s.name,
      attr: SKILL_ATTRS.includes(s.attr) ? (s.attr as SkillAttr) : 'DX',
      diff: LEGACY_DIFF[s.diff] ?? 'M',
    };
  });
  for (const [key, points] of Object.entries(raw.skills ?? {})) {
    if (typeof points !== 'number' || points <= 0) continue;
    const id = customIds.get(key) ?? LEGACY_SKILL_IDS[key];
    if (id) c.skills.push({ id, points });
  }

  const eq = raw.eq ?? {};
  const weapon = data.weapons.find((w) => w.name === eq.weapon);
  if (weapon) {
    c.equipment.weaponIds = [weapon.id];
    if (typeof eq.parryAdj === 'number') c.equipment.parryOverrides[weapon.id] = eq.parryAdj;
  }
  c.equipment.armorId = data.armors.find((a) => a.name === eq.armor)?.id ?? 'nenhuma';
  c.equipment.shieldId = data.shields.find((s) => s.name === eq.shield)?.id ?? 'nenhum';
  return c;
}
