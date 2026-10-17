import { SKILLS } from './skills';
import { ARMORS, SHIELDS, WEAPONS } from './equipment';
import { BOW_TABLE, COMBATE_LITE_ST_COLUMNS, MELEE_TABLE } from '../rules/__fixtures__/combate-lite-damage';
import { bowDamage, formatDice, meleeDamage } from '../rules/damage';
import { ADVANTAGES, DISADVANTAGES } from './traits';
import { RACES } from './races';
import { GAME_DATA, findById, findTrait } from './index';
import { raceCost } from '../character/derive-points';

function expectUniqueIds(list: { id: string }[]) {
  const ids = list.map((item) => item.id);
  expect(new Set(ids).size).toBe(ids.length);
}

describe('perícias', () => {
  it('ids únicos', () => expectUniqueIds(SKILLS));
  it('tem as 32 perícias do gerador antigo', () => expect(SKILLS).toHaveLength(32));
  it('toda perícia tem resumo', () => {
    for (const s of SKILLS) expect(s.summary.length, s.id).toBeGreaterThan(10);
  });
});

describe('equipamento', () => {
  it('ids únicos', () => {
    expectUniqueIds(WEAPONS);
    expectUniqueIds(ARMORS);
    expectUniqueIds(SHIELDS);
  });

  it('toda arma aponta para uma perícia existente', () => {
    const ids = new Set(SKILLS.map((s) => s.id));
    for (const w of WEAPONS) expect(ids.has(w.skillId), w.id).toBe(true);
  });

  it('armas corpo a corpo batem com a tabela do Combate Lite', () => {
    for (const row of MELEE_TABLE) {
      const w = WEAPONS.find((x) => x.name === row.name);
      if (!w || w.kind !== 'melee') throw new Error(`arma corpo a corpo ausente: ${row.name}`);
      expect(w.stMin, row.name).toBe(row.stMin);
      const got = COMBATE_LITE_ST_COLUMNS.map((st) => formatDice(meleeDamage(w, st))).join(' ');
      expect(got, row.name).toBe(row.row);
    }
  });

  it('arcos batem com a tabela do Combate Lite', () => {
    for (const row of BOW_TABLE) {
      const w = WEAPONS.find((x) => x.name === row.name);
      if (!w || w.kind !== 'bow') throw new Error(`arco ausente: ${row.name}`);
      const got = COMBATE_LITE_ST_COLUMNS.map((st) => formatDice(bowDamage(w, st))).join(' ');
      expect(got, row.name).toBe(row.row);
    }
  });

  it('existem as opções "nenhuma" armadura e "nenhum" escudo', () => {
    expect(ARMORS.find((a) => a.id === 'nenhuma')?.dr).toBe(0);
    expect(SHIELDS.find((s) => s.id === 'nenhum')?.blockMod).toBeNull();
  });
});

describe('vantagens e desvantagens', () => {
  it('ids únicos entre as duas listas', () => expectUniqueIds([...ADVANTAGES, ...DISADVANTAGES]));
  it('vantagens custam pontos e desvantagens devolvem pontos', () => {
    for (const t of ADVANTAGES) expect(t.cost, t.id).toBeGreaterThan(0);
    for (const t of DISADVANTAGES) expect(t.cost, t.id).toBeLessThan(0);
  });
  it('mantém as 12 + 12 do gerador antigo', () => {
    expect(ADVANTAGES).toHaveLength(12);
    expect(DISADVANTAGES).toHaveLength(12);
  });
  it('todo traço explica por que pegar e o cuidado', () => {
    for (const t of [...ADVANTAGES, ...DISADVANTAGES]) {
      expect(t.why.length, t.id).toBeGreaterThan(10);
      expect(t.caution.length, t.id).toBeGreaterThan(10);
    }
  });
});

describe('raças', () => {
  it('Humano e Anão', () => expect(RACES.map((r) => r.id)).toEqual(['humano', 'anao']));
  it('traços raciais existem nos dados', () => {
    for (const race of RACES) {
      for (const id of race.traitIds) expect(findTrait(GAME_DATA, id), `${race.id}:${id}`).toBeDefined();
    }
  });
  it('nenhuma raça custa pontos nem dá bônus: quem escolhe os traços é o jogador', () => {
    for (const race of RACES) {
      expect(raceCost(race, GAME_DATA), race.id).toBe(0);
      expect(race.attrMods, race.id).toEqual({});
      expect(race.secondaryMods, race.id).toEqual({});
      expect(race.traitIds, race.id).toEqual([]);
      expect(race.provisional, race.id).toBe(false);
    }
    expect(findById(RACES, 'anao')?.source).toBe('mesa');
  });
});
