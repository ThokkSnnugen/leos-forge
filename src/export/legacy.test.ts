import { deriveSheet } from '../character/derive';
import { createCharacter } from '../character/factory';
import { characterSchema } from '../character/schema';
import { convertLegacyGerador, isLegacyGerador, type LegacyState } from './legacy';

const legacyKael: LegacyState = {
  name: 'Kael',
  role: 'Mercenário',
  player: 'Ana',
  budget: 100,
  attrs: { ST: 12, DX: 13, IQ: 10, HT: 11 },
  sec: { HP: 0, Will: 0, Per: 0, FP: 0, Speed: 1, Move: 0 },
  adv: { 'Reflexos em Combate': true, Sorte: false, 'Coisa Inexistente': true },
  disadv: { Teimosia: true },
  advCustom: [{ name: 'Visão Aguçada', cost: 5 }],
  disCustom: [{ name: 'Fobia de Aranhas', cost: -5 }],
  skills: { laminalarga: 4, escudo: 1, c_rastrear123: 2, faca: 0 },
  skillsCustom: [{ key: 'rastrear123', name: 'Rastrear', attr: 'Per', diff: 'A' }],
  eq: { weapon: 'Espada Larga', armor: 'Couro', shield: 'Escudo médio', parryAdj: null },
};

describe('isLegacyGerador', () => {
  it('reconhece o formato do gerador antigo', () => {
    expect(isLegacyGerador(legacyKael)).toBe(true);
    expect(isLegacyGerador(createCharacter())).toBe(false);
    expect(isLegacyGerador(null)).toBe(false);
  });
});

describe('convertLegacyGerador', () => {
  const c = convertLegacyGerador(legacyKael);

  it('converte identidade, atributos e secundárias', () => {
    expect(c.identity).toMatchObject({ name: 'Kael', concept: 'Mercenário', player: 'Ana' });
    expect(c.attributes).toEqual({ ST: 12, DX: 13, IQ: 10, HT: 11 });
    expect(c.secondaryDeltas).toEqual({ HP: 0, Will: 0, Per: 0, FP: 0, SpeedQuarters: 1, Move: 0 });
  });

  it('converte vantagens e desvantagens pelo nome', () => {
    expect(c.advantages).toEqual([{ id: 'reflexos-combate' }]);
    expect(c.disadvantages).toEqual([{ id: 'teimosia' }]);
  });

  it('nome desconhecido vira personalizado para conferir', () => {
    expect(c.customAdvantages.map((t) => [t.name, t.cost])).toEqual([
      ['Coisa Inexistente (verificar custo)', 0],
      ['Visão Aguçada', 5],
    ]);
    expect(c.customDisadvantages.map((t) => [t.name, t.cost])).toEqual([['Fobia de Aranhas', -5]]);
  });

  it('converte perícias, inclusive personalizadas, e ignora 0 pontos', () => {
    expect(c.customSkills).toHaveLength(1);
    expect(c.customSkills[0]).toMatchObject({ name: 'Rastrear', attr: 'Per', diff: 'M' });
    expect(c.skills).toEqual([
      { id: 'lamina-larga', points: 4 },
      { id: 'escudo', points: 1 },
      { id: c.customSkills[0].id, points: 2 },
    ]);
  });

  it('converte o equipamento pelo nome', () => {
    expect(c.equipment).toEqual({ weaponIds: ['espada-larga'], armorId: 'couro', shieldId: 'escudo-medio', parryOverrides: {} });
  });

  it('resultado passa no schema e gera ficha', () => {
    expect(characterSchema.safeParse(c).success).toBe(true);
    expect(deriveSheet(c).attacks[0].level).toBe(14);
  });
});
