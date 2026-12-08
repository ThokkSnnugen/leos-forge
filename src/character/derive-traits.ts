import { findById, findTrait } from '../data';
import { EXCLUSIVE_GROUP_LABEL, type GameData, type RaceDef, type TraitDef } from '../data/types';
import type { Issue, SheetTrait } from './sheet-types';
import type { Character, TraitPick } from './types';

export interface TraitsResult {
  advantages: SheetTrait[];
  disadvantages: SheetTrait[];
  naturalDr: number;
  defenseBonus: number;
  issues: Issue[];
}

export function deriveTraits(c: Character, race: RaceDef, data: GameData): TraitsResult {
  const result: TraitsResult = { advantages: [], disadvantages: [], naturalDr: 0, defenseBonus: 0, issues: [] };
  const racial = new Set(race.traitIds);

  const add = (def: TraitDef, fromRace: boolean) => {
    const entry: SheetTrait = { id: def.id, name: def.name, cost: def.cost, fromRace, custom: false };
    (def.cost >= 0 ? result.advantages : result.disadvantages).push(entry);
    result.naturalDr += def.effects?.naturalDr ?? 0;
    result.defenseBonus += def.effects?.activeDefenseBonus ?? 0;
  };

  for (const id of race.traitIds) {
    const def = findTrait(data, id);
    if (def) add(def, true);
    else result.issues.push({ code: 'ref-traco', severity: 'aviso', message: `Traço racial "${id}" não existe nos dados.` });
  }

  const addPicks = (list: TraitDef[], picks: TraitPick[], label: string) => {
    for (const pick of picks) {
      if (racial.has(pick.id)) {
        const name = findTrait(data, pick.id)?.name ?? pick.id;
        result.issues.push({
          code: 'traco-racial-repetido',
          severity: 'aviso',
          message: `${name} já vem da raça e não foi contado de novo.`,
        });
        continue;
      }
      const def = findById(list, pick.id);
      if (def) add(def, false);
      else
        result.issues.push({
          code: 'ref-traco',
          severity: 'aviso',
          message: `${label} "${pick.id}" não existe mais nos dados e foi ignorada.`,
        });
    }
  };

  addPicks(data.advantages, c.advantages, 'Vantagem');
  addPicks(data.disadvantages, c.disadvantages, 'Desvantagem');

  const byGroup = new Map<string, string[]>();
  for (const pick of [...c.advantages, ...c.disadvantages]) {
    const def = findTrait(data, pick.id);
    if (def?.exclusiveGroup) byGroup.set(def.exclusiveGroup, [...(byGroup.get(def.exclusiveGroup) ?? []), def.name]);
  }
  for (const [group, names] of byGroup) {
    if (names.length < 2) continue;
    result.issues.push({
      code: 'grupo-exclusivo',
      severity: 'erro',
      message: `Escolha só um nível de ${EXCLUSIVE_GROUP_LABEL[group] ?? group}: ${names.join(', ')}.`,
    });
  }

  for (const t of c.customAdvantages) {
    result.advantages.push({ id: t.id, name: t.name, cost: Math.abs(t.cost), fromRace: false, custom: true });
  }
  for (const t of c.customDisadvantages) {
    result.disadvantages.push({ id: t.id, name: t.name, cost: -Math.abs(t.cost), fromRace: false, custom: true });
  }
  return result;
}
