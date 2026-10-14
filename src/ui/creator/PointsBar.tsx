import type { PointsBreakdown } from '../../character/sheet-types';

export function PointsBar({ points, preview }: { points: PointsBreakdown; preview: PointsBreakdown | null }) {
  const percent = Math.min(100, Math.max(0, (points.total / Math.max(1, points.budget)) * 100));
  const status = points.remaining < 0 ? 'bad' : points.remaining === 0 ? 'good' : 'ok';
  const delta = preview ? preview.remaining - points.remaining : 0;
  return (
    <section className={`panel points-bar is-${status}`} aria-label="Pontos">
      <div className="points-numbers">
        <div>
          <span className="num big">{points.remaining}</span>
          <span className="label">restantes</span>
        </div>
        <div>
          <span className="num">{points.total}</span>
          <span className="label">gastos de {points.budget}</span>
        </div>
        <div>
          <span className={`num${points.disadvantages < points.disadvantageLimit ? ' bad' : ''}`}>{points.disadvantages}</span>
          <span className="label">desvantagens (limite {points.disadvantageLimit})</span>
        </div>
      </div>
      <div className="meter" aria-hidden="true">
        <div className="meter-fill" style={{ width: `${percent}%` }} />
      </div>
      {preview && delta !== 0 && (
        <p className="preview-note num">
          Prévia: {delta > 0 ? `+${delta}` : delta} → sobrariam {preview.remaining}
        </p>
      )}
    </section>
  );
}
