import { deriveSheet } from '../character/derive';
import { createCharacter } from '../character/factory';
import { STEPS } from '../character/steps';
import { GAME_DATA, findById, findTrait } from '../data';
import { ARCHETYPES, RACE_TRAIT_SUGGESTIONS, type ArchetypeDef } from '../data/archetypes';
import { GUIDE_STEPS, applyArchetype, applyItems, findArchetype, guideItems, isGuideStep, raceTraitItems } from './guide';
import { getTips } from './index';

const guerreiro = findArchetype('guerreiro')!;
const labels = (items: { label: string }[]) => items.map((i) => i.label);

describe('dados dos estilos', () => {
  it('seis estilos com ids únicos, dica para cada etapa e tudo que sugerem existe nos dados', () => {
    expect(ARCHETYPES.map((a) => a.id)).toEqual(['guerreiro', 'brutamontes', 'atirador', 'ladino', 'diplomata', 'explorador']);
    for (const a of ARCHETYPES) {
      expect(Object.keys(a.tips).sort(), a.id).toEqual([...GUIDE_STEPS].sort());
      for (const id of [...a.advantages, ...a.disadvantages]) expect(findTrait(GAME_DATA, id), `${a.id}:${id}`).toBeDefined();
      for (const s of a.skills) expect(findById(GAME_DATA.skills, s.id), `${a.id}:${s.id}`).toBeDefined();
      for (const id of a.equipment.weaponIds) expect(findById(GAME_DATA.weapons, id), `${a.id}:${id}`).toBeDefined();
      expect(findById(GAME_DATA.armors, a.equipment.armorId), a.id).toBeDefined();
      expect(findById(GAME_DATA.shields, a.equipment.shieldId), a.id).toBeDefined();
    }
    const anao = RACE_TRAIT_SUGGESTIONS.anao!;
    for (const id of [...anao.advantages, ...anao.disadvantages]) expect(findTrait(GAME_DATA, id), id).toBeDefined();
  });

  it.each(ARCHETYPES.map((a) => [a.id, a] as const))('%s cabe em 100 pontos e não gera alertas, em Humano e em Anão', (_id, archetype) => {
    for (const raceId of ['humano', 'anao'] as const) {
      const c = createCharacter();
      c.raceId = raceId;
      applyArchetype(c, archetype, GAME_DATA);
      const sheet = deriveSheet(c);
      expect(sheet.points.remaining, raceId).toBeGreaterThanOrEqual(0);
      expect(sheet.issues, raceId).toEqual([]);
      for (const { id: step } of STEPS) {
        const alerts = getTips({ character: c, sheet, step, data: GAME_DATA }, undefined, 99).filter((t) => t.kind === 'alerta');
        expect(alerts, `${raceId} ${step}`).toEqual([]);
      }
      for (const step of GUIDE_STEPS) expect(guideItems(c, archetype, step, GAME_DATA).every((i) => i.done), step).toBe(true);
    }
  });
});

describe('guideItems', () => {
  it('atributos: custo do que falta e aplicar nunca abaixa um valor já maior', () => {
    const c = createCharacter();
    c.attributes.ST = 13;
    const items = guideItems(c, guerreiro, 'atributos', GAME_DATA);
    expect(labels(items)).toEqual(['ST 12', 'DX 12', 'HT 12']);
    expect(items.map((i) => [i.done, i.cost])).toEqual([
      [true, 0],
      [false, 40],
      [false, 20],
    ]);
    applyItems(c, items);
    expect(c.attributes).toMatchObject({ ST: 13, DX: 12, HT: 12 });
  });

  it('secundárias: PV +2 do Brutamontes custa 4', () => {
    const items = guideItems(createCharacter(), findArchetype('brutamontes')!, 'secundarias', GAME_DATA);
    expect(items.map((i) => [i.label, i.cost])).toEqual([['PV +2', 4]]);
  });

  it('perícias: cobra só os pontos que faltam e não reduz o que já foi comprado', () => {
    const c = createCharacter();
    c.skills = [
      { id: 'lamina-larga', points: 2 },
      { id: 'escudo', points: 8 },
    ];
    const items = guideItems(c, guerreiro, 'pericias', GAME_DATA);
    expect(items.map((i) => [i.label, i.cost, i.done])).toEqual([
      ['Espadas de Lâmina Larga', 2, false],
      ['Escudo', 0, true],
      ['Primeiros Socorros', 1, false],
    ]);
    expect(items[0].detail.startsWith('4 pts. ')).toBe(true);
    expect(items[2].detail.startsWith('1 pt. ')).toBe(true);
    applyItems(c, items);
    expect(c.skills).toEqual([
      { id: 'lamina-larga', points: 4 },
      { id: 'escudo', points: 8 },
      { id: 'primeiros-socorros', points: 1 },
    ]);
  });

  it('vantagens e desvantagens: pegar não duplica', () => {
    const c = createCharacter();
    c.advantages = [{ id: 'robustez-1' }];
    const items = guideItems(c, guerreiro, 'vantagens', GAME_DATA);
    expect(items.map((i) => [i.label, i.cost, i.done])).toEqual([
      ['Robustez (RD Natural 1)', 0, true],
      ['Reflexos em Combate', 15, false],
    ]);
    applyItems(c, items);
    applyItems(c, items);
    expect(c.advantages).toEqual([{ id: 'robustez-1' }, { id: 'reflexos-combate' }]);
    expect(guideItems(c, guerreiro, 'desvantagens', GAME_DATA).map((i) => i.cost)).toEqual([-10, -5]);
  });

  it('equipamento: arma, armadura e escudo sem custo em pontos', () => {
    const c = createCharacter();
    const items = guideItems(c, guerreiro, 'equipamento', GAME_DATA);
    expect(items.map((i) => [i.label, i.cost])).toEqual([
      ['Espada Larga', null],
      ['Cota de malha', null],
      ['Escudo médio', null],
    ]);
    applyItems(c, items);
    expect(c.equipment).toMatchObject({ weaponIds: ['espada-larga'], armorId: 'cota-malha', shieldId: 'escudo-medio' });
    expect(labels(guideItems(createCharacter(), findArchetype('atirador')!, 'equipamento', GAME_DATA))).toEqual([
      'Arco Composto',
      'Faca',
      'Couro',
    ]);
  });

  it('equipamento: armadura ou escudo melhor que o sugerido conta como feito e não é trocado', () => {
    const c = createCharacter();
    c.equipment.armorId = 'placas-completas';
    c.equipment.shieldId = 'escudo-grande';
    const items = guideItems(c, guerreiro, 'equipamento', GAME_DATA);
    expect(items.map((i) => [i.label, i.done])).toEqual([
      ['Espada Larga', false],
      ['Cota de malha', true],
      ['Escudo médio', true],
    ]);
    applyItems(c, items);
    expect(c.equipment).toMatchObject({ weaponIds: ['espada-larga'], armorId: 'placas-completas', shieldId: 'escudo-grande' });
  });

  it('ignora o que não existe mais nos dados', () => {
    const broken: ArchetypeDef = {
      ...guerreiro,
      advantages: ['vantagem-que-sumiu'],
      skills: [{ id: 'pericia-que-sumiu', points: 2 }],
      equipment: { weaponIds: ['arma-que-sumiu'], armorId: 'armadura-que-sumiu', shieldId: 'escudo-que-sumiu' },
    };
    const c = createCharacter();
    for (const step of ['vantagens', 'pericias', 'equipamento'] as const) expect(guideItems(c, broken, step, GAME_DATA)).toEqual([]);
  });
});

describe('traços típicos da raça', () => {
  it('Anão sugere Robustez, Resistência a Veneno e Teimosia; Humano não sugere nada', () => {
    const c = createCharacter();
    expect(raceTraitItems(c, 'vantagens', GAME_DATA)).toEqual([]);
    c.raceId = 'anao';
    expect(labels(raceTraitItems(c, 'vantagens', GAME_DATA))).toEqual(['Robustez (RD Natural 1)', 'Resistência a Veneno']);
    expect(labels(raceTraitItems(c, 'desvantagens', GAME_DATA))).toEqual(['Teimosia']);
    expect(raceTraitItems(c, 'pericias', GAME_DATA)).toEqual([]);
  });
});

test('findArchetype e isGuideStep', () => {
  expect(findArchetype(null)).toBeUndefined();
  expect(findArchetype('classe-que-nao-existe')).toBeUndefined();
  expect(isGuideStep('pericias')).toBe(true);
  expect(isGuideStep('raca')).toBe(false);
});
