import { formatPercent, successChance } from './probability';

describe('successChance', () => {
  it('alvo 10 = 50%', () => {
    expect(successChance(10)).toBeCloseTo(0.5, 5);
  });
  it('alvo 8 = 56/216', () => {
    expect(successChance(8)).toBeCloseTo(56 / 216, 5);
  });
  it('alvo muito baixo ainda passa com 3 ou 4', () => {
    expect(successChance(1)).toBeCloseTo(4 / 216, 5);
  });
  it('alvo muito alto ainda falha com 17 ou 18', () => {
    expect(successChance(20)).toBeCloseTo(212 / 216, 5);
  });
});

test('formatPercent arredonda para inteiro', () => {
  expect(formatPercent(56 / 216)).toBe('26%');
});
