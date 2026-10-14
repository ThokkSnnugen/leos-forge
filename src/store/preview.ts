import { create } from 'zustand';
import type { Character, CharacterRecipe } from '../character/types';

interface PreviewState {
  patch: CharacterRecipe | null;
  setPatch(patch: CharacterRecipe | null): void;
}

/** Mudança hipotética mostrada como "fantasma" nos gráficos ao passar o mouse. */
export const usePreview = create<PreviewState>()((set) => ({
  patch: null,
  setPatch: (patch) => set({ patch }),
}));

export function applyPatch(character: Character, patch: CharacterRecipe | null): Character | null {
  if (!patch) return null;
  const draft = structuredClone(character);
  patch(draft);
  return draft;
}
