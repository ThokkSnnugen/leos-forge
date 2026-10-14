import { arcPath, donutArcs, normalize, polarPoint, radarPolygon, toPath } from './geometry';

describe('polarPoint', () => {
  it('índice 0 fica no topo', () => {
    const p = polarPoint(100, 100, 50, 0, 4);
    expect(p.x).toBeCloseTo(100);
    expect(p.y).toBeCloseTo(50);
  });
  it('quatro eixos formam um losango', () => {
    const pts = [0, 1, 2, 3].map((i) => polarPoint(100, 100, 50, i, 4));
    expect(pts.map((p) => [Math.round(p.x), Math.round(p.y)])).toEqual([
      [100, 50],
      [150, 100],
      [100, 150],
      [50, 100],
    ]);
  });
});

describe('normalize', () => {
  it('limita entre 0 e 1', () => {
    expect(normalize(10, 6, 18)).toBeCloseTo(1 / 3);
    expect(normalize(30, 6, 18)).toBe(1);
    expect(normalize(1, 6, 18)).toBe(0);
    expect(normalize(5, 5, 5)).toBe(0);
  });
});

test('radarPolygon com valores iguais é regular', () => {
  const pts = radarPolygon([12, 12, 12, 12], 6, 18, 0, 0, 60);
  const radii = pts.map((p) => Math.hypot(p.x, p.y));
  for (const r of radii) expect(r).toBeCloseTo(30);
});

test('toPath fecha o polígono', () => {
  expect(toPath([{ x: 0, y: 0 }, { x: 1, y: 2 }])).toBe('M0.00,0.00 L1.00,2.00 Z');
});

describe('donutArcs', () => {
  it('divide proporcionalmente e ignora negativos', () => {
    expect(donutArcs([10, -5, 30])).toEqual([
      { start: 0, end: 0.25 },
      { start: 0.25, end: 0.25 },
      { start: 0.25, end: 1 },
    ]);
  });
  it('tudo zero não divide por zero', () => {
    expect(donutArcs([0, 0])).toEqual([
      { start: 0, end: 0 },
      { start: 0, end: 0 },
    ]);
  });
});

test('arcPath gera um setor fechado mesmo para o círculo inteiro', () => {
  const d = arcPath(60, 60, 44, 30, 0, 1);
  expect(d.startsWith('M')).toBe(true);
  expect(d.endsWith('Z')).toBe(true);
  expect(d).not.toContain('NaN');
});
