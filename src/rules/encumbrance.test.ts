import { basicLiftKg, encumbranceTable } from './encumbrance';

describe('basicLiftKg', () => {
  it.each([
    [10, 10],
    [11, 12],
    [12, 14],
    [9, 8.1],
    [7, 4.9],
  ])('ST %i → BC %d kg', (st, expected) => {
    expect(basicLiftKg(st)).toBe(expected);
  });
});

test('tabela de carga bate com a planilha (ST 11, Desloc. 5, Esquiva 8)', () => {
  const rows = encumbranceTable(11, 5, 8);
  expect(rows.map((r) => r.maxKg)).toEqual([12, 24, 36, 72, 120]);
  expect(rows.map((r) => r.move)).toEqual([5, 4, 3, 2, 1]);
  expect(rows.map((r) => r.dodge)).toEqual([8, 7, 6, 5, 4]);
  expect(rows.map((r) => r.name)).toEqual(['Nenhuma', 'Leve', 'Média', 'Pesada', 'Muito Pesada']);
});

test('Deslocamento com carga nunca fica abaixo de 1', () => {
  expect(encumbranceTable(10, 2, 8)[4].move).toBe(1);
});
