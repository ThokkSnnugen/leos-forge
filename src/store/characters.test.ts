import { createCharacter } from '../character/factory';
import { REJECTED_KEY, STORAGE_KEY, sanitizePersisted, useCharacters } from './characters';
import { applyPatch } from './preview';
import { safeLocalStorage, useStorageStatus } from './storage';

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  useCharacters.setState({ characters: {}, order: [] });
  useStorageStatus.setState({ failed: false, rejected: 0, corrupted: false });
});

const state = () => useCharacters.getState();

describe('ações', () => {
  it('cria e coloca o novo no topo', () => {
    const a = state().createCharacter();
    const b = state().createCharacter();
    expect(state().order).toEqual([b, a]);
  });

  it('atualiza numa cópia, sem mutar o objeto anterior', () => {
    const id = state().createCharacter();
    const before = state().characters[id];
    state().updateCharacter(id, (d) => {
      d.identity.name = 'Kael';
    });
    const after = state().characters[id];
    expect(after.identity.name).toBe('Kael');
    expect(before.identity.name).toBe('Novo Aventureiro');
    expect(after).not.toBe(before);
  });

  it('ignora atualização de id inexistente', () => {
    state().updateCharacter('nao-existe', (d) => {
      d.identity.name = 'x';
    });
    expect(state().characters).toEqual({});
  });

  it('remove', () => {
    const id = state().createCharacter();
    state().removeCharacter(id);
    expect(state().characters).toEqual({});
    expect(state().order).toEqual([]);
  });

  it('duplica com id e nome novos, como rascunho', () => {
    const id = state().createCharacter();
    state().updateCharacter(id, (d) => {
      d.finalizedAt = '2026-10-14T00:00:00.000Z';
    });
    const copyId = state().duplicateCharacter(id)!;
    expect(copyId).not.toBe(id);
    expect(state().characters[copyId].identity.name).toBe('Novo Aventureiro (cópia)');
    expect(state().characters[copyId].finalizedAt).toBeNull();
    expect(state().order[0]).toBe(copyId);
  });

  it('importa sempre com id novo', () => {
    const c = createCharacter();
    const id = state().addImported(c);
    expect(id).not.toBe(c.id);
    expect(state().characters[id].identity.name).toBe(c.identity.name);
  });

  it('salva no localStorage', () => {
    state().createCharacter();
    expect(localStorage.getItem(STORAGE_KEY)).toContain('Novo Aventureiro');
  });
});

describe('sanitizePersisted', () => {
  it('mantém os válidos, separa os inválidos e conserta a ordem', () => {
    const good = createCharacter();
    const result = sanitizePersisted({
      characters: { [good.id]: good, quebrado: { nome: 'x' } },
      order: ['fantasma', good.id],
    });
    expect(Object.keys(result.characters)).toEqual([good.id]);
    expect(result.order).toEqual([good.id]);
    expect(result.rejected).toEqual([{ nome: 'x' }]);
  });

  it('aguenta lixo', () => {
    expect(sanitizePersisted('lixo')).toEqual({ characters: {}, order: [], rejected: [] });
    expect(sanitizePersisted(null)).toEqual({ characters: {}, order: [], rejected: [] });
  });

  it('ao reabrir o app, guarda uma cópia dos inválidos e avisa', async () => {
    const good = createCharacter();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { characters: { [good.id]: good, quebrado: { nome: 'x' } }, order: [good.id] }, version: 1 }),
    );
    await useCharacters.persist.rehydrate();
    expect(Object.keys(state().characters)).toEqual([good.id]);
    expect(JSON.parse(localStorage.getItem(REJECTED_KEY) ?? '[]')).toEqual([{ nome: 'x' }]);
    expect(useStorageStatus.getState().rejected).toBe(1);
  });
});

describe('dados salvos problemáticos (revisão final)', () => {
  it('dados ilegíveis viram cópia de segurança e não somem na próxima gravação', async () => {
    localStorage.setItem(STORAGE_KEY, '{quebrado');
    await useCharacters.persist.rehydrate();
    expect(useStorageStatus.getState().corrupted).toBe(true);
    state().createCharacter();
    const backups = Object.keys(localStorage).filter((k) => k.startsWith(`${STORAGE_KEY}-backup-`));
    expect(backups).toHaveLength(1);
    expect(localStorage.getItem(backups[0])).toBe('{quebrado');
  });

  it('versão diferente do armazenamento ainda passa pela validação', async () => {
    const good = createCharacter();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { characters: { [good.id]: good }, order: [good.id] }, version: 2 }));
    await useCharacters.persist.rehydrate();
    expect(Object.keys(state().characters)).toEqual([good.id]);
  });

  it('reabrir duas vezes não duplica a cópia dos inválidos', async () => {
    const stored = JSON.stringify({ state: { characters: { quebrado: { nome: 'x' } }, order: [] }, version: 1 });
    localStorage.setItem(STORAGE_KEY, stored);
    await useCharacters.persist.rehydrate();
    localStorage.setItem(STORAGE_KEY, stored);
    await useCharacters.persist.rehydrate();
    expect(JSON.parse(localStorage.getItem(REJECTED_KEY) ?? '[]')).toEqual([{ nome: 'x' }]);
  });

  it('outra aba salvou: este app recarrega em vez de sobrescrever', async () => {
    state().createCharacter();
    const fromOtherTab = createCharacter();
    fromOtherTab.identity.name = 'Da outra aba';
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { characters: { [fromOtherTab.id]: fromOtherTab }, order: [fromOtherTab.id] }, version: 1 }),
    );
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
    await vi.waitFor(() => expect(state().order).toEqual([fromOtherTab.id]));
  });
});

describe('armazenamento indisponível', () => {
  it('marca falha quando o navegador recusa salvar', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cota cheia');
    });
    safeLocalStorage.setItem('x', '1');
    expect(useStorageStatus.getState().failed).toBe(true);
  });
});

describe('applyPatch', () => {
  it('aplica a prévia numa cópia', () => {
    const c = createCharacter();
    const preview = applyPatch(c, (d) => {
      d.attributes.ST = 12;
    });
    expect(preview?.attributes.ST).toBe(12);
    expect(c.attributes.ST).toBe(10);
  });

  it('sem prévia devolve null', () => {
    expect(applyPatch(createCharacter(), null)).toBeNull();
  });
});
