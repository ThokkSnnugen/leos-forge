import { render } from '@testing-library/react';
import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { deriveSheet } from '../../character/derive';
import { createCharacter } from '../../character/factory';
import type { Character, CharacterRecipe } from '../../character/types';
import type { StepProps } from './types';

interface HarnessProps {
  Step: ComponentType<StepProps>;
  initial: Character;
  onChange: (character: Character) => void;
}

/** Renderiza uma etapa com estado local, como o Criador faz com o store. */
export function StepHarness({ Step, initial, onChange }: HarnessProps) {
  const [character, setCharacter] = useState(initial);
  const sheet = useMemo(() => deriveSheet(character), [character]);
  useEffect(() => onChange(character), [character, onChange]);
  const update = (recipe: CharacterRecipe) =>
    setCharacter((previous) => {
      const draft = structuredClone(previous);
      recipe(draft);
      return draft;
    });
  return (
    <>
      <Step character={character} sheet={sheet} update={update} />
      <output data-testid="gasto">{sheet.points.total}</output>
    </>
  );
}

export function renderStep(Step: ComponentType<StepProps>, initial: Character = createCharacter()) {
  let latest = initial;
  const onChange = (character: Character) => {
    latest = character;
  };
  const result = render(<StepHarness Step={Step} initial={initial} onChange={onChange} />);
  return { ...result, current: () => latest };
}
