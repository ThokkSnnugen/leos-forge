import { GAME_DATA } from '../../data';
import type { GameData, RaceDef } from '../../data/types';

/**
 * Raça só para testes, com modificadores. As raças reais (Humano e Anão) não custam pontos
 * nem dão bônus; esta cobre as regras de raça que continuam no motor.
 */
export const TEST_RACE: RaceDef = {
  id: 'anao',
  name: 'Raça de teste',
  summary: 'Raça com modificadores, só para testes.',
  attrMods: { HT: 1 },
  secondaryMods: { Move: -1 },
  traitIds: ['robustez-1', 'resistencia-veneno', 'teimosia'],
  tips: ['Primeira dica da raça de teste.', 'Segunda dica da raça de teste.'],
  provisional: true,
  source: 'provisorio',
};

/** Dados do jogo com a raça de teste no lugar do Anão (mesmo id). */
export const TEST_DATA: GameData = {
  ...GAME_DATA,
  races: GAME_DATA.races.map((race) => (race.id === TEST_RACE.id ? TEST_RACE : race)),
};
