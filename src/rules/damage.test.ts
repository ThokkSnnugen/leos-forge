import { addMod, bowDamage, formatDice, meleeDamage, meleeDamageCapped, swingDice, thrustDice } from './damage';
import { BOW_TABLE, COMBATE_LITE_ST_COLUMNS, MELEE_TABLE } from './__fixtures__/combate-lite-damage';

describe('dano básico por ST', () => {
  it.each([
    [5, '1d-4', '1d-3'],
    [10, '1d-2', '1d'],
    [12, '1d-1', '1d+2'],
    [13, '1d', '2d-1'],
    [17, '1d+2', '3d-1'],
    [19, '2d-1', '3d+1'],
  ])('ST %i → GdP %s e GeB %s', (st, thrust, swing) => {
    expect(formatDice(thrustDice(st))).toBe(thrust);
    expect(formatDice(swingDice(st))).toBe(swing);
  });

  it('ST abaixo de 1 é tratada como 1', () => {
    expect(formatDice(thrustDice(0))).toBe('1d-6');
    expect(formatDice(swingDice(-3))).toBe('1d-5');
  });
});

describe('tabela de armas do Combate Lite', () => {
  for (const weapon of MELEE_TABLE) {
    it(`${weapon.name} bate com a tabela em ST 7–16`, () => {
      const got = COMBATE_LITE_ST_COLUMNS.map((st) => formatDice(meleeDamage(weapon, st))).join(' ');
      expect(got).toBe(weapon.row);
    });
  }
  for (const bow of BOW_TABLE) {
    it(`${bow.name} bate com a tabela em ST 7–16`, () => {
      const got = COMBATE_LITE_ST_COLUMNS.map((st) => formatDice(bowDamage(bow, st))).join(' ');
      expect(got).toBe(bow.row);
    });
  }
});

describe('teto de ST', () => {
  it('Faca (ST mín. 5) não passa do dano de ST 15', () => {
    expect(formatDice(meleeDamage({ basis: 'thrust', delta: -1, stMin: 5 }, 20))).toBe('1d');
    expect(meleeDamageCapped({ stMin: 5 }, 16)).toBe(true);
    expect(meleeDamageCapped({ stMin: 5 }, 15)).toBe(false);
  });
});

describe('formatDice e addMod', () => {
  it('formata modificadores', () => {
    expect(formatDice({ nd: 2, mod: 0 })).toBe('2d');
    expect(formatDice({ nd: 1, mod: -3 })).toBe('1d-3');
    expect(formatDice({ nd: 1, mod: 3 })).toBe('1d+3');
  });
  it('soma modificador sem mudar o número de dados', () => {
    expect(addMod({ nd: 2, mod: 1 }, -2)).toEqual({ nd: 2, mod: -1 });
  });
});
