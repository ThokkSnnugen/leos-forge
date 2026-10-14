export interface Point {
  x: number;
  y: number;
}

/** Ponto no eixo `index` de `count` eixos, começando no topo e girando no sentido horário. */
export function polarPoint(cx: number, cy: number, radius: number, index: number, count: number): Point {
  const angle = -Math.PI / 2 + (2 * Math.PI * index) / count;
  return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
}

export function normalize(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}

export function radarPolygon(values: number[], min: number, max: number, cx: number, cy: number, radius: number): Point[] {
  return values.map((v, i) => polarPoint(cx, cy, radius * normalize(v, min, max), i, values.length));
}

export function toPath(points: Point[]): string {
  return `${points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')} Z`;
}

export interface Arc {
  start: number;
  end: number;
}

/** Frações acumuladas (0 a 1) de cada valor positivo. */
export function donutArcs(values: number[]): Arc[] {
  const positive = values.map((v) => Math.max(0, v));
  const total = positive.reduce((sum, v) => sum + v, 0);
  let cursor = 0;
  return positive.map((v) => {
    const start = cursor;
    cursor += total === 0 ? 0 : v / total;
    return { start, end: cursor };
  });
}

/** Setor de anel entre as frações `start` e `end`. */
export function arcPath(cx: number, cy: number, outer: number, inner: number, start: number, end: number): string {
  const span = Math.min(end - start, 0.9999);
  const a0 = -Math.PI / 2 + 2 * Math.PI * start;
  const a1 = a0 + 2 * Math.PI * span;
  const large = span > 0.5 ? 1 : 0;
  const at = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  return `M${at(outer, a0)} A${outer},${outer} 0 ${large} 1 ${at(outer, a1)} L${at(inner, a1)} A${inner},${inner} 0 ${large} 0 ${at(inner, a0)} Z`;
}
