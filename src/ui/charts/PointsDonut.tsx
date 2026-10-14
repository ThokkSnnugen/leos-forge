import type { PointsBreakdown } from '../../character/sheet-types';
import { arcPath, donutArcs } from './geometry';

type SliceKey = 'race' | 'attributes' | 'secondary' | 'advantages' | 'skills';

const SLICES: { key: SliceKey; label: string; color: string }[] = [
  { key: 'race', label: 'Raça', color: 'var(--chart-1)' },
  { key: 'attributes', label: 'Atributos', color: 'var(--chart-2)' },
  { key: 'secondary', label: 'Secundárias', color: 'var(--chart-3)' },
  { key: 'advantages', label: 'Vantagens', color: 'var(--chart-4)' },
  { key: 'skills', label: 'Perícias', color: 'var(--chart-5)' },
];

/** Para onde foram os pontos; desvantagens e peculiaridades formam o anel externo. */
export function PointsDonut({ points }: { points: PointsBreakdown }) {
  const values = SLICES.map((s) => points[s.key]);
  const arcs = donutArcs(values);
  const negative = points.disadvantages + points.quirks;
  const negativeFraction = Math.min(1, Math.abs(Math.min(0, negative)) / Math.max(1, points.budget));
  const label = `Pontos: ${SLICES.map((s, i) => `${s.label} ${values[i]}`).join(', ')}, desvantagens ${negative}`;
  return (
    <div className="donut">
      <svg viewBox="0 0 120 120" role="img" aria-label={label}>
        {arcs.map((arc, i) =>
          arc.end > arc.start ? <path key={SLICES[i].key} d={arcPath(60, 60, 44, 30, arc.start, arc.end)} fill={SLICES[i].color} /> : null,
        )}
        {negativeFraction > 0 && <path className="donut-negative" d={arcPath(60, 60, 54, 48, 0, negativeFraction)} />}
        <text className="donut-total num" x="60" y="60" textAnchor="middle" dominantBaseline="middle">
          {points.total}
        </text>
      </svg>
      <ul className="legend">
        {SLICES.map((s, i) => (
          <li key={s.key}>
            <span className="swatch" style={{ background: s.color }} />
            {s.label}
            <span className="num">{values[i]}</span>
          </li>
        ))}
        <li>
          <span className="swatch swatch-negative" />
          Desvantagens
          <span className="num">{negative}</span>
        </li>
      </ul>
    </div>
  );
}
