import { formatCost, formatDecimal, normalizeText, numberOrNull } from './format';

test('formatCost mostra sinal de mais', () => {
  expect(formatCost(15)).toBe('+15');
  expect(formatCost(-10)).toBe('-10');
  expect(formatCost(0)).toBe('0');
});

test('formatDecimal usa vírgula', () => {
  expect(formatDecimal(6.25)).toBe('6,25');
  expect(formatDecimal(1.8, 1)).toBe('1,8');
});

test('normalizeText ignora acentos e caixa', () => {
  expect(normalizeText('  Perícia ÁGIL ')).toBe('pericia agil');
});

describe('numberOrNull', () => {
  it.each([
    ['', null],
    ['   ', null],
    ['180', 180],
    ['1,5', 1.5],
    ['abc', null],
  ])('"%s" → %s', (input, expected) => {
    expect(numberOrNull(input)).toBe(expected);
  });
});
