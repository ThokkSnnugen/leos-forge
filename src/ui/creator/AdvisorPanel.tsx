import type { Tip, TipKind } from '../../advisor/types';
import { toHash } from '../router';
import { BramPortrait } from './BramPortrait';

const KIND_LABEL: Record<TipKind, string> = { alerta: 'Alerta', sugestao: 'Sugestão', contexto: 'Dica' };

export function AdvisorPanel({ tips, characterId }: { tips: Tip[]; characterId: string }) {
  return (
    <section className="panel advisor" aria-label="Assistente">
      <div className="advisor-head">
        <BramPortrait />
        <div>
          <strong>Bram</strong>
          <small>anão veterano</small>
        </div>
      </div>
      {tips.length === 0 ? (
        <p className="advisor-empty">Tudo certo por aqui. Siga em frente!</p>
      ) : (
        <ul className="tip-list">
          {tips.map((tip) => (
            <li key={tip.id} className={`tip tip-${tip.kind}`}>
              <span className="tip-kind">{KIND_LABEL[tip.kind]}</span>
              <p>{tip.text}</p>
              {tip.action && (
                <a className="btn btn-ghost" href={toHash({ name: 'criador', id: characterId, step: tip.action.step })}>
                  {tip.action.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
