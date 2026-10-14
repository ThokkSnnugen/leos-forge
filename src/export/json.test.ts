import { createCharacter } from '../character/factory';
import { characterFileName, parseCharacterFile, readFileText, serializeCharacter } from './json';

describe('parseCharacterFile', () => {
  it('recusa JSON inválido', () => {
    expect(parseCharacterFile('{oops')).toEqual({ ok: false, error: 'O arquivo não é um JSON válido.' });
  });

  it('abre um personagem exportado pelo app', () => {
    const c = createCharacter();
    expect(parseCharacterFile(serializeCharacter(c))).toEqual({ ok: true, character: c, legacy: false });
  });

  it('abre um arquivo do gerador antigo', () => {
    const result = parseCharacterFile(JSON.stringify({ name: 'Velho', attrs: { ST: 11 }, sec: {} }));
    expect(result.ok && result.legacy).toBe(true);
    if (result.ok) expect(result.character.attributes.ST).toBe(11);
  });

  it('recusa outra coisa', () => {
    expect(parseCharacterFile('[1, 2, 3]').ok).toBe(false);
  });
});

describe('characterFileName', () => {
  it('troca caracteres proibidos e usa padrão sem nome', () => {
    const c = createCharacter();
    c.identity.name = 'Kael: o "Bravo"';
    expect(characterFileName(c)).toBe('Kael- o -Bravo-.gurps.json');
    c.identity.name = '   ';
    expect(characterFileName(c)).toBe('personagem.gurps.json');
  });
});

test('readFileText lê o conteúdo do arquivo', async () => {
  expect(await readFileText(new Blob(['olá']))).toBe('olá');
});
