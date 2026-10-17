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
    summary: 'Baixos, largos e teimosos. A raça não custa pontos nem dá bônus: o anão é o que você comprar para ele.',
    attrMods: {},
    secondaryMods: {},
    traitIds: [],
    tips: [
      'Ser anão não custa pontos nem dá bônus nesta mesa: muda o visual do boneco (mais largo, com barba), e a estatura vem da altura que você informar em Aparência.',
      'Quer um anão clássico? Em Vantagens e Desvantagens aparecem traços típicos (Robustez, Resistência a Veneno, Teimosia). Pegue só os que combinarem com você.',
    ],
    provisional: false,
    source: 'mesa',
  },
];
