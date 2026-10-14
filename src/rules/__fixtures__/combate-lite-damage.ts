/** Colunas de ST das tabelas do guia Combate Lite. */
export const COMBATE_LITE_ST_COLUMNS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16] as const;

export interface MeleeFixture {
  name: string;
  basis: 'thrust' | 'swing';
  delta: number;
  stMin: number;
  row: string;
}

const ESPADA_LARGA = '1d-1 1d-1 1d 1d+1 1d+2 1d+3 2d 2d+1 2d+2 2d+3';
const ESPADA_LONGA = '1d 1d 1d+1 1d+2 1d+3 1d+4 2d+1 2d+2 2d+3 2d+4';
const MONTANTE = '1d+1 1d+1 1d+2 1d+3 1d+4 1d+5 2d+2 2d+3 2d+4 2d+5';
const ESPADA_CURTA = '1d-2 1d-2 1d-1 1d-1 1d 1d 1d+1 1d+1 1d+2 1d+2';
const BORDAO = '1d 1d 1d+1 1d+1 1d+2 1d+2 1d+3 1d+3 1d+4 1d+4';

export const MELEE_TABLE: MeleeFixture[] = [
  { name: 'Adaga', basis: 'thrust', delta: -2, stMin: 6, row: '1d-5 1d-5 1d-4 1d-4 1d-3 1d-3 1d-2 1d-2 1d-1 1d-1' },
  { name: 'Faca', basis: 'thrust', delta: -1, stMin: 5, row: '1d-4 1d-4 1d-3 1d-3 1d-2 1d-2 1d-1 1d-1 1d 1d' },
  { name: 'Espada Curta', basis: 'thrust', delta: 1, stMin: 8, row: ESPADA_CURTA },
  { name: 'Florete', basis: 'thrust', delta: 1, stMin: 8, row: ESPADA_CURTA },
  { name: 'Sabre', basis: 'swing', delta: 1, stMin: 10, row: ESPADA_LARGA },
  { name: 'Espada Larga', basis: 'swing', delta: 1, stMin: 9, row: ESPADA_LARGA },
  { name: 'Espada Longa', basis: 'swing', delta: 2, stMin: 10, row: ESPADA_LONGA },
  { name: 'Montante', basis: 'swing', delta: 3, stMin: 12, row: MONTANTE },
  { name: 'Machado', basis: 'swing', delta: 1, stMin: 7, row: ESPADA_LARGA },
  { name: 'Machado de Batalha', basis: 'swing', delta: 2, stMin: 10, row: ESPADA_LONGA },
  { name: 'Maça', basis: 'swing', delta: 2, stMin: 10, row: ESPADA_LONGA },
  { name: 'Martelo de Guerra', basis: 'swing', delta: 3, stMin: 12, row: MONTANTE },
  { name: 'Mangual', basis: 'swing', delta: 3, stMin: 8, row: MONTANTE },
  { name: 'Lança', basis: 'thrust', delta: 2, stMin: 7, row: '1d-1 1d-1 1d 1d 1d+1 1d+1 1d+2 1d+2 1d+3 1d+3' },
  { name: 'Bordão', basis: 'thrust', delta: 3, stMin: 7, row: BORDAO },
  { name: 'Alabarda', basis: 'swing', delta: 3, stMin: 11, row: MONTANTE },
  { name: 'Pique', basis: 'thrust', delta: 3, stMin: 11, row: BORDAO },
];

export interface BowFixture {
  name: string;
  delta: number;
  stCap: number;
  row: string;
}

export const BOW_TABLE: BowFixture[] = [
  { name: 'Arco Curto', delta: -1, stCap: 9, row: '1d-4 1d-4 1d-3 1d-3 1d-3 1d-3 1d-3 1d-3 1d-3 1d-3' },
  { name: 'Arco Composto', delta: 1, stCap: 10, row: '1d-2 1d-2 1d-1 1d-1 1d-1 1d-1 1d-1 1d-1 1d-1 1d-1' },
  { name: 'Arco Longo', delta: 2, stCap: 12, row: '1d-1 1d-1 1d 1d 1d+1 1d+1 1d+1 1d+1 1d+1 1d+1' },
];
