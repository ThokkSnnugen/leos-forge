import { createCharacter } from './factory';
import { migrateCharacter } from './migrations';
import { characterSchema } from './schema';
import { STEPS, adjacentStep, isStepId, stepLabel } from './steps';

describe('createCharacter', () => {
  it('nasce válido pelo schema', () => {
    expect(characterSchema.safeParse(createCharacter()).success).toBe(true);
  });

  it('usa os padrões da mesa', () => {
    const c = createCharacter();
    expect(c.schemaVersion).toBe(1);
    expect(c.budget).toEqual({ base: 100, disadvantageLimit: -40 });
    expect(c.attributes).toEqual({ ST: 10, DX: 10, IQ: 10, HT: 10 });
    expect(c.raceId).toBe('humano');
    expect(c.equipment).toEqual({ weaponIds: [], armorId: 'nenhuma', shieldId: 'nenhum', parryOverrides: {} });
    expect(c.finalizedAt).toBeNull();
  });

  it('gera ids diferentes', () => {
    expect(createCharacter().id).not.toBe(createCharacter().id);
  });
});

describe('migrateCharacter', () => {
  it('aceita um personagem v1 vindo de JSON', () => {
    const c = createCharacter();
    expect(migrateCharacter(JSON.parse(JSON.stringify(c)))).toEqual({ ok: true, character: c });
  });

  it('abre personagem salvo antes das cores do avatar com as cores padrão', () => {
    const old = JSON.parse(JSON.stringify(createCharacter()));
    old.avatar = { presetId: null, layers: {}, skinTone: 'olive' };
    const result = migrateCharacter(old);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.character.avatar).toEqual({
        presetId: null,
        layers: {},
        skinTone: 'olive',
        hairColor: 'dark_brown',
        clothColor: 'tan',
        legsColor: 'brown',
        feetColor: 'leather',
        hatColor: 'black',
        capeColor: 'maroon',
        bodyShape: 'masculino',
      });
    }
  });

  it('abre personagem salvo antes da escolha de corpo com o corpo da cabeça pronta', () => {
    const old = JSON.parse(JSON.stringify(createCharacter()));
    delete old.avatar.bodyShape;
    old.avatar.presetId = 'h18';
    const result = migrateCharacter(old);
    expect(result.ok && result.character.avatar.bodyShape).toBe('feminino');
    old.avatar.presetId = null;
    const plain = migrateCharacter(old);
    expect(plain.ok && plain.character.avatar.bodyShape).toBe('masculino');
  });

  it('abre personagem salvo antes das sugestões por estilo sem estilo escolhido', () => {
    const old = JSON.parse(JSON.stringify(createCharacter()));
    delete old.archetypeId;
    const result = migrateCharacter(old);
    expect(result.ok && result.character.archetypeId).toBeNull();
  });

  it('recusa o que não é objeto', () => {
    expect(migrateCharacter(null)).toEqual({ ok: false, error: 'O arquivo não contém um personagem.' });
  });

  it('recusa arquivo sem versão', () => {
    const result = migrateCharacter({ nome: 'x' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('sem versão');
  });

  it('recusa versão desconhecida', () => {
    const result = migrateCharacter({ ...createCharacter(), schemaVersion: 7 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('Versão 7');
  });

  it('aponta o campo inválido', () => {
    const bad = { ...createCharacter(), attributes: { ST: 'muito', DX: 10, IQ: 10, HT: 10 } };
    const result = migrateCharacter(bad);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('attributes.ST');
  });
});

describe('etapas', () => {
  it('são 10, de Identidade a Revisão', () => {
    expect(STEPS).toHaveLength(10);
    expect(STEPS[0].id).toBe('identidade');
    expect(STEPS[9].id).toBe('revisao');
  });

  it('navega para a anterior e a próxima', () => {
    expect(adjacentStep('identidade', -1)).toBeNull();
    expect(adjacentStep('identidade', 1)).toBe('raca');
    expect(adjacentStep('revisao', 1)).toBeNull();
  });

  it('reconhece ids e rótulos', () => {
    expect(isStepId('pericias')).toBe(true);
    expect(isStepId('magia')).toBe(false);
    expect(stepLabel('secundarias')).toBe('Secundárias');
  });
});
