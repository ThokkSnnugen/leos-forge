# Montador GURPS — Fase 2b (Anão sem custo e sugestões por estilo): Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Atender dois pedidos do jogador feitos durante a Fase 2: (1) o Anão vira uma raça sem custo e sem bônus, como o Humano — a raça muda aparência e estatura, e quem escolhe os traços é o jogador; (2) o assistente ganha sugestões por estilo ("Pensando em um guerreiro de espada e escudo?", "Quer um porradeiro?"...), com botões que aplicam atributos, vantagens, desvantagens, perícias e equipamento em cada etapa.

**Architecture:** Raças continuam no motor (`attrMods`, `secondaryMods`, `traitIds`), só os dados do Anão ficam vazios; uma raça de teste em `__fixtures__` mantém essas regras cobertas. Estilos são dados (`src/data/archetypes.ts`) mais um módulo puro (`src/advisor/guide.ts`) que transforma estilo + etapa em itens com custo, estado e receita de aplicação. O personagem guarda só `archetypeId`; o quadro `StepGuide` no topo das etapas e uma regra nova do Bram (`archetypeProgress`) leem esse campo.

**Tech Stack:** React 18.3.1, TypeScript 5.6.3 (strict), Zustand 5.0.1, Zod 3.23.8, Vitest 2.1.5, Testing Library. Sem dependências novas.

**Spec:** `docs/superpowers/specs/2026-10-14-montador-personagem-gurps-design.md` (seções 2, 3, 5, 6 e 17) e os pedidos do jogador de 2026-10-16. Este plano continua `docs/superpowers/plans/2026-10-16-montador-fase-2-avatar.md` (Tarefas 10 a 12; a Tarefa 9 daquele plano roda depois desta).

## Global Constraints

- TypeScript em modo `strict`; `npm run typecheck` (app e scripts) e `npm test` passam ao fim de cada tarefa, sem avisos na saída dos testes.
- Todo texto do app em português do Brasil; identificadores de código em inglês.
- `Character` guarda só escolhas; `schemaVersion` continua 1. Campo novo entra com valor padrão no Zod, para personagens salvos antes continuarem abrindo.
- Classes não existem: quem define o personagem são as perícias. Estilos são só guia — escolher um estilo não muda nenhuma regra nem custo.
- Nenhuma raça custa pontos nem dá bônus (regra da mesa). As fontes do mestre (gerador HTML, Combate Lite e planilha) não definem modelos raciais; traços típicos de anão aparecem só como sugestão opcional.
- Todo pacote de estilo cabe em 100 pontos, com desvantagens dentro de −40, e não gera alerta do assistente em nenhuma etapa, tanto em Humano quanto em Anão.
- Seletores do Zustand devolvem referências estáveis.
- Mensagens de commit no padrão `tipo: descrição` e terminando com a linha `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Personagem salvo antes desta fase** (sem `archetypeId`; Anão salvo com Robustez escolhida à mão) — abre normalmente, sem estilo, e nada some. Teste na Tarefa 11 (`migrateCharacter`) e na Tarefa 10 (troca de raça mantém traços).
2. **Aplicar sugestão por cima do que o jogador já comprou** (ST 13 com sugestão de 12, perícia com mais pontos que o sugerido) — nunca abaixa nada nem duplica traço. Testes na Tarefa 11 (`guideItems`/`applyItems`).
3. **Estilo ou id sugerido que não existe mais nos dados** — é ignorado, sem exceção. Teste na Tarefa 11.
4. **Pacote completo de um estilo** — cabe no orçamento e não dispara alertas (ST mínima, arma sem perícia, escudo com arma de duas mãos). Teste invariante na Tarefa 11.
5. **Prévia ao passar o mouse num botão de sugestão** — some quando o botão é clicado (o botão vira "Feito" e o mouse nunca "sai" dele). Teste na Tarefa 12.

---

## Mapa de arquivos

```
src/data/types.ts              fonte nova 'mesa' ("Regra da mesa")
src/data/races.ts              Anão sem custo, sem bônus, sem traços
src/data/archetypes.ts (novo)  seis estilos + traços típicos por raça
src/character/__fixtures__/races.ts (novo)  raça de teste com modificadores
src/character/types.ts, factory.ts, schema.ts   archetypeId
src/advisor/guide.ts (novo)    itens de sugestão por etapa
src/advisor/rules/archetype-progress.ts (novo), rules/index.ts
src/ui/creator/StepGuide.tsx (novo), CreatorScreen.tsx, src/ui/theme.css
docs/superpowers/specs/2026-10-14-montador-personagem-gurps-design.md
```

---

### Task 10: Anão sem custo nem bônus

**Files:**
- Modify: `src/data/types.ts` (fonte `mesa`), `src/data/races.ts` (entrada do Anão), `docs/superpowers/specs/2026-10-14-montador-personagem-gurps-design.md`
- Create: `src/character/__fixtures__/races.ts`
- Test: `src/data/data.test.ts`, `src/character/derive-points.test.ts`, `src/character/derive-traits.test.ts`, `src/character/derive.test.ts`, `src/advisor/suggestions.test.ts`, `src/ui/creator/steps/basic-steps.test.tsx`, `src/ui/creator/steps/traits-step.test.tsx`

**Interfaces:**
- Consumes: `RaceDef`, `GameData`, `GAME_DATA`, `raceCost`, `derivePoints`, `deriveTraits`, `deriveSheet`, `raceContext` (Fase 1).
- Produces: `Source` ganha `'mesa'` com rótulo `"Regra da mesa"`; Anão com `attrMods: {}`, `secondaryMods: {}`, `traitIds: []`, `provisional: false`, `source: 'mesa'` e duas dicas novas; fixture `TEST_RACE` (id `'anao'`, HT +1, Deslocamento −1, traços `robustez-1`, `resistencia-veneno`, `teimosia`, provisória) e `TEST_DATA` (`GAME_DATA` com `TEST_RACE` no lugar do Anão).

- [ ] **Step 1: Criar a raça de teste**

As raças reais deixam de ter modificadores, mas o motor continua aplicando os de qualquer raça. Esta fixture mantém essas regras testadas.

`src/character/__fixtures__/races.ts`:

```ts
import { GAME_DATA } from '../../data';
import type { GameData, RaceDef } from '../../data/types';

/**
 * Raça só para testes, com modificadores. As raças reais (Humano e Anão) não custam pontos
 * nem dão bônus; esta cobre as regras de raça que continuam no motor.
 */
export const TEST_RACE: RaceDef = {
  id: 'anao',
  name: 'Raça de teste',
  summary: 'Raça com modificadores, só para testes.',
  attrMods: { HT: 1 },
  secondaryMods: { Move: -1 },
  traitIds: ['robustez-1', 'resistencia-veneno', 'teimosia'],
  tips: ['Primeira dica da raça de teste.', 'Segunda dica da raça de teste.'],
  provisional: true,
  source: 'provisorio',
};

/** Dados do jogo com a raça de teste no lugar do Anão (mesmo id). */
export const TEST_DATA: GameData = {
  ...GAME_DATA,
  races: GAME_DATA.races.map((race) => (race.id === TEST_RACE.id ? TEST_RACE : race)),
};
```

- [ ] **Step 2: Reescrever os testes que dependiam do Anão com modificadores**

Em `src/data/data.test.ts`, acrescente o import depois de `import { GAME_DATA, findById, findTrait } from './index';`:

```ts
import { raceCost } from '../character/derive-points';
```

e troque o teste `Anão é provisório` por:

```ts
  it('nenhuma raça custa pontos nem dá bônus: quem escolhe os traços é o jogador', () => {
    for (const race of RACES) {
      expect(raceCost(race, GAME_DATA), race.id).toBe(0);
      expect(race.attrMods, race.id).toEqual({});
      expect(race.secondaryMods, race.id).toEqual({});
      expect(race.traitIds, race.id).toEqual([]);
      expect(race.provisional, race.id).toBe(false);
    }
    expect(findById(RACES, 'anao')?.source).toBe('mesa');
  });
```

Em `src/character/derive-points.test.ts`, acrescente antes de `import { createCharacter } from './factory';`:

```ts
import { TEST_DATA, TEST_RACE } from './__fixtures__/races';
```

troque o teste `Humano custa 0 e Anão custa 15` por:

```ts
  it('Humano e Anão custam 0', () => {
    expect(raceCost(race('humano'), GAME_DATA)).toBe(0);
    expect(raceCost(race('anao'), GAME_DATA)).toBe(0);
  });

  it('soma atributos, secundárias e traços de uma raça com modificadores', () => {
    expect(raceCost(TEST_RACE, GAME_DATA)).toBe(15);
  });
```

e troque o teste `desvantagens raciais ficam no custo da raça, fora do limite` por:

```ts
  it('desvantagens raciais ficam no custo da raça, fora do limite', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    c.disadvantages = [{ id: 'ganancia' }];
    const result = derivePoints(c, TEST_RACE, deriveTraits(c, TEST_RACE, TEST_DATA), TEST_DATA);
    expect(result).toMatchObject({ race: 15, disadvantages: -15, total: 0 });
  });
```

Em `src/character/derive-traits.test.ts`, acrescente antes de `import { createCharacter } from './factory';`:

```ts
import { TEST_DATA, TEST_RACE } from './__fixtures__/races';
```

troque as duas ocorrências de `deriveTraits(c, race('anao'), GAME_DATA)` por `deriveTraits(c, TEST_RACE, TEST_DATA)`, e o título `Anão recebe os traços raciais marcados como da raça` por `traços de uma raça com modificadores vêm marcados como da raça`.

Em `src/character/derive.test.ts`, acrescente depois de `import { draven, kael } from './__fixtures__/characters';`:

```ts
import { TEST_DATA } from './__fixtures__/races';
```

e troque o bloco `describe('Anão', ...)` inteiro por:

```ts
describe('raças', () => {
  it('Anão não muda nada na ficha: sem custo, sem bônus e sem traços prontos', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    const sheet = deriveSheet(c);
    expect(sheet.attributes.HT).toBe(10);
    expect(sheet.secondary.basicMove).toBe(5);
    expect(sheet.dr).toMatchObject({ natural: 0, total: 0 });
    expect(sheet.points.race).toBe(0);
    expect(sheet.advantages).toEqual([]);
  });

  it('raça com modificadores aplica HT +1, Deslocamento −1, RD natural 1 e custo 15', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    const sheet = deriveSheet(c, TEST_DATA);
    expect(sheet.attributes.HT).toBe(11);
    expect(sheet.secondary.basicMove).toBe(4);
    expect(sheet.secondary.dodge).toBe(8);
    expect(sheet.dr).toMatchObject({ natural: 1, total: 1 });
    expect(sheet.points.race).toBe(15);
  });
});
```

Em `src/advisor/suggestions.test.ts`, troque

```ts
import { kael } from '../character/__fixtures__/characters';
import { createCharacter } from '../character/factory';
```

por

```ts
import { kael } from '../character/__fixtures__/characters';
import { TEST_DATA } from '../character/__fixtures__/races';
import { deriveSheet } from '../character/derive';
import { createCharacter } from '../character/factory';
```

e troque o teste `Anão: aviso de provisório e duas dicas na etapa Raça` por:

```ts
  it('Anão: duas dicas na etapa Raça, sem aviso de provisório', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    expect(tipIds(raceContext, c, 'raca')).toEqual(['raca-anao-0', 'raca-anao-1']);
  });
  it('raça provisória ganha aviso para confirmar com o mestre', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    const tips = raceContext.evaluate({ character: c, sheet: deriveSheet(c, TEST_DATA), step: 'raca', data: TEST_DATA });
    expect(tips.map((t) => t.id)).toEqual(['raca-provisoria', 'raca-anao-0', 'raca-anao-1']);
  });
```

Em `src/ui/creator/steps/basic-steps.test.tsx`, troque o teste `mostra custo e traços e escolhe Anão` por:

```tsx
  it('Anão não custa pontos nem traz bônus, e pode ser escolhido', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(RaceStep);
    const anao = screen.getByRole('article', { name: 'Anão' });
    expect(within(anao).getByText('0')).toBeInTheDocument();
    expect(within(anao).queryByText('Provisório')).not.toBeInTheDocument();
    expect(within(anao).getByText('Sem modificadores: todos os pontos ficam livres.')).toBeInTheDocument();
    await user.click(within(anao).getByRole('button', { name: 'Escolher Anão' }));
    expect(current().raceId).toBe('anao');
    expect(screen.getByTestId('gasto')).toHaveTextContent('0');
    expect(within(screen.getByRole('article', { name: 'Anão' })).getByRole('button', { name: 'Escolhida' })).toBeInTheDocument();
  });
```

troque o teste `remove escolhas que passam a vir da raça` por:

```tsx
  it('mantém as vantagens e desvantagens escolhidas: Anão não traz traços prontos', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.advantages = [{ id: 'robustez-1' }, { id: 'sorte' }];
    c.disadvantages = [{ id: 'teimosia' }];
    const { current } = renderStep(RaceStep, c);
    await user.click(screen.getByRole('button', { name: 'Escolher Anão' }));
    expect(current().raceId).toBe('anao');
    expect(current().advantages).toEqual([{ id: 'robustez-1' }, { id: 'sorte' }]);
    expect(current().disadvantages).toEqual([{ id: 'teimosia' }]);
  });
```

e troque o teste `mostra o valor final com o bônus racial separado` por:

```tsx
  it('Anão começa com os mesmos atributos e sem bônus racial', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    renderStep(AttributesStep, c);
    expect(screen.getByRole('group', { name: 'HT' })).toHaveTextContent('10');
    expect(screen.queryByText(/da raça/)).not.toBeInTheDocument();
  });
```

Em `src/ui/creator/steps/traits-step.test.tsx`, troque o teste `traço da raça aparece travado` por:

```tsx
  it('Anão escolhe Robustez como qualquer um: nada vem travado da raça', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.raceId = 'anao';
    const { current } = renderStep(AdvantagesStep, c);
    const card = screen.getByRole('article', { name: 'Robustez (RD Natural 1)' });
    expect(within(card).queryByText('Da raça')).not.toBeInTheDocument();
    await user.click(within(card).getByRole('button', { name: 'Pegar' }));
    expect(current().advantages).toEqual([{ id: 'robustez-1' }]);
  });
```

- [ ] **Step 3: Rodar e ver falhar**

Run: `npx vitest run src/data src/character src/advisor src/ui/creator/steps`
Expected: FAIL nos testes do Anão real (custo 15, HT 11, traço "Da raça", source `provisorio`); os que usam `TEST_RACE` já passam.

- [ ] **Step 4: Anão sem custo nem bônus**

Em `src/data/types.ts`, troque o tipo `Source` e `SOURCE_LABEL` por:

```ts
export type Source = 'combate-lite' | 'gerador' | 'planilha' | 'basico' | 'mesa' | 'provisorio';

export const SOURCE_LABEL: Record<Source, string> = {
  'combate-lite': 'Combate Lite',
  gerador: 'Gerador antigo',
  planilha: 'Planilha Devir',
  basico: 'Módulo Básico',
  mesa: 'Regra da mesa',
  provisorio: 'Provisório',
};
```

Em `src/data/races.ts`, na entrada `id: 'anao'`, troque tudo de `summary` até `source` por:

```ts
    summary: 'Baixos, largos e teimosos. A raça não custa pontos nem dá bônus: o anão é o que você comprar para ele.',
    attrMods: {},
    secondaryMods: {},
    traitIds: [],
    tips: [
      'Ser anão não custa pontos nem dá bônus nesta mesa: a raça muda a aparência e a estatura do boneco.',
      'Quer um anão clássico? Em Vantagens e Desvantagens aparecem traços típicos (Robustez, Resistência a Veneno, Teimosia). Pegue só os que combinarem com você.',
    ],
    provisional: false,
    source: 'mesa',
```

- [ ] **Step 5: Registrar a decisão na spec**

Em `docs/superpowers/specs/2026-10-14-montador-personagem-gurps-design.md`:

- troque a linha `| Raças | Humano e Anão. Anão é provisório até o Alix confirmar os números |` por `| Raças | Humano e Anão. Nenhuma raça custa pontos nem dá bônus: a raça muda aparência e estatura, e o jogador escolhe os traços (regra da mesa) |`;
- troque a linha que começa com `| **Provisório** | Modelo racial do Anão` por `| **Regra da mesa** | Raças sem custo nem modificadores. Traços típicos de anão (Robustez, Resistência a Veneno, Teimosia) aparecem só como sugestão opcional. As fontes do mestre não definem modelos raciais |`;
- troque o item `1. Números do Anão: custo, modificadores de atributo, vantagens e desvantagens raciais.` por `1. ~~Números do Anão~~ Decidido em 2026-10-16: raças sem custo nem bônus; o jogador escolhe os traços.`

- [ ] **Step 6: Rodar os testes e o typecheck**

Run: `npm test`
Expected: toda a suíte PASS, sem avisos.

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 7: Commit**

```bash
git add src/data/types.ts src/data/races.ts src/data/data.test.ts src/character/__fixtures__/races.ts src/character/derive-points.test.ts src/character/derive-traits.test.ts src/character/derive.test.ts src/advisor/suggestions.test.ts src/ui/creator/steps/basic-steps.test.tsx src/ui/creator/steps/traits-step.test.tsx docs/superpowers/specs/2026-10-14-montador-personagem-gurps-design.md
git commit -m "feat: Anão sem custo nem bônus, traços à escolha do jogador" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Estilos de personagem — dados, guia de compras e dica do Bram

**Files:**
- Create: `src/data/archetypes.ts`, `src/advisor/guide.ts`, `src/advisor/rules/archetype-progress.ts`
- Modify: `src/character/types.ts`, `src/character/factory.ts`, `src/character/schema.ts`, `src/advisor/rules/index.ts`, `docs/superpowers/specs/2026-10-14-montador-personagem-gurps-design.md`
- Test: `src/advisor/guide.test.ts`, `src/advisor/archetype-progress.test.ts`, `src/character/schema.test.ts`

**Interfaces:**
- Consumes: `GAME_DATA`, `findById`, `findTrait`, `attributeCost`, `secondaryCost`, `ATTR_KEYS`, `stepLabel`, `getTips`, `contextFor`/`tipIds` (Fase 1); Anão sem traços (Tarefa 10).
- Produces:
  - `src/data/archetypes.ts`: `type GuideStep = 'atributos' | 'secundarias' | 'vantagens' | 'desvantagens' | 'pericias' | 'equipamento'`; `interface ArchetypeDef { id; name; question; summary; attributes; secondary; advantages; disadvantages; skills; equipment; tips: Record<GuideStep, string> }`; `ARCHETYPES` (ids `guerreiro`, `brutamontes`, `atirador`, `ladino`, `diplomata`, `explorador`); `interface RaceTraitSuggestion { title; note; advantages; disadvantages }`; `RACE_TRAIT_SUGGESTIONS: Record<RaceId, RaceTraitSuggestion | null>`.
  - `src/advisor/guide.ts`: `GUIDE_STEPS`, `isGuideStep(step)`, `findArchetype(id | null)`, `interface GuideItem { key; label; detail; cost: number | null; done; apply: CharacterRecipe }`, `guideItems(character, archetype, step, data)`, `raceTraitItems(character, step, data)`, `applyItems(draft, items)`, `applyArchetype(draft, archetype, data)`.
  - `Character.archetypeId: string | null` (padrão `null`; Zod `.nullable().default(null)`).
  - Regra `archetypeProgress` (id `estilo`) registrada em `ALL_RULES` logo depois de `twoHandedWithShield`; ids de dica `estilo-escolher`, `estilo-<etapa>`, `estilo-proxima-<etapa>`.

- [ ] **Step 1: Escrever os testes do guia**

`src/advisor/guide.test.ts`:

```ts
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
    applyItems(c, items);
    expect(c.skills).toEqual([
      { id: 'lamina-larga', points: 4 },
      { id: 'escudo', points: 8 },
      { id: 'primeiros-socorros', points: 1 },
    ]);
  });

  it('vantagens e desvantagens: pegar não duplica', () => {
    const c = createCharacter();
    c.advantages = [{ id: 'alto-limiar-dor' }];
    const items = guideItems(c, guerreiro, 'vantagens', GAME_DATA);
    expect(items.map((i) => [i.label, i.cost, i.done])).toEqual([
      ['Alto Limiar de Dor', 0, true],
      ['Reflexos em Combate', 15, false],
    ]);
    applyItems(c, items);
    applyItems(c, items);
    expect(c.advantages).toEqual([{ id: 'alto-limiar-dor' }, { id: 'reflexos-combate' }]);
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
```

`src/advisor/archetype-progress.test.ts`:

```ts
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

  it('fora das etapas de compra e com tudo feito, fica quieto', () => {
    expect(tipIds(archetypeProgress, withStyle(), 'raca')).toEqual([]);
    const c = withStyle();
    for (const step of ['atributos', 'vantagens', 'desvantagens', 'pericias', 'equipamento'] as const) {
      applyItems(c, guideItems(c, guerreiro, step, GAME_DATA));
    }
    expect(tipIds(archetypeProgress, c, 'equipamento')).toEqual([]);
  });
});
```

Em `src/character/schema.test.ts`, dentro de `describe('migrateCharacter', ...)`, antes de `it('recusa o que não é objeto', ...)`:

```ts
  it('abre personagem salvo antes das sugestões por estilo sem estilo escolhido', () => {
    const old = JSON.parse(JSON.stringify(createCharacter()));
    delete old.archetypeId;
    const result = migrateCharacter(old);
    expect(result.ok && result.character.archetypeId).toBeNull();
  });

```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/advisor src/character/schema.test.ts`
Expected: FAIL com "Failed to resolve import" para `./guide`, `../data/archetypes` e `./rules/archetype-progress`; o teste novo do schema falha porque `archetypeId` não existe.

- [ ] **Step 3: Criar os dados dos estilos**

`src/data/archetypes.ts`:

```ts
import type { SecondaryKey } from '../rules/costs';
import type { AttrKey } from '../rules/types';
import type { RaceId } from './types';

/** Etapas do Criador em que os estilos sugerem compras. */
export type GuideStep = 'atributos' | 'secundarias' | 'vantagens' | 'desvantagens' | 'pericias' | 'equipamento';

/**
 * Estilo de personagem: um guia de compras, não uma classe. Escolher um estilo não muda nenhuma regra;
 * ele só mostra, em cada etapa, o que comprar e por quê. Todos os pacotes cabem em 100 pontos.
 */
export interface ArchetypeDef {
  id: string;
  name: string;
  /** Pergunta do botão de escolha, ex.: "Pensando em um guerreiro de espada e escudo?". */
  question: string;
  summary: string;
  /** Valores comprados sugeridos (sem raça). */
  attributes: Partial<Record<AttrKey, number>>;
  /** Níveis comprados sugeridos nas secundárias. */
  secondary: Partial<Record<SecondaryKey, number>>;
  advantages: string[];
  disadvantages: string[];
  skills: { id: string; points: number }[];
  equipment: { weaponIds: string[]; armorId: string; shieldId: string };
  /** Explicação do estilo em cada etapa. */
  tips: Record<GuideStep, string>;
}

export const ARCHETYPES: ArchetypeDef[] = [
  {
    id: 'guerreiro',
    name: 'Guerreiro de espada e escudo',
    question: 'Pensando em um guerreiro de espada e escudo?',
    summary: 'Fica na linha de frente, aguenta pancada e protege o grupo: espada para atacar, escudo para bloquear.',
    attributes: { ST: 12, DX: 12, HT: 12 },
    secondary: {},
    advantages: ['alto-limiar-dor', 'reflexos-combate'],
    disadvantages: ['codigo-honra-soldado', 'senso-dever-grupo'],
    skills: [
      { id: 'lamina-larga', points: 4 },
      { id: 'escudo', points: 2 },
      { id: 'primeiros-socorros', points: 1 },
    ],
    equipment: { weaponIds: ['espada-larga'], armorId: 'cota-malha', shieldId: 'escudo-medio' },
    tips: {
      atributos: 'DX acerta e defende, ST aumenta o dano da espada e HT segura a pancada. Equilibre os três em 12.',
      secundarias: 'Com ST e HT em 12 você já tem PV e PF suficientes. Guarde os pontos para as perícias.',
      vantagens: 'Reflexos em Combate melhora todas as defesas; Alto Limiar de Dor evita perder o ataque quando você se machuca.',
      desvantagens: 'Código de Honra e Senso de Dever combinam com quem protege o grupo e dão pontos sem atrapalhar a luta.',
      pericias: 'A espada é o seu ataque e o Escudo é a sua melhor defesa. Primeiros Socorros ajuda depois da batalha.',
      equipamento: 'Espada Larga com escudo médio e cota de malha: bom dano, Bloqueio e RD 4.',
    },
  },
  {
    id: 'brutamontes',
    name: 'Brutamontes',
    question: 'Quer um porradeiro que bate forte e aguenta tudo?',
    summary: 'Força bruta: arma pesada de duas mãos, muito dano e muitos PV. Defende pouco e confia na armadura.',
    attributes: { ST: 14, DX: 11, HT: 12 },
    secondary: { HP: 2 },
    advantages: ['alto-limiar-dor'],
    disadvantages: ['mau-humor', 'sede-sangue', 'excesso-confianca'],
    skills: [
      { id: 'machado-maca', points: 8 },
      { id: 'intimidacao', points: 4 },
    ],
    equipment: { weaponIds: ['machado-batalha'], armorId: 'couro-reforcado', shieldId: 'nenhum' },
    tips: {
      atributos: 'ST é o seu dano: em 14 o Machado de Batalha bate muito forte. DX 11 basta para acertar e HT 12 aguenta a troca de golpes.',
      secundarias: '+2 PV deixam você de pé por mais tempo, e PV é barato (2 pontos cada).',
      vantagens: 'Alto Limiar de Dor: você não perde o próximo ataque quando leva dano.',
      desvantagens: 'Mau Humor, Sede de Sangue e Excesso de Confiança combinam com o estilo e rendem 25 pontos.',
      pericias: 'Treine bem a perícia da sua arma pesada. Intimidação ajuda a resolver brigas antes de começarem.',
      equipamento: 'Machado de Batalha com as duas mãos e couro reforçado. Sem escudo: a defesa é aparar e a armadura.',
    },
  },
  {
    id: 'atirador',
    name: 'Atirador',
    question: 'Prefere acertar os inimigos de longe?',
    summary: 'Fica atrás da linha de frente e derruba alvos com o arco. Precisa de DX alta e de um plano para quando o inimigo chegar perto.',
    attributes: { DX: 13, HT: 11 },
    secondary: { Per: 2 },
    advantages: ['faro-perigo'],
    disadvantages: ['curiosidade', 'senso-dever-grupo'],
    skills: [
      { id: 'arco', points: 8 },
      { id: 'faca', points: 1 },
      { id: 'furtividade', points: 2 },
      { id: 'sobrevivencia', points: 1 },
    ],
    equipment: { weaponIds: ['arco-composto', 'faca'], armorId: 'couro', shieldId: 'nenhum' },
    tips: {
      atributos: 'DX é tudo para quem atira: ela entra direto no NH do arco. ST 10 já aproveita todo o Arco Composto.',
      secundarias: 'Percepção alta ajuda a ver o inimigo primeiro e a não ser pego de surpresa.',
      vantagens: 'Faro para Perigo avisa de emboscadas antes que elas aconteçam.',
      desvantagens: 'Curiosidade e Senso de Dever rendem pontos sem atrapalhar quem luta de longe.',
      pericias: 'Concentre pontos no Arco. Faca é o plano B quando chegam perto; Furtividade e Sobrevivência ajudam a caçar e a se esconder.',
      equipamento: 'Arco Composto para o dano, faca na cintura e couro leve para não pesar.',
    },
  },
  {
    id: 'ladino',
    name: 'Ladino',
    question: 'Quer entrar sem ser visto e abrir qualquer fechadura?',
    summary: 'Age nas sombras: espiona, arromba, furta e ataca de surpresa. Evita a luta aberta.',
    attributes: { DX: 13, IQ: 11 },
    secondary: { Per: 1 },
    advantages: ['sorte'],
    disadvantages: ['ganancia', 'curiosidade'],
    skills: [
      { id: 'furtividade', points: 4 },
      { id: 'arrombamento', points: 2 },
      { id: 'punga', points: 2 },
      { id: 'escalar', points: 2 },
      { id: 'faca', points: 2 },
    ],
    equipment: { weaponIds: ['faca'], armorId: 'roupas-reforcadas', shieldId: 'nenhum' },
    tips: {
      atributos: 'DX alimenta Furtividade, Punga, Escalar e a faca. IQ ajuda a arrombar fechaduras e a notar armadilhas.',
      secundarias: 'Um ponto de Percepção a mais ajuda a notar guardas e armadilhas.',
      vantagens: 'Sorte deixa repetir as rolagens que dão errado na pior hora.',
      desvantagens: 'Ganância e Curiosidade são a cara do ladino e rendem 20 pontos.',
      pericias: 'Furtividade é a base. Arrombamento, Punga e Escalar abrem caminho; a faca resolve quando dá errado.',
      equipamento: 'Faca e roupas reforçadas: leve, silencioso e fácil de esconder.',
    },
  },
  {
    id: 'diplomata',
    name: 'Diplomata',
    question: 'Prefere resolver tudo na conversa?',
    summary: 'Convence, negocia e lidera. Abre portas que espada nenhuma abre, mas precisa do grupo quando a briga começa.',
    attributes: { IQ: 13, DX: 11 },
    secondary: {},
    advantages: ['rico-confortavel'],
    disadvantages: ['senso-dever-grupo', 'excesso-confianca'],
    skills: [
      { id: 'diplomacia', points: 4 },
      { id: 'persuasao', points: 4 },
      { id: 'etiqueta', points: 1 },
      { id: 'comerciar', points: 2 },
      { id: 'lideranca', points: 2 },
      { id: 'florete', points: 2 },
    ],
    equipment: { weaponIds: ['florete'], armorId: 'roupas-reforcadas', shieldId: 'nenhum' },
    tips: {
      atributos: 'IQ alimenta todas as perícias sociais, além de Vontade e Percepção. DX 11 garante um mínimo com o florete.',
      secundarias: 'Seu IQ alto já sobe Vontade e Percepção. Não precisa comprar secundárias.',
      vantagens: 'Ser rico abre portas, compra informação e paga o equipamento do grupo.',
      desvantagens: 'Senso de Dever e Excesso de Confiança combinam com quem fala pelo grupo.',
      pericias: 'Diplomacia e Persuasão são o centro. Etiqueta, Comerciar e Liderança completam; o florete é para emergências.',
      equipamento: 'Florete e roupas reforçadas: elegante e leve para os salões.',
    },
  },
  {
    id: 'explorador',
    name: 'Explorador e curandeiro',
    question: 'Quer guiar o grupo pela estrada e cuidar dos feridos?',
    summary: 'Conhece a natureza, acha o caminho, trata ferimentos e aguenta viagens longas. Útil em qualquer aventura.',
    attributes: { IQ: 12, HT: 12, DX: 11 },
    secondary: { FP: 2 },
    advantages: ['recuperacao-rapida'],
    disadvantages: ['senso-dever-grupo', 'curiosidade'],
    skills: [
      { id: 'sobrevivencia', points: 2 },
      { id: 'navegacao', points: 2 },
      { id: 'primeiros-socorros', points: 2 },
      { id: 'tatica', points: 2 },
      { id: 'cajado', points: 4 },
      { id: 'cavalgar', points: 1 },
      { id: 'nadar', points: 1 },
    ],
    equipment: { weaponIds: ['bordao'], armorId: 'couro', shieldId: 'nenhum' },
    tips: {
      atributos: 'IQ sustenta as perícias de viagem e de cura; HT aguenta marchas longas e o frio.',
      secundarias: '+2 PF deixam você andar e trabalhar mais antes de cansar.',
      vantagens: 'Recuperação Rápida devolve PV mais depressa entre as lutas.',
      desvantagens: 'Senso de Dever e Curiosidade combinam com quem cuida do grupo e explora o desconhecido.',
      pericias: 'Sobrevivência, Navegação e Primeiros Socorros são o coração do estilo. O bordão apara muito bem (+2).',
      equipamento: 'Bordão para aparar e couro para as viagens.',
    },
  },
];

export interface RaceTraitSuggestion {
  title: string;
  note: string;
  advantages: string[];
  disadvantages: string[];
}

/** Traços típicos de cada raça. Só sugestões: a raça não dá nem custa nada nesta mesa. */
export const RACE_TRAIT_SUGGESTIONS: Record<RaceId, RaceTraitSuggestion | null> = {
  humano: null,
  anao: {
    title: 'Típico de anão',
    note: 'Traços típicos de anão. São opcionais: pegue só os que combinarem com o seu personagem.',
    advantages: ['robustez-1', 'resistencia-veneno'],
    disadvantages: ['teimosia'],
  },
};
```

- [ ] **Step 4: Guardar o estilo escolhido no personagem**

Em `src/character/types.ts`, logo depois de `raceId: RaceId;` dentro de `Character`:

```ts
  /** Estilo escolhido nas sugestões (ver data/archetypes.ts). Só guia as dicas; não muda nenhuma regra. */
  archetypeId: string | null;
```

Em `src/character/factory.ts`, logo depois de `raceId: 'humano',`:

```ts
    archetypeId: null,
```

Em `src/character/schema.ts`, logo depois de `raceId: z.enum(['humano', 'anao']),`:

```ts
  // Personagens salvos antes das sugestões por estilo não têm este campo.
  archetypeId: z.string().nullable().default(null),
```

- [ ] **Step 5: Criar o guia de compras**

`src/advisor/guide.ts`:

```ts
import type { Character, CharacterRecipe } from '../character/types';
import { findById, findTrait } from '../data';
import { ARCHETYPES, RACE_TRAIT_SUGGESTIONS, type ArchetypeDef, type GuideStep } from '../data/archetypes';
import type { GameData } from '../data/types';
import { attributeCost, secondaryCost, type SecondaryKey } from '../rules/costs';
import { ATTR_KEYS } from '../rules/types';

export const GUIDE_STEPS: readonly GuideStep[] = ['atributos', 'secundarias', 'vantagens', 'desvantagens', 'pericias', 'equipamento'];

export function isGuideStep(step: string): step is GuideStep {
  return (GUIDE_STEPS as readonly string[]).includes(step);
}

export function findArchetype(id: string | null): ArchetypeDef | undefined {
  return id === null ? undefined : ARCHETYPES.find((a) => a.id === id);
}

/** Uma compra sugerida, com o que ela custa agora e a receita que a aplica. */
export interface GuideItem {
  key: string;
  label: string;
  detail: string;
  /** Pontos que aplicar custa agora (null para equipamento, que não custa pontos). */
  cost: number | null;
  done: boolean;
  apply: CharacterRecipe;
}

/** Mesmos rótulos curtos da tela de Secundárias. */
const SECONDARY_NAME: Record<SecondaryKey, string> = {
  HP: 'PV',
  Will: 'Vontade',
  Per: 'Percepção',
  FP: 'PF',
  SpeedQuarters: 'Vel. Básica',
  Move: 'Deslocamento',
};

function traitItems(character: Character, ids: string[], kind: 'advantages' | 'disadvantages', data: GameData): GuideItem[] {
  const picked = new Set(character[kind].map((p) => p.id));
  return ids.flatMap((id) => {
    const trait = findTrait(data, id);
    if (!trait) return [];
    const done = picked.has(id);
    return [
      {
        key: `traco-${id}`,
        label: trait.name,
        detail: trait.why,
        cost: done ? 0 : trait.cost,
        done,
        apply: (d: Character) => {
          if (!d[kind].some((p) => p.id === id)) d[kind].push({ id });
        },
      },
    ];
  });
}

/** Sugestões de um estilo para uma etapa. Ids que não existem mais nos dados são ignorados. */
export function guideItems(character: Character, archetype: ArchetypeDef, step: GuideStep, data: GameData): GuideItem[] {
  switch (step) {
    case 'atributos':
      return ATTR_KEYS.flatMap((k) => {
        const target = archetype.attributes[k];
        if (target === undefined) return [];
        const current = character.attributes[k];
        const done = current >= target;
        return [
          {
            key: `atributo-${k}`,
            label: `${k} ${target}`,
            detail: `Hoje: ${k} ${current}`,
            cost: done ? 0 : attributeCost(k, target) - attributeCost(k, current),
            done,
            apply: (d: Character) => {
              d.attributes[k] = Math.max(d.attributes[k], target);
            },
          },
        ];
      });
    case 'secundarias':
      return (Object.entries(archetype.secondary) as [SecondaryKey, number][]).map(([key, target]) => {
        const current = character.secondaryDeltas[key];
        const done = current >= target;
        return {
          key: `secundaria-${key}`,
          label: `${SECONDARY_NAME[key]} +${target}`,
          detail: `Hoje: +${current}`,
          cost: done ? 0 : secondaryCost(key, target) - secondaryCost(key, current),
          done,
          apply: (d: Character) => {
            d.secondaryDeltas[key] = Math.max(d.secondaryDeltas[key], target);
          },
        };
      });
    case 'vantagens':
      return traitItems(character, archetype.advantages, 'advantages', data);
    case 'desvantagens':
      return traitItems(character, archetype.disadvantages, 'disadvantages', data);
    case 'pericias':
      return archetype.skills.flatMap(({ id, points }) => {
        const skill = findById(data.skills, id);
        if (!skill) return [];
        const current = character.skills.find((s) => s.id === id)?.points ?? 0;
        const done = current >= points;
        return [
          {
            key: `pericia-${id}`,
            label: skill.name,
            detail: `${points} pts. ${skill.summary}`,
            cost: done ? 0 : points - current,
            done,
            apply: (d: Character) => {
              const pick = d.skills.find((s) => s.id === id);
              if (pick) pick.points = Math.max(pick.points, points);
              else d.skills.push({ id, points });
            },
          },
        ];
      });
    case 'equipamento': {
      const { weaponIds, armorId, shieldId } = archetype.equipment;
      const items: GuideItem[] = weaponIds.flatMap((id) => {
        const weapon = findById(data.weapons, id);
        if (!weapon) return [];
        return [
          {
            key: `arma-${id}`,
            label: weapon.name,
            detail: 'Arma',
            cost: null,
            done: character.equipment.weaponIds.includes(id),
            apply: (d: Character) => {
              if (!d.equipment.weaponIds.includes(id)) d.equipment.weaponIds.push(id);
            },
          },
        ];
      });
      const armor = findById(data.armors, armorId);
      if (armor && armor.dr > 0) {
        items.push({
          key: `armadura-${armorId}`,
          label: armor.name,
          detail: `Armadura (RD ${armor.dr})`,
          cost: null,
          done: character.equipment.armorId === armorId,
          apply: (d: Character) => {
            d.equipment.armorId = armorId;
          },
        });
      }
      const shield = findById(data.shields, shieldId);
      if (shield && shield.blockMod !== null) {
        items.push({
          key: `escudo-${shieldId}`,
          label: shield.name,
          detail: 'Escudo',
          cost: null,
          done: character.equipment.shieldId === shieldId,
          apply: (d: Character) => {
            d.equipment.shieldId = shieldId;
          },
        });
      }
      return items;
    }
  }
}

/** Traços típicos da raça (só em Vantagens e Desvantagens). */
export function raceTraitItems(character: Character, step: GuideStep, data: GameData): GuideItem[] {
  const suggestion = RACE_TRAIT_SUGGESTIONS[character.raceId];
  if (!suggestion) return [];
  if (step === 'vantagens') return traitItems(character, suggestion.advantages, 'advantages', data);
  if (step === 'desvantagens') return traitItems(character, suggestion.disadvantages, 'disadvantages', data);
  return [];
}

/** Aplica as sugestões que ainda faltam. */
export function applyItems(draft: Character, items: readonly GuideItem[]): void {
  for (const item of items) if (!item.done) item.apply(draft);
}

/** Aplica o estilo inteiro, etapa por etapa (usado nos testes do pacote). */
export function applyArchetype(draft: Character, archetype: ArchetypeDef, data: GameData): void {
  for (const step of GUIDE_STEPS) applyItems(draft, guideItems(draft, archetype, step, data));
}
```

- [ ] **Step 6: Criar a dica do Bram e registrar**

`src/advisor/rules/archetype-progress.ts`:

```ts
import { stepLabel } from '../../character/steps';
import { GUIDE_STEPS, findArchetype, guideItems, isGuideStep } from '../guide';
import type { AdvisorRule } from '../types';

/** Bram acompanha o estilo escolhido: o que falta nesta etapa e para onde ir depois. */
export const archetypeProgress: AdvisorRule = {
  id: 'estilo',
  steps: 'todas',
  evaluate: ({ character, step, data }) => {
    const archetype = findArchetype(character.archetypeId);
    if (!archetype) {
      if (step !== 'identidade' && step !== 'atributos' && step !== 'pericias') return [];
      return [
        {
          id: 'estilo-escolher',
          kind: 'contexto',
          text: 'Não sabe por onde começar? Escolha um estilo no quadro de sugestões e eu mostro o que comprar em cada etapa.',
        },
      ];
    }
    if (!isGuideStep(step)) return [];
    const pending = guideItems(character, archetype, step, data).filter((item) => !item.done);
    if (pending.length > 0) {
      const names = pending.slice(0, 3).map((item) => item.label).join(', ');
      return [
        {
          id: `estilo-${step}`,
          kind: 'sugestao',
          text: `${archetype.name}: ${pending.length === 1 ? 'falta 1 sugestão' : `faltam ${pending.length} sugestões`} nesta etapa (${names}).`,
        },
      ];
    }
    const nextStep = GUIDE_STEPS.slice(GUIDE_STEPS.indexOf(step) + 1).find((s) =>
      guideItems(character, archetype, s, data).some((item) => !item.done),
    );
    if (!nextStep) return [];
    return [
      {
        id: `estilo-proxima-${nextStep}`,
        kind: 'contexto',
        text: `Esta etapa já está como o estilo ${archetype.name} sugere. Próximo passo: ${stepLabel(nextStep)}.`,
        action: { label: `Ir para ${stepLabel(nextStep)}`, step: nextStep },
      },
    ];
  },
};
```

Em `src/advisor/rules/index.ts`, acrescente `import { archetypeProgress } from './archetype-progress';` logo depois de `import type { AdvisorRule } from '../types';`, e acrescente `archetypeProgress,` na lista `ALL_RULES` logo depois de `twoHandedWithShield,`.

- [ ] **Step 7: Registrar na spec**

Em `docs/superpowers/specs/2026-10-14-montador-personagem-gurps-design.md`, depois do parágrafo que começa com `Mentor em pixel art no canto do painel direito`, acrescente um parágrafo novo:

```markdown
**Sugestões por estilo.** Um quadro no topo das etapas pergunta que tipo de personagem o jogador quer montar (guerreiro de espada e escudo, brutamontes, atirador, ladino, diplomata, explorador e curandeiro). Escolhido um estilo, cada etapa de compra mostra o que comprar e por quê, com botões que aplicam a sugestão, e o Bram avisa o que falta. O estilo não é classe: não muda nenhuma regra, e o jogador pode trocar ou montar sem sugestões. Todo pacote cabe em 100 pontos.
```

- [ ] **Step 8: Rodar os testes e o typecheck**

Run: `npx vitest run src/advisor src/character`
Expected: PASS (guide 15, archetype-progress 4, schema com o teste novo).

Run: `npm test`
Expected: toda a suíte PASS, sem avisos.

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 9: Commit**

```bash
git add src/data/archetypes.ts src/advisor/guide.ts src/advisor/guide.test.ts src/advisor/rules/archetype-progress.ts src/advisor/archetype-progress.test.ts src/advisor/rules/index.ts src/character/types.ts src/character/factory.ts src/character/schema.ts src/character/schema.test.ts docs/superpowers/specs/2026-10-14-montador-personagem-gurps-design.md
git commit -m "feat: estilos de personagem com guia de compras e dica do Bram" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 12: Quadro de sugestões no Criador

**Files:**
- Create: `src/ui/creator/StepGuide.tsx`
- Modify: `src/ui/creator/CreatorScreen.tsx`, `src/ui/theme.css`
- Test: `src/ui/creator/StepGuide.test.tsx`, `src/ui/creator/CreatorScreen.test.tsx`

**Interfaces:**
- Consumes: tudo de `src/advisor/guide.ts` e `src/data/archetypes.ts` (Tarefa 11); `usePreview` (`setPatch`), `stepLabel`, `formatCost`, `GAME_DATA` (Fase 1).
- Produces: `StepGuide({ character, step, update })` — região "Sugestões" em Identidade e nas seis etapas de compra (nada em Raça, Aparência e Revisão). Sem estilo: grupo "Estilos" com seis botões (a pergunta de cada estilo; em Identidade, também o resumo) e "Montar sem sugestões" quando há estilo. Com estilo numa etapa de compra: título "Sugestões para <nome>", botão "Trocar estilo", a dica da etapa, a lista "Sugestões de <Etapa>" com um botão por item (nome acessível "<verbo> <item>": Aplicar, Comprar, Pegar, Adicionar, Equipar) ou o selo "Feito", e o botão "Aplicar todos" / "Comprar todas" / "Pegar todas" / "Adicionar todas" / "Equipar tudo" quando faltam dois ou mais. Em Vantagens e Desvantagens do Anão, bloco "Típico de anão" com a lista "Traços típicos da raça". Passar o mouse num botão mostra a prévia nos gráficos e na barra de pontos; clicar limpa a prévia.

- [ ] **Step 1: Escrever os testes**

`src/ui/creator/StepGuide.test.tsx`:

```tsx
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createCharacter } from '../../character/factory';
import type { StepId } from '../../character/steps';
import type { Character, CharacterRecipe } from '../../character/types';
import { usePreview } from '../../store/preview';
import { StepGuide } from './StepGuide';

function renderGuide(step: StepId, initial: Character = createCharacter()) {
  let latest = initial;
  function Harness() {
    const [character, setCharacter] = useState(initial);
    latest = character;
    const update = (recipe: CharacterRecipe) =>
      setCharacter((previous) => {
        const draft = structuredClone(previous);
        recipe(draft);
        return draft;
      });
    return <StepGuide character={character} step={step} update={update} />;
  }
  const result = render(<Harness />);
  return { ...result, current: () => latest };
}

function styled(archetypeId: string) {
  const c = createCharacter();
  c.archetypeId = archetypeId;
  return c;
}

beforeEach(() => usePreview.setState({ patch: null }));

describe('StepGuide', () => {
  it('em Identidade mostra os seis estilos e guarda a escolha', async () => {
    const user = userEvent.setup();
    const { current } = renderGuide('identidade');
    const styles = screen.getByRole('group', { name: 'Estilos' });
    expect(within(styles).getAllByRole('button')).toHaveLength(6);
    expect(screen.getByText(/aqui não existem classes/)).toBeInTheDocument();
    await user.click(within(styles).getByRole('button', { name: /Quer um porradeiro/ }));
    expect(current().archetypeId).toBe('brutamontes');
    expect(within(styles).getByRole('button', { name: /Quer um porradeiro/ })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Montar sem sugestões' }));
    expect(current().archetypeId).toBeNull();
  });

  it('sem estilo, as etapas de compra também oferecem a escolha', () => {
    renderGuide('pericias');
    expect(screen.getByRole('group', { name: 'Estilos' })).toBeInTheDocument();
  });

  it('não aparece em Raça, Aparência e Revisão', () => {
    for (const step of ['raca', 'aparencia', 'revisao'] as const) {
      const { unmount } = renderGuide(step, styled('guerreiro'));
      expect(screen.queryByRole('region', { name: 'Sugestões' })).not.toBeInTheDocument();
      unmount();
    }
  });

  it('em Perícias explica o estilo e adiciona a perícia sugerida', async () => {
    const user = userEvent.setup();
    const { current } = renderGuide('pericias', styled('guerreiro'));
    expect(screen.getByRole('heading', { name: 'Sugestões para Guerreiro de espada e escudo' })).toBeInTheDocument();
    expect(screen.getByText(/A espada é o seu ataque/)).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Sugestões de Perícias' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    await user.click(within(list).getByRole('button', { name: 'Adicionar Espadas de Lâmina Larga' }));
    expect(current().skills).toEqual([{ id: 'lamina-larga', points: 4 }]);
    expect(within(list).getByText('Feito')).toBeInTheDocument();
  });

  it('"Aplicar todos" compra todos os atributos sugeridos', async () => {
    const user = userEvent.setup();
    const { current } = renderGuide('atributos', styled('guerreiro'));
    expect(screen.getByText('+40 pts')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Aplicar todos' }));
    expect(current().attributes).toMatchObject({ ST: 12, DX: 12, HT: 12 });
    expect(screen.queryByRole('button', { name: 'Aplicar todos' })).not.toBeInTheDocument();
  });

  it('passar o mouse mostra a prévia e clicar limpa a prévia', async () => {
    const user = userEvent.setup();
    renderGuide('atributos', styled('guerreiro'));
    const button = screen.getByRole('button', { name: 'Aplicar DX 12' });
    await user.hover(button);
    expect(usePreview.getState().patch).not.toBeNull();
    await user.click(button);
    expect(usePreview.getState().patch).toBeNull();
  });

  it('"Equipar tudo" equipa arma, armadura e escudo', async () => {
    const user = userEvent.setup();
    const { current } = renderGuide('equipamento', styled('guerreiro'));
    await user.click(screen.getByRole('button', { name: 'Equipar tudo' }));
    expect(current().equipment).toMatchObject({ weaponIds: ['espada-larga'], armorId: 'cota-malha', shieldId: 'escudo-medio' });
  });

  it('etapa sem compras no estilo avisa que não há nada a fazer', () => {
    renderGuide('secundarias', styled('guerreiro'));
    expect(screen.getByText('Nada para comprar nesta etapa com este estilo.')).toBeInTheDocument();
  });

  it('"Trocar estilo" volta para a escolha', async () => {
    const user = userEvent.setup();
    const { current } = renderGuide('vantagens', styled('ladino'));
    await user.click(screen.getByRole('button', { name: 'Trocar estilo' }));
    expect(current().archetypeId).toBeNull();
    expect(screen.getByRole('group', { name: 'Estilos' })).toBeInTheDocument();
  });

  it('Anão vê traços típicos opcionais, com ou sem estilo', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.raceId = 'anao';
    const { current } = renderGuide('vantagens', c);
    expect(screen.getByRole('heading', { name: 'Típico de anão' })).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Traços típicos da raça' });
    await user.click(within(list).getByRole('button', { name: 'Pegar Robustez (RD Natural 1)' }));
    expect(current().advantages).toEqual([{ id: 'robustez-1' }]);
  });
});
```

Em `src/ui/creator/CreatorScreen.test.tsx`, antes de `it('personagem inexistente mostra aviso', ...)`:

```tsx
  it('sugestões por estilo acompanham as etapas e aplicam no personagem', async () => {
    const user = userEvent.setup();
    const id = useCharacters.getState().createCharacter();
    openCreator(id);
    const guide = screen.getByRole('region', { name: 'Sugestões' });
    await user.click(within(guide).getByRole('button', { name: /Prefere acertar os inimigos de longe/ }));
    expect(useCharacters.getState().characters[id].archetypeId).toBe('atirador');
    await user.click(screen.getByRole('link', { name: /Perícias/ }));
    const skills = await screen.findByRole('list', { name: 'Sugestões de Perícias' });
    await user.click(within(skills).getByRole('button', { name: 'Adicionar Arco' }));
    expect(useCharacters.getState().characters[id].skills).toEqual([{ id: 'arco', points: 8 }]);
    expect(within(screen.getByRole('region', { name: 'Assistente' })).getByText(/Atirador: faltam 3 sugestões/)).toBeInTheDocument();
  });

```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/ui/creator/StepGuide.test.tsx src/ui/creator/CreatorScreen.test.tsx`
Expected: FAIL — "Failed to resolve import "./StepGuide"" e, no CreatorScreen, nenhuma região "Sugestões".

- [ ] **Step 3: Criar o quadro de sugestões**

`src/ui/creator/StepGuide.tsx`:

```tsx
import { applyItems, findArchetype, guideItems, isGuideStep, raceTraitItems, type GuideItem } from '../../advisor/guide';
import { stepLabel, type StepId } from '../../character/steps';
import type { Character, CharacterRecipe } from '../../character/types';
import { GAME_DATA } from '../../data';
import { ARCHETYPES, RACE_TRAIT_SUGGESTIONS, type GuideStep } from '../../data/archetypes';
import { usePreview } from '../../store/preview';
import { formatCost } from '../format';

interface Props {
  character: Character;
  step: StepId;
  update: (recipe: CharacterRecipe) => void;
}

const VERB: Record<GuideStep, string> = {
  atributos: 'Aplicar',
  secundarias: 'Comprar',
  vantagens: 'Pegar',
  desvantagens: 'Pegar',
  pericias: 'Adicionar',
  equipamento: 'Equipar',
};

const ALL_LABEL: Record<GuideStep, string> = {
  atributos: 'Aplicar todos',
  secundarias: 'Comprar todas',
  vantagens: 'Pegar todas',
  desvantagens: 'Pegar todas',
  pericias: 'Adicionar todas',
  equipamento: 'Equipar tudo',
};

/** Quadro de sugestões no topo das etapas: escolha de estilo e compras sugeridas, com botões que aplicam. */
export function StepGuide({ character, step, update }: Props) {
  const guideStep = isGuideStep(step) ? step : null;
  if (step !== 'identidade' && !guideStep) return null;
  const archetype = findArchetype(character.archetypeId);
  const choose = (id: string | null) =>
    update((d) => {
      d.archetypeId = id;
    });
  const raceItems = guideStep ? raceTraitItems(character, guideStep, GAME_DATA) : [];
  const raceSuggestion = RACE_TRAIT_SUGGESTIONS[character.raceId];

  return (
    <section className="panel guide" aria-label="Sugestões">
      {archetype && guideStep ? (
        <>
          <header className="guide-head">
            <h3>Sugestões para {archetype.name}</h3>
            <button type="button" className="btn btn-ghost" onClick={() => choose(null)}>
              Trocar estilo
            </button>
          </header>
          <p>{archetype.tips[guideStep]}</p>
          <SuggestionList
            label={`Sugestões de ${stepLabel(guideStep)}`}
            items={guideItems(character, archetype, guideStep, GAME_DATA)}
            step={guideStep}
            update={update}
          />
        </>
      ) : (
        <ArchetypeChooser current={character.archetypeId} detailed={step === 'identidade'} onChoose={choose} />
      )}
      {guideStep && raceSuggestion && raceItems.length > 0 && (
        <div className="guide-race">
          <h3>{raceSuggestion.title}</h3>
          <p className="hint">{raceSuggestion.note}</p>
          <SuggestionList label="Traços típicos da raça" items={raceItems} step={guideStep} update={update} />
        </div>
      )}
    </section>
  );
}

function ArchetypeChooser({
  current,
  detailed,
  onChoose,
}: {
  current: string | null;
  detailed: boolean;
  onChoose: (id: string | null) => void;
}) {
  return (
    <div className="guide-chooser">
      <h3>Que tipo de personagem você quer montar?</h3>
      <p className="hint">
        Escolha um estilo e eu mostro, em cada etapa, o que comprar e por quê. É só um guia: aqui não existem classes, quem
        define o personagem são as perícias.
      </p>
      <div className="guide-choices" role="group" aria-label="Estilos">
        {ARCHETYPES.map((a) => (
          <button
            key={a.id}
            type="button"
            className="guide-choice"
            aria-pressed={current === a.id}
            onClick={() => onChoose(a.id)}
          >
            <strong>{a.question}</strong>
            {detailed && <small>{a.summary}</small>}
          </button>
        ))}
      </div>
      {current && (
        <button type="button" className="btn btn-ghost" onClick={() => onChoose(null)}>
          Montar sem sugestões
        </button>
      )}
    </div>
  );
}

function SuggestionList({
  label,
  items,
  step,
  update,
}: {
  label: string;
  items: GuideItem[];
  step: GuideStep;
  update: (recipe: CharacterRecipe) => void;
}) {
  const setPatch = usePreview((s) => s.setPatch);
  if (items.length === 0) return <p className="hint">Nada para comprar nesta etapa com este estilo.</p>;
  const pending = items.filter((item) => !item.done);
  return (
    <>
      <ul className="guide-list" aria-label={label}>
        {items.map((item) => (
          <li key={item.key} className={item.done ? 'guide-item is-done' : 'guide-item'}>
            <div>
              <strong>{item.label}</strong>
              {item.cost !== null && !item.done && <span className="num guide-cost">{formatCost(item.cost)} pts</span>}
              <small>{item.detail}</small>
            </div>
            {item.done ? (
              <span className="badge badge-good">Feito</span>
            ) : (
              <button
                type="button"
                className="btn"
                aria-label={`${VERB[step]} ${item.label}`}
                onClick={() => {
                  setPatch(null);
                  update(item.apply);
                }}
                onMouseEnter={() => setPatch(item.apply)}
                onMouseLeave={() => setPatch(null)}
              >
                {VERB[step]}
              </button>
            )}
          </li>
        ))}
      </ul>
      {pending.length > 1 && (
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setPatch(null);
            update((d) => applyItems(d, pending));
          }}
          onMouseEnter={() => setPatch((d) => applyItems(d, pending))}
          onMouseLeave={() => setPatch(null)}
        >
          {ALL_LABEL[step]}
        </button>
      )}
    </>
  );
}
```

- [ ] **Step 4: Mostrar o quadro no Criador**

Em `src/ui/creator/CreatorScreen.tsx`, acrescente `import { StepGuide } from './StepGuide';` logo antes de `import { StepNav } from './StepNav';`, e dentro de `<div className="creator-main">`, logo antes de `<Step character={character} sheet={sheet} update={update} />`:

```tsx
        <StepGuide character={character} step={step} update={update} />
```

Em `src/ui/theme.css`, logo antes do comentário `/* Revisão */`:

```css
/* Sugestões por estilo */
.guide { margin-bottom: 16px; }
.guide h3 { color: var(--ink); }
.guide-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.guide-choices { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; margin-bottom: 8px; }
.guide-choice { display: flex; flex-direction: column; gap: 4px; padding: 10px 12px; text-align: left; background: var(--panel-2); border: 1px solid var(--line-strong); border-radius: var(--radius); color: var(--ink); font: inherit; cursor: pointer; }
.guide-choice:hover { border-color: var(--accent); }
.guide-choice[aria-pressed='true'] { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
.guide-choice small { color: var(--muted); }
.guide-list { list-style: none; padding: 0; margin: 8px 0; display: flex; flex-direction: column; gap: 6px; }
.guide-item { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 6px 10px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--panel-2); }
.guide-item > div { min-width: 0; }
.guide-item small { display: block; color: var(--muted); }
.guide-item.is-done { opacity: 0.75; }
.guide-cost { margin-left: 8px; font-weight: 700; color: var(--accent); }
.guide-race { margin-top: 12px; padding-top: 8px; border-top: 1px solid var(--line); }

```

- [ ] **Step 5: Rodar os testes e o typecheck**

Run: `npx vitest run src/ui/creator`
Expected: PASS (StepGuide 10 e o teste novo do CreatorScreen).

Run: `npm test`
Expected: toda a suíte PASS, sem avisos.

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 6: Commit**

```bash
git add src/ui/creator/StepGuide.tsx src/ui/creator/StepGuide.test.tsx src/ui/creator/CreatorScreen.tsx src/ui/creator/CreatorScreen.test.tsx src/ui/theme.css
git commit -m "feat: quadro de sugestões por estilo nas etapas do Criador" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Depois deste plano

Rodar a Tarefa 9 de `docs/superpowers/plans/2026-10-16-montador-fase-2-avatar.md` (verificação no navegador) incluindo estes itens: escolher um estilo em Identidade, ver as sugestões em cada etapa de compra, "Aplicar todos" e "Equipar tudo", o bloco "Típico de anão" e a dica do Bram mudando conforme as compras.
