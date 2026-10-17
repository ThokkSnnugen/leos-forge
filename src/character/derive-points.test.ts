import { GAME_DATA, findById } from '../data';
import type { RaceId } from '../data/types';
import { derivePoints, raceCost } from './derive-points';
import { deriveTraits } from './derive-traits';
import { TEST_DATA, TEST_RACE } from './__fixtures__/races';
import { createCharacter } from './factory';
import type { Character } from './types';

const race = (id: RaceId) => findById(GAME_DATA.races, id)!;

function points(c: Character) {
  const r = race(c.raceId);
  return derivePoints(c, r, deriveTraits(c, r, GAME_DATA), GAME_DATA);
}

describe('raceCost', () => {
  it('Humano e Anão custam 0', () => {
    expect(raceCost(race('humano'), GAME_DATA)).toBe(0);
    expect(raceCost(race('anao'), GAME_DATA)).toBe(0);
  });

  it('soma atributos, secundárias e traços de uma raça com modificadores', () => {
    expect(raceCost(TEST_RACE, GAME_DATA)).toBe(15);
  });
});

describe('derivePoints', () => {
  it('Kael gasta 94 de 100', () => {
    const c = createCharacter();
    c.attributes = { ST: 12, DX: 13, IQ: 10, HT: 11 };
    c.skills = [{ id: 'lamina-larga', points: 4 }];
    expect(points(c)).toMatchObject({ race: 0, attributes: 90, skills: 4, total: 94, budget: 100, remaining: 6 });
  });

  it('XP aumenta o orçamento', () => {
    const c = createCharacter();
    c.xp = [{ id: 'x', date: '2026-10-14', points: 10, reason: 'sessão 1' }];
    expect(points(c).budget).toBe(110);
  });

  it('peculiaridades valem −1 cada', () => {
    const c = createCharacter();
    c.quirks = ['assobia', 'não come peixe'];
    expect(points(c)).toMatchObject({ quirks: -2, total: -2 });
  });

  it('desvantagens raciais ficam no custo da raça, fora do limite', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    c.disadvantages = [{ id: 'ganancia' }];
    const result = derivePoints(c, TEST_RACE, deriveTraits(c, TEST_RACE, TEST_DATA), TEST_DATA);
    expect(result).toMatchObject({ race: 15, disadvantages: -15, total: 0 });
  });

  it('perícia que sumiu dos dados não custa pontos (revisão final)', () => {
    const c = createCharacter();
    c.skills = [
      { id: 'pericia-que-sumiu', points: 8 },
      { id: 'faca', points: 1 },
    ];
    expect(points(c).skills).toBe(1);
  });

  it('secundárias compradas', () => {
    const c = createCharacter();
    c.secondaryDeltas.HP = 2;
    c.secondaryDeltas.SpeedQuarters = 1;
    expect(points(c).secondary).toBe(9);
  });
});
