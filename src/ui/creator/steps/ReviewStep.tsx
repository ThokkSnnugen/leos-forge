import { pruneBrokenReferences } from '../../../character/cleanup';
import { nowIso } from '../../../character/factory';
import { navigate } from '../../router';
import { SheetView } from '../../sheet/SheetView';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function ReviewStep({ character, sheet, update }: StepProps) {
  const blocking = sheet.issues.filter((i) => i.severity === 'erro');
  const hasBrokenReferences = sheet.issues.some((i) => i.code.startsWith('ref-'));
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
      {hasBrokenReferences && (
        <div className="issue">
          <p>Alguns itens deste personagem não existem mais nos dados do app e estão sendo ignorados.</p>
          <button type="button" className="btn" onClick={() => update((d) => pruneBrokenReferences(d))}>
            Remover itens que não existem mais
          </button>
        </div>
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
