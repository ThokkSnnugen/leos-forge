import { characterSchema } from './schema';
import type { Character } from './types';

export type MigrateResult = { ok: true; character: Character } | { ok: false; error: string };

/** Valida um personagem salvo e converte versões antigas para a atual. */
export function migrateCharacter(raw: unknown): MigrateResult {
  if (typeof raw !== 'object' || raw === null) {
    return { ok: false, error: 'O arquivo não contém um personagem.' };
  }
  const version = (raw as { schemaVersion?: unknown }).schemaVersion;
  if (version === undefined) {
    return { ok: false, error: 'Arquivo sem versão de personagem.' };
  }
  if (version !== 1) {
    return { ok: false, error: `Versão ${String(version)} não é suportada por este app.` };
  }
  const result = characterSchema.safeParse(raw);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue ? issue.path.join('.') : '?';
    return { ok: false, error: `Arquivo inválido em "${path}": ${issue?.message ?? 'erro desconhecido'}` };
  }
  return { ok: true, character: result.data as Character };
}
