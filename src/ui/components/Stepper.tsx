import type { ReactNode } from 'react';

interface StepperProps {
  label: string;
  value: ReactNode;
  onDecrement: () => void;
  onIncrement: () => void;
  canDecrement?: boolean;
  canIncrement?: boolean;
  onPreviewIncrement?: () => void;
  onPreviewEnd?: () => void;
}

export function Stepper({
  label,
  value,
  onDecrement,
  onIncrement,
  canDecrement = true,
  canIncrement = true,
  onPreviewIncrement,
  onPreviewEnd,
}: StepperProps) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" className="stepper-btn" aria-label={`Diminuir ${label}`} disabled={!canDecrement} onClick={onDecrement}>
        −
      </button>
      <span className="stepper-value num">{value}</span>
      <button
        type="button"
        className="stepper-btn"
        aria-label={`Aumentar ${label}`}
        disabled={!canIncrement}
        onClick={onIncrement}
        onMouseEnter={onPreviewIncrement}
        onMouseLeave={onPreviewEnd}
        onFocus={onPreviewIncrement}
        onBlur={onPreviewEnd}
      >
        +
      </button>
    </div>
  );
}
