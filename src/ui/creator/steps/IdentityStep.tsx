import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function IdentityStep({ character, update }: StepProps) {
  const { identity } = character;
  return (
    <section className="step">
      <StepHeader title="Quem é seu personagem?" hint="Comece pelo básico. Dá para mudar tudo depois." />
      <div className="form-grid">
        <label className="field">
          Nome
          <input
            value={identity.name}
            onChange={(e) =>
              update((d) => {
                d.identity.name = e.target.value;
              })
            }
          />
        </label>
        <label className="field">
          Jogador
          <input
            value={identity.player}
            onChange={(e) =>
              update((d) => {
                d.identity.player = e.target.value;
              })
            }
          />
        </label>
        <label className="field field-wide">
          Conceito em uma frase
          <textarea
            rows={2}
            placeholder="ex.: mercenário anão que perdeu o clã"
            value={identity.concept}
            onChange={(e) =>
              update((d) => {
                d.identity.concept = e.target.value;
              })
            }
          />
        </label>
      </div>
    </section>
  );
}
