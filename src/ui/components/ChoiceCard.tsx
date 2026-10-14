import type { ReactNode } from 'react';
import { formatCost } from '../format';

interface ChoiceCardProps {
  title: string;
  cost: number | null;
  selected?: boolean;
  disabled?: boolean;
  badge?: string | null;
  summary?: string;
  why?: string;
  caution?: string;
  children?: ReactNode;
  onPreviewStart?: () => void;
  onPreviewEnd?: () => void;
}

export function ChoiceCard({
  title,
  cost,
  selected = false,
  disabled = false,
  badge,
  summary,
  why,
  caution,
  children,
  onPreviewStart,
  onPreviewEnd,
}: ChoiceCardProps) {
  const classes = ['choice-card', selected ? 'is-selected' : '', disabled ? 'is-disabled' : ''].filter(Boolean).join(' ');
  return (
    <article className={classes} aria-label={title} onMouseEnter={onPreviewStart} onMouseLeave={onPreviewEnd}>
      <header className="choice-card-head">
        <h3>{title}</h3>
        {cost !== null && <span className={`cost-badge num ${cost < 0 ? 'neg' : 'pos'}`}>{formatCost(cost)}</span>}
      </header>
      {badge && <span className="source-badge">{badge}</span>}
      {summary && <p className="choice-summary">{summary}</p>}
      {(why || caution) && (
        <dl className="choice-notes">
          {why && (
            <>
              <dt>Por que pegar</dt>
              <dd>{why}</dd>
            </>
          )}
          {caution && (
            <>
              <dt>Cuidado</dt>
              <dd>{caution}</dd>
            </>
          )}
        </dl>
      )}
      {children && <div className="choice-actions">{children}</div>}
    </article>
  );
}
