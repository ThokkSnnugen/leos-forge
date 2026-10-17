import { createCharacter } from '../character/factory';
import { GAME_DATA } from '../data';
import { applyItems, findArchetype, guideItems } from './guide';
import { archetypeProgress } from './rules/archetype-progress';
import { contextFor, tipIds } from './test-helpers';

const guerreiro = findArchetype('guerreiro')!;

function withStyle() {
  const c = createCharacter();
  c.archetypeId = 'guerreiro';
  return c;
}

describe('archetypeProgress', () => {
  it('sem estilo, convida a escolher um em Identidade, Atributos e Perícias', () => {
    const c = createCharacter();
    expect(tipIds(archetypeProgress, c, 'identidade')).toEqual(['estilo-escolher']);
    expect(tipIds(archetypeProgress, c, 'pericias')).toEqual(['estilo-escolher']);
    expect(tipIds(archetypeProgress, c, 'equipamento')).toEqual([]);
  });

  it('com estilo, diz o que falta na etapa', () => {
    const [tip] = archetypeProgress.evaluate(contextFor(withStyle(), 'atributos'));
    expect(tip).toMatchObject({ id: 'estilo-atributos', kind: 'sugestao' });
    expect(tip.text).toBe('Guerreiro de espada e escudo: faltam 3 sugestões nesta etapa (ST 12, DX 12, HT 12).');
  });

  it('etapa em dia aponta a próxima etapa com sugestões pendentes', () => {
    const c = withStyle();
    applyItems(c, guideItems(c, guerreiro, 'atributos', GAME_DATA));
    const [tip] = archetypeProgress.evaluate(contextFor(c, 'atributos'));
    expect(tip).toMatchObject({ id: 'estilo-proxima-vantagens', action: { label: 'Ir para Vantagens', step: 'vantagens' } });
  });

  it('fora das etapas de compra, aponta a primeira etapa com sugestões pendentes', () => {
    const [tip] = archetypeProgress.evaluate(contextFor(withStyle(), 'identidade'));
    expect(tip).toMatchObject({
      id: 'estilo-proxima-atributos',
      kind: 'contexto',
      text: 'Guerreiro de espada e escudo: há sugestões esperando em Atributos.',
      action: { label: 'Ir para Atributos', step: 'atributos' },
    });
    expect(tipIds(archetypeProgress, withStyle(), 'raca')).toEqual(['estilo-proxima-atributos']);
  });

  it('com tudo feito, fica quieto em qualquer etapa', () => {
    const c = withStyle();
    for (const step of ['atributos', 'vantagens', 'desvantagens', 'pericias', 'equipamento'] as const) {
      applyItems(c, guideItems(c, guerreiro, step, GAME_DATA));
    }
    expect(tipIds(archetypeProgress, c, 'equipamento')).toEqual([]);
    expect(tipIds(archetypeProgress, c, 'revisao')).toEqual([]);
  });

  it('quem escolheu montar sem sugestões não recebe dicas de estilo; em Revisão o Bram não insiste', () => {
    const c = createCharacter();
    c.archetypeId = 'nenhum';
    for (const step of ['identidade', 'atributos', 'pericias'] as const) expect(tipIds(archetypeProgress, c, step)).toEqual([]);
    expect(tipIds(archetypeProgress, withStyle(), 'revisao')).toEqual([]);
  });

  it('lista no máximo três sugestões e indica que há mais', () => {
    const c = createCharacter();
    c.archetypeId = 'explorador';
    const [tip] = archetypeProgress.evaluate(contextFor(c, 'pericias'));
    expect(tip.text).toBe('Explorador e curandeiro: faltam 7 sugestões nesta etapa (Sobrevivência, Navegação, Primeiros Socorros…).');
  });
});
