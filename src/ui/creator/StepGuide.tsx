import { applyItems, findArchetype, guideItems, isGuideStep, raceTraitItems, type GuideItem } from '../../advisor/guide';
import { stepLabel, type StepId } from '../../character/steps';
import type { Character, CharacterRecipe } from '../../character/types';
import { GAME_DATA } from '../../data';
import { ARCHETYPES, NO_ARCHETYPE, RACE_TRAIT_SUGGESTIONS, type GuideStep } from '../../data/archetypes';
import { usePreview } from '../../store/preview';
import { formatCost } from '../format';

interface Props {
  character: Character;
  step: StepId;
  update: (recipe: CharacterRecipe) => void;
}

const VERB: Record<GuideStep, string> = {
  atributos: 'Aplicar',
  secundarias: 'Comprar',
  vantagens: 'Pegar',
  desvantagens: 'Pegar',
  pericias: 'Adicionar',
  equipamento: 'Equipar',
};

const ALL_LABEL: Record<GuideStep, string> = {
  atributos: 'Aplicar todos',
  secundarias: 'Comprar todas',
  vantagens: 'Pegar todas',
  desvantagens: 'Pegar todas',
  pericias: 'Adicionar todas',
  equipamento: 'Equipar tudo',
};

/** Quadro de sugestões no topo das etapas: escolha de estilo e compras sugeridas, com botões que aplicam. */
export function StepGuide({ character, step, update }: Props) {
  const guideStep = isGuideStep(step) ? step : null;
  if (step !== 'identidade' && !guideStep) return null;
  const optedOut = character.archetypeId === NO_ARCHETYPE;
  const archetype = findArchetype(character.archetypeId);
  const choose = (id: string | null) =>
    update((d) => {
      d.archetypeId = id;
    });
  if (optedOut && guideStep) {
    return (
      <section className="panel guide guide-off" aria-label="Sugestões">
        <p className="hint">
          Você está montando sem sugestões.{' '}
          <button type="button" className="btn btn-ghost" onClick={() => choose(null)}>
            Ver sugestões por estilo
          </button>
        </p>
      </section>
    );
  }
  const styleItems = archetype && guideStep ? guideItems(character, archetype, guideStep, GAME_DATA) : [];
  const styleKeys = new Set(styleItems.map((item) => item.key));
  // Traço que o estilo já sugere não aparece de novo no bloco da raça.
  const raceItems = guideStep ? raceTraitItems(character, guideStep, GAME_DATA).filter((item) => !styleKeys.has(item.key)) : [];
  const raceSuggestion = RACE_TRAIT_SUGGESTIONS[character.raceId];

  return (
    <section className="panel guide" aria-label="Sugestões">
      {archetype && guideStep ? (
        <>
          <header className="guide-head">
            <h3>Sugestões para {archetype.name}</h3>
            <button type="button" className="btn btn-ghost" onClick={() => choose(null)}>
              Trocar estilo
            </button>
          </header>
          <p>{archetype.tips[guideStep]}</p>
          <SuggestionList
            label={`Sugestões de ${stepLabel(guideStep)}`}
            items={styleItems}
            step={guideStep}
            update={update}
          />
        </>
      ) : (
        <ArchetypeChooser current={character.archetypeId} detailed={step === 'identidade'} onChoose={choose} />
      )}
      {guideStep && raceSuggestion && raceItems.length > 0 && (
        <div className="guide-race">
          <h3>{raceSuggestion.title}</h3>
          <p className="hint">{raceSuggestion.note}</p>
          <SuggestionList label="Traços típicos da raça" items={raceItems} step={guideStep} update={update} />
        </div>
      )}
    </section>
  );
}

function ArchetypeChooser({
  current,
  detailed,
  onChoose,
}: {
  current: string | null;
  detailed: boolean;
  onChoose: (id: string | null) => void;
}) {
  return (
    <div className="guide-chooser">
      <h3>Que tipo de personagem você quer montar?</h3>
      <p className="hint">
        Escolha um estilo e eu mostro, em cada etapa, o que comprar e por quê. É só um guia: aqui não existem classes, quem
        define o personagem são as perícias.
      </p>
      <div className="guide-choices" role="group" aria-label="Estilos">
        {ARCHETYPES.map((a) => (
          <button
            key={a.id}
            type="button"
            className="guide-choice"
            aria-pressed={current === a.id}
            onClick={() => onChoose(a.id)}
          >
            <strong>{a.question}</strong>
            {detailed && <small>{a.summary}</small>}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="btn btn-ghost"
        aria-pressed={current === NO_ARCHETYPE}
        onClick={() => onChoose(NO_ARCHETYPE)}
      >
        Montar sem sugestões
      </button>
    </div>
  );
}

function SuggestionList({
  label,
  items,
  step,
  update,
}: {
  label: string;
  items: GuideItem[];
  step: GuideStep;
  update: (recipe: CharacterRecipe) => void;
}) {
  const setPatch = usePreview((s) => s.setPatch);
  if (items.length === 0) return <p className="hint">Nada para comprar nesta etapa com este estilo.</p>;
  const pending = items.filter((item) => !item.done);
  return (
    <>
      <ul className="guide-list" aria-label={label}>
        {items.map((item) => (
          <li key={item.key} className={item.done ? 'guide-item is-done' : 'guide-item'}>
            <div>
              <strong>{item.label}</strong>
              {item.cost !== null && !item.done && <span className="num guide-cost">{formatCost(item.cost)} pts</span>}
              <small>{item.detail}</small>
            </div>
            {item.done ? (
              <span className="badge badge-good">Feito</span>
            ) : (
              <button
                type="button"
                className="btn"
                aria-label={`${VERB[step]} ${item.label}`}
                onClick={() => {
                  setPatch(null);
                  update(item.apply);
                }}
                onMouseEnter={() => setPatch(item.apply)}
                onMouseLeave={() => setPatch(null)}
              >
                {VERB[step]}
              </button>
            )}
          </li>
        ))}
      </ul>
      {pending.length > 1 && (
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setPatch(null);
            update((d) => applyItems(d, pending));
          }}
          onMouseEnter={() => setPatch((d) => applyItems(d, pending))}
          onMouseLeave={() => setPatch(null)}
        >
          {ALL_LABEL[step]}
        </button>
      )}
    </>
  );
}
