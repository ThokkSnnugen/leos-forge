# Montador GURPS — Fase 2 (Avatar): Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar o placeholder por um avatar em pixel art LPC de corpo inteiro: pipeline que recorta as camadas escolhidas e gera os créditos, troca de paleta em canvas (pele, cabelo, roupa), 36 cabeças prontas e ajuste fino, armadura/arma/escudo do Equipamento no boneco, altura em escala ao lado de uma régua com silhueta de 1,75 m, e a tela de Créditos exigida pela CC-BY-SA.

**Architecture:** Um script Node em TypeScript (`scripts/lpc-extract.ts`) lê `sheet_definitions/*.json` do clone parcial do LPC, recorta o quadro "parado, de frente" (coluna 0, linha 2 de cada `walk.png`) e grava PNGs 64×64 em `public/assets/lpc/` mais três JSON em `src/data/` (peças, paletas e créditos). No app, `composeAvatar()` (puro) transforma o personagem numa lista ordenada de camadas com as trocas de cor; `drawAvatar()` desenha essas camadas num canvas 64×64, troca a paleta pixel a pixel e devolve um PNG em `data:`, que `<AvatarImage>` mostra ampliado com `image-rendering: pixelated`. O personagem continua guardando só escolhas (`presetId`, peças do ajuste fino e quatro cores).

**Tech Stack:** Node 24 (remoção de tipos nativa para `.ts`), Vite 5.4.11, React 18.3.1, TypeScript 5.6.3 (strict), Zustand 5.0.1, Zod 3.23.8, Vitest 2.1.5, Testing Library, jsdom 25.0.1, pngjs 7.0.0. Novas dependências de desenvolvimento: `@types/node` 24.19.0 e `@types/pngjs` 6.0.5.

**Spec:** `docs/superpowers/specs/2026-10-14-montador-personagem-gurps-design.md` (seções 7, 5 — etapas Raça e Aparência —, 8, 11 e 15) e o relatório `docs/superpowers/spikes/2026-10-14-lpc.md`.

## Global Constraints

- Versões exatas das dependências (sem `^`), como em Tech Stack.
- TypeScript em modo `strict`; `npm run typecheck` (app e scripts) e `npm test` passam ao fim de cada tarefa.
- Todo texto do app em português do Brasil; identificadores de código em inglês. Exceção: nomes de autores, notas e links dos créditos ficam como vêm do LPC (é a atribuição).
- Licenças aceitas para a arte: CC0, CC-BY, CC-BY-SA e OGA-BY. Arquivo só com GPL fica de fora. A tela Créditos lista autor, licença e link de cada arquivo usado; os recortes recoloridos seguem a mesma licença do original.
- O app não baixa nada em uso: os recortes e os JSON gerados entram no git; o clone do LPC fica em `.cache/lpc-repo` (fora do git). Baixar arquivos do LPC só com o clone que já existe; um clone novo pede autorização ao usuário.
- Quadro usado: coluna 0, linha 2 de cada `walk.png` de 576×256 (quadros 64×64). Ordem de desenho: `zPos` do LPC; empate segue a ordem da spec `corpo → pernas → pés → tronco → armadura → cabeça → barba → cabelo → elmo → escudo → arma`.
- Desenho sem suavização (`imageSmoothingEnabled = false` e `image-rendering: pixelated`); referência de altura: 175 cm = escala 4×.
- `Character` guarda só escolhas; `schemaVersion` continua 1. Campos novos entram com valor padrão no Zod, para que personagens salvos antes desta fase continuem abrindo.
- Seletores do Zustand devolvem referências estáveis (fatias do estado ou ações).
- O PDF do Módulo Básico não está em `fontes/` (o arquivo recebido tinha 0 bytes): esta fase **não** sugere altura e peso pela ST e **não** amplia as listas curadas.
- Mensagens de commit no padrão `tipo: descrição` e terminando com a linha `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Personagem salvo antes da Fase 2** (sem `hairColor`, `clothColor` e `legsColor`, vindo do `localStorage` ou de um `.gurps.json`) — abre normalmente com as cores padrão, sem ir para a lista de rejeitados. Teste na Tarefa 3 (`migrateCharacter`).
2. **Altura vazia, zero, negativa, `NaN` ou absurda (900 cm)** — o boneco é desenhado no limite (0,50 m a 2,50 m), a legenda avisa e nada sai do palco. Testes na Tarefa 5 (`avatarScale`, `stageLayout`, `HeightStage`).
3. **Peça, cabeça pronta ou cor que não existe mais** (ex.: depois de rodar o pipeline com outro manifesto) — o boneco volta à peça ou cor padrão, sem exceção. Testes na Tarefa 4 (`selectedParts`, `composeAvatar`).
4. **Equipamento sem desenho no LPC** (arcos, armas de fogo, roupas reforçadas), id desconhecido ou várias armas — mostra a primeira arma que tem desenho e ignora o resto. Testes na Tarefa 4.
5. **Imagem que não carrega ou navegador sem canvas** — a camada é pulada; sem canvas aparece só a moldura com o nome acessível. Testes na Tarefa 5 (`drawAvatar`, `AvatarImage`).

## Achados do levantamento (feito ao escrever este plano)

O código das Tarefas 1 a 8 foi rodado num protótipo descartável contra o clone de `.cache/lpc-repo`: 77 peças, 101 quadros, 89 créditos, 0 avisos, 0 erros; ~220 KB de PNGs; a suíte inteira e o typecheck passaram, e o avatar foi conferido no navegador (troca de paleta, régua, ficha e créditos).

- **Caminho das imagens** (mesma regra do `getSpritePath` do gerador LPC): item com troca de paleta usa `spritesheets/<base>walk.png`; item com variantes usa `spritesheets/<base>walk/<variante>.png`, com espaço virando `_`.
- **Cores-base das paletas** (`palette_definitions/<material>/meta_<material>.json`), conferidas medindo os PNGs: `body` = `light`, `hair` = `orange`, `cloth` = `white`, `metal` = `steel`, `wood` = `maple`, `eye` = `blue`. As paletas ulpc têm 6 cores (olhos, 3). A troca aceita ±1 por canal, como o gerador.
- **Corpo do Anão.** O LPC não tem camisas nem armaduras para `muscular`, e `teen` não tem a maioria das armas. O pipeline usa uma cadeia de corpos (`muscular → male`, `teen → male`): a armadura do corpo `male` sobre o `muscular` fica alinhada (comparação em `spikes-out/anao-opcoes.png`, fora do git).
- **Opção `teen` com cabeça adulta.** O LPC já liga as cabeças adultas ao corpo `teen`. Medido: o boneco (corpo + cabeça) tem 47 px de altura nos três corpos (topo da cabeça na linha 15, pés na 61). Ou seja, `teen` deixa o Anão mais magro, não mais baixo — quem encurta é a escala pela altura. Decisão: o Anão usa `muscular`. Os quadros de `teen` também são extraídos; trocar é mudar `RACE_BODY.anao` em `src/data/avatar.ts`.
- **Sem desenho no LPC:** arcos (só existem na animação `walk_128`, de 128 px) e armas de fogo. Ficam fora do boneco.
- **Quadros vazios** na vista de frente (parte de trás de algumas armas e cabelos) não viram arquivo.
- **Nome dos arquivos gerados.** A spec sugere `public/assets/lpc/<slot>/<id>.png`; o plano usa a pasta de origem do LPC (`public/assets/lpc/hair/plain/adult.png`), porque a mesma imagem serve a vários corpos e peças e assim é gravada uma vez só. O índice `avatar-sprites.json` liga cada peça aos seus arquivos.

---

## Mapa de arquivos

```
package.json, tsconfig.scripts.json (novo), vite.config.ts
scripts/
  lpc/lib.ts             funções puras do pipeline (caminho, licença, crédito, recorte, medidas)
  lpc/lib.test.ts
  lpc/manifest.ts        peças do app → definições do LPC, corpos e cores
  lpc-extract.ts         roda o pipeline (npm run lpc)
public/assets/lpc/**     quadros 64×64 gerados (versionados)
src/data/
  avatar-sprites.json    gerado: peças, camadas por corpo, medidas do boneco
  avatar-palettes.json   gerado: paletas ulpc
  avatar-credits.json    gerado: créditos
  avatar.ts              raça → corpo, 36 cabeças prontas, mapa do equipamento, cores oferecidas
  avatar.test.ts
src/avatar/
  types.ts               tipos compartilhados com o script
  catalog.ts             leitura dos JSON gerados
  palette.ts             troca de cores em RGBA
  compose.ts             personagem → camadas ordenadas
  edit.ts                receitas de edição do avatar
  scale.ts               escala pela altura e layout da régua
  render.ts              desenho em canvas com cache
src/character/types.ts, factory.ts, schema.ts   cores novas do avatar
src/test/setup.ts        canvas desligado no jsdom
src/ui/avatar/
  AvatarImage.tsx        <AvatarImage> e useAvatarImage
  HeightStage.tsx        régua + silhueta + boneco em escala
  AvatarControls.tsx     grade de cabeças prontas, ajuste fino, cores
  avatar.css
src/ui/creator/steps/AppearanceStep.tsx, RaceStep.tsx, SidePanel.tsx (AvatarPlaceholder.tsx sai)
src/ui/sheet/SheetView.tsx, sheet.css
src/ui/screens/HomeScreen.tsx, CreditsScreen.tsx (novo)
src/ui/router.ts, App.tsx, theme.css
```

---

### Task 1: Pipeline LPC — ferramentas e funções puras

**Files:**
- Modify: `package.json` (devDependencies e scripts), `vite.config.ts`
- Create: `tsconfig.scripts.json`, `src/avatar/types.ts`, `scripts/lpc/lib.ts`
- Test: `scripts/lpc/lib.test.ts`

**Interfaces:**
- Consumes: `AvatarSlot` de `src/character/types.ts` (Fase 1).
- Produces:
  - `src/avatar/types.ts`: `BodyType = 'male' | 'muscular' | 'teen'`; `PaletteMaterial = 'body' | 'hair' | 'cloth' | 'metal' | 'wood' | 'eye'`; `ColorChannel = 'skin' | 'hair' | 'cloth' | 'legs'`; `ColorRole = ColorChannel | \`fixed:${string}\``; `SpriteRecolor { material; base; role }`; `SpriteLayer { file; z; recolor }`; `AvatarPartData { id; slot: AvatarSlot; label; layers: Partial<Record<BodyType, SpriteLayer[]>> }`; `FigureMetrics { top; bottom; left; right }`; `SpriteIndex { frame; metrics: Record<BodyType, FigureMetrics>; parts }`; `PaletteSet { base; variants: Record<string, string[]> }`; `PaletteIndex = Record<PaletteMaterial, PaletteSet>`; `AvatarCredit { path; authors; licenses; urls; notes; usedBy }`.
  - `scripts/lpc/lib.ts`: `FRAME = 64`, `variantToFilename(v)`, `listLayers(def) → LayerDef[]`, `recolorsOf(def) → RecolorDef[]`, `resolveBasePath(layer, chain) → { body, basePath } | null`, `walkSpritePath(basePath, def, variant?) → string`, `outputFileFor(spritePath) → string`, `acceptedLicenses(licenses) → string[]`, `pickCredit(credits, spritePath) → CreditDef | null`, `cropFrontFrame(png) → PNG`, `opaqueBounds(png) → FigureMetrics | null`, `mergeBounds(a, b)`; tipos `SheetDefinition`, `LayerDef`, `RecolorDef`, `CreditDef`.
  - `npm run typecheck` passa a checar também `scripts/` (com `tsconfig.scripts.json`); `npm test` roda `scripts/**/*.test.ts`.

- [ ] **Step 1: Instalar os tipos do Node e do pngjs**

```bash
npm install --save-dev --save-exact @types/node@24.19.0 @types/pngjs@6.0.5
```

Expected: `package.json` ganha `"@types/node": "24.19.0"` e `"@types/pngjs": "6.0.5"` em `devDependencies`.

- [ ] **Step 2: Configurar scripts, typecheck e Vitest**

Em `package.json`, o bloco `scripts` fica:

```json
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json",
    "lpc": "node scripts/lpc-extract.ts"
  },
```

`tsconfig.scripts.json` (os scripts rodam direto no Node 24, que remove os tipos sozinho; por isso os imports entre arquivos `.ts` levam a extensão e os de tipo usam `import type`):

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "allowImportingTsExtensions": true,
    "types": ["node", "vitest/globals"]
  },
  "include": ["scripts/**/*.ts"]
}
```

`vite.config.ts` completo:

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    css: { include: [/theme\.css/] },
  },
});
```

- [ ] **Step 3: Criar os tipos do avatar**

`src/avatar/types.ts`:

```ts
import type { AvatarSlot } from '../character/types';

/** Tipos de corpo do LPC que o app usa. */
export type BodyType = 'male' | 'muscular' | 'teen';

/** Materiais de paleta do LPC (pasta `palette_definitions/<material>`). */
export type PaletteMaterial = 'body' | 'hair' | 'cloth' | 'metal' | 'wood' | 'eye';

/** Cor que o jogador escolhe na Aparência. */
export type ColorChannel = 'skin' | 'hair' | 'cloth' | 'legs';

/** De onde vem a cor-alvo de uma troca de paleta: uma escolha do jogador ou uma variante fixa. */
export type ColorRole = ColorChannel | `fixed:${string}`;

export interface SpriteRecolor {
  material: PaletteMaterial;
  /** Variante em que o PNG foi desenhado (ex.: `light` para pele). */
  base: string;
  role: ColorRole;
}

export interface SpriteLayer {
  /** Caminho relativo à raiz publicada, ex.: `assets/lpc/hair/plain/adult.png`. */
  file: string;
  /** Ordem de desenho do LPC (`zPos`): menor fica atrás. */
  z: number;
  recolor: SpriteRecolor[];
}

export interface AvatarPartData {
  id: string;
  slot: AvatarSlot;
  label: string;
  layers: Partial<Record<BodyType, SpriteLayer[]>>;
}

/** Caixa do boneco (corpo + cabeça) dentro do quadro 64×64, em pixels, inclusiva. */
export interface FigureMetrics {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface SpriteIndex {
  frame: number;
  metrics: Record<BodyType, FigureMetrics>;
  parts: AvatarPartData[];
}

export interface PaletteSet {
  base: string;
  variants: Record<string, string[]>;
}

export type PaletteIndex = Record<PaletteMaterial, PaletteSet>;

export interface AvatarCredit {
  /** Pasta do LPC a que o crédito se refere, ex.: `body/bodies/male`. */
  path: string;
  authors: string[];
  licenses: string[];
  urls: string[];
  notes: string;
  /** Rótulos das peças do app que usam esses arquivos. */
  usedBy: string[];
}
```

- [ ] **Step 4: Escrever os testes do pipeline**

`scripts/lpc/lib.test.ts`:

```ts
// @vitest-environment node
import { PNG } from 'pngjs';
import {
  acceptedLicenses,
  cropFrontFrame,
  listLayers,
  mergeBounds,
  opaqueBounds,
  outputFileFor,
  pickCredit,
  recolorsOf,
  resolveBasePath,
  variantToFilename,
  walkSpritePath,
  type SheetDefinition,
} from './lib.ts';

const hair: SheetDefinition = {
  name: 'Plain',
  layer_1: { zPos: 120, male: 'hair/plain/adult/', muscular: 'hair/plain/adult/' },
  recolors: { material: 'hair', palettes: ['ulpc'] } as never,
};

const sword: SheetDefinition = {
  name: 'Arming Sword',
  variants: ['brass', 'steel'],
  layer_1: { zPos: 140, male: 'weapon/sword/arming/universal/fg/' },
  layer_2: { zPos: 9, male: 'weapon/sword/arming/universal/bg/' },
  layer_10: { zPos: 150, male: 'weapon/x/', custom_animation: 'slash_128' },
};

describe('definições do LPC', () => {
  it('lista só as camadas do andar, na ordem de N', () => {
    const def: SheetDefinition = {
      name: 'x',
      layer_10: { zPos: 1, male: 'c/' },
      layer_2: { zPos: 2, male: 'b/' },
      layer_1: { zPos: 3, male: 'a/' },
      layer_3: { zPos: 4, male: 'd/', custom_animation: 'walk_128' },
    };
    expect(listLayers(def).map((l) => l.male)).toEqual(['a/', 'b/', 'c/']);
  });

  it('normaliza a troca de paleta simples e a de várias cores', () => {
    expect(recolorsOf(hair)).toEqual([{ material: 'hair', palettes: ['ulpc'] }]);
    const multi: SheetDefinition = {
      name: 'Leather',
      recolors: { color_1: { material: 'cloth', base: 'leather' }, color_2: { material: 'metal', type_name: 'belt' } },
    };
    expect(recolorsOf(multi).map((r) => r.material)).toEqual(['cloth', 'metal']);
    expect(recolorsOf(sword)).toEqual([]);
  });

  it('cai para o corpo seguinte da cadeia quando falta o caminho', () => {
    const armour = { zPos: 60, male: 'torso/armour/plate/male/', teen: 'torso/armour/plate/teen/' };
    expect(resolveBasePath(armour, ['muscular', 'male'])).toEqual({ body: 'male', basePath: 'torso/armour/plate/male/' });
    expect(resolveBasePath(armour, ['teen', 'male'])).toEqual({ body: 'teen', basePath: 'torso/armour/plate/teen/' });
    expect(resolveBasePath({ zPos: 1, female: 'x/' }, ['male'])).toBeNull();
  });
});

describe('caminhos das imagens', () => {
  it('troca de paleta usa walk.png; variante usa walk/<variante>.png', () => {
    expect(walkSpritePath('hair/plain/adult/', hair)).toBe('spritesheets/hair/plain/adult/walk.png');
    expect(walkSpritePath('weapon/sword/arming/universal/fg/', sword, 'steel')).toBe(
      'spritesheets/weapon/sword/arming/universal/fg/walk/steel.png',
    );
    expect(walkSpritePath('weapon/sword/arming/universal/fg/', sword)).toBe(
      'spritesheets/weapon/sword/arming/universal/fg/walk/brass.png',
    );
  });

  it('troca espaço por _ no nome da variante', () => {
    expect(variantToFilename('kite gray')).toBe('kite_gray');
  });

  it('recusa caminho com modelo ${...}', () => {
    expect(() => walkSpritePath('head/faces/${head}/', hair)).toThrow('modelo');
  });

  it('gera o arquivo de saída sem a pasta da animação', () => {
    expect(outputFileFor('spritesheets/hair/plain/adult/walk.png')).toBe('assets/lpc/hair/plain/adult.png');
    expect(outputFileFor('spritesheets/weapon/sword/dagger/walk/dagger.png')).toBe('assets/lpc/weapon/sword/dagger/dagger.png');
  });
});

describe('licenças e créditos', () => {
  it('aceita CC0, CC-BY, CC-BY-SA e OGA-BY e descarta GPL', () => {
    expect(acceptedLicenses(['OGA-BY 3.0', 'CC-BY-SA 3.0', 'GPL 3.0'])).toEqual(['OGA-BY 3.0', 'CC-BY-SA 3.0']);
    expect(acceptedLicenses(['OGA-BY-3.0', 'CC-BY 4.0', 'CC0', 'CC-BY-SA 3.0+'])).toHaveLength(4);
    expect(acceptedLicenses(['GPL 2.0', 'GPL 3.0'])).toEqual([]);
  });

  it('escolhe o crédito de prefixo mais longo', () => {
    const credits = [
      { file: 'feet/shoes', authors: ['A'], licenses: ['CC0'], urls: [] },
      { file: 'feet/shoes/basic/thin', authors: ['B'], licenses: ['CC0'], urls: [] },
    ];
    expect(pickCredit(credits, 'spritesheets/feet/shoes/basic/thin/walk.png')?.authors).toEqual(['B']);
    expect(pickCredit(credits, 'spritesheets/feet/shoes/basic/male/walk.png')?.authors).toEqual(['A']);
  });

  it('não confunde pastas de nome parecido', () => {
    const credits = [{ file: 'body/bodies/male', authors: ['A'], licenses: ['CC0'], urls: [] }];
    expect(pickCredit(credits, 'spritesheets/body/bodies/male_extra/walk.png')).toBeNull();
  });
});

describe('recorte', () => {
  function sheet(width: number, height: number): PNG {
    return new PNG({ width, height });
  }

  it('copia o quadro da coluna 0, linha 2', () => {
    const walk = sheet(576, 256);
    const i = ((128 + 7) * 576 + 5) * 4;
    walk.data[i] = 200;
    walk.data[i + 3] = 255;
    const frame = cropFrontFrame(walk);
    expect(frame.width).toBe(64);
    expect(frame.height).toBe(64);
    const j = (7 * 64 + 5) * 4;
    expect(frame.data[j]).toBe(200);
    expect(frame.data[j + 3]).toBe(255);
  });

  it('recusa folha fora do formato de andar', () => {
    expect(() => cropFrontFrame(sheet(832, 1344))).toThrow('formato inesperado');
    expect(() => cropFrontFrame(sheet(100, 256))).toThrow('formato inesperado');
  });

  it('mede a caixa dos pixels visíveis e junta caixas', () => {
    const frame = sheet(64, 64);
    for (const [x, y] of [
      [20, 15],
      [40, 61],
    ]) {
      frame.data[(y * 64 + x) * 4 + 3] = 255;
    }
    const box = opaqueBounds(frame);
    expect(box).toEqual({ top: 15, bottom: 61, left: 20, right: 40 });
    expect(opaqueBounds(sheet(64, 64))).toBeNull();
    expect(mergeBounds(box, { top: 10, bottom: 20, left: 30, right: 50 })).toEqual({ top: 10, bottom: 61, left: 20, right: 50 });
    expect(mergeBounds(null, box)).toEqual(box);
  });
});
```

- [ ] **Step 5: Rodar e ver falhar**

Run: `npx vitest run scripts/lpc/lib.test.ts`
Expected: FAIL com "Failed to resolve import "./lib.ts"".

- [ ] **Step 6: Implementar as funções do pipeline**

`scripts/lpc/lib.ts`:

```ts
import { PNG } from 'pngjs';
import type { BodyType, FigureMetrics } from '../../src/avatar/types.ts';

export const FRAME = 64;
/** A folha `walk.png` tem 4 linhas: costas, esquerda, frente, direita. */
export const WALK_ROWS = 4;
export const FRONT_ROW = 2;
export const FRONT_COL = 0;

export interface LayerDef {
  zPos: number;
  custom_animation?: string;
  [body: string]: string | number | undefined;
}

export interface RecolorDef {
  material: string;
  base?: string;
  type_name?: string;
}

export interface CreditDef {
  file: string;
  notes?: string;
  authors: string[];
  licenses: string[];
  urls: string[];
}

export interface SheetDefinition {
  name: string;
  variants?: string[];
  recolors?: RecolorDef | Record<string, RecolorDef>;
  credits?: CreditDef[];
  [key: string]: unknown;
}

/** Igual ao `variantToFilename` do gerador LPC: espaços viram `_`. */
export function variantToFilename(variant: string): string {
  return variant.replace(/ /g, '_');
}

/** Camadas `layer_N` usadas no quadro de andar (sem animações especiais), na ordem de N. */
export function listLayers(def: SheetDefinition): LayerDef[] {
  return Object.keys(def)
    .filter((key) => /^layer_\d+$/.test(key))
    .sort((a, b) => Number(a.slice(6)) - Number(b.slice(6)))
    .map((key) => def[key] as LayerDef)
    .filter((layer) => !layer.custom_animation);
}

export function recolorsOf(def: SheetDefinition): RecolorDef[] {
  const r = def.recolors;
  if (!r) return [];
  if (typeof (r as RecolorDef).material === 'string') return [r as RecolorDef];
  return Object.values(r as Record<string, RecolorDef>);
}

/** Primeiro tipo de corpo da cadeia que a camada desenha (ex.: `muscular` cai para `male`). */
export function resolveBasePath(layer: LayerDef, chain: readonly BodyType[]): { body: BodyType; basePath: string } | null {
  for (const body of chain) {
    const basePath = layer[body];
    if (typeof basePath === 'string' && basePath !== '') return { body, basePath };
  }
  return null;
}

/** Mesma regra do `getSpritePath` do gerador: com troca de paleta é `walk.png`; sem, `walk/<variante>.png`. */
export function walkSpritePath(basePath: string, def: SheetDefinition, variant?: string): string {
  if (basePath.includes('${')) throw new Error(`caminho com modelo não suportado: ${basePath}`);
  if (def.recolors) return `spritesheets/${basePath}walk.png`;
  const chosen = variant ?? def.variants?.[0];
  if (!chosen) throw new Error(`"${def.name}" não tem variantes nem troca de paleta`);
  return `spritesheets/${basePath}walk/${variantToFilename(chosen)}.png`;
}

/** `spritesheets/hair/plain/adult/walk.png` → `assets/lpc/hair/plain/adult.png`. */
export function outputFileFor(spritePath: string): string {
  const relative = spritePath.replace(/^spritesheets\//, '');
  return `assets/lpc/${relative.replace(/\/walk\.png$/, '.png').replace('/walk/', '/')}`;
}

const ACCEPTED_LICENSE = /^(CC0|CC-BY-SA|CC-BY|OGA-BY)(?=[\s-]|$)/i;

/** Licenças que o app aceita: CC0, CC-BY, CC-BY-SA e OGA-BY (GPL sozinha não serve). */
export function acceptedLicenses(licenses: string[]): string[] {
  return licenses.filter((license) => ACCEPTED_LICENSE.test(license.trim()));
}

/** Crédito cujo `file` é o prefixo mais longo do caminho da imagem. */
export function pickCredit(credits: CreditDef[], spritePath: string): CreditDef | null {
  const relative = spritePath.replace(/^spritesheets\//, '');
  let best: CreditDef | null = null;
  for (const credit of credits) {
    const prefix = credit.file.replace(/\/+$/, '');
    const matches = relative === prefix || relative.startsWith(`${prefix}/`);
    if (matches && (!best || prefix.length > best.file.replace(/\/+$/, '').length)) best = credit;
  }
  return best;
}

/** Recorta o quadro "parado, de frente" (coluna 0, linha 2) de uma folha `walk.png` de 4 linhas. */
export function cropFrontFrame(sheet: PNG): PNG {
  if (sheet.height !== FRAME * WALK_ROWS || sheet.width < FRAME || sheet.width % FRAME !== 0) {
    throw new Error(`formato inesperado ${sheet.width}x${sheet.height} (esperado largura múltipla de 64 e altura 256)`);
  }
  const frame = new PNG({ width: FRAME, height: FRAME });
  PNG.bitblt(sheet, frame, FRONT_COL * FRAME, FRONT_ROW * FRAME, FRAME, FRAME, 0, 0);
  return frame;
}

/** Caixa dos pixels não transparentes, ou `null` se o quadro estiver vazio. */
export function opaqueBounds(png: PNG): FigureMetrics | null {
  let top = Infinity;
  let bottom = -1;
  let left = Infinity;
  let right = -1;
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      if (png.data[(y * png.width + x) * 4 + 3] === 0) continue;
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
  }
  return bottom < 0 ? null : { top, bottom, left, right };
}

export function mergeBounds(a: FigureMetrics | null, b: FigureMetrics | null): FigureMetrics | null {
  if (!a) return b;
  if (!b) return a;
  return {
    top: Math.min(a.top, b.top),
    bottom: Math.max(a.bottom, b.bottom),
    left: Math.min(a.left, b.left),
    right: Math.max(a.right, b.right),
  };
}
```

- [ ] **Step 7: Rodar os testes e o typecheck**

Run: `npx vitest run scripts/lpc/lib.test.ts`
Expected: PASS (13 testes).

Run: `npm run typecheck`
Expected: sem erros nas duas configurações.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json tsconfig.scripts.json vite.config.ts src/avatar/types.ts scripts/lpc/lib.ts scripts/lpc/lib.test.ts
git commit -m "feat: funções puras do pipeline LPC" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Pipeline LPC — manifesto, extração e assets gerados

**Files:**
- Create: `scripts/lpc/manifest.ts`, `scripts/lpc-extract.ts`, `src/avatar/catalog.ts`
- Create (gerados por `npm run lpc`): `public/assets/lpc/**/*.png`, `src/data/avatar-sprites.json`, `src/data/avatar-palettes.json`, `src/data/avatar-credits.json`
- Test: `src/avatar/catalog.test.ts`

**Interfaces:**
- Consumes: tudo de `scripts/lpc/lib.ts` e `src/avatar/types.ts` (Tarefa 1); clone parcial em `.cache/lpc-repo` com `sheet_definitions` e `palette_definitions` (já presentes desde o spike).
- Produces:
  - `scripts/lpc/manifest.ts`: `BODY_TYPES`, `BODY_CHAINS`, `MATERIALS`, `DEFAULT_ROLES`, `METRICS_PARTS`, `PARTS: ManifestPart[]`. Ids das peças usados pelas tarefas seguintes: `corpo`; cabeças `cabeca-homem`, `cabeca-homem-magro`, `cabeca-homem-rechonchudo`, `cabeca-homem-velho`, `cabeca-homem-jovem`, `cabeca-mulher`, `cabeca-mulher-jovem`, `cabeca-mulher-velha`, `cabeca-idoso-miudo`; 22 cabelos `cabelo-*`; 11 barbas e bigodes (`barba-cheia`, `barba-media`, `barba-aparada`, `barba-longa`, `barba-por-fazer`, `bigode`, `bigodao`, `bigode-guidao`, `bigode-ferradura`, `bigode-morsa`, `bigode-frances`); roupa `camisa`, `camisa-curta`, `regata`, `calca`, `bombacha`, `botas`, `sapatos`; elmos `elmo-nasal`, `elmo-malha`, `elmo-chapeu`, `elmo-barbaro`; armaduras `armadura-couro`, `armadura-malha`, `armadura-legiao`, `armadura-placas`, `armadura-pernas`, `armadura-pes`; escudos `escudo-redondo`, `escudo-heater`, `escudo-pipa`; armas `arma-adaga`, `arma-espada`, `arma-florete`, `arma-sabre`, `arma-espada-longa`, `arma-machado`, `arma-machado-guerra`, `arma-maca`, `arma-martelo`, `arma-mangual`, `arma-lanca`, `arma-cajado`, `arma-alabarda`, `arma-besta`.
  - `npm run lpc` (re)gera os PNGs e os três JSON.
  - `src/avatar/catalog.ts`: `SPRITES: SpriteIndex`, `PALETTES: PaletteIndex`, `CREDITS: AvatarCredit[]`, `findPart(id, sprites?) → AvatarPartData | undefined`, `partsForSlot(slot, sprites?) → AvatarPartData[]`, `swatchColor(material, variant, palettes?) → string`.

- [ ] **Step 1: Escrever o teste dos arquivos gerados**

`src/avatar/catalog.test.ts`:

```ts
import { z } from 'zod';
import { CREDITS, PALETTES, SPRITES, findPart, partsForSlot, swatchColor } from './catalog';
import type { PaletteMaterial } from './types';

const bodyType = z.enum(['male', 'muscular', 'teen']);
const metrics = z.object({ top: z.number().int(), bottom: z.number().int(), left: z.number().int(), right: z.number().int() });
const layer = z.object({
  file: z.string().regex(/^assets\/lpc\/.+\.png$/),
  z: z.number(),
  recolor: z.array(
    z.object({
      material: z.enum(['body', 'hair', 'cloth', 'metal', 'wood', 'eye']),
      base: z.string(),
      role: z.string().regex(/^(skin|hair|cloth|legs|fixed:[a-z_]+)$/),
    }),
  ),
});
const spriteIndex = z.object({
  frame: z.literal(64),
  metrics: z.record(bodyType, metrics),
  parts: z.array(
    z.object({
      id: z.string(),
      slot: z.enum(['corpo', 'pernas', 'pes', 'tronco', 'armadura', 'cabeca', 'barba', 'cabelo', 'elmo', 'escudo', 'arma']),
      label: z.string().min(1),
      layers: z.record(bodyType, z.array(layer).min(1)),
    }),
  ),
});

describe('arquivos gerados pelo pipeline LPC', () => {
  it('têm o formato esperado', () => {
    expect(spriteIndex.safeParse(SPRITES).success).toBe(true);
    expect(new Set(SPRITES.parts.map((p) => p.id)).size).toBe(SPRITES.parts.length);
    for (const material of Object.keys(PALETTES) as PaletteMaterial[]) {
      const set = PALETTES[material];
      expect(set.variants[set.base], `${material}.${set.base}`).toBeDefined();
    }
  });

  it('todas as peças desenham nos três corpos', () => {
    for (const part of SPRITES.parts) {
      expect(Object.keys(part.layers).sort(), part.id).toEqual(['male', 'muscular', 'teen']);
    }
  });

  it('mede o boneco (cabeça até os pés) em cada corpo', () => {
    for (const m of Object.values(SPRITES.metrics)) {
      expect(m.bottom - m.top + 1).toBeGreaterThan(40);
      expect(m.right).toBeGreaterThan(m.left);
    }
  });

  it('cada peça tem crédito com autor e licença aceita', () => {
    const credited = new Set(CREDITS.flatMap((c) => c.usedBy));
    for (const part of SPRITES.parts) expect(credited.has(part.label), part.label).toBe(true);
    for (const credit of CREDITS) {
      expect(credit.authors.length, credit.path).toBeGreaterThan(0);
      expect(credit.licenses.length, credit.path).toBeGreaterThan(0);
      expect(credit.licenses.every((l) => /^(CC0|CC-BY|OGA-BY)/i.test(l)), credit.path).toBe(true);
    }
  });
});

describe('consultas ao catálogo', () => {
  it('acha peças por id e por espaço do boneco', () => {
    expect(findPart('corpo')?.slot).toBe('corpo');
    expect(findPart('nao-existe')).toBeUndefined();
    expect(partsForSlot('barba').map((p) => p.id)).toContain('barba-cheia');
    expect(partsForSlot('cabeca').every((p) => p.slot === 'cabeca')).toBe(true);
  });

  it('amostra de cor usa o meio da paleta e tem cor reserva', () => {
    expect(swatchColor('body', 'light')).toBe(PALETTES.body.variants.light[3]);
    expect(swatchColor('hair', 'cor-inventada')).toBe('#888888');
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/avatar/catalog.test.ts`
Expected: FAIL com "Failed to resolve import "./catalog"".

- [ ] **Step 3: Escrever o manifesto**

`scripts/lpc/manifest.ts`:

```ts
import type { BodyType, ColorRole, PaletteMaterial } from '../../src/avatar/types.ts';
import type { AvatarSlot } from '../../src/character/types.ts';

export const BODY_TYPES: readonly BodyType[] = ['male', 'muscular', 'teen'];

/**
 * Quando uma camada não tem desenho para o corpo, usa o próximo da lista.
 * O LPC não tem camisas nem armaduras para `muscular`, e quase nenhuma arma para `teen`.
 */
export const BODY_CHAINS: Record<BodyType, readonly BodyType[]> = {
  male: ['male'],
  muscular: ['muscular', 'male'],
  teen: ['teen', 'male'],
};

export const MATERIALS: readonly PaletteMaterial[] = ['body', 'hair', 'cloth', 'metal', 'wood', 'eye'];

/** Cor que cada material segue quando a peça não diz outra coisa. Material sem papel fica na cor original. */
export const DEFAULT_ROLES: Partial<Record<PaletteMaterial, ColorRole>> = { body: 'skin', hair: 'hair' };

/** Peças cuja união mede a altura do boneco em pixels (corpo + cabeça padrão). */
export const METRICS_PARTS: readonly string[] = ['corpo', 'cabeca-homem'];

export interface ManifestSource {
  /** Caminho dentro de `sheet_definitions/`. */
  definition: string;
  /** Variante para itens sem troca de paleta (ex.: `steel`). Sem ela, usa a primeira. */
  variant?: string;
}

export interface ManifestPart {
  id: string;
  slot: AvatarSlot;
  label: string;
  sources: ManifestSource[];
  tint?: Partial<Record<PaletteMaterial, ColorRole>>;
}

function part(
  id: string,
  slot: AvatarSlot,
  label: string,
  definition: string,
  options: { variant?: string; tint?: ManifestPart['tint'] } = {},
): ManifestPart {
  const source: ManifestSource = options.variant ? { definition, variant: options.variant } : { definition };
  return options.tint ? { id, slot, label, sources: [source], tint: options.tint } : { id, slot, label, sources: [source] };
}

export const PARTS: ManifestPart[] = [
  part('corpo', 'corpo', 'Corpo', 'body/body.json'),

  part('cabeca-homem', 'cabeca', 'Homem', 'head/heads/human/heads_human_male.json'),
  part('cabeca-homem-magro', 'cabeca', 'Homem magro', 'head/heads/human/heads_human_male_gaunt.json'),
  part('cabeca-homem-rechonchudo', 'cabeca', 'Homem rechonchudo', 'head/heads/human/heads_human_male_plump.json'),
  part('cabeca-homem-velho', 'cabeca', 'Homem idoso', 'head/heads/human/heads_human_male_elderly.json'),
  part('cabeca-homem-jovem', 'cabeca', 'Homem jovem', 'head/heads/human/heads_human_male_small.json'),
  part('cabeca-mulher', 'cabeca', 'Mulher', 'head/heads/human/heads_human_female.json'),
  part('cabeca-mulher-jovem', 'cabeca', 'Mulher jovem', 'head/heads/human/heads_human_female_small.json'),
  part('cabeca-mulher-velha', 'cabeca', 'Mulher idosa', 'head/heads/human/heads_human_female_elderly.json'),
  part('cabeca-idoso-miudo', 'cabeca', 'Idoso miúdo', 'head/heads/human/heads_human_elderly_small.json'),

  part('cabelo-liso', 'cabelo', 'Liso curto', 'hair/short/hair_plain.json'),
  part('cabelo-desgrenhado', 'cabelo', 'Desgrenhado', 'hair/short/hair_messy1.json'),
  part('cabelo-repartido', 'cabelo', 'Repartido', 'hair/short/hair_parted.json'),
  part('cabelo-tigela', 'cabelo', 'Tigela', 'hair/short/hair_page.json'),
  part('cabelo-desarrumado', 'cabelo', 'Desarrumado', 'hair/short/hair_unkempt.json'),
  part('cabelo-joaozinho', 'cabelo', 'Joãozinho', 'hair/short/hair_pixie.json'),
  part('cabelo-cacheado-curto', 'cabelo', 'Cacheado curto', 'hair/curly/hair_curly_short.json'),
  part('cabelo-cacheado-longo', 'cabelo', 'Cacheado longo', 'hair/curly/hair_curly_long.json'),
  part('cabelo-longo', 'cabelo', 'Longo', 'hair/long/hair_long.json'),
  part('cabelo-solto', 'cabelo', 'Solto', 'hair/long/hair_loose.json'),
  part('cabelo-ondulado', 'cabelo', 'Ondulado', 'hair/long/hair_wavy.json'),
  part('cabelo-muito-longo', 'cabelo', 'Muito longo', 'hair/xlong/hair_xlong.json'),
  part('cabelo-rabo', 'cabelo', 'Rabo de cavalo', 'hair/braids/hair_ponytail.json'),
  part('cabelo-tranca', 'cabelo', 'Trança', 'hair/braids/hair_braid.json'),
  part('cabelo-coque', 'cabelo', 'Coque', 'hair/braids/hair_bangs_bun.json'),
  part('cabelo-chanel', 'cabelo', 'Chanel', 'hair/bob/hair_bob.json'),
  part('cabelo-raspado', 'cabelo', 'Raspado', 'hair/bald/hair_buzzcut.json'),
  part('cabelo-calvo', 'cabelo', 'Calvície', 'hair/bald/hair_balding.json'),
  part('cabelo-moicano', 'cabelo', 'Moicano', 'hair/bald/hair_shorthawk.json'),
  part('cabelo-espetado', 'cabelo', 'Espetado', 'hair/spiky/hair_spiked.json'),
  part('cabelo-afro', 'cabelo', 'Black power', 'hair/afro/hair_afro.json'),
  part('cabelo-dreads', 'cabelo', 'Dreads', 'hair/afro/hair_dreadlocks_long.json'),

  part('barba-cheia', 'barba', 'Barba cheia', 'hair/beards/beards_beard.json'),
  part('barba-media', 'barba', 'Barba média', 'hair/beards/beards_medium.json'),
  part('barba-aparada', 'barba', 'Barba aparada', 'hair/beards/beards_trimmed.json'),
  part('barba-longa', 'barba', 'Barba longa', 'hair/beards/beards_winter.json'),
  part('barba-por-fazer', 'barba', 'Barba por fazer', 'hair/beards/beards_5oclock_shadow.json'),
  part('bigode', 'barba', 'Bigode', 'hair/mustaches/beards_mustache.json'),
  part('bigodao', 'barba', 'Bigodão', 'hair/mustaches/beards_bigstache.json'),
  part('bigode-guidao', 'barba', 'Bigode guidão', 'hair/mustaches/beards_handlebar.json'),
  part('bigode-ferradura', 'barba', 'Bigode ferradura', 'hair/mustaches/beards_horseshoe.json'),
  part('bigode-morsa', 'barba', 'Bigode de morsa', 'hair/mustaches/beards_walrus.json'),
  part('bigode-frances', 'barba', 'Bigode francês', 'hair/mustaches/beards_french.json'),

  part('camisa', 'tronco', 'Camisa de manga longa', 'torso/shirts/longsleeve/torso_clothes_longsleeve.json', { tint: { cloth: 'cloth' } }),
  part('camisa-curta', 'tronco', 'Camisa de manga curta', 'torso/shirts/shortsleeve/torso_clothes_shortsleeve.json', { tint: { cloth: 'cloth' } }),
  part('regata', 'tronco', 'Sem mangas', 'torso/shirts/sleeveless/torso_clothes_sleeveless2.json', { tint: { cloth: 'cloth' } }),
  part('calca', 'pernas', 'Calça', 'legs/pants/legs_pants.json', { tint: { cloth: 'legs' } }),
  part('bombacha', 'pernas', 'Bombacha', 'legs/pants/legs_pantaloons.json', { tint: { cloth: 'legs' } }),
  part('botas', 'pes', 'Botas', 'feet/boots/feet_boots_basic.json', { tint: { cloth: 'fixed:leather' } }),
  part('sapatos', 'pes', 'Sapatos', 'feet/shoes/feet_shoes_basic.json', { tint: { cloth: 'fixed:brown' } }),

  part('elmo-nasal', 'elmo', 'Elmo nasal', 'headwear/helmets/helmets/hat_helmet_nasal.json'),
  part('elmo-malha', 'elmo', 'Coifa de malha', 'headwear/helmets/helmets/hat_helmet_mail.json'),
  part('elmo-chapeu', 'elmo', 'Chapéu de ferro', 'headwear/helmets/helmets/hat_helmet_kettle.json'),
  part('elmo-barbaro', 'elmo', 'Elmo bárbaro', 'headwear/helmets/helmets/hat_helmet_barbarian_viking.json'),

  part('armadura-couro', 'armadura', 'Armadura de couro', 'torso/armour/torso_armour_leather.json'),
  part('armadura-malha', 'armadura', 'Cota de malha', 'torso/torso_chainmail.json'),
  part('armadura-legiao', 'armadura', 'Placas segmentadas', 'torso/armour/torso_armour_legion.json'),
  part('armadura-placas', 'armadura', 'Peitoral de placas', 'torso/armour/torso_armour_plate.json'),
  part('armadura-pernas', 'armadura', 'Grevas de placas', 'legs/legs_armour.json'),
  part('armadura-pes', 'armadura', 'Escarpes de placas', 'feet/feet_armour.json'),

  part('escudo-redondo', 'escudo', 'Escudo redondo', 'weapons/shields/shield_round.json', { variant: 'brown' }),
  {
    id: 'escudo-heater',
    slot: 'escudo',
    label: 'Escudo heater',
    sources: [
      { definition: 'weapons/shields/heater/shield_heater_revised_wood.json' },
      { definition: 'weapons/shields/heater/shield_heater_revised_trim.json' },
    ],
  },
  part('escudo-pipa', 'escudo', 'Escudo pipa', 'weapons/shields/shield_kite.json', { variant: 'kite gray' }),

  part('arma-adaga', 'arma', 'Adaga', 'weapons/sword/weapon_sword_dagger.json'),
  part('arma-espada', 'arma', 'Espada', 'weapons/sword/weapon_sword_arming.json', { variant: 'steel' }),
  part('arma-florete', 'arma', 'Florete', 'weapons/sword/weapon_sword_rapier.json'),
  part('arma-sabre', 'arma', 'Sabre', 'weapons/sword/weapon_sword_saber.json'),
  part('arma-espada-longa', 'arma', 'Espada longa', 'weapons/sword/weapon_sword_longsword.json'),
  part('arma-machado', 'arma', 'Machado', 'tools/tool_axe.json'),
  part('arma-machado-guerra', 'arma', 'Machado de guerra', 'weapons/blunt/weapon_blunt_waraxe.json'),
  part('arma-maca', 'arma', 'Maça', 'weapons/blunt/weapon_blunt_mace.json'),
  part('arma-martelo', 'arma', 'Martelo', 'tools/tool_hammer.json'),
  part('arma-mangual', 'arma', 'Mangual', 'weapons/blunt/weapon_blunt_flail.json'),
  part('arma-lanca', 'arma', 'Lança', 'weapons/polearm/weapon_polearm_spear.json', { variant: 'medium' }),
  part('arma-cajado', 'arma', 'Cajado', 'weapons/magic/weapon_magic_simple.json'),
  part('arma-alabarda', 'arma', 'Alabarda', 'weapons/polearm/weapon_polearm_halberd.json'),
  part('arma-besta', 'arma', 'Besta', 'weapons/ranged/weapon_ranged_crossbow.json'),
];
```

- [ ] **Step 4: Escrever o script de extração**

`scripts/lpc-extract.ts`:

```ts
/**
 * Recorta do repositório LPC as camadas listadas em scripts/lpc/manifest.ts e gera:
 * - public/assets/lpc/**.png       quadros 64×64 "parado, de frente"
 * - src/data/avatar-sprites.json   peças, camadas por corpo e medidas do boneco
 * - src/data/avatar-palettes.json  paletas de troca de cor
 * - src/data/avatar-credits.json   autores, licenças e links (tela Créditos)
 *
 * Uso: npm run lpc   (o repositório fica em .cache/lpc-repo; outro lugar: LPC_REPO=<pasta>)
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { PNG } from 'pngjs';
import type {
  AvatarCredit,
  AvatarPartData,
  BodyType,
  FigureMetrics,
  PaletteIndex,
  PaletteMaterial,
  SpriteIndex,
  SpriteLayer,
  SpriteRecolor,
} from '../src/avatar/types.ts';
import {
  FRAME,
  acceptedLicenses,
  cropFrontFrame,
  listLayers,
  mergeBounds,
  opaqueBounds,
  outputFileFor,
  pickCredit,
  recolorsOf,
  resolveBasePath,
  walkSpritePath,
  type CreditDef,
  type SheetDefinition,
} from './lpc/lib.ts';
import { BODY_CHAINS, BODY_TYPES, DEFAULT_ROLES, MATERIALS, METRICS_PARTS, PARTS } from './lpc/manifest.ts';

const REPO = process.env.LPC_REPO ?? '.cache/lpc-repo';
const PUBLIC_DIR = 'public';
const ASSET_DIR = join(PUBLIC_DIR, 'assets', 'lpc');
const DATA_DIR = join('src', 'data');

if (!existsSync(join(REPO, 'sheet_definitions'))) {
  console.error(`Repositório LPC não encontrado em ${REPO}. Clone com:`);
  console.error(
    '  git clone --depth 1 --filter=blob:none --sparse https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator.git .cache/lpc-repo',
  );
  console.error('  git -C .cache/lpc-repo sparse-checkout set sheet_definitions palette_definitions');
  process.exit(1);
}

const errors: string[] = [];
const warnings: string[] = [];

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

function writeJson(path: string, value: unknown): void {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

interface PlannedLayer {
  spritePath: string;
  z: number;
  recolor: SpriteRecolor[];
}

const tracked = new Set(
  execFileSync('git', ['-C', REPO, 'ls-files', 'spritesheets'], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n'),
);
const paletteBase = new Map<PaletteMaterial, string>(
  MATERIALS.map((m) => [m, readJson<{ base: string }>(join(REPO, 'palette_definitions', m, `meta_${m}.json`)).base]),
);

// 1. Decide quais imagens cada peça usa em cada corpo.
const planned = new Map<string, Partial<Record<BodyType, PlannedLayer[]>>>();
const creditUses = new Map<string, { credit: CreditDef; labels: Set<string> }>();

for (const part of PARTS) {
  const perBody: Partial<Record<BodyType, PlannedLayer[]>> = {};
  for (const source of part.sources) {
    const def = readJson<SheetDefinition>(join(REPO, 'sheet_definitions', source.definition));
    const recolor: SpriteRecolor[] = [];
    for (const r of recolorsOf(def)) {
      const material = r.material as PaletteMaterial;
      if (!MATERIALS.includes(material)) {
        warnings.push(`${part.id}: material "${r.material}" ignorado`);
        continue;
      }
      const role = part.tint?.[material] ?? DEFAULT_ROLES[material];
      if (role) recolor.push({ material, base: r.base ?? paletteBase.get(material)!, role });
    }
    for (const body of BODY_TYPES) {
      for (const layer of listLayers(def)) {
        const resolved = resolveBasePath(layer, BODY_CHAINS[body]);
        if (!resolved) continue;
        let spritePath: string;
        try {
          spritePath = walkSpritePath(resolved.basePath, def, source.variant);
        } catch (error) {
          errors.push(`${part.id}: ${(error as Error).message}`);
          continue;
        }
        if (!tracked.has(spritePath)) {
          warnings.push(`${part.id} (${body}): ${spritePath} não existe no LPC`);
          continue;
        }
        const credit = pickCredit(def.credits ?? [], spritePath);
        if (!credit) {
          errors.push(`${part.id}: sem crédito para ${spritePath}`);
          continue;
        }
        if (acceptedLicenses(credit.licenses).length === 0) {
          errors.push(`${part.id}: ${spritePath} só tem licenças não aceitas (${credit.licenses.join(', ')})`);
          continue;
        }
        (perBody[body] ??= []).push({ spritePath, z: layer.zPos, recolor });
        const use = creditUses.get(spritePath) ?? { credit, labels: new Set<string>() };
        use.labels.add(part.label);
        creditUses.set(spritePath, use);
      }
    }
  }
  planned.set(part.id, perBody);
}

// 2. Traz só as imagens necessárias para a cópia de trabalho do clone parcial.
const needed = [...creditUses.keys()].sort();
for (let i = 0; i < needed.length; i += 40) {
  execFileSync('git', ['-C', REPO, 'sparse-checkout', 'add', '--skip-checks', ...needed.slice(i, i + 40)], { stdio: 'inherit' });
}

// 3. Recorta o quadro de frente; quadros vazios (ex.: parte de trás de uma arma) não viram arquivo.
rmSync(ASSET_DIR, { recursive: true, force: true });
const frames = new Map<string, PNG>();
for (const spritePath of needed) {
  try {
    const frame = cropFrontFrame(PNG.sync.read(readFileSync(join(REPO, spritePath))));
    if (!opaqueBounds(frame)) continue;
    const out = join(PUBLIC_DIR, outputFileFor(spritePath));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, PNG.sync.write(frame));
    frames.set(spritePath, frame);
  } catch (error) {
    errors.push(`${spritePath}: ${(error as Error).message}`);
  }
}

// 4. Índice de peças.
const parts: AvatarPartData[] = PARTS.map((part) => {
  const layers: Partial<Record<BodyType, SpriteLayer[]>> = {};
  for (const body of BODY_TYPES) {
    const kept = (planned.get(part.id)?.[body] ?? [])
      .filter((l) => frames.has(l.spritePath))
      .map((l) => ({ file: outputFileFor(l.spritePath), z: l.z, recolor: l.recolor }));
    if (kept.length > 0) layers[body] = kept;
    else if (body === 'male') errors.push(`${part.id}: nenhuma camada desenhada para o corpo male`);
    else warnings.push(`${part.id}: sem desenho para o corpo ${body}`);
  }
  return { id: part.id, slot: part.slot, label: part.label, layers };
});

// 5. Medidas do boneco (corpo + cabeça) para a régua de altura.
const metrics = {} as Record<BodyType, FigureMetrics>;
for (const body of BODY_TYPES) {
  let box: FigureMetrics | null = null;
  for (const id of METRICS_PARTS) {
    for (const layer of planned.get(id)?.[body] ?? []) {
      const frame = frames.get(layer.spritePath);
      box = mergeBounds(box, frame ? opaqueBounds(frame) : null);
    }
  }
  if (!box) {
    errors.push(`sem medidas para o corpo ${body}`);
    box = { top: 0, bottom: FRAME - 1, left: 0, right: FRAME - 1 };
  }
  metrics[body] = box;
}

// 6. Paletas (versão ulpc de cada material).
const palettes = Object.fromEntries(
  MATERIALS.map((m) => [
    m,
    { base: paletteBase.get(m)!, variants: readJson<Record<string, string[]>>(join(REPO, 'palette_definitions', m, `${m}_ulpc.json`)) },
  ]),
) as PaletteIndex;

// 7. Créditos agrupados pela pasta de origem.
const creditMap = new Map<string, AvatarCredit>();
for (const [spritePath, { credit, labels }] of creditUses) {
  if (!frames.has(spritePath)) continue;
  const path = credit.file.replace(/\/+$/, '');
  const entry = creditMap.get(path) ?? {
    path,
    authors: [...credit.authors],
    licenses: acceptedLicenses(credit.licenses),
    urls: [...credit.urls],
    notes: credit.notes ?? '',
    usedBy: [],
  };
  for (const label of labels) if (!entry.usedBy.includes(label)) entry.usedBy.push(label);
  creditMap.set(path, entry);
}
const credits = [...creditMap.values()]
  .sort((a, b) => a.path.localeCompare(b.path))
  .map((c) => ({ ...c, usedBy: [...c.usedBy].sort((a, b) => a.localeCompare(b, 'pt-BR')) }));

const index: SpriteIndex = { frame: FRAME, metrics, parts };
writeJson(join(DATA_DIR, 'avatar-sprites.json'), index);
writeJson(join(DATA_DIR, 'avatar-palettes.json'), palettes);
writeJson(join(DATA_DIR, 'avatar-credits.json'), credits);

for (const w of warnings) console.warn(`aviso: ${w}`);
for (const e of errors) console.error(`erro: ${e}`);
console.log(`${parts.length} peças, ${frames.size} quadros, ${credits.length} créditos, ${warnings.length} avisos, ${errors.length} erros.`);
if (errors.length > 0) process.exitCode = 1;
```

- [ ] **Step 5: Rodar o pipeline**

O script traz do GitHub só as imagens listadas (o clone é parcial; `sparse-checkout add` busca os arquivos que faltam). Precisa de internet na primeira vez.

```bash
npm run lpc
```

Expected: a última linha é `77 peças, 101 quadros, 89 créditos, 0 avisos, 0 erros.` e existem `public/assets/lpc/body/bodies/male.png`, `public/assets/lpc/body/bodies/muscular.png`, `src/data/avatar-sprites.json`, `src/data/avatar-palettes.json` e `src/data/avatar-credits.json`. Se aparecer `erro:`, o script sai com código 1: corrija o manifesto (definição ou variante errada) e rode de novo.

Confira as medidas do boneco:

```bash
node -e "console.log(JSON.stringify(require('./src/data/avatar-sprites.json').metrics))"
```

Expected: `top` 15 e `bottom` 61 nos três corpos.

- [ ] **Step 6: Escrever a leitura do catálogo**

`src/avatar/catalog.ts`:

```ts
import type { AvatarSlot } from '../character/types';
import creditsJson from '../data/avatar-credits.json';
import palettesJson from '../data/avatar-palettes.json';
import spritesJson from '../data/avatar-sprites.json';
import type { AvatarCredit, AvatarPartData, PaletteIndex, PaletteMaterial, SpriteIndex } from './types';

/** Arquivos gerados por `npm run lpc`; o teste `catalog.test.ts` confere o formato. */
export const SPRITES = spritesJson as unknown as SpriteIndex;
export const PALETTES = palettesJson as unknown as PaletteIndex;
export const CREDITS = creditsJson as unknown as AvatarCredit[];

export function findPart(id: string, sprites: SpriteIndex = SPRITES): AvatarPartData | undefined {
  return sprites.parts.find((p) => p.id === id);
}

export function partsForSlot(slot: AvatarSlot, sprites: SpriteIndex = SPRITES): AvatarPartData[] {
  return sprites.parts.filter((p) => p.slot === slot);
}

/** Cor do meio da paleta, usada na amostra clicável. */
export function swatchColor(material: PaletteMaterial, variant: string, palettes: PaletteIndex = PALETTES): string {
  const colors = palettes[material]?.variants[variant];
  return colors?.[Math.floor(colors.length / 2)] ?? '#888888';
}
```

- [ ] **Step 7: Rodar os testes e o typecheck**

Run: `npx vitest run src/avatar/catalog.test.ts`
Expected: PASS (6 testes).

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 8: Commit**

```bash
git add scripts/lpc/manifest.ts scripts/lpc-extract.ts src/avatar/catalog.ts src/avatar/catalog.test.ts src/data/avatar-sprites.json src/data/avatar-palettes.json src/data/avatar-credits.json public/assets/lpc
git commit -m "feat: extração das camadas LPC com créditos e paletas" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Tabelas do avatar e cores no personagem

**Files:**
- Create: `src/data/avatar.ts`
- Modify: `src/character/types.ts` (bloco `avatar`), `src/character/factory.ts`, `src/character/schema.ts`
- Test: `src/data/avatar.test.ts`, `src/character/schema.test.ts`

**Interfaces:**
- Consumes: `findPart`, `PALETTES` (Tarefa 2); `BodyType`, `ColorChannel`, `PaletteMaterial` (Tarefa 1); `GAME_DATA`, `RaceId` (Fase 1).
- Produces:
  - `src/data/avatar.ts`: `NO_PART = 'nenhum'`; `RACE_BODY: Record<RaceId, BodyType>` (`humano → male`, `anao → muscular`); `interface AvatarPreset { id; label; races: RaceId[]; cabeca; cabelo; barba; hairColor }`; `AVATAR_PRESETS` (24 de Humano `h01`…`h24`, 12 de Anão `a01`…`a12`); `RACE_DEFAULT_PRESET` (`humano → h01`, `anao → a01`); `DEFAULT_OUTFIT` (`tronco: camisa`, `pernas: calca`, `pes: botas`); `WEAPON_PARTS: Record<string, string | null>`, `ARMOR_PARTS: Record<string, string[]>`, `SHIELD_PARTS: Record<string, string | null>`; `interface ColorChoice { id; label }`; `COLOR_CHOICES: Record<ColorChannel, ColorChoice[]>`; `COLOR_FIELD` (`skin → skinTone`, `hair → hairColor`, `cloth → clothColor`, `legs → legsColor`); `CHANNEL_MATERIAL` (`skin → body`, `hair → hair`, `cloth`/`legs → cloth`); `COLOR_LABEL` (`Pele`, `Cabelo e barba`, `Camisa`, `Calça`); `FINE_TUNE_SLOTS: { slot; label; noneLabel }[]`.
  - `Character['avatar']` = `{ presetId: string | null; layers: Partial<Record<AvatarSlot, string>>; skinTone; hairColor; clothColor; legsColor }`.
  - `DEFAULT_AVATAR_COLORS = { skinTone: 'light', hairColor: 'dark_brown', clothColor: 'tan', legsColor: 'brown' }` exportado de `src/character/factory.ts`.

- [ ] **Step 1: Escrever os testes das tabelas**

`src/data/avatar.test.ts`:

```ts
import { PALETTES, findPart } from '../avatar/catalog';
import type { ColorChannel } from '../avatar/types';
import { GAME_DATA } from './index';
import {
  ARMOR_PARTS,
  AVATAR_PRESETS,
  CHANNEL_MATERIAL,
  COLOR_CHOICES,
  DEFAULT_OUTFIT,
  FINE_TUNE_SLOTS,
  NO_PART,
  RACE_BODY,
  RACE_DEFAULT_PRESET,
  SHIELD_PARTS,
  WEAPON_PARTS,
} from './avatar';

describe('tabelas do avatar', () => {
  it('tem de 30 a 40 cabeças prontas, todas com peças que existem no espaço certo', () => {
    expect(AVATAR_PRESETS.length).toBeGreaterThanOrEqual(30);
    expect(AVATAR_PRESETS.length).toBeLessThanOrEqual(40);
    expect(new Set(AVATAR_PRESETS.map((p) => p.id)).size).toBe(AVATAR_PRESETS.length);
    for (const p of AVATAR_PRESETS) {
      expect(findPart(p.cabeca)?.slot, p.id).toBe('cabeca');
      if (p.cabelo !== NO_PART) expect(findPart(p.cabelo)?.slot, p.id).toBe('cabelo');
      if (p.barba !== NO_PART) expect(findPart(p.barba)?.slot, p.id).toBe('barba');
      expect(PALETTES.hair.variants[p.hairColor], p.id).toBeDefined();
    }
  });

  it('Anão usa o corpo muscular e cabeças prontas com barba', () => {
    expect(RACE_BODY).toEqual({ humano: 'male', anao: 'muscular' });
    const dwarf = AVATAR_PRESETS.filter((p) => p.races.includes('anao'));
    expect(dwarf).toHaveLength(12);
    expect(dwarf.every((p) => p.barba !== NO_PART)).toBe(true);
    expect(dwarf.map((p) => p.id)).toContain(RACE_DEFAULT_PRESET.anao);
    expect(AVATAR_PRESETS.filter((p) => p.races.includes('humano')).map((p) => p.id)).toContain(RACE_DEFAULT_PRESET.humano);
  });

  it('cobre todo o equipamento do jogo com peças que existem', () => {
    for (const w of GAME_DATA.weapons) {
      expect(w.id in WEAPON_PARTS, w.id).toBe(true);
      const id = WEAPON_PARTS[w.id];
      if (id) expect(findPart(id)?.slot, w.id).toBe('arma');
    }
    for (const a of GAME_DATA.armors) {
      expect(a.id in ARMOR_PARTS, a.id).toBe(true);
      for (const id of ARMOR_PARTS[a.id]) expect(findPart(id)?.slot, a.id).toBe('armadura');
    }
    for (const s of GAME_DATA.shields) {
      expect(s.id in SHIELD_PARTS, s.id).toBe(true);
      const id = SHIELD_PARTS[s.id];
      if (id) expect(findPart(id)?.slot, s.id).toBe('escudo');
    }
  });

  it('roupa padrão e cores oferecidas existem nas paletas', () => {
    for (const id of Object.values(DEFAULT_OUTFIT)) expect(findPart(id ?? ''), id).toBeDefined();
    for (const channel of Object.keys(COLOR_CHOICES) as ColorChannel[]) {
      for (const choice of COLOR_CHOICES[channel]) {
        expect(PALETTES[CHANNEL_MATERIAL[channel]].variants[choice.id], `${channel}.${choice.id}`).toBeDefined();
      }
    }
    expect(FINE_TUNE_SLOTS.map((s) => s.slot)).toEqual(['cabeca', 'cabelo', 'barba', 'elmo', 'tronco', 'pernas', 'pes']);
  });
});
```

- [ ] **Step 2: Testar personagem salvo antes desta fase**

Em `src/character/schema.test.ts`, dentro de `describe('migrateCharacter', ...)`, logo antes de `it('recusa o que não é objeto', ...)`, acrescente:

```ts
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
      });
    }
  });
```

- [ ] **Step 3: Rodar e ver falhar**

Run: `npx vitest run src/data/avatar.test.ts src/character/schema.test.ts`
Expected: FAIL — `src/data/avatar.test.ts` com "Failed to resolve import "./avatar"" e o teste novo do schema com a diferença em `hairColor`, `clothColor` e `legsColor`.

- [ ] **Step 4: Criar as tabelas do avatar**

`src/data/avatar.ts`:

```ts
import type { BodyType, ColorChannel, PaletteMaterial } from '../avatar/types';
import type { AvatarSlot } from '../character/types';
import type { RaceId } from './types';

/** Valor de peça que tira a peça (careca, sem barba, sem camisa...). */
export const NO_PART = 'nenhum';

/**
 * Corpo LPC de cada raça. O Anão usa `muscular` (mais largo); camisas e armaduras,
 * que o LPC não desenha para esse corpo, vêm do corpo `male` (ver scripts/lpc/manifest.ts).
 */
export const RACE_BODY: Record<RaceId, BodyType> = { humano: 'male', anao: 'muscular' };

export interface AvatarPreset {
  id: string;
  label: string;
  races: RaceId[];
  cabeca: string;
  cabelo: string;
  barba: string;
  hairColor: string;
}

function preset(
  id: string,
  label: string,
  races: RaceId[],
  cabeca: string,
  cabelo: string,
  barba: string,
  hairColor: string,
): AvatarPreset {
  return { id, label, races, cabeca, cabelo, barba, hairColor };
}

const H: RaceId[] = ['humano'];
const A: RaceId[] = ['anao'];

/** Cabeças prontas: 24 para Humano e 12 com barba para Anão. */
export const AVATAR_PRESETS: AvatarPreset[] = [
  preset('h01', 'Jovem de cabelo liso', H, 'cabeca-homem', 'cabelo-liso', NO_PART, 'dark_brown'),
  preset('h02', 'Mercenário de barba', H, 'cabeca-homem', 'cabelo-raspado', 'barba-cheia', 'black'),
  preset('h03', 'Andarilho', H, 'cabeca-homem-magro', 'cabelo-desgrenhado', 'barba-por-fazer', 'light_brown'),
  preset('h04', 'Nobre', H, 'cabeca-homem', 'cabelo-repartido', NO_PART, 'blonde'),
  preset('h05', 'Taverneiro', H, 'cabeca-homem-rechonchudo', 'cabelo-calvo', 'bigodao', 'chestnut'),
  preset('h06', 'Veterano grisalho', H, 'cabeca-homem-velho', 'cabelo-calvo', 'barba-aparada', 'gray'),
  preset('h07', 'Sábio', H, 'cabeca-homem-velho', 'cabelo-longo', 'barba-longa', 'white'),
  preset('h08', 'Ruivo cacheado', H, 'cabeca-homem', 'cabelo-cacheado-curto', 'barba-media', 'ginger'),
  preset('h09', 'Marinheiro', H, 'cabeca-homem', 'cabelo-rabo', 'bigode-ferradura', 'black'),
  preset('h10', 'Caçador', H, 'cabeca-homem-magro', 'cabelo-solto', 'barba-aparada', 'sandy'),
  preset('h11', 'Guarda da cidade', H, 'cabeca-homem', 'cabelo-tigela', 'bigode', 'dark_brown'),
  preset('h12', 'Bárbaro', H, 'cabeca-homem', 'cabelo-muito-longo', 'barba-cheia', 'gold'),
  preset('h13', 'Escudeiro', H, 'cabeca-homem-jovem', 'cabelo-desarrumado', NO_PART, 'chestnut'),
  preset('h14', 'Monge', H, 'cabeca-homem', 'cabelo-raspado', NO_PART, 'black'),
  preset('h15', 'Bardo', H, 'cabeca-homem', 'cabelo-ondulado', 'bigode-frances', 'light_brown'),
  preset('h16', 'Guerreiro de dreads', H, 'cabeca-homem', 'cabelo-dreads', 'barba-media', 'black'),
  preset('h17', 'Caçadora', H, 'cabeca-mulher', 'cabelo-rabo', NO_PART, 'dark_brown'),
  preset('h18', 'Dama nobre', H, 'cabeca-mulher', 'cabelo-coque', NO_PART, 'blonde'),
  preset('h19', 'Ruiva', H, 'cabeca-mulher', 'cabelo-cacheado-longo', NO_PART, 'red'),
  preset('h20', 'Guerreira de trança', H, 'cabeca-mulher', 'cabelo-tranca', NO_PART, 'black'),
  preset('h21', 'Curandeira', H, 'cabeca-mulher-velha', 'cabelo-coque', NO_PART, 'gray'),
  preset('h22', 'Ladina', H, 'cabeca-mulher-jovem', 'cabelo-joaozinho', NO_PART, 'raven'),
  preset('h23', 'Viajante', H, 'cabeca-mulher', 'cabelo-afro', NO_PART, 'black'),
  preset('h24', 'Mística', H, 'cabeca-mulher', 'cabelo-muito-longo', NO_PART, 'platinum'),
  preset('a01', 'Ferreiro', A, 'cabeca-homem', 'cabelo-raspado', 'barba-cheia', 'chestnut'),
  preset('a02', 'Ancião', A, 'cabeca-homem-velho', 'cabelo-calvo', 'barba-longa', 'white'),
  preset('a03', 'Guerreiro ruivo', A, 'cabeca-homem', 'cabelo-desgrenhado', 'barba-longa', 'ginger'),
  preset('a04', 'Minerador', A, 'cabeca-homem-rechonchudo', 'cabelo-calvo', 'barba-cheia', 'black'),
  preset('a05', 'Mercador', A, 'cabeca-homem', 'cabelo-repartido', 'barba-aparada', 'dark_brown'),
  preset('a06', 'Veterano', A, 'cabeca-homem-velho', 'cabelo-raspado', 'barba-media', 'gray'),
  preset('a07', 'Mestre das runas', A, 'cabeca-homem', 'cabelo-moicano', 'barba-longa', 'red'),
  preset('a08', 'Andarilho', A, 'cabeca-homem-magro', 'cabelo-longo', 'barba-media', 'light_brown'),
  preset('a09', 'Cervejeiro', A, 'cabeca-homem-rechonchudo', 'cabelo-tigela', 'barba-cheia', 'gold'),
  preset('a10', 'Guarda da montanha', A, 'cabeca-homem', 'cabelo-tranca', 'barba-longa', 'sandy'),
  preset('a11', 'Batedor', A, 'cabeca-homem-jovem', 'cabelo-desarrumado', 'barba-aparada', 'chestnut'),
  preset('a12', 'Rei da montanha', A, 'cabeca-homem-velho', 'cabelo-muito-longo', 'barba-longa', 'platinum'),
];

/** Cabeça pronta usada enquanto o jogador não escolhe nenhuma. */
export const RACE_DEFAULT_PRESET: Record<RaceId, string> = { humano: 'h01', anao: 'a01' };

/** Roupa de quem ainda não mexeu no ajuste fino. */
export const DEFAULT_OUTFIT: Partial<Record<AvatarSlot, string>> = { tronco: 'camisa', pernas: 'calca', pes: 'botas' };

/** Peças do Equipamento no boneco. `null` ou lista vazia: o item não tem desenho no LPC e não aparece. */
export const WEAPON_PARTS: Record<string, string | null> = {
  adaga: 'arma-adaga',
  faca: 'arma-adaga',
  'espada-curta': 'arma-espada',
  florete: 'arma-florete',
  sabre: 'arma-sabre',
  'espada-larga': 'arma-espada',
  'espada-longa': 'arma-espada-longa',
  montante: 'arma-espada-longa',
  machado: 'arma-machado',
  'machado-batalha': 'arma-machado-guerra',
  maca: 'arma-maca',
  'martelo-guerra': 'arma-martelo',
  mangual: 'arma-mangual',
  lanca: 'arma-lanca',
  bordao: 'arma-cajado',
  alabarda: 'arma-alabarda',
  pique: 'arma-lanca',
  'arco-curto': null,
  'arco-composto': null,
  'arco-longo': null,
  'besta-leve': 'arma-besta',
  'besta-pesada': 'arma-besta',
  'pistola-roda': null,
  mosquete: null,
};

export const ARMOR_PARTS: Record<string, string[]> = {
  nenhuma: [],
  'roupas-reforcadas': [],
  couro: ['armadura-couro'],
  'couro-reforcado': ['armadura-couro'],
  'cota-malha': ['armadura-malha'],
  'cota-malha-couro': ['armadura-malha', 'armadura-couro'],
  'placas-parciais': ['armadura-legiao'],
  'placas-completas': ['armadura-placas', 'armadura-pernas', 'armadura-pes'],
};

export const SHIELD_PARTS: Record<string, string | null> = {
  nenhum: null,
  broquel: 'escudo-redondo',
  'escudo-medio': 'escudo-heater',
  'escudo-grande': 'escudo-pipa',
};

export interface ColorChoice {
  id: string;
  label: string;
}

const CLOTH_CHOICES: ColorChoice[] = [
  { id: 'white', label: 'Branco' },
  { id: 'tan', label: 'Bege' },
  { id: 'yellow', label: 'Amarelo' },
  { id: 'leather', label: 'Couro' },
  { id: 'brown', label: 'Marrom' },
  { id: 'walnut', label: 'Nogueira' },
  { id: 'maroon', label: 'Vinho' },
  { id: 'red', label: 'Vermelho' },
  { id: 'purple', label: 'Roxo' },
  { id: 'blue', label: 'Azul' },
  { id: 'navy', label: 'Marinho' },
  { id: 'teal', label: 'Petróleo' },
  { id: 'forest', label: 'Floresta' },
  { id: 'green', label: 'Verde' },
  { id: 'gray', label: 'Cinza' },
  { id: 'slate', label: 'Ardósia' },
  { id: 'charcoal', label: 'Grafite' },
  { id: 'black', label: 'Preto' },
];

/** Cores oferecidas na Aparência (ids = variantes das paletas ulpc). */
export const COLOR_CHOICES: Record<ColorChannel, ColorChoice[]> = {
  skin: [
    { id: 'light', label: 'Clara' },
    { id: 'amber', label: 'Pêssego' },
    { id: 'olive', label: 'Oliva' },
    { id: 'taupe', label: 'Parda' },
    { id: 'bronze', label: 'Bronze' },
    { id: 'brown', label: 'Morena' },
    { id: 'black', label: 'Escura' },
  ],
  hair: [
    { id: 'white', label: 'Branco' },
    { id: 'platinum', label: 'Platinado' },
    { id: 'gray', label: 'Grisalho' },
    { id: 'ash', label: 'Cinza' },
    { id: 'blonde', label: 'Loiro' },
    { id: 'sandy', label: 'Areia' },
    { id: 'gold', label: 'Dourado' },
    { id: 'ginger', label: 'Ruivo' },
    { id: 'red', label: 'Vermelho' },
    { id: 'light_brown', label: 'Castanho-claro' },
    { id: 'chestnut', label: 'Castanho' },
    { id: 'dark_brown', label: 'Castanho-escuro' },
    { id: 'black', label: 'Preto' },
    { id: 'raven', label: 'Preto-azulado' },
  ],
  cloth: CLOTH_CHOICES,
  legs: CLOTH_CHOICES,
};

/** Campo de `Character.avatar` que guarda cada cor. */
export const COLOR_FIELD = {
  skin: 'skinTone',
  hair: 'hairColor',
  cloth: 'clothColor',
  legs: 'legsColor',
} as const satisfies Record<ColorChannel, string>;

/** Paleta do LPC usada por cada cor escolhida. */
export const CHANNEL_MATERIAL = {
  skin: 'body',
  hair: 'hair',
  cloth: 'cloth',
  legs: 'cloth',
} as const satisfies Record<ColorChannel, PaletteMaterial>;

export const COLOR_LABEL: Record<ColorChannel, string> = {
  skin: 'Pele',
  hair: 'Cabelo e barba',
  cloth: 'Camisa',
  legs: 'Calça',
};

/** Peças que o ajuste fino deixa trocar, na ordem da tela. */
export const FINE_TUNE_SLOTS: { slot: AvatarSlot; label: string; noneLabel: string | null }[] = [
  { slot: 'cabeca', label: 'Rosto', noneLabel: null },
  { slot: 'cabelo', label: 'Cabelo', noneLabel: 'Careca' },
  { slot: 'barba', label: 'Barba', noneLabel: 'Sem barba' },
  { slot: 'elmo', label: 'Elmo', noneLabel: 'Sem elmo' },
  { slot: 'tronco', label: 'Camisa', noneLabel: 'Sem camisa' },
  { slot: 'pernas', label: 'Calça', noneLabel: null },
  { slot: 'pes', label: 'Calçado', noneLabel: 'Descalço' },
];
```

- [ ] **Step 5: Guardar as cores novas no personagem**

Em `src/character/types.ts`, troque o bloco `avatar` de `Character` por:

```ts
  avatar: {
    /** Cabeça pronta escolhida; null = a padrão da raça. */
    presetId: string | null;
    /** Peças trocadas no ajuste fino; valem mais que a cabeça pronta. `nenhum` tira a peça. */
    layers: Partial<Record<AvatarSlot, string>>;
    /** Variantes das paletas do LPC: pele (body), cabelo e barba (hair), camisa e calça (cloth). */
    skinTone: string;
    hairColor: string;
    clothColor: string;
    legsColor: string;
  };
```

Em `src/character/factory.ts`, logo depois de `import type { Character } from './types';`, acrescente:

```ts

/** Cores do avatar de um personagem novo (variantes das paletas ulpc do LPC). */
export const DEFAULT_AVATAR_COLORS = { skinTone: 'light', hairColor: 'dark_brown', clothColor: 'tan', legsColor: 'brown' } as const;
```

e troque a linha `avatar: { presetId: null, layers: {}, skinTone: 'light' },` por:

```ts
    avatar: { presetId: null, layers: {}, ...DEFAULT_AVATAR_COLORS },
```

Em `src/character/schema.ts`, acrescente o import logo abaixo de `import { z } from 'zod';`:

```ts
import { DEFAULT_AVATAR_COLORS } from './factory';
```

e troque o objeto `avatar` do schema por:

```ts
  avatar: z.object({
    presetId: z.string().nullable(),
    layers: z.record(z.string()),
    skinTone: z.string(),
    // Personagens salvos antes do avatar LPC não têm estas cores.
    hairColor: z.string().default(DEFAULT_AVATAR_COLORS.hairColor),
    clothColor: z.string().default(DEFAULT_AVATAR_COLORS.clothColor),
    legsColor: z.string().default(DEFAULT_AVATAR_COLORS.legsColor),
  }),
```

- [ ] **Step 6: Rodar os testes e o typecheck**

Run: `npx vitest run src/data/avatar.test.ts src/character`
Expected: PASS (inclusive `aceita um personagem v1 vindo de JSON`, que continua igual porque `createCharacter()` já traz as cores).

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 7: Commit**

```bash
git add src/data/avatar.ts src/data/avatar.test.ts src/character/types.ts src/character/factory.ts src/character/schema.ts src/character/schema.test.ts
git commit -m "feat: cabeças prontas, mapa do equipamento e cores do avatar" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Troca de paleta, composição do boneco e edição

**Files:**
- Create: `src/avatar/palette.ts`, `src/avatar/compose.ts`, `src/avatar/edit.ts`
- Test: `src/avatar/palette.test.ts`, `src/avatar/compose.test.ts`, `src/avatar/edit.test.ts`

**Interfaces:**
- Consumes: `SPRITES`, `PALETTES` (Tarefa 2); tudo de `src/data/avatar.ts` e `DEFAULT_AVATAR_COLORS` (Tarefa 3); fixtures `kael()` e `createCharacter()` (Fase 1).
- Produces:
  - `src/avatar/palette.ts`: `interface Rgb`, `interface ColorPair { from; to }`, `hexToRgb(hex) → Rgb | null`, `buildColorPairs(source, target) → ColorPair[]`, `COLOR_TOLERANCE = 1`, `recolorPixels(data: Uint8ClampedArray, pairs) → void`.
  - `src/avatar/compose.ts`: `interface AvatarSource { raceId; avatar: Character['avatar']; equipment: Pick<Character['equipment'], 'weaponIds' | 'armorId' | 'shieldId'> }` (um `Character` serve); `interface ColorMapping { source: string[]; target: string[] }`; `interface ComposedLayer { partId; slot; file; z; recolor: ColorMapping[] }`; `SLOT_ORDER`; `bodyTypeFor(raceId) → BodyType`; `findPreset(id) → AvatarPreset | undefined`; `activePreset(source) → AvatarPreset | undefined`; `interface SelectedPart { slot; partId }`; `selectedParts(source, sprites?) → SelectedPart[]`; `composeAvatar(source, sprites?, palettes?) → ComposedLayer[]` (ordenado por `z`).
  - `src/avatar/edit.ts`: `withPreset(avatar, preset) → avatar`, `applyPreset(draft, preset)`, `setPart(draft, slot, partId)`, `setColor(draft, channel, variant)`, `avatarForRace(avatar, raceId) → avatar`.

- [ ] **Step 1: Escrever os testes da troca de paleta**

`src/avatar/palette.test.ts`:

```ts
import { buildColorPairs, hexToRgb, recolorPixels } from './palette';

describe('hexToRgb', () => {
  it('lê cores com e sem #, maiúsculas ou minúsculas', () => {
    expect(hexToRgb('#CC8665')).toEqual({ r: 204, g: 134, b: 101 });
    expect(hexToRgb('cc8665')).toEqual({ r: 204, g: 134, b: 101 });
  });

  it('devolve null para texto que não é cor', () => {
    expect(hexToRgb('#12')).toBeNull();
    expect(hexToRgb('azul')).toBeNull();
  });
});

describe('recolorPixels', () => {
  const pairs = buildColorPairs(['#CC8665', '#271920'], ['#7F4C31', '#1A1213']);

  it('troca cada cor da origem pela cor na mesma posição do destino', () => {
    const data = new Uint8ClampedArray([204, 134, 101, 255, 39, 25, 32, 255]);
    recolorPixels(data, pairs);
    expect([...data]).toEqual([127, 76, 49, 255, 26, 18, 19, 255]);
  });

  it('aceita diferença de 1 por canal e mantém a transparência parcial', () => {
    const data = new Uint8ClampedArray([205, 133, 101, 128]);
    recolorPixels(data, pairs);
    expect([...data]).toEqual([127, 76, 49, 128]);
  });

  it('não mexe em cor fora da paleta nem em pixel transparente', () => {
    const data = new Uint8ClampedArray([207, 134, 101, 255, 204, 134, 101, 0]);
    recolorPixels(data, pairs);
    expect([...data]).toEqual([207, 134, 101, 255, 204, 134, 101, 0]);
  });

  it('ignora cores inválidas e paletas de tamanhos diferentes', () => {
    expect(buildColorPairs(['#000000', 'xx', '#FFFFFF'], ['#111111', '#222222'])).toHaveLength(1);
  });
});
```

- [ ] **Step 2: Escrever os testes da composição**

`src/avatar/compose.test.ts`:

```ts
import { kael } from '../character/__fixtures__/characters';
import { createCharacter } from '../character/factory';
import type { Character } from '../character/types';
import { PALETTES } from './catalog';
import { activePreset, bodyTypeFor, composeAvatar, selectedParts } from './compose';

const ids = (c: Character) => selectedParts(c).map((p) => p.partId);

describe('selectedParts', () => {
  it('personagem novo usa a cabeça pronta da raça e a roupa padrão', () => {
    expect(ids(createCharacter())).toEqual(['corpo', 'calca', 'botas', 'camisa', 'cabeca-homem', 'cabelo-liso']);
  });

  it('Anão sem escolha usa corpo muscular e cabeça pronta com barba', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    expect(bodyTypeFor('anao')).toBe('muscular');
    expect(activePreset(c)?.id).toBe('a01');
    expect(ids(c)).toContain('barba-cheia');
  });

  it('ajuste fino vale mais que a cabeça pronta e "nenhum" tira a peça', () => {
    const c = createCharacter();
    c.avatar.presetId = 'h02';
    c.avatar.layers = { cabelo: 'cabelo-afro', barba: 'nenhum', elmo: 'elmo-nasal' };
    const parts = ids(c);
    expect(parts).toContain('cabelo-afro');
    expect(parts).not.toContain('barba-cheia');
    expect(parts).toContain('elmo-nasal');
  });

  it('peça ou cabeça pronta que não existe mais volta para o padrão', () => {
    const c = createCharacter();
    c.avatar.presetId = 'preset-apagado';
    c.avatar.layers = { cabelo: 'cabelo-que-sumiu', tronco: 'camisa-que-sumiu' };
    expect(ids(c)).toEqual(['corpo', 'calca', 'botas', 'camisa', 'cabeca-homem', 'cabelo-liso']);
  });

  it('mostra armadura, escudo e a primeira arma com desenho', () => {
    const c = kael();
    c.equipment.weaponIds = ['arco-longo', 'pistola-roda', 'machado-batalha', 'espada-larga'];
    c.equipment.armorId = 'placas-completas';
    c.equipment.shieldId = 'escudo-medio';
    const parts = ids(c);
    expect(parts).toEqual(expect.arrayContaining(['armadura-placas', 'armadura-pernas', 'armadura-pes', 'escudo-heater']));
    expect(parts.filter((id) => id.startsWith('arma-'))).toEqual(['arma-machado-guerra']);
  });

  it('item sem desenho e id de equipamento desconhecido não aparecem nem quebram', () => {
    const c = createCharacter();
    c.equipment = { weaponIds: ['arco-curto', 'arma-inventada'], armorId: 'armadura-inventada', shieldId: 'x', parryOverrides: {} };
    expect(ids(c)).toEqual(['corpo', 'calca', 'botas', 'camisa', 'cabeca-homem', 'cabelo-liso']);
  });
});

describe('composeAvatar', () => {
  it('ordena as camadas pelo z do LPC: parte de trás da arma antes do corpo', () => {
    const c = kael();
    c.equipment.weaponIds = ['machado-batalha'];
    const layers = composeAvatar(c);
    const zs = layers.map((l) => l.z);
    expect(zs).toEqual([...zs].sort((a, b) => a - b));
    expect(layers[0]).toMatchObject({ partId: 'arma-machado-guerra', z: 9 });
    expect(layers[1].partId).toBe('corpo');
    expect(layers.at(-1)?.partId).toBe('arma-machado-guerra');
  });

  it('Anão de armadura usa o corpo muscular com a armadura do corpo male', () => {
    const c = kael();
    c.raceId = 'anao';
    const files = composeAvatar(c).map((l) => l.file);
    expect(files).toContain('assets/lpc/body/bodies/muscular.png');
    expect(files).toContain('assets/lpc/torso/armour/leather/male.png');
  });

  it('troca a pele pela variante escolhida e não troca quando é a cor original', () => {
    const c = createCharacter();
    c.avatar.skinTone = 'bronze';
    const body = composeAvatar(c).find((l) => l.partId === 'corpo');
    expect(body?.recolor).toEqual([{ source: PALETTES.body.variants.light, target: PALETTES.body.variants.bronze }]);
    c.avatar.skinTone = 'light';
    expect(composeAvatar(c).find((l) => l.partId === 'corpo')?.recolor).toEqual([]);
  });

  it('cabelo e barba seguem a cor do cabelo; botas ficam em couro', () => {
    const c = createCharacter();
    c.avatar.presetId = 'h02';
    c.avatar.hairColor = 'white';
    const layers = composeAvatar(c);
    const beard = layers.find((l) => l.partId === 'barba-cheia');
    expect(beard?.recolor[0].target).toEqual(PALETTES.hair.variants.white);
    const boots = layers.find((l) => l.partId === 'botas');
    expect(boots?.recolor[0].target).toEqual(PALETTES.cloth.variants.leather);
  });

  it('cor que não existe na paleta usa a padrão', () => {
    const c = createCharacter();
    c.avatar.clothColor = 'cor-inventada';
    const shirt = composeAvatar(c).find((l) => l.partId === 'camisa');
    expect(shirt?.recolor[0].target).toEqual(PALETTES.cloth.variants.tan);
  });
});
```

- [ ] **Step 3: Escrever os testes da edição**

`src/avatar/edit.test.ts`:

```ts
import { createCharacter } from '../character/factory';
import { AVATAR_PRESETS } from '../data/avatar';
import { applyPreset, avatarForRace, setColor, setPart } from './edit';

const sabio = AVATAR_PRESETS.find((p) => p.id === 'h07')!;

describe('edição do avatar', () => {
  it('cabeça pronta limpa rosto, cabelo e barba do ajuste fino e mantém o resto', () => {
    const c = createCharacter();
    c.avatar.layers = { cabelo: 'cabelo-afro', barba: 'nenhum', elmo: 'elmo-nasal', tronco: 'regata' };
    applyPreset(c, sabio);
    expect(c.avatar).toMatchObject({ presetId: 'h07', hairColor: 'white', layers: { elmo: 'elmo-nasal', tronco: 'regata' } });
  });

  it('troca peça e cor pelos campos certos', () => {
    const c = createCharacter();
    setPart(c, 'pes', 'nenhum');
    setColor(c, 'legs', 'black');
    setColor(c, 'skin', 'brown');
    expect(c.avatar.layers.pes).toBe('nenhum');
    expect(c.avatar).toMatchObject({ legsColor: 'black', skinTone: 'brown' });
  });

  it('ao trocar de raça só sai a cabeça pronta que não serve para a nova raça', () => {
    const avatar = { ...createCharacter().avatar, presetId: 'h07' };
    expect(avatarForRace(avatar, 'anao').presetId).toBeNull();
    expect(avatarForRace(avatar, 'humano')).toBe(avatar);
    const dwarf = { ...avatar, presetId: 'a02' };
    expect(avatarForRace(dwarf, 'anao')).toBe(dwarf);
  });
});
```

- [ ] **Step 4: Rodar e ver falhar**

Run: `npx vitest run src/avatar/palette.test.ts src/avatar/compose.test.ts src/avatar/edit.test.ts`
Expected: FAIL com "Failed to resolve import" para `./palette`, `./compose` e `./edit`.

- [ ] **Step 5: Implementar a troca de paleta**

`src/avatar/palette.ts`:

```ts
export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface ColorPair {
  from: Rgb;
  to: Rgb;
}

/** `#AABBCC` → { r, g, b }. Aceita minúsculas; devolve null se o texto não for uma cor. */
export function hexToRgb(hex: string): Rgb | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const n = parseInt(match[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Liga cada cor da paleta de origem à cor na mesma posição da paleta de destino. */
export function buildColorPairs(source: readonly string[], target: readonly string[]): ColorPair[] {
  const pairs: ColorPair[] = [];
  const count = Math.min(source.length, target.length);
  for (let i = 0; i < count; i++) {
    const from = hexToRgb(source[i]);
    const to = hexToRgb(target[i]);
    if (from && to) pairs.push({ from, to });
  }
  return pairs;
}

/** Tolerância por canal, igual à do gerador LPC (±1). */
export const COLOR_TOLERANCE = 1;

/**
 * Troca as cores de uma imagem RGBA no lugar. Um pixel muda quando os três canais estão
 * a no máximo ±1 de uma cor de origem; a transparência não muda; pixels transparentes são ignorados.
 */
export function recolorPixels(data: Uint8ClampedArray, pairs: readonly ColorPair[]): void {
  if (pairs.length === 0) return;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    for (const { from, to } of pairs) {
      if (
        Math.abs(r - from.r) <= COLOR_TOLERANCE &&
        Math.abs(g - from.g) <= COLOR_TOLERANCE &&
        Math.abs(b - from.b) <= COLOR_TOLERANCE
      ) {
        data[i] = to.r;
        data[i + 1] = to.g;
        data[i + 2] = to.b;
        break;
      }
    }
  }
}
```

- [ ] **Step 6: Implementar a composição**

`src/avatar/compose.ts`:

```ts
import type { AvatarSlot, Character } from '../character/types';
import { DEFAULT_AVATAR_COLORS } from '../character/factory';
import {
  ARMOR_PARTS,
  AVATAR_PRESETS,
  COLOR_FIELD,
  DEFAULT_OUTFIT,
  NO_PART,
  RACE_BODY,
  RACE_DEFAULT_PRESET,
  SHIELD_PARTS,
  WEAPON_PARTS,
  type AvatarPreset,
} from '../data/avatar';
import type { RaceId } from '../data/types';
import { PALETTES, SPRITES } from './catalog';
import type { BodyType, ColorChannel, ColorRole, PaletteIndex, SpriteIndex, SpriteRecolor } from './types';

/** O que o desenho precisa saber do personagem. */
export interface AvatarSource {
  raceId: RaceId;
  avatar: Character['avatar'];
  equipment: Pick<Character['equipment'], 'weaponIds' | 'armorId' | 'shieldId'>;
}

export interface ColorMapping {
  source: string[];
  target: string[];
}

export interface ComposedLayer {
  partId: string;
  slot: AvatarSlot;
  file: string;
  z: number;
  recolor: ColorMapping[];
}

/** Ordem da spec; desempata camadas com o mesmo `z`. */
export const SLOT_ORDER: readonly AvatarSlot[] = [
  'corpo',
  'pernas',
  'pes',
  'tronco',
  'armadura',
  'cabeca',
  'barba',
  'cabelo',
  'elmo',
  'escudo',
  'arma',
];

export function bodyTypeFor(raceId: RaceId): BodyType {
  return RACE_BODY[raceId] ?? 'male';
}

export function findPreset(id: string | null): AvatarPreset | undefined {
  return id === null ? undefined : AVATAR_PRESETS.find((p) => p.id === id);
}

/** Cabeça pronta em uso: a escolhida, ou a padrão da raça. */
export function activePreset(source: Pick<AvatarSource, 'raceId' | 'avatar'>): AvatarPreset | undefined {
  return findPreset(source.avatar.presetId) ?? findPreset(RACE_DEFAULT_PRESET[source.raceId]);
}

export interface SelectedPart {
  slot: AvatarSlot;
  partId: string;
}

/** Peças do boneco, na ordem de SLOT_ORDER, já sem `nenhum` e sem ids que não existem no índice. */
export function selectedParts(source: AvatarSource, sprites: SpriteIndex = SPRITES): SelectedPart[] {
  const known = new Set(sprites.parts.map((p) => p.id));
  const usable = (id: string | null | undefined): id is string => typeof id === 'string' && id !== NO_PART && known.has(id);
  const preset = activePreset(source);
  // Escolha do ajuste fino; `nenhum` tira a peça; id que não existe mais volta para o padrão.
  const look = (slot: AvatarSlot, fallback: string | undefined): string | undefined => {
    const chosen = source.avatar.layers[slot];
    if (chosen === NO_PART) return undefined;
    return usable(chosen) ? chosen : fallback;
  };
  const weapon = source.equipment.weaponIds.map((id) => WEAPON_PARTS[id]).find(usable);
  const picked: Record<AvatarSlot, (string | null | undefined)[]> = {
    corpo: ['corpo'],
    pernas: [look('pernas', DEFAULT_OUTFIT.pernas)],
    pes: [look('pes', DEFAULT_OUTFIT.pes)],
    tronco: [look('tronco', DEFAULT_OUTFIT.tronco)],
    armadura: ARMOR_PARTS[source.equipment.armorId] ?? [],
    cabeca: [look('cabeca', preset?.cabeca) ?? 'cabeca-homem'],
    barba: [look('barba', preset?.barba)],
    cabelo: [look('cabelo', preset?.cabelo)],
    elmo: [look('elmo', undefined)],
    escudo: [SHIELD_PARTS[source.equipment.shieldId]],
    arma: [weapon],
  };
  return SLOT_ORDER.flatMap((slot) => picked[slot].filter(usable).map((partId) => ({ slot, partId })));
}

function colorVariant(source: AvatarSource, channel: ColorChannel): string {
  const field = COLOR_FIELD[channel];
  return source.avatar[field] ?? DEFAULT_AVATAR_COLORS[field];
}

function targetVariant(role: ColorRole, source: AvatarSource): string {
  return role.startsWith('fixed:') ? role.slice('fixed:'.length) : colorVariant(source, role as ColorChannel);
}

function mappingFor(recolor: SpriteRecolor, source: AvatarSource, palettes: PaletteIndex): ColorMapping | null {
  const set = palettes[recolor.material];
  if (!set) return null;
  const from = set.variants[recolor.base];
  let target = targetVariant(recolor.role, source);
  if (!set.variants[target] && !recolor.role.startsWith('fixed:')) {
    target = DEFAULT_AVATAR_COLORS[COLOR_FIELD[recolor.role as ColorChannel]];
  }
  const to = set.variants[target];
  if (!from || !to || target === recolor.base) return null;
  return { source: from, target: to };
}

/** Camadas do boneco em ordem de desenho (de trás para a frente). Nunca lança exceção. */
export function composeAvatar(
  source: AvatarSource,
  sprites: SpriteIndex = SPRITES,
  palettes: PaletteIndex = PALETTES,
): ComposedLayer[] {
  const body = bodyTypeFor(source.raceId);
  const layers: ComposedLayer[] = [];
  for (const { slot, partId } of selectedParts(source, sprites)) {
    const part = sprites.parts.find((p) => p.id === partId);
    for (const sprite of part?.layers[body] ?? []) {
      const recolor = sprite.recolor
        .map((r) => mappingFor(r, source, palettes))
        .filter((m): m is ColorMapping => m !== null);
      layers.push({ partId, slot, file: sprite.file, z: sprite.z, recolor });
    }
  }
  // sort é estável: empates de z mantêm a ordem de SLOT_ORDER.
  return layers.sort((a, b) => a.z - b.z);
}
```

- [ ] **Step 7: Implementar a edição**

`src/avatar/edit.ts`:

```ts
import type { AvatarSlot, Character } from '../character/types';
import { AVATAR_PRESETS, COLOR_FIELD, type AvatarPreset } from '../data/avatar';
import type { RaceId } from '../data/types';
import type { ColorChannel } from './types';

type Avatar = Character['avatar'];

/** Avatar com a cabeça pronta: sai o ajuste fino de rosto, cabelo e barba e entra a cor de cabelo dela. */
export function withPreset(avatar: Avatar, preset: AvatarPreset): Avatar {
  const layers = { ...avatar.layers };
  delete layers.cabeca;
  delete layers.cabelo;
  delete layers.barba;
  return { ...avatar, presetId: preset.id, layers, hairColor: preset.hairColor };
}

export function applyPreset(draft: Character, preset: AvatarPreset): void {
  draft.avatar = withPreset(draft.avatar, preset);
}

export function setPart(draft: Character, slot: AvatarSlot, partId: string): void {
  draft.avatar.layers[slot] = partId;
}

export function setColor(draft: Character, channel: ColorChannel, variant: string): void {
  draft.avatar[COLOR_FIELD[channel]] = variant;
}

/** Avatar ao trocar de raça: cabeça pronta de outra raça sai e vale a padrão da nova raça. */
export function avatarForRace(avatar: Avatar, raceId: RaceId): Avatar {
  const preset = AVATAR_PRESETS.find((p) => p.id === avatar.presetId);
  if (!preset || preset.races.includes(raceId)) return avatar;
  return { ...avatar, presetId: null };
}
```

- [ ] **Step 8: Rodar os testes e o typecheck**

Run: `npx vitest run src/avatar`
Expected: PASS (palette 6, compose 11, edit 3, catalog 6).

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 9: Commit**

```bash
git add src/avatar/palette.ts src/avatar/palette.test.ts src/avatar/compose.ts src/avatar/compose.test.ts src/avatar/edit.ts src/avatar/edit.test.ts
git commit -m "feat: composição do avatar com troca de paleta" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Altura em escala, desenho em canvas e componentes do avatar

**Files:**
- Create: `src/avatar/scale.ts`, `src/avatar/render.ts`, `src/ui/avatar/AvatarImage.tsx`, `src/ui/avatar/HeightStage.tsx`, `src/ui/avatar/avatar.css`
- Modify: `src/test/setup.ts`, `src/ui/theme.css` (variável `--silhouette-filter`)
- Test: `src/avatar/scale.test.ts`, `src/avatar/render.test.ts`, `src/ui/avatar/avatar.test.tsx`

**Interfaces:**
- Consumes: `SPRITES` (Tarefa 2); `NO_PART`, `DEFAULT_AVATAR_COLORS` (Tarefa 3); `composeAvatar`, `bodyTypeFor`, `AvatarSource`, `ComposedLayer` (Tarefa 4); `buildColorPairs`, `recolorPixels` (Tarefa 4); `formatDecimal` (Fase 1).
- Produces:
  - `src/avatar/scale.ts`: `REFERENCE_HEIGHT_CM = 175`, `REFERENCE_SCALE = 4`, `MIN_DRAW_HEIGHT_CM = 50`, `MAX_DRAW_HEIGHT_CM = 250`, `RULER_MAX_CM = 250`, `figureHeightPx(m)`, `pixelsPerCm(reference)`, `clampDrawHeight(cm)`, `avatarScale(heightCm | null, body, reference) → number`, `stageLayout(heightCm | null, body, reference) → StageLayout { width; height; groundY; rulerWidth; ticks: RulerTick[]; reference: FigurePlacement; avatar: FigurePlacement; toScale }`.
  - `src/avatar/render.ts`: `interface Context2D`, `interface CanvasLike`, `interface RenderDeps { createCanvas(size); loadImage(url) }`, `browserDeps`, `assetUrl(file)`, `canRenderAvatars(deps?) → boolean`, `layersKey(layers) → string`, `drawAvatar(layers, deps?) → Promise<string | null>`, `renderAvatar(layers) → Promise<string | null>` (com cache).
  - `src/ui/avatar/AvatarImage.tsx`: `useAvatarImage(layers) → string | null`; `<AvatarImage source label scale? crop? className? style? />` — `label: string` vira `role="img"` com esse nome; `label: null` deixa decorativo (`aria-hidden`). O elemento tem `data-parts` com os ids das peças desenhadas, separados por espaço. Tamanho: `64 × scale` (com `crop="head"`, altura `32 × scale`).
  - `src/ui/avatar/HeightStage.tsx`: `<HeightStage source heightCm name />` — régua, silhueta (`role="img"`, nome "Silhueta de um humano de 1,75 m"), boneco (`"<nome> em escala"`) e legenda.

- [ ] **Step 1: Desligar o canvas nos testes**

`src/test/setup.ts` completo:

```ts
import '@testing-library/jest-dom/vitest';

// O jsdom não desenha em canvas: sem isto ele avisa "Not implemented" a cada avatar.
// Com getContext devolvendo null, o avatar mostra só a moldura com o nome acessível.
if (typeof HTMLCanvasElement !== 'undefined') {
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { configurable: true, value: () => null });
}
```

- [ ] **Step 2: Escrever os testes da escala**

`src/avatar/scale.test.ts`:

```ts
import { MAX_DRAW_HEIGHT_CM, MIN_DRAW_HEIGHT_CM, REFERENCE_SCALE, avatarScale, figureHeightPx, pixelsPerCm, stageLayout } from './scale';

const male = { top: 15, bottom: 61, left: 17, right: 46 };
const muscular = { top: 15, bottom: 61, left: 16, right: 47 };
const short = { top: 20, bottom: 61, left: 18, right: 45 };

describe('avatarScale', () => {
  it('175 cm no corpo de referência dá escala 4', () => {
    expect(avatarScale(175, male, male)).toBeCloseTo(4);
  });

  it('a altura do boneco na tela é proporcional à altura em cm', () => {
    const perCm = pixelsPerCm(male);
    expect(figureHeightPx(muscular) * avatarScale(135, muscular, male)).toBeCloseTo(135 * perCm);
    expect(figureHeightPx(short) * avatarScale(160, short, male)).toBeCloseTo(160 * perCm);
  });

  it('sem altura usa a escala de referência', () => {
    expect(avatarScale(null, muscular, male)).toBe(REFERENCE_SCALE);
  });

  it('altura absurda é desenhada no limite', () => {
    expect(avatarScale(0, male, male)).toBeCloseTo(avatarScale(MIN_DRAW_HEIGHT_CM, male, male));
    expect(avatarScale(-30, male, male)).toBeCloseTo(avatarScale(MIN_DRAW_HEIGHT_CM, male, male));
    expect(avatarScale(9999, male, male)).toBeCloseTo(avatarScale(MAX_DRAW_HEIGHT_CM, male, male));
    expect(avatarScale(Number.NaN, male, male)).toBeCloseTo(4);
  });
});

describe('stageLayout', () => {
  it('põe os pés do boneco e da silhueta na linha do chão', () => {
    const layout = stageLayout(135, muscular, male);
    expect(layout.reference.top + (male.bottom + 1) * layout.reference.scale).toBeCloseTo(layout.groundY);
    expect(layout.avatar.top + (muscular.bottom + 1) * layout.avatar.scale).toBeCloseTo(layout.groundY);
    expect(layout.toScale).toBe(true);
  });

  it('o topo da cabeça bate com a marca da régua', () => {
    const layout = stageLayout(150, male, male);
    const headY = layout.avatar.top + male.top * layout.avatar.scale;
    const mark150 = layout.ticks.find((t) => t.cm === 150);
    expect(headY).toBeCloseTo(mark150?.y ?? 0);
  });

  it('régua de 0 a 2,5 m com rótulos a cada meio metro', () => {
    const layout = stageLayout(null, male, male);
    expect(layout.ticks).toHaveLength(26);
    expect(layout.ticks.filter((t) => t.label).map((t) => t.label)).toEqual(['0,5 m', '1 m', '1,5 m', '2 m', '2,5 m']);
    expect(layout.toScale).toBe(false);
  });

  it('o boneco gigante cabe no palco', () => {
    const layout = stageLayout(9999, male, male);
    expect(layout.avatar.top + male.top * layout.avatar.scale).toBeGreaterThanOrEqual(0);
    expect(layout.avatar.left + (male.right + 1) * layout.avatar.scale).toBeLessThanOrEqual(layout.width);
  });
});
```

- [ ] **Step 3: Escrever os testes do desenho**

`src/avatar/render.test.ts`:

```ts
import type { ComposedLayer } from './compose';
import { canRenderAvatars, drawAvatar, layersKey, type CanvasLike, type Context2D, type PixelData, type RenderDeps } from './render';

interface FakeCanvas extends CanvasLike {
  calls: string[];
}

function fakeDeps(failing: string[] = []): RenderDeps & { canvases: FakeCanvas[] } {
  const canvases: FakeCanvas[] = [];
  return {
    canvases,
    createCanvas: () => {
      const calls: string[] = [];
      const pixels: PixelData = { data: new Uint8ClampedArray([204, 134, 101, 255]) };
      const ctx: Context2D = {
        imageSmoothingEnabled: true,
        drawImage: (image) => calls.push(`draw ${typeof image === 'string' ? image : 'canvas'}`),
        getImageData: () => pixels,
        putImageData: (data) => calls.push(`put ${[...data.data].join(',')}`),
      };
      const canvas: FakeCanvas = { calls, getContext: () => ctx, toDataURL: () => 'data:image/png;base64,FAKE' };
      canvases.push(canvas);
      return canvas;
    },
    loadImage: (url) => (failing.some((f) => url.endsWith(f)) ? Promise.reject(new Error('404')) : Promise.resolve(url)),
  };
}

const layer = (file: string, recolor: ComposedLayer['recolor'] = []): ComposedLayer => ({ partId: file, slot: 'corpo', file, z: 0, recolor });

describe('drawAvatar', () => {
  it('desenha as camadas na ordem recebida e devolve um PNG', async () => {
    const deps = fakeDeps();
    const url = await drawAvatar([layer('a.png'), layer('b.png')], deps);
    expect(url).toBe('data:image/png;base64,FAKE');
    expect(deps.canvases[0].calls).toEqual(['draw /a.png', 'draw /b.png']);
  });

  it('troca a paleta numa tela separada antes de desenhar', async () => {
    const deps = fakeDeps();
    await drawAvatar([layer('pele.png', [{ source: ['#CC8665'], target: ['#7F4C31'] }])], deps);
    expect(deps.canvases[1].calls).toEqual(['draw /pele.png', 'put 127,76,49,255']);
    expect(deps.canvases[0].calls).toEqual(['draw canvas']);
  });

  it('pula a camada cuja imagem não carrega', async () => {
    const deps = fakeDeps(['quebrada.png']);
    const url = await drawAvatar([layer('quebrada.png'), layer('ok.png')], deps);
    expect(url).not.toBeNull();
    expect(deps.canvases[0].calls).toEqual(['draw /ok.png']);
  });

  it('sem canvas devolve null', async () => {
    const deps: RenderDeps = { createCanvas: () => null, loadImage: () => Promise.resolve('x') };
    expect(await drawAvatar([layer('a.png')], deps)).toBeNull();
    expect(canRenderAvatars(deps)).toBe(false);
  });
});

test('layersKey muda quando a cor muda', () => {
  const a = layersKey([layer('a.png', [{ source: ['#000000'], target: ['#111111'] }])]);
  const b = layersKey([layer('a.png', [{ source: ['#000000'], target: ['#222222'] }])]);
  expect(a).not.toBe(b);
});
```

- [ ] **Step 4: Escrever os testes dos componentes**

`src/ui/avatar/avatar.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { kael } from '../../character/__fixtures__/characters';
import { createCharacter } from '../../character/factory';
import { AvatarImage } from './AvatarImage';
import { HeightStage } from './HeightStage';

describe('AvatarImage', () => {
  it('tem nome acessível e lista as peças desenhadas', () => {
    render(<AvatarImage source={kael()} label="Avatar de Kael" scale={2} />);
    const img = screen.getByRole('img', { name: 'Avatar de Kael' });
    expect(img).toHaveStyle({ width: '128px', height: '128px' });
    expect(img.dataset.parts?.split(' ')).toEqual(
      expect.arrayContaining(['corpo', 'cabeca-homem', 'armadura-couro', 'arma-espada']),
    );
  });

  it('sem canvas (jsdom) mostra só a moldura, sem imagem quebrada', () => {
    render(<AvatarImage source={createCharacter()} label="Avatar" />);
    expect(screen.getByRole('img', { name: 'Avatar' }).querySelector('img')).toBeNull();
  });

  it('recorte de cabeça fica com metade da altura; decorativo some do leitor de tela', () => {
    const { container } = render(<AvatarImage source={createCharacter()} label={null} scale={2} crop="head" />);
    const span = container.querySelector('.avatar-image');
    expect(span).toHaveAttribute('aria-hidden', 'true');
    expect(span).toHaveStyle({ width: '128px', height: '64px' });
    expect(screen.queryByRole('img')).toBeNull();
  });
});

describe('HeightStage', () => {
  it('mostra a silhueta de referência e o boneco em escala', () => {
    render(<HeightStage source={kael()} heightCm={180} name="Kael" />);
    expect(screen.getByRole('img', { name: 'Silhueta de um humano de 1,75 m' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Kael em escala' })).toBeInTheDocument();
    expect(screen.getByText('1,80 m ao lado de um humano de 1,75 m.')).toBeInTheDocument();
  });

  it('sem altura pede para informar; altura absurda avisa o limite', () => {
    const { rerender } = render(<HeightStage source={kael()} heightCm={null} name="Kael" />);
    expect(screen.getByText(/Informe a altura/)).toBeInTheDocument();
    rerender(<HeightStage source={kael()} heightCm={900} name="Kael" />);
    expect(screen.getByText('9,00 m ao lado de um humano de 1,75 m (desenhado com o máximo de 2,50 m).')).toBeInTheDocument();
  });
});
```

- [ ] **Step 5: Rodar e ver falhar**

Run: `npx vitest run src/avatar/scale.test.ts src/avatar/render.test.ts src/ui/avatar`
Expected: FAIL com "Failed to resolve import" para `./scale`, `./render`, `./AvatarImage` e `./HeightStage`.

- [ ] **Step 6: Implementar a escala e o layout da régua**

`src/avatar/scale.ts`:

```ts
import type { FigureMetrics } from './types';

/** Referência da spec: um humano de 175 cm é desenhado em escala 4×. */
export const REFERENCE_HEIGHT_CM = 175;
export const REFERENCE_SCALE = 4;
/** Alturas fora desta faixa são desenhadas no limite (o campo continua com o valor digitado). */
export const MIN_DRAW_HEIGHT_CM = 50;
export const MAX_DRAW_HEIGHT_CM = 250;
/** Altura máxima da régua. */
export const RULER_MAX_CM = 250;

const FRAME = 64;
const PADDING_TOP = 12;
const PADDING_BOTTOM = 6;
const RULER_WIDTH = 48;
const GAP = 16;

export function figureHeightPx(m: FigureMetrics): number {
  return m.bottom - m.top + 1;
}

/** Pixels de tela por centímetro: o boneco de referência em 4× mede 175 cm. */
export function pixelsPerCm(reference: FigureMetrics): number {
  return (REFERENCE_SCALE * figureHeightPx(reference)) / REFERENCE_HEIGHT_CM;
}

export function clampDrawHeight(cm: number): number {
  if (!Number.isFinite(cm)) return REFERENCE_HEIGHT_CM;
  return Math.min(MAX_DRAW_HEIGHT_CM, Math.max(MIN_DRAW_HEIGHT_CM, cm));
}

/** Escala do boneco para que ele meça `heightCm` na régua. Sem altura, usa a escala de referência. */
export function avatarScale(heightCm: number | null, body: FigureMetrics, reference: FigureMetrics): number {
  if (heightCm === null) return REFERENCE_SCALE;
  return (clampDrawHeight(heightCm) * pixelsPerCm(reference)) / figureHeightPx(body);
}

export interface FigurePlacement {
  scale: number;
  /** Posição do quadro 64×64 escalado dentro do palco. */
  left: number;
  top: number;
  size: number;
}

export interface RulerTick {
  cm: number;
  y: number;
  major: boolean;
  label: string | null;
}

export interface StageLayout {
  width: number;
  height: number;
  groundY: number;
  rulerWidth: number;
  ticks: RulerTick[];
  reference: FigurePlacement;
  avatar: FigurePlacement;
  /** `false` quando a altura não foi informada e o boneco está na escala de referência. */
  toScale: boolean;
}

function meters(cm: number): string {
  const m = cm / 100;
  return `${Number.isInteger(m) ? m : m.toFixed(1).replace('.', ',')} m`;
}

/** Posiciona a régua, a silhueta de 1,75 m e o boneco com os pés na mesma linha do chão. */
export function stageLayout(heightCm: number | null, body: FigureMetrics, reference: FigureMetrics): StageLayout {
  const perCm = pixelsPerCm(reference);
  const groundY = Math.round(PADDING_TOP + RULER_MAX_CM * perCm);
  const place = (scale: number, m: FigureMetrics, figureLeft: number): FigurePlacement => ({
    scale,
    size: FRAME * scale,
    left: figureLeft - m.left * scale,
    top: groundY - (m.bottom + 1) * scale,
  });
  const referenceLeft = RULER_WIDTH + GAP;
  const referenceWidth = (reference.right - reference.left + 1) * REFERENCE_SCALE;
  const scale = avatarScale(heightCm, body, reference);
  const avatarLeft = referenceLeft + referenceWidth + GAP;
  const avatarWidth = (body.right - body.left + 1) * scale;
  const ticks: RulerTick[] = [];
  for (let cm = 0; cm <= RULER_MAX_CM; cm += 10) {
    const major = cm % 50 === 0;
    ticks.push({ cm, y: groundY - cm * perCm, major, label: major && cm > 0 ? meters(cm) : null });
  }
  return {
    width: Math.ceil(avatarLeft + avatarWidth + GAP),
    height: groundY + PADDING_BOTTOM,
    groundY,
    rulerWidth: RULER_WIDTH,
    ticks,
    reference: place(REFERENCE_SCALE, reference, referenceLeft),
    avatar: place(scale, body, avatarLeft),
    toScale: heightCm !== null,
  };
}
```

- [ ] **Step 7: Implementar o desenho em canvas**

`src/avatar/render.ts`:

```ts
import type { ComposedLayer } from './compose';
import { buildColorPairs, recolorPixels } from './palette';

export interface PixelData {
  data: Uint8ClampedArray;
}

/** O pedaço do CanvasRenderingContext2D que o desenho usa (permite testar com objetos falsos). */
export interface Context2D {
  imageSmoothingEnabled: boolean;
  drawImage(image: unknown, dx: number, dy: number): void;
  getImageData(sx: number, sy: number, sw: number, sh: number): PixelData;
  putImageData(data: PixelData, dx: number, dy: number): void;
}

export interface CanvasLike {
  getContext(kind: '2d'): Context2D | null;
  toDataURL(type: string): string;
}

export interface RenderDeps {
  createCanvas(size: number): CanvasLike | null;
  loadImage(url: string): Promise<unknown>;
}

const FRAME = 64;

function browserCanvas(size: number): CanvasLike | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas as unknown as CanvasLike;
}

function browserImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`não carregou ${url}`));
    img.src = url;
  });
}

export const browserDeps: RenderDeps = { createCanvas: browserCanvas, loadImage: browserImage };

/** URL pública de um quadro (`assets/lpc/...`), respeitando o `base` do Vite. */
export function assetUrl(file: string): string {
  return `${import.meta.env.BASE_URL}${file}`;
}

let canvasSupport: boolean | null = null;

/** Há canvas 2D neste ambiente? (No jsdom dos testes, não há.) */
export function canRenderAvatars(deps: RenderDeps = browserDeps): boolean {
  if (deps !== browserDeps) return deps.createCanvas(1)?.getContext('2d') != null;
  canvasSupport ??= browserCanvas(1)?.getContext('2d') != null;
  return canvasSupport;
}

/** Chave estável de um conjunto de camadas, para o cache. */
export function layersKey(layers: readonly ComposedLayer[]): string {
  return layers.map((l) => `${l.file}#${l.recolor.map((m) => m.target.join(',')).join('/')}`).join('|');
}

/**
 * Desenha as camadas num quadro 64×64 e devolve um `data:` PNG.
 * Camada cuja imagem não carrega é pulada; sem canvas, devolve null.
 */
export async function drawAvatar(layers: readonly ComposedLayer[], deps: RenderDeps = browserDeps): Promise<string | null> {
  const canvas = deps.createCanvas(FRAME);
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return null;
  ctx.imageSmoothingEnabled = false;
  const images = await Promise.all(layers.map((l) => deps.loadImage(assetUrl(l.file)).catch(() => null)));
  layers.forEach((layer, i) => {
    const image = images[i];
    if (image === null) return;
    const pairs = layer.recolor.flatMap((m) => buildColorPairs(m.source, m.target));
    if (pairs.length === 0) {
      ctx.drawImage(image, 0, 0);
      return;
    }
    const scratch = deps.createCanvas(FRAME);
    const sctx = scratch?.getContext('2d');
    if (!scratch || !sctx) return;
    sctx.drawImage(image, 0, 0);
    const pixels = sctx.getImageData(0, 0, FRAME, FRAME);
    recolorPixels(pixels.data, pairs);
    sctx.putImageData(pixels, 0, 0);
    ctx.drawImage(scratch, 0, 0);
  });
  return canvas.toDataURL('image/png');
}

const CACHE_LIMIT = 120;
const cache = new Map<string, Promise<string | null>>();

/** `drawAvatar` com cache: a mesma combinação de camadas é desenhada uma vez só. */
export function renderAvatar(layers: readonly ComposedLayer[]): Promise<string | null> {
  const key = layersKey(layers);
  const hit = cache.get(key);
  if (hit) return hit;
  const pending = drawAvatar(layers);
  cache.set(key, pending);
  if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value as string);
  return pending;
}
```

- [ ] **Step 8: Criar os componentes e o estilo**

Em `src/ui/theme.css`, acrescente uma linha no fim de cada bloco de tema (a silhueta fica clara no tema escuro e escura no claro):

- no bloco `:root, :root[data-theme='dark']`, depois de `--shadow: ...;`: `  --silhouette-filter: brightness(0) invert(1) opacity(0.22);`
- no bloco `:root[data-theme='light']`, depois de `--shadow: ...;`: `  --silhouette-filter: brightness(0) opacity(0.22);`

`src/ui/avatar/avatar.css`:

```css
/* Avatar LPC: quadros 64×64 ampliados sem suavizar. */
.avatar-image { display: inline-block; position: relative; overflow: hidden; flex: none; }
.avatar-image img { display: block; image-rendering: pixelated; }
.avatar-panel { display: flex; gap: 12px; align-items: center; }
.avatar-panel small { display: block; color: var(--faint); }
.race-preview { align-self: center; }
.character-card-head { display: flex; gap: 12px; align-items: center; }
.character-card-head .avatar-image { background: var(--panel-2); border-radius: var(--radius); }

/* Aparência */
.appearance { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 20px; align-items: start; margin-bottom: 16px; }
@media (max-width: 1180px) { .appearance { grid-template-columns: minmax(0, 1fr); } .height-stage { overflow-x: auto; } }
.appearance-controls { min-width: 0; }
.height-stage { margin: 0; }
.height-stage-area { position: relative; overflow: hidden; background: var(--panel-2); border: 1px solid var(--line); border-radius: var(--radius); }
.ruler { position: absolute; left: 0; top: 0; }
.ruler line { stroke: var(--line-strong); }
.ruler text { fill: var(--muted); font: 600 10px var(--font-num); }
.ground { position: absolute; left: 0; right: 0; border-top: 2px solid var(--line-strong); }
.silhouette img { filter: var(--silhouette-filter); }
.height-stage figcaption { margin-top: 6px; }
.tabs { display: flex; gap: 4px; margin-bottom: 10px; border-bottom: 1px solid var(--line); }
.tabs [role='tab'] { padding: 6px 12px; border: 1px solid transparent; border-bottom: none; border-radius: var(--radius) var(--radius) 0 0; background: none; color: var(--muted); font: 600 0.9rem var(--font-body); cursor: pointer; }
.tabs [role='tab'][aria-selected='true'] { background: var(--panel); border-color: var(--line); color: var(--ink); }
.preset-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 8px; margin-bottom: 14px; }
.preset-btn { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px 4px; background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); color: var(--muted); font: 600 0.72rem var(--font-body); cursor: pointer; }
.preset-btn:hover { border-color: var(--line-strong); }
.preset-btn[aria-pressed='true'] { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); color: var(--ink); }
.preset-name { text-align: center; line-height: 1.2; }
.color-picker { border: none; padding: 0; margin: 0 0 12px; }
.color-picker legend { padding: 0; margin-bottom: 4px; font-size: 0.8rem; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
.swatches { display: flex; flex-wrap: wrap; gap: 6px; }
.swatch-option { cursor: pointer; }
.swatch-color { display: block; width: 26px; height: 26px; border-radius: 50%; border: 2px solid var(--line-strong); }
.swatch-option input:checked + .swatch-color { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent); }
.swatch-option input:focus-visible + .swatch-color { outline: 2px solid var(--info); outline-offset: 2px; }
```

`src/ui/avatar/AvatarImage.tsx`:

```tsx
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { composeAvatar, type AvatarSource, type ComposedLayer } from '../../avatar/compose';
import { canRenderAvatars, layersKey, renderAvatar } from '../../avatar/render';
import './avatar.css';

/** Desenha as camadas fora da tela e devolve o PNG; null enquanto desenha ou sem canvas. */
export function useAvatarImage(layers: readonly ComposedLayer[]): string | null {
  const key = layersKey(layers);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!canRenderAvatars()) return;
    let alive = true;
    void renderAvatar(layers).then((next) => {
      if (alive) setUrl(next);
    });
    return () => {
      alive = false;
    };
    // A chave representa as camadas; `layers` muda de identidade a cada render.
  }, [key]);
  return url;
}

/** Faixa do quadro 64×64 que mostra rosto, cabelo e barba. */
const HEAD_CROP = { top: 8, height: 32 };

interface AvatarImageProps {
  source: AvatarSource;
  /** Nome lido pelo leitor de tela; null = decorativo. */
  label: string | null;
  scale?: number;
  crop?: 'full' | 'head';
  className?: string;
  style?: CSSProperties;
}

export function AvatarImage({ source, label, scale = 2, crop = 'full', className, style }: AvatarImageProps) {
  const layers = useMemo(() => composeAvatar(source), [source]);
  const url = useAvatarImage(layers);
  const size = 64 * scale;
  const height = crop === 'head' ? HEAD_CROP.height * scale : size;
  const parts = [...new Set(layers.map((l) => l.partId))].join(' ');
  return (
    <span
      className={['avatar-image', className].filter(Boolean).join(' ')}
      role={label === null ? undefined : 'img'}
      aria-label={label ?? undefined}
      aria-hidden={label === null ? true : undefined}
      data-parts={parts}
      style={{ ...style, width: size, height }}
    >
      {url && (
        <img
          src={url}
          alt=""
          width={size}
          height={size}
          style={crop === 'head' ? { marginTop: -HEAD_CROP.top * scale } : undefined}
        />
      )}
    </span>
  );
}
```

`src/ui/avatar/HeightStage.tsx`:

```tsx
import { SPRITES } from '../../avatar/catalog';
import { bodyTypeFor, type AvatarSource } from '../../avatar/compose';
import { MAX_DRAW_HEIGHT_CM, MIN_DRAW_HEIGHT_CM, stageLayout } from '../../avatar/scale';
import { DEFAULT_AVATAR_COLORS } from '../../character/factory';
import { NO_PART } from '../../data/avatar';
import { formatDecimal } from '../format';
import { AvatarImage } from './AvatarImage';

/** Humano de 1,75 m sem roupa nem cabelo: vira a silhueta de comparação. */
const REFERENCE_FIGURE: AvatarSource = {
  raceId: 'humano',
  avatar: {
    presetId: null,
    layers: { cabelo: NO_PART, barba: NO_PART, tronco: NO_PART, pernas: NO_PART, pes: NO_PART },
    ...DEFAULT_AVATAR_COLORS,
  },
  equipment: { weaponIds: [], armorId: 'nenhuma', shieldId: 'nenhum' },
};

function caption(heightCm: number | null): string {
  if (heightCm === null) return 'Informe a altura para ver o boneco em escala ao lado de um humano de 1,75 m.';
  const typed = `${formatDecimal(heightCm / 100)} m ao lado de um humano de 1,75 m`;
  if (heightCm < MIN_DRAW_HEIGHT_CM) return `${typed} (desenhado com o mínimo de 0,50 m).`;
  if (heightCm > MAX_DRAW_HEIGHT_CM) return `${typed} (desenhado com o máximo de 2,50 m).`;
  return `${typed}.`;
}

export function HeightStage({ source, heightCm, name }: { source: AvatarSource; heightCm: number | null; name: string }) {
  const layout = stageLayout(heightCm, SPRITES.metrics[bodyTypeFor(source.raceId)], SPRITES.metrics.male);
  return (
    <figure className="height-stage">
      <div className="height-stage-area" style={{ width: layout.width, height: layout.height }}>
        <svg className="ruler" width={layout.rulerWidth} height={layout.height} aria-hidden="true">
          {layout.ticks.map((t) => (
            <g key={t.cm}>
              <line x1={t.major ? 26 : 34} x2={layout.rulerWidth} y1={t.y} y2={t.y} />
              {t.label && (
                <text x={0} y={t.y + 4}>
                  {t.label}
                </text>
              )}
            </g>
          ))}
        </svg>
        <AvatarImage
          source={REFERENCE_FIGURE}
          label="Silhueta de um humano de 1,75 m"
          scale={layout.reference.scale}
          className="silhouette"
          style={{ position: 'absolute', left: layout.reference.left, top: layout.reference.top }}
        />
        <AvatarImage
          source={source}
          label={`${name || 'Personagem'} em escala`}
          scale={layout.avatar.scale}
          style={{ position: 'absolute', left: layout.avatar.left, top: layout.avatar.top }}
        />
        <div className="ground" style={{ top: layout.groundY }} />
      </div>
      <figcaption className="hint">{caption(heightCm)}</figcaption>
    </figure>
  );
}
```

- [ ] **Step 9: Rodar os testes e o typecheck**

Run: `npx vitest run src/avatar src/ui/avatar`
Expected: PASS (scale 8, render 5, componentes 5, mais os anteriores).

Run: `npm test`
Expected: toda a suíte PASS, sem avisos "Not implemented: HTMLCanvasElement.prototype.getContext".

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 10: Commit**

```bash
git add src/test/setup.ts src/ui/theme.css src/avatar/scale.ts src/avatar/scale.test.ts src/avatar/render.ts src/avatar/render.test.ts src/ui/avatar
git commit -m "feat: desenho do avatar em canvas e régua de altura" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Etapa Aparência — cabeças prontas, ajuste fino, cores e régua

**Files:**
- Create: `src/ui/avatar/AvatarControls.tsx`
- Modify: `src/ui/creator/steps/AppearanceStep.tsx` (reescrita)
- Test: `src/ui/creator/steps/basic-steps.test.tsx`

**Interfaces:**
- Consumes: `partsForSlot`, `swatchColor` (Tarefa 2); `AVATAR_PRESETS`, `CHANNEL_MATERIAL`, `COLOR_CHOICES`, `COLOR_FIELD`, `COLOR_LABEL`, `FINE_TUNE_SLOTS`, `NO_PART`, `AvatarPreset` (Tarefa 3); `activePreset`, `selectedParts`, `AvatarSource`, `applyPreset`, `setColor`, `setPart`, `withPreset` (Tarefa 4); `AvatarImage`, `HeightStage` (Tarefa 5); `StepProps`, `StepHeader`, `numberOrNull`, `renderStep` (Fase 1).
- Produces: `PresetGrid({ character, update })` (grupo "Cabeças prontas", um botão por cabeça pronta da raça, `aria-pressed` na que está em uso); `ColorPicker({ channel, value, onChange })` (fieldset com legenda `COLOR_LABEL[channel]` e um rádio por cor, com o nome da cor); `ColorControl({ character, update, channel })`; `FineTune({ character, update })` (um `<select>` por espaço de `FINE_TUNE_SLOTS`, rotulado "Rosto", "Cabelo", "Barba", "Elmo", "Camisa", "Calça", "Calçado", mais a cor "Cabelo e barba"). `AppearanceStep` com abas "Cabeças prontas" e "Ajuste fino" (`role="tab"`), cores Pele, Camisa e Calça sempre visíveis, `HeightStage` e os campos Idade, Altura (cm), Peso (kg) e Descrição.

- [ ] **Step 1: Escrever os testes da Aparência**

Em `src/ui/creator/steps/basic-steps.test.tsx`, logo depois da linha `describe('AppearanceStep', () => {`, acrescente (o teste que já existe, `guarda números e campo vazio vira null`, continua depois destes):

```tsx
  it('escolhe uma cabeça pronta da raça', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AppearanceStep);
    const grid = screen.getByRole('group', { name: 'Cabeças prontas' });
    expect(within(grid).getAllByRole('button')).toHaveLength(24);
    expect(within(grid).getByRole('button', { name: 'Jovem de cabelo liso' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(within(grid).getByRole('button', { name: 'Sábio' }));
    expect(current().avatar).toMatchObject({ presetId: 'h07', hairColor: 'white' });
    expect(within(grid).getByRole('button', { name: 'Sábio' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('Anão vê só as 12 cabeças com barba', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    renderStep(AppearanceStep, c);
    expect(within(screen.getByRole('group', { name: 'Cabeças prontas' })).getAllByRole('button')).toHaveLength(12);
  });

  it('ajuste fino troca peças e a cor do cabelo', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AppearanceStep);
    await user.click(screen.getByRole('tab', { name: 'Ajuste fino' }));
    expect(screen.getByLabelText('Cabelo')).toHaveValue('cabelo-liso');
    await user.selectOptions(screen.getByLabelText('Cabelo'), 'cabelo-afro');
    await user.selectOptions(screen.getByLabelText('Barba'), 'Barba cheia');
    await user.selectOptions(screen.getByLabelText('Elmo'), 'Elmo nasal');
    await user.click(within(screen.getByRole('group', { name: 'Cabelo e barba' })).getByRole('radio', { name: 'Ruivo' }));
    expect(current().avatar.layers).toEqual({ cabelo: 'cabelo-afro', barba: 'barba-cheia', elmo: 'elmo-nasal' });
    expect(current().avatar.hairColor).toBe('ginger');
    await user.selectOptions(screen.getByLabelText('Barba'), 'Sem barba');
    expect(current().avatar.layers.barba).toBe('nenhum');
  });

  it('pele, camisa e calça ficam visíveis nas duas abas', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AppearanceStep);
    await user.click(within(screen.getByRole('group', { name: 'Pele' })).getByRole('radio', { name: 'Bronze' }));
    await user.click(within(screen.getByRole('group', { name: 'Camisa' })).getByRole('radio', { name: 'Azul' }));
    await user.click(within(screen.getByRole('group', { name: 'Calça' })).getByRole('radio', { name: 'Preto' }));
    expect(current().avatar).toMatchObject({ skinTone: 'bronze', clothColor: 'blue', legsColor: 'black' });
    expect(within(screen.getByRole('group', { name: 'Pele' })).getByRole('radio', { name: 'Bronze' })).toBeChecked();
  });

  it('a altura digitada atualiza o boneco na régua', async () => {
    const user = userEvent.setup();
    renderStep(AppearanceStep);
    expect(screen.getByText(/Informe a altura/)).toBeInTheDocument();
    await user.type(screen.getByLabelText('Altura (cm)'), '160');
    expect(screen.getByText('1,60 m ao lado de um humano de 1,75 m.')).toBeInTheDocument();
  });

```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/ui/creator/steps/basic-steps.test.tsx`
Expected: FAIL nos cinco testes novos (não existe grupo "Cabeças prontas", aba "Ajuste fino" nem as cores). Os demais continuam PASS.

- [ ] **Step 3: Criar os controles do avatar**

`src/ui/avatar/AvatarControls.tsx`:

```tsx
import { partsForSlot, swatchColor } from '../../avatar/catalog';
import { activePreset, selectedParts, type AvatarSource } from '../../avatar/compose';
import { applyPreset, setColor, setPart, withPreset } from '../../avatar/edit';
import type { ColorChannel } from '../../avatar/types';
import type { AvatarSlot, Character, CharacterRecipe } from '../../character/types';
import {
  AVATAR_PRESETS,
  CHANNEL_MATERIAL,
  COLOR_CHOICES,
  COLOR_FIELD,
  COLOR_LABEL,
  FINE_TUNE_SLOTS,
  NO_PART,
  type AvatarPreset,
} from '../../data/avatar';
import { AvatarImage } from './AvatarImage';

interface ControlProps {
  character: Character;
  update: (recipe: CharacterRecipe) => void;
}

/** Prévia de uma cabeça pronta: sem elmo nem equipamento, para o rosto aparecer inteiro. */
function headPreview(character: Character, preset: AvatarPreset): AvatarSource {
  const avatar = withPreset(character.avatar, preset);
  return {
    raceId: character.raceId,
    avatar: { ...avatar, layers: { ...avatar.layers, elmo: NO_PART } },
    equipment: { weaponIds: [], armorId: 'nenhuma', shieldId: 'nenhum' },
  };
}

export function PresetGrid({ character, update }: ControlProps) {
  const presets = AVATAR_PRESETS.filter((p) => p.races.includes(character.raceId));
  const current = activePreset(character)?.id;
  return (
    <div className="preset-grid" role="group" aria-label="Cabeças prontas">
      {presets.map((preset) => (
        <button
          key={preset.id}
          type="button"
          className="preset-btn"
          aria-label={preset.label}
          aria-pressed={current === preset.id}
          title={preset.label}
          onClick={() => update((d) => applyPreset(d, preset))}
        >
          <AvatarImage source={headPreview(character, preset)} label={null} scale={2} crop="head" />
          <span className="preset-name">{preset.label}</span>
        </button>
      ))}
    </div>
  );
}

export function ColorPicker({
  channel,
  value,
  onChange,
}: {
  channel: ColorChannel;
  value: string;
  onChange: (variant: string) => void;
}) {
  const material = CHANNEL_MATERIAL[channel];
  return (
    <fieldset className="color-picker">
      <legend>{COLOR_LABEL[channel]}</legend>
      <div className="swatches">
        {COLOR_CHOICES[channel].map((choice) => (
          <label key={choice.id} className="swatch-option" title={choice.label}>
            <input
              type="radio"
              className="sr-only"
              name={`cor-${channel}`}
              value={choice.id}
              checked={value === choice.id}
              onChange={() => onChange(choice.id)}
            />
            <span className="swatch-color" style={{ background: swatchColor(material, choice.id) }} aria-hidden="true" />
            <span className="sr-only">{choice.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ColorControl({ character, update, channel }: ControlProps & { channel: ColorChannel }) {
  return (
    <ColorPicker
      channel={channel}
      value={character.avatar[COLOR_FIELD[channel]]}
      onChange={(variant) => update((d) => setColor(d, channel, variant))}
    />
  );
}

export function FineTune({ character, update }: ControlProps) {
  const current: Partial<Record<AvatarSlot, string>> = {};
  for (const { slot, partId } of selectedParts(character)) current[slot] ??= partId;
  return (
    <div className="fine-tune">
      <div className="form-grid">
        {FINE_TUNE_SLOTS.map(({ slot, label, noneLabel }) => (
          <label key={slot} className="field">
            {label}
            <select value={current[slot] ?? NO_PART} onChange={(e) => update((d) => setPart(d, slot, e.target.value))}>
              {noneLabel && <option value={NO_PART}>{noneLabel}</option>}
              {partsForSlot(slot).map((part) => (
                <option key={part.id} value={part.id}>
                  {part.label}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <ColorControl character={character} update={update} channel="hair" />
    </div>
  );
}
```

- [ ] **Step 4: Reescrever a etapa Aparência**

`src/ui/creator/steps/AppearanceStep.tsx`:

```tsx
import { useState } from 'react';
import { ColorControl, FineTune, PresetGrid } from '../../avatar/AvatarControls';
import { HeightStage } from '../../avatar/HeightStage';
import { numberOrNull } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

type Tab = 'prontas' | 'ajuste';

export function AppearanceStep({ character, update }: StepProps) {
  const { identity } = character;
  const [tab, setTab] = useState<Tab>('prontas');
  return (
    <section className="step">
      <StepHeader
        title="Aparência"
        hint="Escolha uma cabeça pronta ou ajuste peça por peça. Armadura, arma e escudo do Equipamento aparecem sozinhos no boneco."
      />
      <div className="appearance">
        <HeightStage source={character} heightCm={identity.heightCm} name={identity.name} />
        <div className="appearance-controls">
          <div className="tabs" role="tablist" aria-label="Modo de escolha">
            <button type="button" role="tab" aria-selected={tab === 'prontas'} onClick={() => setTab('prontas')}>
              Cabeças prontas
            </button>
            <button type="button" role="tab" aria-selected={tab === 'ajuste'} onClick={() => setTab('ajuste')}>
              Ajuste fino
            </button>
          </div>
          <div role="tabpanel" aria-label={tab === 'prontas' ? 'Cabeças prontas' : 'Ajuste fino'}>
            {tab === 'prontas' ? (
              <PresetGrid character={character} update={update} />
            ) : (
              <FineTune character={character} update={update} />
            )}
          </div>
          <ColorControl character={character} update={update} channel="skin" />
          <ColorControl character={character} update={update} channel="cloth" />
          <ColorControl character={character} update={update} channel="legs" />
        </div>
      </div>
      <div className="form-grid">
        <label className="field">
          Idade
          <input
            type="number"
            min={0}
            value={identity.age ?? ''}
            onChange={(e) =>
              update((d) => {
                d.identity.age = numberOrNull(e.target.value);
              })
            }
          />
        </label>
        <label className="field">
          Altura (cm)
          <input
            type="number"
            min={0}
            value={identity.heightCm ?? ''}
            onChange={(e) =>
              update((d) => {
                d.identity.heightCm = numberOrNull(e.target.value);
              })
            }
          />
        </label>
        <label className="field">
          Peso (kg)
          <input
            type="number"
            min={0}
            value={identity.weightKg ?? ''}
            onChange={(e) =>
              update((d) => {
                d.identity.weightKg = numberOrNull(e.target.value);
              })
            }
          />
        </label>
        <label className="field field-wide">
          Descrição
          <textarea
            rows={3}
            placeholder="cicatrizes, tatuagens, jeito de falar..."
            value={identity.appearanceNotes}
            onChange={(e) =>
              update((d) => {
                d.identity.appearanceNotes = e.target.value;
              })
            }
          />
        </label>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Rodar os testes e o typecheck**

Run: `npx vitest run src/ui/creator`
Expected: PASS.

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 6: Commit**

```bash
git add src/ui/avatar/AvatarControls.tsx src/ui/creator/steps/AppearanceStep.tsx src/ui/creator/steps/basic-steps.test.tsx
git commit -m "feat: etapa Aparência com cabeças prontas, ajuste fino e régua" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Avatar no painel lateral, na Raça, na Ficha e no Início

**Files:**
- Modify: `src/ui/creator/SidePanel.tsx`, `src/ui/creator/steps/RaceStep.tsx`, `src/ui/sheet/SheetView.tsx`, `src/ui/sheet/sheet.css`, `src/ui/screens/HomeScreen.tsx`, `src/ui/theme.css`
- Delete: `src/ui/creator/AvatarPlaceholder.tsx`
- Test: `src/ui/creator/CreatorScreen.test.tsx`, `src/ui/creator/steps/basic-steps.test.tsx`, `src/ui/sheet/review.test.tsx`, `src/ui/screens/HomeScreen.test.tsx`

**Interfaces:**
- Consumes: `AvatarImage` (Tarefa 5); `avatarForRace` (Tarefa 4); `kael()`, `useCharacters`, `renderStep` (Fase 1).
- Produces: região "Avatar" do painel lateral com `role="img"` "Avatar de <nome>" (escala 3); cartão de cada raça com "Prévia: <raça>"; cabeçalho da ficha com "Avatar de <nome>" no lugar das iniciais (escala 2); cartão do Início com "Avatar de <nome>" (escala 1,5). Trocar de raça tira a cabeça pronta que não serve para a nova raça.

- [ ] **Step 1: Escrever os testes**

Em `src/ui/creator/CreatorScreen.test.tsx`, antes de `it('personagem inexistente mostra aviso', ...)`:

```tsx
  it('painel lateral mostra o avatar com o equipamento', async () => {
    const user = userEvent.setup();
    const id = useCharacters.getState().addImported(kael());
    openCreator(id, 'equipamento');
    const panel = screen.getByRole('region', { name: 'Avatar' });
    const avatar = within(panel).getByRole('img', { name: 'Avatar de Kael' });
    expect(avatar.dataset.parts).toContain('arma-espada');
    expect(avatar.dataset.parts).toContain('armadura-couro');
    await user.selectOptions(screen.getByLabelText('Escudo'), 'escudo-medio');
    expect(within(panel).getByRole('img', { name: 'Avatar de Kael' }).dataset.parts).toContain('escudo-heater');
  });

```

Em `src/ui/creator/steps/basic-steps.test.tsx`, antes de `describe('AppearanceStep', ...)`:

```tsx
describe('RaceStep com avatar', () => {
  it('mostra a prévia do boneco de cada raça', () => {
    renderStep(RaceStep);
    expect(screen.getByRole('img', { name: 'Prévia: Humano' }).dataset.parts).toContain('cabelo-liso');
    expect(screen.getByRole('img', { name: 'Prévia: Anão' }).dataset.parts).toContain('barba-cheia');
  });

  it('ao virar Anão, troca a cabeça pronta humana pela padrão do Anão', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.avatar.presetId = 'h04';
    c.avatar.layers = { elmo: 'elmo-nasal' };
    const { current } = renderStep(RaceStep, c);
    await user.click(screen.getByRole('button', { name: 'Escolher Anão' }));
    expect(current().avatar.presetId).toBeNull();
    expect(current().avatar.layers).toEqual({ elmo: 'elmo-nasal' });
  });
});

```

Em `src/ui/sheet/review.test.tsx`, dentro de `describe('SheetView', ...)`, depois do teste `mostra os números de Kael`:

```tsx
  it('mostra o avatar no lugar das iniciais', () => {
    const c = kael();
    render(<SheetView character={c} sheet={deriveSheet(c)} />);
    const sheet = screen.getByRole('article', { name: 'Ficha de Kael' });
    expect(within(sheet).getByRole('img', { name: 'Avatar de Kael' }).dataset.parts).toContain('arma-espada');
    expect(within(sheet).queryByText('K')).not.toBeInTheDocument();
  });
```

Em `src/ui/screens/HomeScreen.test.tsx`, no fim do teste `lista personagens com pontos e status`, depois da linha do link `Ficha`:

```tsx
    expect(screen.getByRole('img', { name: 'Avatar de Kael' })).toBeInTheDocument();
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/ui/creator src/ui/sheet src/ui/screens/HomeScreen.test.tsx`
Expected: FAIL nos cinco testes novos (nenhum `img` "Avatar de Kael", nenhuma prévia de raça, `presetId` continua `h04`).

- [ ] **Step 3: Painel lateral com o avatar**

Apague `src/ui/creator/AvatarPlaceholder.tsx`:

```bash
git rm src/ui/creator/AvatarPlaceholder.tsx
```

`src/ui/creator/SidePanel.tsx` completo:

```tsx
import { getTips } from '../../advisor';
import type { Sheet } from '../../character/sheet-types';
import type { StepId } from '../../character/steps';
import type { Character } from '../../character/types';
import { GAME_DATA } from '../../data';
import { AvatarImage } from '../avatar/AvatarImage';
import { AttributeDiamond } from '../charts/AttributeDiamond';
import { PointsDonut } from '../charts/PointsDonut';
import { SkillProfileHex } from '../charts/SkillProfileHex';
import { AdvisorPanel } from './AdvisorPanel';
import { PointsBar } from './PointsBar';

interface Props {
  character: Character;
  sheet: Sheet;
  previewSheet: Sheet | null;
  step: StepId;
}

export function SidePanel({ character, sheet, previewSheet, step }: Props) {
  const tips = getTips({ character, sheet, step, data: GAME_DATA });
  const name = character.identity.name || 'Sem nome';
  return (
    <aside className="side-panel" aria-label="Resumo do personagem">
      <section className="panel avatar-panel" aria-label="Avatar">
        <AvatarImage source={character} label={`Avatar de ${name}`} scale={3} />
        <div>
          <strong>{name}</strong>
          <small>{sheet.race.name}</small>
        </div>
      </section>
      <PointsBar points={sheet.points} preview={previewSheet?.points ?? null} />
      <section className="panel" aria-label="Gráfico de atributos">
        <h3>Atributos</h3>
        <AttributeDiamond values={sheet.attributes} ghost={previewSheet?.attributes ?? null} />
      </section>
      <section className="panel" aria-label="Gráfico de perfil">
        <h3>Perfil de perícias</h3>
        <SkillProfileHex profile={sheet.profile} ghost={previewSheet?.profile ?? null} />
      </section>
      <section className="panel" aria-label="Gráfico de pontos">
        <h3>Para onde foram os pontos</h3>
        <PointsDonut points={sheet.points} />
      </section>
      <AdvisorPanel tips={tips} characterId={character.id} />
    </aside>
  );
}
```

Em `src/ui/theme.css`, apague as três regras do placeholder (`.avatar-placeholder { ... }`, `.avatar-placeholder small { ... }` e `.avatar-silhouette { ... }`); o estilo do painel novo (`.avatar-panel`) já está em `src/ui/avatar/avatar.css`.

- [ ] **Step 4: Prévia na Raça e cabeça pronta ao trocar de raça**

Em `src/ui/creator/steps/RaceStep.tsx`:

1. Acrescente os imports (o primeiro antes de `import { raceCost } ...`, o segundo antes de `import { ChoiceCard } ...`):

```tsx
import { avatarForRace } from '../../../avatar/edit';
```

```tsx
import { AvatarImage } from '../../avatar/AvatarImage';
```

2. Troque a função `chooseRace` por:

```tsx
/** Troca a raça, tira das escolhas os traços que passam a vir prontos dela e ajusta a cabeça pronta. */
function chooseRace(draft: Character, race: RaceDef): void {
  const racial = new Set(race.traitIds);
  draft.raceId = race.id;
  draft.advantages = draft.advantages.filter((p) => !racial.has(p.id));
  draft.disadvantages = draft.disadvantages.filter((p) => !racial.has(p.id));
  draft.avatar = avatarForRace(draft.avatar, race.id);
}
```

3. Dentro do `ChoiceCard`, logo antes de `<ul className="race-traits">`:

```tsx
              <AvatarImage
                source={{ ...character, raceId: race.id, avatar: avatarForRace(character.avatar, race.id) }}
                label={`Prévia: ${race.name}`}
                scale={2}
                className="race-preview"
              />
```

- [ ] **Step 5: Avatar na ficha**

Em `src/ui/sheet/SheetView.tsx`:

1. Acrescente depois de `import { ATTR_KEYS } from '../../rules/types';`:

```tsx
import { AvatarImage } from '../avatar/AvatarImage';
```

2. Apague a função `initials` inteira.

3. Troque

```tsx
        <div className="sheet-avatar" aria-hidden="true">
          {initials(identity.name)}
        </div>
```

por

```tsx
        <AvatarImage source={character} label={`Avatar de ${name}`} scale={2} className="sheet-avatar" />
```

Em `src/ui/sheet/sheet.css`, troque a regra `.sheet-avatar { ... }` por:

```css
.sheet-avatar { border-radius: 8px; background: var(--panel-2); border: 1px solid var(--line-strong); }
```

- [ ] **Step 6: Avatar no cartão do Início**

Em `src/ui/screens/HomeScreen.tsx`:

1. Acrescente antes de `import { navigate, toHash } from '../router';`:

```tsx
import { AvatarImage } from '../avatar/AvatarImage';
```

2. Em `CharacterCard`, depois de `const sheet = useMemo(...)`:

```tsx
  const name = character.identity.name || 'Sem nome';
```

3. Troque o começo do cartão (o `<h3>` e os dois `<p>`) por:

```tsx
      <div className="character-card-head">
        <AvatarImage source={character} label={`Avatar de ${name}`} scale={1.5} className="card-avatar" />
        <div>
          <h3>{name}</h3>
          <p className="hint">
            {sheet.race.name}
            {character.identity.concept ? ` · ${character.identity.concept}` : ''}
          </p>
          <p className="num">
            {sheet.points.total} / {sheet.points.budget} pts
          </p>
        </div>
      </div>
```

O `<span className="badge ...">` e os botões continuam depois desse bloco.

- [ ] **Step 7: Rodar os testes e o typecheck**

Run: `npm test`
Expected: toda a suíte PASS.

Run: `npm run typecheck`
Expected: sem erros (nenhuma referência a `AvatarPlaceholder` ou `initials`).

- [ ] **Step 8: Commit**

```bash
git add src/ui/creator src/ui/sheet src/ui/screens/HomeScreen.tsx src/ui/screens/HomeScreen.test.tsx src/ui/theme.css
git commit -m "feat: avatar no painel, na raça, na ficha e no início" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Tela de Créditos

**Files:**
- Create: `src/ui/screens/CreditsScreen.tsx`
- Modify: `src/ui/router.ts`, `src/ui/App.tsx`, `src/ui/theme.css`
- Test: `src/ui/router.test.ts`, `src/ui/screens/CreditsScreen.test.tsx`

**Interfaces:**
- Consumes: `CREDITS` (Tarefa 2); `useRoute`, `toHash`, `ErrorBoundary`, `ThemeToggle` (Fase 1).
- Produces: rota `{ name: 'creditos' }` ↔ `#/creditos`; link "Créditos" no cabeçalho do app (`nav` "Geral"); `CreditsScreen` com título "Créditos", texto sobre a CC-BY-SA e a lista "Arte usada no avatar" (por peça: rótulos, pasta do LPC, autores, licenças, notas e links).

- [ ] **Step 1: Escrever os testes**

Em `src/ui/router.test.ts`, acrescente o caso `['#/creditos', { name: 'creditos' }],` no fim da lista `cases`, e `{ name: 'creditos' },` no fim da lista `routes` do teste `toHash e parseHash são inversos`.

`src/ui/screens/CreditsScreen.test.tsx`:

```tsx
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CREDITS } from '../../avatar/catalog';
import { useCharacters } from '../../store/characters';
import { App } from '../App';

beforeEach(() => {
  window.location.hash = '';
  useCharacters.setState({ characters: {}, order: [] });
});

describe('Créditos', () => {
  it('o cabeçalho leva à tela de créditos', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: 'Créditos' }));
    expect(await screen.findByRole('heading', { name: 'Créditos', level: 2 })).toBeInTheDocument();
  });

  it('lista autores, licença e links de cada peça usada', () => {
    window.location.hash = '#/creditos';
    render(<App />);
    const list = screen.getByRole('list', { name: 'Arte usada no avatar' });
    const items = within(list).getAllByRole('listitem').filter((li) => li.classList.contains('credit'));
    expect(items).toHaveLength(CREDITS.length);
    const first = CREDITS[0];
    expect(items[0]).toHaveTextContent(`Autores: ${first.authors.join(', ')}`);
    expect(items[0]).toHaveTextContent(`Licença: ${first.licenses.join(' ou ')}`);
    expect(within(items[0]).getAllByRole('link')[0]).toHaveAttribute('href', first.urls[0]);
    expect(screen.getByRole('link', { name: 'CC-BY-SA 3.0' })).toHaveAttribute('href', expect.stringContaining('by-sa/3.0'));
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/ui/router.test.ts src/ui/screens/CreditsScreen.test.tsx`
Expected: FAIL — `#/creditos` vira `{ name: 'home' }` e não existe link "Créditos".

- [ ] **Step 3: Rota de créditos**

`src/ui/router.ts` completo:

```ts
import { useMemo, useSyncExternalStore } from 'react';
import { isStepId, type StepId } from '../character/steps';

export type Route =
  | { name: 'home' }
  | { name: 'criador'; id: string; step: StepId }
  | { name: 'ficha'; id: string }
  | { name: 'creditos' };

function safeDecode(part: string): string {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(safeDecode);
  if (parts[0] === 'criar' && parts[1]) {
    const step: StepId = parts[2] && isStepId(parts[2]) ? parts[2] : 'identidade';
    return { name: 'criador', id: parts[1], step };
  }
  if (parts[0] === 'ficha' && parts[1]) return { name: 'ficha', id: parts[1] };
  if (parts[0] === 'creditos') return { name: 'creditos' };
  return { name: 'home' };
}

export function toHash(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'criador':
      return `#/criar/${encodeURIComponent(route.id)}/${route.step}`;
    case 'ficha':
      return `#/ficha/${encodeURIComponent(route.id)}`;
    case 'creditos':
      return '#/creditos';
  }
}

export function navigate(route: Route): void {
  window.location.hash = toHash(route);
}

function subscribe(callback: () => void): () => void {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => '');
  return useMemo(() => parseHash(hash), [hash]);
}
```

- [ ] **Step 4: Tela de créditos**

`src/ui/screens/CreditsScreen.tsx`:

```tsx
import { CREDITS } from '../../avatar/catalog';

const LPC_URL = 'https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator';
const CC_BY_SA_URL = 'https://creativecommons.org/licenses/by-sa/3.0/deed.pt-br';
const OGA_BY_URL = 'https://static.opengameart.org/OGA-BY-3.0.txt';

export function CreditsScreen() {
  return (
    <section className="credits">
      <h2>Créditos</h2>
      <p>
        Os bonecos são montados com a arte do{' '}
        <a href={LPC_URL} target="_blank" rel="noreferrer">
          Universal LPC Spritesheet Character Generator
        </a>
        , do projeto Liberated Pixel Cup. Cada peça abaixo tem autores e licença próprios.
      </p>
      <p>
        O app recorta um quadro de cada imagem e troca as cores. Essas imagens modificadas continuam sob as mesmas licenças
        dos originais (por exemplo{' '}
        <a href={CC_BY_SA_URL} target="_blank" rel="noreferrer">
          CC-BY-SA 3.0
        </a>{' '}
        e{' '}
        <a href={OGA_BY_URL} target="_blank" rel="noreferrer">
          OGA-BY 3.0
        </a>
        ) e podem ser reutilizadas nas mesmas condições. Quando uma peça lista mais de uma licença, vale qualquer uma delas.
      </p>
      <ul className="credit-list" aria-label="Arte usada no avatar">
        {CREDITS.map((credit) => (
          <li key={credit.path} className="panel credit">
            <h3>{credit.usedBy.join(', ')}</h3>
            <p className="muted num">{credit.path}</p>
            <p>
              <strong>Autores:</strong> {credit.authors.join(', ')}
            </p>
            <p>
              <strong>Licença:</strong> {credit.licenses.join(' ou ')}
            </p>
            {credit.notes && <p className="hint">{credit.notes}</p>}
            {credit.urls.length > 0 && (
              <ul className="credit-links">
                {credit.urls.map((url) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noreferrer">
                      {url}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

- [ ] **Step 5: Link no cabeçalho**

`src/ui/App.tsx` completo (o backup do `ErrorBoundary` agora só procura personagem nas rotas que têm `id`):

```tsx
import { useCharacters } from '../store/characters';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StorageBanner } from './components/StorageBanner';
import { ThemeToggle } from './components/ThemeToggle';
import { CreatorScreen } from './creator/CreatorScreen';
import { toHash, useRoute, type Route } from './router';
import { CreditsScreen } from './screens/CreditsScreen';
import { HomeScreen } from './screens/HomeScreen';
import { SheetScreen } from './screens/SheetScreen';

function renderRoute(route: Route) {
  switch (route.name) {
    case 'home':
      return <HomeScreen />;
    case 'criador':
      return <CreatorScreen id={route.id} step={route.step} />;
    case 'ficha':
      return <SheetScreen id={route.id} />;
    case 'creditos':
      return <CreditsScreen />;
  }
}

export function App() {
  const route = useRoute();
  const backup = () => ('id' in route ? useCharacters.getState().characters[route.id] : undefined);
  return (
    <div className="app">
      <header className="app-header">
        <a className="brand" href="#/">
          Montador GURPS
        </a>
        <nav className="app-nav" aria-label="Geral">
          <a href={toHash({ name: 'creditos' })}>Créditos</a>
          <ThemeToggle />
        </nav>
      </header>
      <StorageBanner />
      <main className="app-main">
        <ErrorBoundary key={toHash(route)} backup={backup}>
          {renderRoute(route)}
        </ErrorBoundary>
      </main>
    </div>
  );
}
```

Em `src/ui/theme.css`, logo depois da regra `.brand { ... }`:

```css
.app-nav { display: flex; gap: 16px; align-items: center; }
```

e antes do comentário `/* Gráficos */`:

```css
/* Créditos */
.credits { max-width: 900px; }
.credit-list { list-style: none; padding: 0; margin: 16px 0 0; display: flex; flex-direction: column; gap: 10px; }
.credit h3 { color: var(--ink); margin-bottom: 2px; }
.credit p { margin: 0 0 4px; }
.credit-links { margin: 4px 0 0; padding-left: 18px; font-size: 0.85rem; overflow-wrap: anywhere; }

```

- [ ] **Step 6: Rodar os testes e o typecheck**

Run: `npm test`
Expected: toda a suíte PASS (o teste `abre na lista de personagens` de `App.test.tsx` continua passando).

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 7: Commit**

```bash
git add src/ui/router.ts src/ui/router.test.ts src/ui/App.tsx src/ui/theme.css src/ui/screens/CreditsScreen.tsx src/ui/screens/CreditsScreen.test.tsx
git commit -m "feat: tela de Créditos da arte LPC" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Verificação final no navegador

**Files:**
- Modify: só o que a verificação mostrar quebrado (com teste novo que reproduza o problema).

**Interfaces:**
- Consumes: o app inteiro.
- Produces: confirmação de que a Fase 2 está pronta ("avatar completo no Criador e na ficha"; a dashboard é da Fase 3 e vai reusar `<AvatarImage>`).

- [ ] **Step 1: Rodar tudo do zero**

```bash
npm test
npm run typecheck
npm run build
```

Expected: todos os testes PASS, typecheck limpo, `dist/` gerado e `dist/assets/lpc/body/bodies/male.png` presente (o Vite copia `public/`).

- [ ] **Step 2: Subir o servidor de desenvolvimento**

Use a ferramenta de preview com a configuração `montador` de `.claude/launch.json`.

- [ ] **Step 3: Roteiro manual**

Em `http://localhost:5173`, conferir cada item:

1. "Novo personagem" → etapa Aparência: grade com 24 cabeças desenhadas (não só molduras) e "Jovem de cabelo liso" marcada; o mesmo boneco no painel lateral.
2. Clicar "Sábio": cabelo branco e barba longa no boneco da régua e no painel.
3. Aba "Ajuste fino": Cabelo "Black power", cor "Ruivo", Elmo "Elmo nasal" — o boneco muda na hora.
4. Pele "Escura", Camisa "Azul", Calça "Preto": as cores trocam sem pixels da cor original sobrando nas bordas.
5. Altura 180: o boneco fica um pouco mais alto que a silhueta e o topo da cabeça bate com a marca de 1,80 m. Altura 900: a legenda avisa o máximo de 2,50 m e nada sai do palco. Apagar a altura: aparece "Informe a altura...".
6. Etapa Raça: a prévia do Anão tem barba. Escolher Anão: o boneco fica largo (corpo `muscular`) e com barba; com altura 135, fica menor que a silhueta.
7. Equipamento: Machado de Batalha, Placas completas e Escudo médio. O boneco mostra peitoral, grevas e escarpes de placas, o escudo e o machado (a parte de trás do machado aparece atrás do corpo). No Anão, a armadura fica alinhada ao corpo `muscular`.
8. Arco Longo como única arma: nenhuma arma no boneco e nenhum erro no console.
9. Ficha: avatar no cabeçalho no lugar das iniciais; "Imprimir / salvar PDF" mostra o avatar na prévia de impressão, no tema claro.
10. Início: cada cartão tem o avatar.
11. Link "Créditos" no topo: lista com autores, licenças e links; os links abrem em outra aba.
12. Tema claro e escuro: a silhueta de 1,75 m continua visível nos dois.
13. Console sem erros e sem 404 de `assets/lpc/`.
14. Importar um `.gurps.json` exportado na Fase 1: abre com pele, cabelo e roupa padrão.

Opcional, se o mestre quiser comparar: troque `RACE_BODY.anao` para `'teen'` em `src/data/avatar.ts`, veja o Anão (mais magro, mesma altura de sprite) e volte para `'muscular'` — os quadros de `teen` já estão gerados.

Anote qualquer item que falhar e corrija antes de seguir, com teste novo que reproduza o problema.

- [ ] **Step 4: Commit final da fase**

Só se houve correções nos passos anteriores:

```bash
git add -A
git commit -m "fix: ajustes da verificação manual da Fase 2" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Fora deste plano

- **Dados do Módulo Básico** (tabela de altura e peso por ST para sugerir altura na Aparência, listas curadas de vantagens, desvantagens e perícias, NH sem treino): `fontes/` não tem o PDF do Básico — o arquivo recebido tinha 0 bytes. Quando o PDF chegar, a extração vira um plano próprio; a etapa Aparência já mostra a altura em escala e só ganhará a sugestão.
- **Dashboard (Fase 3):** usa `<AvatarImage>` no cabeçalho, sem mudança no avatar.
- **Arcos e armas de fogo no boneco:** os arcos do LPC só existem na animação `walk_128` (quadros de 128 px); armas de fogo não existem. Suportar quadros de 128 px no pipeline é trabalho futuro.
- **Cor dos olhos:** a paleta `eye` existe, mas a spec não pede essa escolha.
