import { numberOrNull } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function AppearanceStep({ character, update }: StepProps) {
  const { identity } = character;
  return (
    <section className="step">
      <StepHeader
        title="Aparência"
        hint="Idade, altura e peso vão para a ficha. O avatar em pixel art com cabeças prontas chega na próxima versão do app."
      />
      <div className="form-grid">
        <label className="field">
          Idade
          <input
            type="number"
            min={0}
            value={identity.age ?? ''}
            onChange={(e) =>
              update((d) => {
                d.identity.age = numberOrNull(e.target.value);
              })
            }
          />
        </label>
        <label className="field">
          Altura (cm)
          <input
            type="number"
            min={0}
            value={identity.heightCm ?? ''}
            onChange={(e) =>
              update((d) => {
                d.identity.heightCm = numberOrNull(e.target.value);
              })
            }
          />
        </label>
        <label className="field">
          Peso (kg)
          <input
            type="number"
            min={0}
            value={identity.weightKg ?? ''}
            onChange={(e) =>
              update((d) => {
                d.identity.weightKg = numberOrNull(e.target.value);
              })
            }
          />
        </label>
        <label className="field field-wide">
          Descrição
          <textarea
            rows={3}
            placeholder="cabelo, cicatrizes, roupas, jeito de falar..."
            value={identity.appearanceNotes}
            onChange={(e) =>
              update((d) => {
                d.identity.appearanceNotes = e.target.value;
              })
            }
          />
        </label>
      </div>
    </section>
  );
}
