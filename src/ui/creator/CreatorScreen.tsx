import { useCallback, useEffect, useMemo, type ComponentType } from 'react';
import { deriveSheet } from '../../character/derive';
import { adjacentStep, stepLabel, type StepId } from '../../character/steps';
import type { CharacterRecipe } from '../../character/types';
import { useCharacters } from '../../store/characters';
import { applyPatch, usePreview } from '../../store/preview';
import { NotFound } from '../components/NotFound';
import { navigate } from '../router';
import { SidePanel } from './SidePanel';
import { StepGuide } from './StepGuide';
import { StepNav } from './StepNav';
import { AppearanceStep } from './steps/AppearanceStep';
import { AttributesStep } from './steps/AttributesStep';
import { EquipmentStep } from './steps/EquipmentStep';
import { IdentityStep } from './steps/IdentityStep';
import { RaceStep } from './steps/RaceStep';
import { ReviewStep } from './steps/ReviewStep';
import { SecondaryStep } from './steps/SecondaryStep';
import { SkillsStep } from './steps/SkillsStep';
import { AdvantagesStep, DisadvantagesStep } from './steps/TraitsStep';
import type { StepProps } from './types';

const STEP_COMPONENTS: Record<StepId, ComponentType<StepProps>> = {
  identidade: IdentityStep,
  raca: RaceStep,
  aparencia: AppearanceStep,
  atributos: AttributesStep,
  secundarias: SecondaryStep,
  vantagens: AdvantagesStep,
  desvantagens: DisadvantagesStep,
  pericias: SkillsStep,
  equipamento: EquipmentStep,
  revisao: ReviewStep,
};

export function CreatorScreen({ id, step }: { id: string; step: StepId }) {
  const character = useCharacters((s) => s.characters[id]);
  const updateCharacter = useCharacters((s) => s.updateCharacter);
  const patch = usePreview((s) => s.patch);
  const setPatch = usePreview((s) => s.setPatch);

  useEffect(() => () => setPatch(null), [step, setPatch]);

  const sheet = useMemo(() => (character ? deriveSheet(character) : null), [character]);
  const previewSheet = useMemo(() => {
    const previewCharacter = character ? applyPatch(character, patch) : null;
    return previewCharacter ? deriveSheet(previewCharacter) : null;
  }, [character, patch]);
  const update = useCallback((recipe: CharacterRecipe) => updateCharacter(id, recipe), [id, updateCharacter]);

  if (!character || !sheet) return <NotFound message="Personagem não encontrado." />;

  const Step = STEP_COMPONENTS[step];
  const previous = adjacentStep(step, -1);
  const next = adjacentStep(step, 1);

  return (
    <div className="creator">
      <StepNav character={character} sheet={sheet} current={step} />
      <div className="creator-main">
        <StepGuide character={character} step={step} update={update} />
        <Step character={character} sheet={sheet} update={update} />
        <nav className="step-footer" aria-label="Navegação entre etapas">
          {previous ? (
            <button type="button" className="btn" onClick={() => navigate({ name: 'criador', id, step: previous })}>
              ← {stepLabel(previous)}
            </button>
          ) : (
            <span />
          )}
          {next && (
            <button type="button" className="btn btn-primary" onClick={() => navigate({ name: 'criador', id, step: next })}>
              {stepLabel(next)} →
            </button>
          )}
        </nav>
      </div>
      <SidePanel character={character} sheet={sheet} previewSheet={previewSheet} step={step} />
    </div>
  );
}
