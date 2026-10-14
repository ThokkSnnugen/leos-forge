import type { ReactNode } from 'react';
import type { Sheet, SheetAttack, SheetTrait } from '../../character/sheet-types';
import type { Character } from '../../character/types';
import { ATTR_KEYS } from '../../rules/types';
import { formatCost, formatDecimal } from '../format';
import './sheet.css';

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="stat">
      <span className="stat-value num">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function initials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase());
  return letters.join('') || '?';
}

function attackNotes(a: SheetAttack): string {
  const notes: string[] = [];
  if (a.twoHanded) notes.push('2 mãos');
  if (a.stMin !== null) notes.push(`ST mín. ${a.stMin}`);
  if (a.stShortfall > 0) notes.push(`−${a.stShortfall} por ST baixa`);
  if (a.range) notes.push(`alcance ${a.range}`);
  if (a.reload) notes.push(`recarga ${a.reload}`);
  if (a.critMax !== null) notes.push(`fulminante 3–${a.critMax}`);
  return notes.join(' · ');
}

function TraitList({ traits }: { traits: SheetTrait[] }) {
  if (traits.length === 0) return <p className="muted">Nenhuma.</p>;
  return (
    <ul className="sheet-list">
      {traits.map((t) => (
        <li key={t.id}>
          {t.name} <span className="num muted">{formatCost(t.cost)}</span>
          {t.fromRace && <span className="muted"> (raça)</span>}
        </li>
      ))}
    </ul>
  );
}

export function SheetView({ character, sheet }: { character: Character; sheet: Sheet }) {
  const { identity, play } = character;
  const { points } = sheet;
  const name = identity.name || 'Sem nome';
  const body = [
    identity.age !== null ? `${identity.age} anos` : null,
    identity.heightCm !== null ? `${formatDecimal(identity.heightCm / 100)} m` : null,
    identity.weightKg !== null ? `${identity.weightKg} kg` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const hasInventory = play.inventory.length > 0 || play.money > 0;

  return (
    <article className="sheet" aria-label={`Ficha de ${name}`}>
      <header className="sheet-head">
        <div className="sheet-avatar" aria-hidden="true">
          {initials(identity.name)}
        </div>
        <div className="sheet-title">
          <h2>{name}</h2>
          <p>
            {sheet.race.name}
            {identity.concept ? ` · ${identity.concept}` : ''}
            {identity.player ? ` · jogador: ${identity.player}` : ''}
          </p>
          {body && <p className="num">{body}</p>}
        </div>
        <div className="sheet-points num">
          {points.total} / {points.budget} pts{points.remaining > 0 ? ` · ${points.remaining} livres` : ''}
        </div>
      </header>

      <section className="sheet-stats" aria-label="Atributos">
        {ATTR_KEYS.map((k) => (
          <Stat key={k} label={k} value={sheet.attributes[k]} />
        ))}
      </section>
      <section className="sheet-stats sheet-stats-secondary" aria-label="Características secundárias">
        <Stat label="PV" value={sheet.secondary.HP} />
        <Stat label="Vontade" value={sheet.secondary.Will} />
        <Stat label="Percepção" value={sheet.secondary.Per} />
        <Stat label="PF" value={sheet.secondary.FP} />
        <Stat label="Vel. Básica" value={formatDecimal(sheet.secondary.basicSpeed)} />
        <Stat label="Deslocamento" value={sheet.secondary.basicMove} />
        <Stat label="Esquiva" value={sheet.defenses.dodge} />
        <Stat label="Aparar" value={sheet.defenses.bestParry ?? '—'} />
        <Stat label="Bloqueio" value={sheet.defenses.block ?? '—'} />
        <Stat label="RD" value={sheet.dr.total} />
        <Stat label="GdP" value={sheet.damage.thrust} />
        <Stat label="GeB" value={sheet.damage.swing} />
      </section>

      <div className="sheet-columns">
        <section className="sheet-block sheet-wide">
          <h3>Ataques</h3>
          {sheet.attacks.length === 0 ? (
            <p className="muted">Nenhuma arma.</p>
          ) : (
            <table className="sheet-table">
              <thead>
                <tr>
                  <th>Arma</th>
                  <th>Perícia</th>
                  <th>NH</th>
                  <th>Dano</th>
                  <th>Aparar</th>
                  <th>Notas</th>
                </tr>
              </thead>
              <tbody>
                {sheet.attacks.map((a) => (
                  <tr key={a.weaponId}>
                    <td>{a.name}</td>
                    <td>{a.skillName}</td>
                    <td className="num">{a.level ?? '—'}</td>
                    <td className="num">
                      {a.damage} {a.damageType}
                    </td>
                    <td className="num">{a.parry ?? '—'}</td>
                    <td>{attackNotes(a)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="sheet-block">
          <h3>Perícias</h3>
          {sheet.skills.length === 0 ? (
            <p className="muted">Nenhuma perícia.</p>
          ) : (
            <table className="sheet-table">
              <thead>
                <tr>
                  <th>Perícia</th>
                  <th>Nível</th>
                  <th>NH</th>
                  <th>Pts</th>
                </tr>
              </thead>
              <tbody>
                {sheet.skills.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.relative}</td>
                    <td className="num">{s.level}</td>
                    <td className="num">{s.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="sheet-block">
          <h3>Vantagens</h3>
          <TraitList traits={sheet.advantages} />
          <h3>Desvantagens e peculiaridades</h3>
          <TraitList traits={sheet.disadvantages} />
          {sheet.quirks.length > 0 && (
            <ul className="sheet-list">
              {sheet.quirks.map((q, i) => (
                <li key={`${q}-${i}`}>
                  {q} <span className="num muted">-1</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="sheet-block">
          <h3>Armadura</h3>
          <p>
            {sheet.armorName} (RD {sheet.dr.armor}){sheet.dr.natural ? ` + RD natural ${sheet.dr.natural}` : ''}
          </p>
          {sheet.dr.shield > 0 && (
            <p>
              {sheet.shieldName}: +{sheet.dr.shield} RD na área coberta · Bloqueio {sheet.defenses.block ?? '—'}
            </p>
          )}
          <h3>Carga</h3>
          <table className="sheet-table">
            <thead>
              <tr>
                <th>Nível</th>
                <th>Até</th>
                <th>Desloc.</th>
                <th>Esquiva</th>
              </tr>
            </thead>
            <tbody>
              {sheet.encumbrance.map((row) => (
                <tr key={row.level}>
                  <td>{row.name}</td>
                  <td className="num">{formatDecimal(row.maxKg, Number.isInteger(row.maxKg) ? 0 : 1)} kg</td>
                  <td className="num">{row.move}</td>
                  <td className="num">{row.dodge}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="sheet-block">
          <h3>Pontos</h3>
          <dl className="sheet-points-list">
            <dt>Raça</dt>
            <dd className="num">{points.race}</dd>
            <dt>Atributos</dt>
            <dd className="num">{points.attributes}</dd>
            <dt>Secundárias</dt>
            <dd className="num">{points.secondary}</dd>
            <dt>Vantagens</dt>
            <dd className="num">{points.advantages}</dd>
            <dt>Desvantagens</dt>
            <dd className="num">{points.disadvantages}</dd>
            <dt>Peculiaridades</dt>
            <dd className="num">{points.quirks}</dd>
            <dt>Perícias</dt>
            <dd className="num">{points.skills}</dd>
            <dt>Total</dt>
            <dd className="num">
              {points.total} / {points.budget}
            </dd>
          </dl>
        </section>

        {(identity.appearanceNotes || hasInventory) && (
          <section className="sheet-block">
            {identity.appearanceNotes && (
              <>
                <h3>Aparência</h3>
                <p>{identity.appearanceNotes}</p>
              </>
            )}
            {hasInventory && (
              <>
                <h3>Inventário</h3>
                <ul className="sheet-list">
                  {play.inventory.map((item) => (
                    <li key={item.id}>
                      {item.qty}× {item.name} <span className="num muted">{formatDecimal(item.weightKg, 1)} kg</span>
                    </li>
                  ))}
                </ul>
                <p className="num">Dinheiro: ${play.money}</p>
              </>
            )}
          </section>
        )}
      </div>
    </article>
  );
}
