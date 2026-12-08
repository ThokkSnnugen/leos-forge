import { GAME_DATA, findById } from '../data';
import type { RaceId } from '../data/types';
import { deriveTraits } from './derive-traits';
import { TEST_DATA, TEST_RACE } from './__fixtures__/races';
import { createCharacter } from './factory';

const race = (id: RaceId) => findById(GAME_DATA.races, id)!;

describe('deriveTraits', () => {
  it('traços de uma raça com modificadores vêm marcados como da raça', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    const r = deriveTraits(c, TEST_RACE, TEST_DATA);
    expect(r.advantages.map((t) => [t.id, t.fromRace])).toEqual([
      ['robustez-1', true],
      ['resistencia-veneno', true],
    ]);
    expect(r.disadvantages.map((t) => [t.id, t.fromRace])).toEqual([['teimosia', true]]);
    expect(r.naturalDr).toBe(1);
  });

  it('traço racial escolhido de novo não conta duas vezes', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    c.disadvantages = [{ id: 'teimosia' }];
    const r = deriveTraits(c, TEST_RACE, TEST_DATA);
    expect(r.disadvantages).toHaveLength(1);
    expect(r.issues.map((i) => i.code)).toEqual(['traco-racial-repetido']);
  });

  it('Reflexos em Combate dá +1 nas defesas', () => {
    const c = createCharacter();
    c.advantages = [{ id: 'reflexos-combate' }];
    expect(deriveTraits(c, race('humano'), GAME_DATA).defenseBonus).toBe(1);
  });

  it('corrige o sinal dos traços personalizados', () => {
    const c = createCharacter();
    c.customAdvantages = [{ id: 'a', name: 'Visão Aguçada', cost: -5 }];
    c.customDisadvantages = [{ id: 'b', name: 'Fobia de Aranhas', cost: 5 }];
    const r = deriveTraits(c, race('humano'), GAME_DATA);
    expect(r.advantages).toEqual([{ id: 'a', name: 'Visão Aguçada', cost: 5, fromRace: false, custom: true }]);
    expect(r.disadvantages).toEqual([{ id: 'b', name: 'Fobia de Aranhas', cost: -5, fromRace: false, custom: true }]);
  });

  it('dois níveis de Aparência na mesma ficha viram erro', () => {
    const c = createCharacter();
    c.disadvantages = [{ id: 'aparencia-feio' }, { id: 'aparencia-monstruoso' }];
    const r = deriveTraits(c, race('humano'), GAME_DATA);
    expect(r.issues).toContainEqual({
      code: 'grupo-exclusivo',
      severity: 'erro',
      message: 'Escolha só um nível de Aparência: Aparência (Feio), Aparência (Monstruoso).',
    });
  });

  it('um nível de Aparência só não gera problema', () => {
    const c = createCharacter();
    c.disadvantages = [{ id: 'aparencia-monstruoso' }, { id: 'habito-detestavel' }];
    const r = deriveTraits(c, race('humano'), GAME_DATA);
    expect(r.issues).toEqual([]);
    expect(r.disadvantages.map((t) => t.cost)).toEqual([-20, -5]);
  });

  it('id que não existe vira problema e é ignorado', () => {
    const c = createCharacter();
    c.advantages = [{ id: 'nao-existe' }];
    const r = deriveTraits(c, race('humano'), GAME_DATA);
    expect(r.advantages).toEqual([]);
    expect(r.issues[0]).toMatchObject({ code: 'ref-traco', severity: 'aviso' });
  });
});
