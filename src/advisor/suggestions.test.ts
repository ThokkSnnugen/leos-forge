import { kael } from '../character/__fixtures__/characters';
import { TEST_DATA } from '../character/__fixtures__/races';
import { deriveSheet } from '../character/derive';
import { createCharacter } from '../character/factory';
import { buyDx, buyIq } from './rules/buy-attribute';
import { extremeAttribute } from './rules/extreme-attribute';
import { lowHt } from './rules/low-ht';
import { pointsLeft } from './rules/points-left';
import { profileDetected } from './rules/profile-detected';
import { raceContext } from './rules/race-context';
import { speedVsAttributes } from './rules/speed-vs-attributes';
import { weakDefense } from './rules/weak-defense';
import { weaponDamageCap } from './rules/weapon-damage-cap';
import { contextFor, tipIds } from './test-helpers';

const withSkills = (ids: string[], points: number) => {
  const c = createCharacter();
  c.skills = ids.map((id) => ({ id, points }));
  return c;
};

describe('weaponDamageCap', () => {
  it('avisa quando a ST passa do teto da faca', () => {
    const c = createCharacter();
    c.attributes.ST = 16;
    c.equipment.weaponIds = ['faca'];
    expect(tipIds(weaponDamageCap, c, 'atributos')).toEqual(['teto-dano-faca']);
  });
  it('avisa o teto do arco só acima dele', () => {
    const c = createCharacter();
    c.equipment.weaponIds = ['arco-curto'];
    c.attributes.ST = 9;
    expect(tipIds(weaponDamageCap, c, 'equipamento')).toEqual([]);
    c.attributes.ST = 10;
    expect(tipIds(weaponDamageCap, c, 'equipamento')).toEqual(['teto-dano-arco-curto']);
  });
});

describe('buyDx e buyIq', () => {
  it('sugere DX quando subir as perícias custa mais que 20', () => {
    const c = withSkills(['faca', 'espada-curta', 'furtividade', 'escalar', 'punga', 'cavalgar'], 4);
    expect(tipIds(buyDx, c, 'pericias')).toEqual(['comprar-dx']);
  });
  it('não sugere com poucas perícias', () => {
    expect(tipIds(buyDx, withSkills(['faca'], 4), 'pericias')).toEqual([]);
  });
  it('sugere IQ contando perícias de Vontade e Percepção', () => {
    const c = withSkills(['navegacao', 'arrombamento', 'comerciar', 'lideranca', 'disfarce', 'sobrevivencia'], 4);
    expect(tipIds(buyIq, c, 'atributos')).toEqual(['comprar-iq']);
  });
});

describe('weakDefense', () => {
  it('avisa defesa baixa com orçamento quase gasto', () => {
    const c = createCharacter();
    c.attributes.IQ = 15;
    const tips = weakDefense.evaluate(contextFor(c, 'revisao'));
    expect(tips.map((t) => t.id)).toEqual(['defesa-fraca']);
    expect(tips[0].text).toContain('26%');
  });
  it('fica quieto com pontos sobrando', () => {
    expect(tipIds(weakDefense, createCharacter(), 'revisao')).toEqual([]);
  });
});

describe('speedVsAttributes', () => {
  it('explica o custo de comprar Velocidade', () => {
    const c = createCharacter();
    c.secondaryDeltas.SpeedQuarters = 1;
    expect(tipIds(speedVsAttributes, c, 'secundarias')).toEqual(['velocidade-comprada']);
  });
});

describe('extremeAttribute', () => {
  it('comenta atributos acima de 14 e abaixo de 8', () => {
    const c = createCharacter();
    c.attributes.ST = 15;
    c.attributes.DX = 7;
    expect(tipIds(extremeAttribute, c, 'atributos')).toEqual(['atributo-alto-ST', 'atributo-baixo-DX']);
  });
});

describe('pointsLeft', () => {
  it('lembra dos pontos que sobraram', () => {
    expect(tipIds(pointsLeft, createCharacter(), 'revisao')).toEqual(['pontos-sobrando']);
  });
});

describe('raceContext', () => {
  it('Anão: duas dicas na etapa Raça, sem aviso de provisório', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    expect(tipIds(raceContext, c, 'raca')).toEqual(['raca-anao-0', 'raca-anao-1']);
  });
  it('raça provisória ganha aviso para confirmar com o mestre', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    const tips = raceContext.evaluate({ character: c, sheet: deriveSheet(c, TEST_DATA), step: 'raca', data: TEST_DATA });
    expect(tips.map((t) => t.id)).toEqual(['raca-provisoria', 'raca-anao-0', 'raca-anao-1']);
  });
  it('Humano: uma dica na etapa Atributos', () => {
    expect(tipIds(raceContext, createCharacter(), 'atributos')).toEqual(['raca-humano-0']);
  });
});

describe('profileDetected', () => {
  it('detecta o guerreiro', () => {
    const c = kael();
    c.skills.push({ id: 'escudo', points: 2 });
    const tips = profileDetected.evaluate(contextFor(c, 'pericias'));
    expect(tips[0].text).toContain('guerreiro de linha de frente');
  });
  it('empate vira versátil', () => {
    const c = createCharacter();
    c.skills = [
      { id: 'furtividade', points: 4 },
      { id: 'diplomacia', points: 4 },
    ];
    expect(profileDetected.evaluate(contextFor(c, 'pericias'))[0].text).toContain('versátil');
  });
  it('fica quieto com poucas perícias', () => {
    expect(tipIds(profileDetected, withSkills(['faca'], 4), 'pericias')).toEqual([]);
  });
});

describe('lowHt', () => {
  it('avisa HT 9 ou menos', () => {
    const c = createCharacter();
    c.attributes.HT = 9;
    expect(tipIds(lowHt, c, 'atributos')).toEqual(['ht-baixo']);
    c.attributes.HT = 10;
    expect(tipIds(lowHt, c, 'atributos')).toEqual([]);
  });
});
