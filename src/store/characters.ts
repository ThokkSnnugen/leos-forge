import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createCharacter, newId, nowIso } from '../character/factory';
import { migrateCharacter } from '../character/migrations';
import type { Character, CharacterRecipe } from '../character/types';
import { safeGet, safeLocalStorage, safeSet, useStorageStatus } from './storage';

export const STORAGE_KEY = 'gurps-montador-v1';
export const REJECTED_KEY = `${STORAGE_KEY}-rejeitados`;

interface PersistedCharacters {
  characters: Record<string, Character>;
  order: string[];
}

export interface CharactersState extends PersistedCharacters {
  createCharacter(): string;
  updateCharacter(id: string, recipe: CharacterRecipe): void;
  removeCharacter(id: string): void;
  duplicateCharacter(id: string): string | null;
  addImported(character: Character): string;
}

export interface SanitizeResult extends PersistedCharacters {
  rejected: unknown[];
}

/** Valida o que veio do localStorage: mantém os válidos e separa os corrompidos. */
export function sanitizePersisted(persisted: unknown): SanitizeResult {
  const raw = (typeof persisted === 'object' && persisted !== null ? persisted : {}) as {
    characters?: unknown;
    order?: unknown;
  };
  const characters: Record<string, Character> = {};
  const rejected: unknown[] = [];
  if (typeof raw.characters === 'object' && raw.characters !== null) {
    for (const value of Object.values(raw.characters as Record<string, unknown>)) {
      const result = migrateCharacter(value);
      if (result.ok) characters[result.character.id] = result.character;
      else rejected.push(value);
    }
  }
  const order = Array.isArray(raw.order)
    ? raw.order.filter((id): id is string => typeof id === 'string' && id in characters)
    : [];
  for (const id of Object.keys(characters)) if (!order.includes(id)) order.push(id);
  return { characters, order, rejected };
}

function keepRejected(rejected: unknown[]): void {
  if (rejected.length === 0) return;
  let previous: unknown[] = [];
  try {
    previous = JSON.parse(safeGet(REJECTED_KEY) ?? '[]') as unknown[];
  } catch {
    previous = [];
  }
  safeSet(REJECTED_KEY, JSON.stringify([...previous, ...rejected]));
  useStorageStatus.getState().setRejected(rejected.length);
}

export const useCharacters = create<CharactersState>()(
  persist(
    (set, get) => ({
      characters: {},
      order: [],
      createCharacter: () => {
        const character = createCharacter();
        set((s) => ({ characters: { ...s.characters, [character.id]: character }, order: [character.id, ...s.order] }));
        return character.id;
      },
      updateCharacter: (id, recipe) =>
        set((s) => {
          const current = s.characters[id];
          if (!current) return s;
          const draft = structuredClone(current);
          recipe(draft);
          draft.updatedAt = nowIso();
          return { characters: { ...s.characters, [id]: draft } };
        }),
      removeCharacter: (id) =>
        set((s) => {
          const characters = { ...s.characters };
          delete characters[id];
          return { characters, order: s.order.filter((x) => x !== id) };
        }),
      duplicateCharacter: (id) => {
        const source = get().characters[id];
        if (!source) return null;
        const copy = structuredClone(source);
        copy.id = newId();
        copy.identity.name = `${source.identity.name} (cópia)`;
        copy.createdAt = nowIso();
        copy.updatedAt = copy.createdAt;
        copy.finalizedAt = null;
        set((s) => ({ characters: { ...s.characters, [copy.id]: copy }, order: [copy.id, ...s.order] }));
        return copy.id;
      },
      addImported: (character) => {
        const copy = structuredClone(character);
        copy.id = newId();
        copy.updatedAt = nowIso();
        set((s) => ({ characters: { ...s.characters, [copy.id]: copy }, order: [copy.id, ...s.order] }));
        return copy.id;
      },
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (s) => ({ characters: s.characters, order: s.order }),
      merge: (persisted, current) => {
        const { characters, order, rejected } = sanitizePersisted(persisted);
        keepRejected(rejected);
        return { ...current, characters, order };
      },
    },
  ),
);
