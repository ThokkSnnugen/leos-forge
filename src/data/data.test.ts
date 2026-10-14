import { SKILLS } from './skills';
import { ARMORS, SHIELDS, WEAPONS } from './equipment';
import { BOW_TABLE, COMBATE_LITE_ST_COLUMNS, MELEE_TABLE } from '../rules/__fixtures__/combate-lite-damage';
import { bowDamage, formatDice, meleeDamage } from '../rules/damage';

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
