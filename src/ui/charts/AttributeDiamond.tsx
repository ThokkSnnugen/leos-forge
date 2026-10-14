import type { AttrKey } from '../../rules/types';
import { polarPoint, radarPolygon, toPath } from './geometry';

const AXES: AttrKey[] = ['ST', 'DX', 'HT', 'IQ'];
const SIZE = 240;
const C = SIZE / 2;
const R = 80;
const MIN = 6;
const MAX = 18;
const RINGS = [8, 10, 12, 14, 16, 18];

interface Props {
  values: Record<AttrKey, number>;
  ghost?: Record<AttrKey, number> | null;
}

/** Radar de 4 eixos: todos em 10 formam um losango regular. */
export function AttributeDiamond({ values, ghost }: Props) {
  const shape = (v: Record<AttrKey, number>) => toPath(radarPolygon(AXES.map((k) => v[k]), MIN, MAX, C, C, R));
  const label = `Atributos: ${AXES.map((k) => `${k} ${values[k]}`).join(', ')}`;
  return (
    <svg className="chart" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label}>
      {RINGS.map((ring) => (
        <path
          key={ring}
          className={ring === 10 ? 'chart-ring chart-ring-base' : 'chart-ring'}
          d={toPath(radarPolygon(AXES.map(() => ring), MIN, MAX, C, C, R))}
        />
      ))}
      {AXES.map((k, i) => {
        const p = polarPoint(C, C, R, i, AXES.length);
        return <line key={k} className="chart-axis" x1={C} y1={C} x2={p.x} y2={p.y} />;
      })}
      {ghost && <path className="chart-ghost" d={shape(ghost)} />}
      <path className="chart-shape" d={shape(values)} />
      {AXES.map((k, i) => {
        const p = polarPoint(C, C, R + 22, i, AXES.length);
        return (
          <text key={k} className="chart-label" x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle">
            {k} {values[k]}
          </text>
        );
      })}
    </svg>
  );
}
