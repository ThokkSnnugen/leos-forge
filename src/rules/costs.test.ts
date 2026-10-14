import { attributeCost, secondaryCost } from './costs';

describe('attributeCost', () => {
  it.each([
    ['ST', 12, 20],
    ['DX', 13, 60],
    ['IQ', 9, -20],
    ['HT', 10, 0],
  ] as const)('%s %i custa %i', (attr, value, expected) => {
    expect(attributeCost(attr, value)).toBe(expected);
  });
});

describe('secondaryCost', () => {
  it.each([
    ['HP', 2, 4],
    ['SpeedQuarters', 1, 5],
    ['Move', -1, -5],
    ['FP', 3, 9],
    ['Will', 1, 5],
    ['Per', 2, 10],
  ] as const)('%s %i custa %i', (key, delta, expected) => {
    expect(secondaryCost(key, delta)).toBe(expected);
  });
});
