import type { RaceDef } from './types';

export const RACES: RaceDef[] = [
  {
    id: 'humano',
    name: 'Humano',
    summary: 'Versáteis e adaptáveis. Sem bônus nem penalidades: todos os pontos ficam livres para você.',
    attrMods: {},
    secondaryMods: {},
    traitIds: [],
    tips: [
      'Humano não tem custo racial: os 100 pontos vão inteiros para atributos, vantagens e perícias.',
      'Sem pontos fortes prontos, defina um foco cedo (combate, furtividade ou social) e invista nele.',
    ],
    provisional: false,
    source: 'basico',
  },
  {
    id: 'anao',
    name: 'Anão',
    summary: 'Baixos, robustos e teimosos. Aguentam mais pancada e veneno, mas andam mais devagar.',
    attrMods: { HT: 1 },
    secondaryMods: { Move: -1 },
    traitIds: ['robustez-1', 'resistencia-veneno', 'teimosia'],
    tips: [
      'O HT +1 já vem da raça: você começa mais resistente e com mais PF.',
      'Robustez soma RD 1 a qualquer armadura e combina com machados e maças de dano alto.',
      'Deslocamento −1: prefira escudo e armadura a depender de mobilidade.',
    ],
    provisional: true,
    source: 'provisorio',
  },
];
