import { draven, kael } from '../character/__fixtures__/characters';
import { createCharacter } from '../character/factory';
import { getTips } from './index';
import { disadvantageLimit } from './rules/disadvantage-limit';
import { overBudget } from './rules/over-budget';
import { sheetIssues } from './rules/sheet-issues';
import { shieldWithoutSkill } from './rules/shield-without-skill';
import { stBelowWeapon } from './rules/st-below-weapon';
import { twoHandedWithShield } from './rules/two-handed-with-shield';
import { weaponWithoutSkill } from './rules/weapon-without-skill';
import { contextFor, tipIds } from './test-helpers';

describe('overBudget', () => {
  it('dispara quando passa do orçamento', () => {
    expect(tipIds(overBudget, draven(), 'atributos')).toEqual(['orcamento-estourado']);
  });
  it('fica quieto dentro do orçamento', () => {
    expect(tipIds(overBudget, kael(), 'atributos')).toEqual([]);
  });
});

describe('disadvantageLimit', () => {
  it('dispara abaixo de −40', () => {
    const c = createCharacter();
    c.disadvantages = ['ganancia', 'mau-humor', 'sede-sangue', 'covardia'].map((id) => ({ id }));
    expect(tipIds(disadvantageLimit, c, 'desvantagens')).toEqual(['limite-desvantagens']);
  });
  it('peculiaridades não contam no limite', () => {
    const c = createCharacter();
    c.disadvantages = ['ganancia', 'mau-humor', 'sede-sangue'].map((id) => ({ id }));
    c.quirks = ['a', 'b', 'c', 'd', 'e'];
    expect(tipIds(disadvantageLimit, c, 'desvantagens')).toEqual([]);
  });
});

describe('sheetIssues', () => {
  it('mostra referência quebrada', () => {
    const c = kael();
    c.equipment.weaponIds.push('arma-que-sumiu');
    const tips = sheetIssues.evaluate(contextFor(c, 'equipamento'));
    expect(tips).toHaveLength(1);
    expect(tips[0].text).toContain('arma-que-sumiu');
  });
  it('referência quebrada aparece só na Revisão, não pinta todas as etapas (revisão final)', () => {
    const c = kael();
    c.equipment.weaponIds.push('arma-que-sumiu');
    expect(getTips(contextFor(c, 'atributos')).map((t) => t.id)).not.toContain('problema-ref-arma-0');
    expect(getTips(contextFor(c, 'revisao')).map((t) => t.id)).toContain('problema-ref-arma-0');
  });

  it('não repete o alerta de orçamento', () => {
    expect(tipIds(sheetIssues, draven(), 'revisao')).toEqual([]);
  });
});

describe('stBelowWeapon', () => {
  it('avisa a penalidade de ST', () => {
    const c = kael();
    c.attributes.ST = 10;
    c.equipment.weaponIds = ['montante'];
    expect(tipIds(stBelowWeapon, c, 'equipamento')).toEqual(['st-baixa-montante']);
  });
});

describe('weaponWithoutSkill', () => {
  it('avisa arma sem perícia', () => {
    const c = createCharacter();
    c.equipment.weaponIds = ['espada-larga'];
    expect(tipIds(weaponWithoutSkill, c, 'equipamento')).toEqual(['sem-pericia-espada-larga']);
  });
  it('fica quieto com a perícia', () => {
    expect(tipIds(weaponWithoutSkill, kael(), 'equipamento')).toEqual([]);
  });
});

describe('shieldWithoutSkill', () => {
  it('avisa escudo sem perícia e some com 1 ponto em Escudo', () => {
    const c = kael();
    c.equipment.shieldId = 'escudo-medio';
    expect(tipIds(shieldWithoutSkill, c, 'equipamento')).toEqual(['escudo-sem-pericia']);
    c.skills.push({ id: 'escudo', points: 1 });
    expect(tipIds(shieldWithoutSkill, c, 'equipamento')).toEqual([]);
  });
});

describe('twoHandedWithShield', () => {
  it('avisa arma de duas mãos com escudo', () => {
    const c = createCharacter();
    c.equipment.weaponIds = ['espada-longa'];
    c.equipment.shieldId = 'escudo-medio';
    expect(tipIds(twoHandedWithShield, c, 'equipamento')).toEqual(['duas-maos-escudo-espada-longa']);
  });
});

describe('getTips', () => {
  it('alertas primeiro e no máximo 3', () => {
    const c = draven();
    c.equipment.weaponIds.push('espada-larga', 'montante');
    c.equipment.shieldId = 'escudo-medio';
    const tips = getTips(contextFor(c, 'equipamento'));
    expect(tips).toHaveLength(3);
    expect(tips[0].id).toBe('orcamento-estourado');
    expect(tips.every((t) => t.kind === 'alerta')).toBe(true);
  });

  it('respeita as etapas de cada regra', () => {
    const c = createCharacter();
    c.equipment.weaponIds = ['espada-larga'];
    expect(getTips(contextFor(c, 'identidade')).map((t) => t.id)).not.toContain('sem-pericia-espada-larga');
    expect(getTips(contextFor(c, 'pericias')).map((t) => t.id)).toContain('sem-pericia-espada-larga');
  });
});
