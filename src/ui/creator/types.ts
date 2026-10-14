import type { Sheet } from '../../character/sheet-types';
import type { Character, CharacterRecipe } from '../../character/types';

export interface StepProps {
  character: Character;
  sheet: Sheet;
  update: (recipe: CharacterRecipe) => void;
}
