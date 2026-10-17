import { avatarForRace } from '../../../avatar/edit';
import { raceCost } from '../../../character/derive-points';
import type { Character } from '../../../character/types';
import { GAME_DATA, findTrait } from '../../../data';
import type { RaceDef } from '../../../data/types';
import type { SecondaryKey } from '../../../rules/costs';
import { ATTR_KEYS } from '../../../rules/types';
import { usePreview } from '../../../store/preview';
import { AvatarImage } from '../../avatar/AvatarImage';
import { ChoiceCard } from '../../components/ChoiceCard';
import { formatCost } from '../../format';
import { SECONDARY_LABEL } from '../../labels';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function describeRace(race: RaceDef): string[] {
  const lines: string[] = [];
  for (const k of ATTR_KEYS) {
    const mod = race.attrMods[k];
    if (mod) lines.push(`${k} ${formatCost(mod)}`);
  }
  for (const [key, mod] of Object.entries(race.secondaryMods) as [SecondaryKey, number][]) {
    if (mod) lines.push(`${SECONDARY_LABEL[key]} ${formatCost(mod)}`);
  }
  for (const id of race.traitIds) {
    const trait = findTrait(GAME_DATA, id);
    if (trait) lines.push(`${trait.name} (${formatCost(trait.cost)})`);
  }
  if (lines.length === 0) lines.push('Sem modificadores: todos os pontos ficam livres.');
  return lines;
}

/** Troca a raça, tira das escolhas os traços que passam a vir prontos dela e ajusta a cabeça pronta. */
function chooseRace(draft: Character, race: RaceDef): void {
  const racial = new Set(race.traitIds);
  draft.raceId = race.id;
  draft.advantages = draft.advantages.filter((p) => !racial.has(p.id));
  draft.disadvantages = draft.disadvantages.filter((p) => !racial.has(p.id));
  draft.avatar = avatarForRace(draft.avatar, race.id);
}

export function RaceStep({ character, update }: StepProps) {
  const setPatch = usePreview((s) => s.setPatch);
  return (
    <section className="step">
      <StepHeader
        title="Escolha a raça"
        hint="A raça muda a aparência do boneco; a estatura vem da altura que você informa em Aparência. Não custa pontos nem dá bônus: os traços você escolhe nas próximas etapas."
      />
      <div className="card-grid">
        {GAME_DATA.races.map((race) => {
          const selected = character.raceId === race.id;
          return (
            <ChoiceCard
              key={race.id}
              title={race.name}
              cost={raceCost(race, GAME_DATA)}
              selected={selected}
              badge={race.provisional ? 'Provisório' : null}
              summary={race.summary}
              onPreviewStart={() => setPatch((d) => chooseRace(d, race))}
              onPreviewEnd={() => setPatch(null)}
            >
              <AvatarImage
                source={{ ...character, raceId: race.id, avatar: avatarForRace(character.avatar, race.id) }}
                label={`Prévia: ${race.name}`}
                scale={2}
                className="race-preview"
              />
              <ul className="race-traits">
                {describeRace(race).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <button
                type="button"
                className={selected ? 'btn btn-primary' : 'btn'}
                aria-pressed={selected}
                onClick={() => update((d) => chooseRace(d, race))}
              >
                {selected ? 'Escolhida' : `Escolher ${race.name}`}
              </button>
            </ChoiceCard>
          );
        })}
      </div>
    </section>
  );
}
