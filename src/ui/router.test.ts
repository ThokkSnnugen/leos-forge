import { parseHash, toHash, type Route } from './router';

const cases: [string, Route][] = [
  ['', { name: 'home' }],
  ['#/', { name: 'home' }],
  ['#/qualquer-coisa', { name: 'home' }],
  ['#/criar/abc/pericias', { name: 'criador', id: 'abc', step: 'pericias' }],
  ['#/criar/abc', { name: 'criador', id: 'abc', step: 'identidade' }],
  ['#/criar/abc/magia', { name: 'criador', id: 'abc', step: 'identidade' }],
  ['#/ficha/abc', { name: 'ficha', id: 'abc' }],
  ['#/creditos', { name: 'creditos' }],
];

describe('parseHash', () => {
  it.each(cases)('"%s"', (hash, route) => {
    expect(parseHash(hash)).toEqual(route);
  });
});

test('toHash e parseHash são inversos', () => {
  const routes: Route[] = [
    { name: 'home' },
    { name: 'criador', id: 'a b', step: 'revisao' },
    { name: 'ficha', id: 'x/y' },
    { name: 'creditos' },
  ];
  for (const route of routes) expect(parseHash(toHash(route))).toEqual(route);
});
