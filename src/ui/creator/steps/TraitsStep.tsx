import { useState } from 'react';
import { newId } from '../../../character/factory';
import type { Character } from '../../../character/types';
import { GAME_DATA, findTrait } from '../../../data';
import { SOURCE_LABEL, TRAIT_CATEGORIES, TRAIT_CATEGORY_LABEL, type TraitCategory } from '../../../data/types';
import { usePreview } from '../../../store/preview';
import { ChoiceCard } from '../../components/ChoiceCard';
import { formatCost, normalizeText, numberOrNull } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

type TraitKind = 'vantagens' | 'desvantagens';

const CONFIG = {
  vantagens: {
    title: 'Vantagens',
    hint: 'Talentos e qualidades que custam pontos. Passe o mouse num cartão para ver o efeito no orçamento.',
    picks: 'advantages',
    custom: 'customAdvantages',
    singular: 'vantagem',
  },
  desvantagens: {
    title: 'Desvantagens',
    hint: 'Defeitos que devolvem pontos. O limite da mesa é −40; peculiaridades não contam.',
    picks: 'disadvantages',
    custom: 'customDisadvantages',
    singular: 'desvantagem',
  },
} as const;

const FILTERS = ['todas', ...TRAIT_CATEGORIES] as const;

/** Pega ou solta o traço; pegar um nível de um grupo (ex.: Aparência) solta o nível anterior. */
function togglePick(draft: Character, kind: TraitKind, id: string): void {
  const picks = draft[CONFIG[kind].picks];
  const index = picks.findIndex((p) => p.id === id);
  if (index >= 0) {
    picks.splice(index, 1);
    return;
  }
  const group = findTrait(GAME_DATA, id)?.exclusiveGroup;
  if (group) {
    draft[CONFIG[kind].picks] = picks.filter((p) => findTrait(GAME_DATA, p.id)?.exclusiveGroup !== group);
  }
  draft[CONFIG[kind].picks].push({ id });
}

function TraitsStep({ kind, character, sheet, update }: StepProps & { kind: TraitKind }) {
  const config = CONFIG[kind];
  const list = kind === 'vantagens' ? GAME_DATA.advantages : GAME_DATA.disadvantages;
  const setPatch = usePreview((s) => s.setPatch);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<TraitCategory | 'todas'>('todas');
  const racial = new Set(sheet.race.traitIds);
  const picked = new Set(character[config.picks].map((p) => p.id));
  const q = normalizeText(query);
  const visible = list.filter((t) => (category === 'todas' || t.category === category) && normalizeText(t.name).includes(q));

  return (
    <section className="step">
      <StepHeader title={config.title} hint={config.hint} />
      {kind === 'desvantagens' && (
        <p className={`num${sheet.points.disadvantages < sheet.points.disadvantageLimit ? ' bad' : ''}`}>
          Desvantagens: {sheet.points.disadvantages} de {sheet.points.disadvantageLimit}
        </p>
      )}
      <div className="filters">
        <label className="field">
          Buscar
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        {FILTERS.map((filter) => (
          <button key={filter} type="button" className="chip" aria-pressed={category === filter} onClick={() => setCategory(filter)}>
            {filter === 'todas' ? 'Todas' : TRAIT_CATEGORY_LABEL[filter]}
          </button>
        ))}
      </div>
      <div className="card-grid">
        {visible.map((t) => {
          const fromRace = racial.has(t.id);
          const selected = fromRace || picked.has(t.id);
          return (
            <ChoiceCard
              key={t.id}
              title={t.name}
              cost={t.cost}
              selected={selected}
              disabled={fromRace}
              badge={t.source === 'provisorio' ? SOURCE_LABEL[t.source] : null}
              summary={t.summary}
              why={t.why}
              caution={t.caution}
              onPreviewStart={fromRace ? undefined : () => setPatch((d) => togglePick(d, kind, t.id))}
              onPreviewEnd={() => setPatch(null)}
            >
              {fromRace ? (
                <span className="badge badge-muted">Da raça</span>
              ) : (
                <button
                  type="button"
                  className={selected ? 'btn btn-primary' : 'btn'}
                  aria-pressed={selected}
                  onClick={() => update((d) => togglePick(d, kind, t.id))}
                >
                  {selected ? 'Remover' : 'Pegar'}
                </button>
              )}
            </ChoiceCard>
          );
        })}
      </div>
      {visible.length === 0 && <p className="hint">Nada encontrado com esse filtro.</p>}
      <CustomTraits kind={kind} character={character} update={update} />
    </section>
  );
}

function CustomTraits({ kind, character, update }: { kind: TraitKind; character: Character; update: StepProps['update'] }) {
  const config = CONFIG[kind];
  const [name, setName] = useState('');
  const [cost, setCost] = useState('');
  const parsed = numberOrNull(cost);
  const value = parsed === null ? 0 : Math.abs(Math.trunc(parsed));
  const valid = name.trim() !== '' && value !== 0;
  const list = character[config.custom];

  const add = () => {
    if (!valid) return;
    const trimmed = name.trim();
    update((d) => {
      d[config.custom].push({ id: newId(), name: trimmed, cost: kind === 'vantagens' ? value : -value });
    });
    setName('');
    setCost('');
  };

  return (
    <section className="subsection">
      <h3>{kind === 'vantagens' ? 'Vantagem personalizada' : 'Desvantagem personalizada'}</h3>
      <p className="hint">Para algo combinado com o mestre que não está na lista.</p>
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <label className="field">
          Nome
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          Custo em pontos
          <input inputMode="numeric" value={cost} onChange={(e) => setCost(e.target.value)} />
        </label>
        <button type="submit" className="btn" disabled={!valid}>
          Adicionar {config.singular}
        </button>
      </form>
      {list.length > 0 && (
        <ul className="chip-list">
          {list.map((t) => (
            <li key={t.id} className="chip">
              {t.name} <span className="num">{formatCost(t.cost)}</span>
              <button
                type="button"
                aria-label={`Remover ${t.name}`}
                onClick={() =>
                  update((d) => {
                    d[config.custom] = d[config.custom].filter((x) => x.id !== t.id);
                  })
                }
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function QuirksEditor({ character, update }: StepProps) {
  const [text, setText] = useState('');
  const full = character.quirks.length >= 5;
  return (
    <section className="subsection">
      <h3>Peculiaridades (−1 ponto cada, até 5)</h3>
      <p className="hint">Pequenas manias que dão cor ao personagem: "assobia quando está nervoso", "não come peixe".</p>
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = text.trim();
          if (!trimmed || full) return;
          update((d) => {
            d.quirks.push(trimmed);
          });
          setText('');
        }}
      >
        <label className="field">
          Nova peculiaridade
          <input value={text} disabled={full} onChange={(e) => setText(e.target.value)} />
        </label>
        <button type="submit" className="btn" disabled={full || text.trim() === ''}>
          Adicionar peculiaridade
        </button>
      </form>
      <ul className="chip-list">
        {character.quirks.map((quirk, index) => (
          <li key={`${quirk}-${index}`} className="chip">
            {quirk}
            <button
              type="button"
              aria-label={`Remover ${quirk}`}
              onClick={() =>
                update((d) => {
                  d.quirks.splice(index, 1);
                })
              }
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AdvantagesStep(props: StepProps) {
  return <TraitsStep kind="vantagens" {...props} />;
}

export function DisadvantagesStep(props: StepProps) {
  return (
    <>
      <TraitsStep kind="desvantagens" {...props} />
      <QuirksEditor {...props} />
    </>
  );
}
