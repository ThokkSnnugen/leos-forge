import { getTips } from '../../advisor';
import type { Sheet } from '../../character/sheet-types';
import { STEPS, type StepId } from '../../character/steps';
import type { Character } from '../../character/types';
import { GAME_DATA } from '../../data';
import { toHash } from '../router';

export function StepNav({ character, sheet, current }: { character: Character; sheet: Sheet; current: StepId }) {
  return (
    <nav className="step-nav" aria-label="Etapas">
      <ol>
        {STEPS.map((step, index) => {
          const hasAlert = getTips({ character, sheet, step: step.id, data: GAME_DATA }).some((t) => t.kind === 'alerta');
          const isCurrent = step.id === current;
          return (
            <li key={step.id}>
              <a
                href={toHash({ name: 'criador', id: character.id, step: step.id })}
                aria-current={isCurrent ? 'step' : undefined}
                className={`step-link${isCurrent ? ' is-current' : ''}${hasAlert ? ' has-alert' : ''}`}
              >
                <span className="step-index num">{index + 1}</span>
                {step.label}
                {hasAlert && <span className="sr-only"> (tem alerta)</span>}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
