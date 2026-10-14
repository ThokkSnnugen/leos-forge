import { migrateCharacter } from '../character/migrations';
import type { Character } from '../character/types';
import { GAME_DATA } from '../data';
import type { GameData } from '../data/types';
import { convertLegacyGerador, isLegacyGerador } from './legacy';

export function characterFileName(c: Character): string {
  const base = c.identity.name.trim() || 'personagem';
  return `${base.replace(/[\\/:*?"<>|]+/g, '-')}.gurps.json`;
}

export function serializeCharacter(c: Character): string {
  return JSON.stringify(c, null, 2);
}

export type FileParseResult = { ok: true; character: Character; legacy: boolean } | { ok: false; error: string };

/** Lê um .gurps.json do app ou um JSON exportado pelo gerador antigo. */
export function parseCharacterFile(text: string, data: GameData = GAME_DATA): FileParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'O arquivo não é um JSON válido.' };
  }
  if (isLegacyGerador(raw)) return { ok: true, character: convertLegacyGerador(raw, data), legacy: true };
  const result = migrateCharacter(raw);
  return result.ok ? { ok: true, character: result.character, legacy: false } : result;
}

export function readFileText(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('Falha ao ler o arquivo.'));
    reader.readAsText(file);
  });
}

export function downloadText(fileName: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
