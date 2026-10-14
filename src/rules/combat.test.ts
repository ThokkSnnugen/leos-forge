import { criticalHitMax, stShortfall } from './combat';

test('falta de ST nunca é negativa', () => {
  expect(stShortfall(10, 12)).toBe(2);
  expect(stShortfall(12, 10)).toBe(0);
});

test.each([
  [14, 4],
  [15, 5],
  [16, 6],
  [20, 6],
])('com NH %i, golpe fulminante vai de 3 a %i', (skill, max) => {
  expect(criticalHitMax(skill)).toBe(max);
});
