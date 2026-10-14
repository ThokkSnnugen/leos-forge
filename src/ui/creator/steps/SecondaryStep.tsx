import type { Sheet } from '../../../character/sheet-types';
import { secondaryCost, type SecondaryKey } from '../../../rules/costs';
import { usePreview } from '../../../store/preview';
import { Stepper } from '../../components/Stepper';
import { formatCost, formatDecimal } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

interface Row {
  key: SecondaryKey;
  label: string;
  base: string;
  value: (s: Sheet) => string;
  canDecrement: (s: Sheet) => boolean;
}

const ROWS: Row[] = [
  { key: 'HP', label: 'Pontos de Vida (PV)', base: 'padrão = ST · 2 pts cada', value: (s) => String(s.secondary.HP), canDecrement: (s) => s.secondary.HP > 1 },
  { key: 'Will', label: 'Vontade', base: 'padrão = IQ · 5 pts cada', value: (s) => String(s.secondary.Will), canDecrement: (s) => s.secondary.Will > 1 },
  { key: 'Per', label: 'Percepção', base: 'padrão = IQ · 5 pts cada', value: (s) => String(s.secondary.Per), canDecrement: (s) => s.secondary.Per > 1 },
  { key: 'FP', label: 'Pontos de Fadiga (PF)', base: 'padrão = HT · 3 pts cada', value: (s) => String(s.secondary.FP), canDecrement: (s) => s.secondary.FP > 1 },
  { key: 'SpeedQuarters', label: 'Velocidade Básica', base: 'padrão = (DX + HT) ÷ 4 · 5 pts por +0,25', value: (s) => formatDecimal(s.secondary.basicSpeed), canDecrement: (s) => s.secondary.basicSpeed > 0.25 },
  { key: 'Move', label: 'Deslocamento', base: 'padrão = Vel. Básica sem fração · 5 pts cada', value: (s) => String(s.secondary.basicMove), canDecrement: (s) => s.secondary.basicMove > 0 },
];

export function SecondaryStep({ character, sheet, update }: StepProps) {
  const setPatch = usePreview((s) => s.setPatch);
  return (
    <section className="step">
      <StepHeader
        title="Características secundárias"
        hint="Já vêm calculadas dos atributos. Ajuste aqui só o que quiser diferente do padrão."
      />
      <div className="attr-list">
        {ROWS.map((row) => {
          const cost = secondaryCost(row.key, character.secondaryDeltas[row.key]);
          return (
            <div className="attr-row" key={row.key}>
              <div className="attr-name">
                <strong>{row.label}</strong>
                <small>{row.base}</small>
              </div>
              <Stepper
                label={row.label}
                value={row.value(sheet)}
                canDecrement={row.canDecrement(sheet)}
                onDecrement={() =>
                  update((d) => {
                    d.secondaryDeltas[row.key] -= 1;
                  })
                }
                onIncrement={() =>
                  update((d) => {
                    d.secondaryDeltas[row.key] += 1;
                  })
                }
                onPreviewIncrement={() =>
                  setPatch((d) => {
                    d.secondaryDeltas[row.key] += 1;
                  })
                }
                onPreviewEnd={() => setPatch(null)}
              />
              <div className="attr-meta">
                <span className={`num cost${cost !== 0 ? ' spent' : ''}`}>{formatCost(cost)} pts</span>
              </div>
            </div>
          );
        })}
        <div className="attr-row">
          <div className="attr-name">
            <strong>Esquiva</strong>
            <small>Vel. Básica sem fração + 3 · sempre calculada</small>
          </div>
          <span className="stepper-value num">{sheet.secondary.dodge}</span>
          <div className="attr-meta">
            <span className="num muted">—</span>
          </div>
        </div>
      </div>
    </section>
  );
}
