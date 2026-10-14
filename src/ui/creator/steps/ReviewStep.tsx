import { nowIso } from '../../../character/factory';
import { navigate } from '../../router';
import { SheetView } from '../../sheet/SheetView';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function ReviewStep({ character, sheet, update }: StepProps) {
  const blocking = sheet.issues.filter((i) => i.severity === 'erro');
  const finalize = () => {
    update((d) => {
      d.finalizedAt = nowIso();
    });
    navigate({ name: 'ficha', id: character.id });
  };
  return (
    <section className="step">
      <StepHeader
        title="Revisão"
        hint="Confira tudo. O botão Finalizar libera quando o orçamento e as desvantagens estiverem dentro do limite."
      />
      {blocking.length > 0 && (
        <ul className="issue-list" aria-label="Pendências">
          {blocking.map((issue) => (
            <li key={issue.code} className="issue issue-erro">
              {issue.message}
            </li>
          ))}
        </ul>
      )}
      <SheetView character={character} sheet={sheet} />
      <div className="step-actions">
        <button type="button" className="btn btn-primary" disabled={!sheet.canFinalize} onClick={finalize}>
          Finalizar personagem
        </button>
      </div>
    </section>
  );
}
