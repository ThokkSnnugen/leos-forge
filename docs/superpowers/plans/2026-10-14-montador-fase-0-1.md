# Montador GURPS — Fases 0 e 1: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Entregar o esqueleto do app, os dois testes de viabilidade (planilha oficial e sprites LPC) e o Criador de personagens completo (motor de regras, dados, 10 etapas, gráficos, assistente, ficha própria imprimível, salvar/exportar/importar).

**Architecture:** Web app estático em React + TypeScript. O motor de regras (`src/rules/`) é puro e testado contra a tabela do Combate Lite; os dados de jogo (`src/data/`) são tabelas editáveis; `Character` guarda só escolhas e `deriveSheet()` recalcula a ficha inteira a cada mudança. O estado fica em Zustand com persistência no `localStorage`; a navegação é por hash (`#/criar/<id>/<etapa>`), o que funciona em qualquer hospedagem estática.

**Tech Stack:** Node 24, Vite 5.4.11, React 18.3.1, TypeScript 5.6.3 (strict), Zustand 5.0.1, Zod 3.23.8, Vitest 2.1.5, Testing Library (React 16.0.1, DOM 10.4.0, user-event 14.5.2, jest-dom 6.6.3), jsdom 25.0.1. Spikes: pdf-lib 1.17.1, pngjs 7.0.0.

**Spec:** `docs/superpowers/specs/2026-10-14-montador-personagem-gurps-design.md`

## Global Constraints

- Versões exatas das dependências como listadas em Tech Stack (sem `^`).
- TypeScript em modo `strict`; `npm run typecheck` e `npm test` passam ao fim de cada tarefa.
- Todo texto visível ao usuário em português do Brasil; identificadores de código em inglês.
- Nenhum trecho do Módulo Básico é copiado: descrições são resumos curtos próprios.
- PDFs de origem e o gerador antigo ficam em `fontes/` e nunca entram no git.
- `Character` guarda só escolhas e estado de jogo; `Sheet` é sempre recalculada por `deriveSheet()` e nunca é salva.
- Orçamento padrão 100 pontos; limite de desvantagens padrão −40, sem contar peculiaridades nem traços raciais; peculiaridades valem −1 cada, até 5.
- Chave do `localStorage`: `gurps-montador-v1`. Arquivo exportado: `<Nome>.gurps.json`. `schemaVersion: 1`.
- Anão é provisório (selo "Provisório", `source: 'provisorio'`) até o mestre confirmar.
- Layout do Criador pensado para PC (≥ 1024 px de largura).
- Seletores do Zustand devolvem referências estáveis (fatias do estado ou ações), nunca arrays/objetos novos — no Zustand 5 isso causa loop infinito de renderização.
- Mensagens de commit no padrão `tipo: descrição` e terminando com a linha `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Dados salvos corrompidos ou de versão antiga no `localStorage`** — o app deve abrir mesmo assim, carregar os personagens válidos e guardar uma cópia dos inválidos em vez de apagá-los. Teste na Tarefa 14 (`sanitizePersisted`).
2. **Arquivo do gerador antigo com nomes que não existem mais nos dados** — vira item personalizado marcado "(verificar custo)", sem erro. Teste na Tarefa 15.
3. **Referências quebradas** (arma, perícia, armadura ou traço renomeado em `data/`) — `deriveSheet` não lança exceção e registra um problema que o assistente mostra. Teste na Tarefa 11.
4. **Atributos nos extremos** (ST 1, DX 1) — o motor continua gerando dados de dano válidos e a ficha renderiza. Teste na Tarefa 11.
5. **Campos numéricos com texto inválido** (vírgula, vazio, letras) em Aparência e no custo de traço personalizado — viram `null` ou bloqueiam o botão, nunca `NaN` salvo. Testes nas Tarefas 16 (`numberOrNull`), 18 (Aparência) e 19 (traço personalizado).

---

## Mapa de arquivos

```
fontes/                                   (fora do git) PDFs e gerador antigo
.claude/launch.json                       servidor de dev para o painel de navegador
package.json, tsconfig.json, vite.config.ts, index.html
scripts/spikes/pdf-fill-spike.mjs         teste de viabilidade da planilha oficial
scripts/spikes/lpc-compose-spike.mjs      teste de viabilidade das camadas LPC
docs/superpowers/spikes/                  relatórios dos dois testes
src/main.tsx                              ponto de entrada
src/test/setup.ts                         jest-dom para o Vitest
src/rules/                                motor puro (sem React)
  types.ts        AttrKey, SkillAttr, Difficulty, Dice, rótulos
  costs.ts        custo de atributo e secundária
  skills.ts       NH, nível relativo, tabela de custo de perícia
  probability.ts  chance de sucesso em 3d6
  damage.ts       GdP/GeB, dano de arma com teto, arcos
  defense.ts      Vel. Básica, Deslocamento, Esquiva, Aparar, Bloqueio
  combat.ts       falta de ST, golpe fulminante
  encumbrance.ts  Base de Carga e tabela de carga
  __fixtures__/combate-lite-damage.ts   tabela do guia (p. 7 e 8)
src/data/                                 tabelas de jogo editáveis
  types.ts, skills.ts, equipment.ts, traits.ts, races.ts, index.ts
src/character/
  types.ts        Character e tipos auxiliares
  steps.ts        etapas do Criador
  factory.ts      createCharacter, newId, nowIso
  schema.ts       validação Zod
  migrations.ts   migrateCharacter
  sheet-types.ts  Sheet e tipos derivados
  derive-traits.ts, derive-skills.ts, derive-points.ts, derive-combat.ts
  derive.ts       deriveSheet
  __fixtures__/characters.ts  Kael e Draven do Combate Lite
src/advisor/
  types.ts, index.ts (getTips), test-helpers.ts, rules/*.ts
src/store/
  characters.ts   personagens + persistência
  storage.ts      saúde do localStorage
  preview.ts      prévia ao passar o mouse
src/export/
  json.ts         exportar/importar .gurps.json
  legacy.ts       conversor do gerador antigo
src/ui/
  App.tsx, router.ts, theme.css, theme.ts, format.ts, labels.ts
  components/     ErrorBoundary, StorageBanner, ThemeToggle, NotFound, Stepper, ChoiceCard
  charts/         geometry.ts, AttributeDiamond, SkillProfileHex, PointsDonut
  screens/        HomeScreen, SheetScreen
  sheet/          SheetView, sheet.css
  creator/        CreatorScreen, StepNav, SidePanel, PointsBar, AdvisorPanel, BramPortrait,
                  AvatarPlaceholder, StepHeader, types.ts, test-utils.tsx, steps/*.tsx
```

---

# Parte A — Fase 0: esqueleto e viabilidade

### Task 1: Esqueleto do projeto

**Files:**
- Move: `Combate Lite - Guia GURPS 4E (1).pdf`, `GURPS 4ed Planilha Personagem Editavel v2.6.pdf`, `ficha-gerador_4 (1).html` → `fontes/`
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/ui/App.tsx`, `src/ui/theme.css`, `src/test/setup.ts`, `.claude/launch.json`
- Modify: `.gitignore`
- Test: `src/ui/App.test.tsx`

**Interfaces:**
- Consumes: nada.
- Produces: `npm test`, `npm run typecheck`, `npm run build`, `npm run dev`; componente `App` exportado de `src/ui/App.tsx`.

- [ ] **Step 1: Mover os arquivos de origem para `fontes/`**

```bash
cd "C:/Users/Leonam/Documents/RPG/ALIX - GURPS"
mkdir -p fontes
mv "Combate Lite - Guia GURPS 4E (1).pdf" "fontes/Combate Lite - Guia GURPS 4E.pdf"
mv "GURPS 4ed Planilha Personagem Editavel v2.6.pdf" "fontes/GURPS 4ed Planilha Personagem Editavel v2.6.pdf"
mv "ficha-gerador_4 (1).html" "fontes/ficha-gerador_4.html"
ls fontes
```

Expected: os três arquivos listados em `fontes/`. Se o PDF do Módulo Básico tiver chegado, mova-o também para `fontes/`.

- [ ] **Step 2: Atualizar `.gitignore`**

Conteúdo completo de `.gitignore`:

```gitignore
# Arquivos de origem (PDFs do livro, guia e gerador antigo) nunca entram no repositório
/fontes/
/*.pdf
/ficha-gerador*.html

node_modules/
dist/
coverage/
playwright-report/
test-results/
.vite/
.cache/
spikes-out/
```

- [ ] **Step 3: Criar `package.json`**

```json
{
  "name": "montador-gurps",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "zod": "3.23.8",
    "zustand": "5.0.1"
  },
  "devDependencies": {
    "@testing-library/dom": "10.4.0",
    "@testing-library/jest-dom": "6.6.3",
    "@testing-library/react": "16.0.1",
    "@testing-library/user-event": "14.5.2",
    "@types/react": "18.3.12",
    "@types/react-dom": "18.3.1",
    "@vitejs/plugin-react": "4.3.3",
    "jsdom": "25.0.1",
    "typescript": "5.6.3",
    "vite": "5.4.11",
    "vitest": "2.1.5"
  }
}
```

- [ ] **Step 4: Criar `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "isolatedModules": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["vitest/globals"]
  },
  "include": ["src", "vite.config.ts"]
}
```

- [ ] **Step 5: Criar `vite.config.ts`**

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
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
```

- [ ] **Step 6: Criar `index.html`**

```html
<!doctype html>
<html lang="pt-BR" data-theme="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Montador GURPS</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@500;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 7: Criar `src/test/setup.ts`, `src/main.tsx`, `src/ui/theme.css` e `.claude/launch.json`**

`src/test/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
```

`src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './ui/App';
import './ui/theme.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

`src/ui/theme.css` (versão inicial; a Tarefa 16 substitui pelo tema completo):

```css
html,
body {
  margin: 0;
  background: #17110b;
  color: #f0e5cc;
  font-family: 'Inter', system-ui, sans-serif;
}
```

`.claude/launch.json`:

```json
{
  "version": "0.0.1",
  "configurations": [
    {
      "name": "montador",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev", "--", "--port", "5173", "--strictPort"],
      "port": 5173
    }
  ]
}
```

- [ ] **Step 8: Escrever o teste de fumaça**

`src/ui/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { App } from './App';

test('renderiza o título do app', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /montador gurps/i })).toBeInTheDocument();
});
```

- [ ] **Step 9: Instalar e rodar o teste para ver falhar**

```bash
npm install
npx vitest run src/ui/App.test.tsx
```

Expected: FAIL — `Failed to resolve import "./App"`.

- [ ] **Step 10: Criar `src/ui/App.tsx`**

```tsx
export function App() {
  return <h1>Montador GURPS</h1>;
}
```

- [ ] **Step 11: Rodar testes, typecheck e build**

```bash
npm test
npm run typecheck
npm run build
```

Expected: 1 teste PASS; typecheck sem erros; build gera `dist/`.

- [ ] **Step 12: Commit**

```bash
git add .gitignore package.json package-lock.json tsconfig.json vite.config.ts index.html src .claude/launch.json
git commit -m "chore: esqueleto Vite + React + TypeScript + Vitest" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Teste de viabilidade — planilha oficial preenchida

Objetivo: descobrir se a Planilha Devir v2.6, sem a camada XFA, aceita valores via `pdf-lib` e mostra esses valores no Chrome, no Edge e no Adobe Reader. O resultado decide a Fase 4; nada deste script vai para o app.

**Files:**
- Create: `scripts/spikes/pdf-fill-spike.mjs`
- Create: `docs/superpowers/spikes/2026-10-14-pdf-oficial.md`
- Modify: `package.json` (devDependency `pdf-lib`)

**Interfaces:**
- Consumes: `fontes/GURPS 4ed Planilha Personagem Editavel v2.6.pdf`.
- Produces: relatório com veredito "viável", "viável com ressalvas" ou "inviável" e a lista de nomes de campo confirmados.

- [ ] **Step 1: Instalar `pdf-lib`**

```bash
npm install --save-dev --save-exact pdf-lib@1.17.1
```

- [ ] **Step 2: Criar o script**

`scripts/spikes/pdf-fill-spike.mjs`:

```js
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { PDFDocument, PDFName } from 'pdf-lib';

const SRC = 'fontes/GURPS 4ed Planilha Personagem Editavel v2.6.pdf';
const OUT_DIR = 'spikes-out';
const FLATTEN = process.argv.includes('--flatten');

const VALUES = {
  'GURPS[0].Page1[0].Nome[0]': 'Kael',
  'GURPS[0].Page1[0].Jogador[0]': 'Teste',
  'GURPS[0].Page1[0].ST[0]': '12',
  'GURPS[0].Page1[0].DX[0]': '13',
  'GURPS[0].Page1[0].IQ[0]': '10',
  'GURPS[0].Page1[0].HT[0]': '11',
  'GURPS[0].Page1[0].PV[0]': '12',
  'GURPS[0].Page1[0].Esquiva[0]': '9',
  'GURPS[0].Page1[0].Vel_Basica[0]': '6,00',
  'GURPS[0].Page1[0].Dano_GdP[0]': '1d-1',
  'GURPS[0].Page1[0].Dano_GeB[0]': '1d+2',
  'GURPS[0].Page1[0].Vantagem1[0]': 'Reflexos em Combate',
  'GURPS[0].Page1[0].Pericia1[0]': 'Espadas de Lâmina Larga',
  'GURPS[0].Page1[0].NH1[0]': '14',
};

const pdf = await PDFDocument.load(await readFile(SRC));
const form = pdf.getForm();
console.log('XFA antes:', form.hasXFA());
form.deleteXFA();
pdf.catalog.delete(PDFName.of('NeedsRendering'));
console.log('XFA depois:', form.hasXFA());
console.log('total de campos:', form.getFields().length);

const failures = [];
for (const [name, value] of Object.entries(VALUES)) {
  try {
    form.getTextField(name).setText(value);
  } catch (error) {
    failures.push(`${name}: ${error.message}`);
  }
}
form.updateFieldAppearances();
if (FLATTEN) form.flatten();

await mkdir(OUT_DIR, { recursive: true });
const bytes = await pdf.save();
const outFile = `${OUT_DIR}/planilha-preenchida${FLATTEN ? '-achatada' : ''}.pdf`;
await writeFile(outFile, bytes);
console.log('salvo em', outFile);

if (!FLATTEN) {
  const reread = (await PDFDocument.load(bytes)).getForm();
  for (const name of Object.keys(VALUES)) {
    console.log(name, '=>', JSON.stringify(reread.getTextField(name).getText()));
  }
}
console.log('falhas:', failures.length ? failures : 'nenhuma');
```

- [ ] **Step 3: Rodar o script**

```bash
node scripts/spikes/pdf-fill-spike.mjs
```

Expected: `XFA antes: true`, `XFA depois: false`, `total de campos:` próximo de 630, cada campo relido com o valor escrito e `falhas: nenhuma`. Se algum campo falhar, anote o nome e a mensagem para o relatório.

- [ ] **Step 4: Conferir a renderização à mão**

Abra `spikes-out/planilha-preenchida.pdf` no Chrome, no Edge e, se estiver instalado, no Adobe Reader. Em cada um, verifique:

1. Os 14 valores aparecem nos campos certos.
2. O texto acentuado ("Lâmina") aparece correto.
3. O layout da página não quebrou.
4. Os campos de cálculo da planilha ficam vazios. Isso é esperado, porque o app vai preencher todos.

- [ ] **Step 5: Plano B, só se o Step 4 falhar no Chrome ou no Edge**

```bash
node scripts/spikes/pdf-fill-spike.mjs --flatten
```

Abra `spikes-out/planilha-preenchida-achatada.pdf` e repita a conferência do Step 4.

- [ ] **Step 6: Escrever o relatório**

`docs/superpowers/spikes/2026-10-14-pdf-oficial.md`, preenchido com o que foi observado:

```markdown
# Spike: planilha oficial preenchida

- **Data:** 2026-10-14
- **Script:** `scripts/spikes/pdf-fill-spike.mjs`

## Resultado do script
- XFA removido: sim/não
- Total de campos: N
- Campos que falharam: (lista ou "nenhum")

## Renderização
| Leitor | Valores aparecem? | Acentos ok? | Layout ok? | Observações |
|---|---|---|---|---|
| Chrome |  |  |  |  |
| Edge |  |  |  |  |
| Adobe Reader |  |  |  |  |

## Plano B (achatado)
Executado: sim/não. Resultado:

## Veredito
viável / viável com ressalvas / inviável — e o que a Fase 4 deve fazer.
```

Regra de decisão: se os valores aparecem no Chrome e no Edge (com ou sem achatar), o veredito é "viável". Se só o Adobe falhar, é "viável com ressalvas". Se Chrome ou Edge falharem nas duas formas, é "inviável": a Fase 4 entrega só a ficha própria, e isso deve ser comunicado ao usuário.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json scripts/spikes/pdf-fill-spike.mjs docs/superpowers/spikes/2026-10-14-pdf-oficial.md
git commit -m "spike: preenchimento da planilha oficial sem XFA" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Teste de viabilidade — camadas LPC

Objetivo: confirmar onde ficam os arquivos e as licenças no repositório Universal LPC, qual linha e coluna da folha de sprites é o quadro "parado, de frente", e se três camadas compostas formam um boneco legível. O resultado orienta o pipeline da Fase 2.

**Files:**
- Create: `scripts/spikes/lpc-compose-spike.mjs`
- Create: `docs/superpowers/spikes/2026-10-14-lpc.md`
- Modify: `package.json` (devDependency `pngjs`)

**Interfaces:**
- Consumes: repositório LPC clonado em `.cache/lpc-repo` (fora do git).
- Produces: relatório com caminhos das camadas, linha/coluna do quadro, licenças encontradas e veredito.

- [ ] **Step 1: Pedir autorização e clonar o repositório**

Este passo baixa arquivos da internet. Antes de rodar, confirme com o usuário (repositório: `github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator`, clone parcial sem histórico).

```bash
git clone --depth 1 --filter=blob:none --sparse https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator.git .cache/lpc-repo
git -C .cache/lpc-repo sparse-checkout set sheet_definitions
git -C .cache/lpc-repo ls-files | grep -i -E "^CREDITS|credits.*\.csv$" | head
```

Expected: o clone termina e o último comando mostra o arquivo de créditos (ex.: `CREDITS.csv`). Traga esse arquivo para a cópia de trabalho com `git -C .cache/lpc-repo sparse-checkout add <caminho-mostrado>`.

- [ ] **Step 2: Descobrir os caminhos das camadas**

```bash
ls .cache/lpc-repo/sheet_definitions | head -80
grep -l -i -E '"name": *"(body|head|hair|beard)' .cache/lpc-repo/sheet_definitions/*.json | head
```

Abra um JSON de corpo, um de cabeça e um de cabelo. Anote o caminho base de cada camada e um nome de variante (ex.: `light`). Traga esses arquivos de imagem:

```bash
git -C .cache/lpc-repo sparse-checkout add spritesheets/<caminho-do-corpo> spritesheets/<caminho-da-cabeca> spritesheets/<caminho-do-cabelo>
```

Substitua os três `<caminho-...>` pelos caminhos anotados.

- [ ] **Step 3: Instalar `pngjs` e criar o script de composição**

```bash
npm install --save-dev --save-exact pngjs@7.0.0
```

`scripts/spikes/lpc-compose-spike.mjs`:

```js
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { PNG } from 'pngjs';

const [out, colArg, rowArg, ...layers] = process.argv.slice(2);
if (!out || layers.length === 0) {
  console.error('uso: node scripts/spikes/lpc-compose-spike.mjs <saida.png> <coluna> <linha> <camada1.png> [camada2.png ...]');
  process.exit(1);
}

const FRAME = 64;
const SCALE = 4;
const col = Number(colArg);
const row = Number(rowArg);
const canvas = new PNG({ width: FRAME * SCALE, height: FRAME * SCALE });

for (const file of layers) {
  const img = PNG.sync.read(readFileSync(file));
  if ((col + 1) * FRAME > img.width || (row + 1) * FRAME > img.height) {
    console.error(`${file}: quadro (${col}, ${row}) fora da imagem ${img.width}x${img.height}`);
    process.exit(1);
  }
  for (let y = 0; y < FRAME; y++) {
    for (let x = 0; x < FRAME; x++) {
      const src = ((row * FRAME + y) * img.width + (col * FRAME + x)) * 4;
      const alpha = img.data[src + 3] / 255;
      if (alpha === 0) continue;
      for (let dy = 0; dy < SCALE; dy++) {
        for (let dx = 0; dx < SCALE; dx++) {
          const dst = ((y * SCALE + dy) * canvas.width + (x * SCALE + dx)) * 4;
          for (let c = 0; c < 3; c++) {
            canvas.data[dst + c] = Math.round(img.data[src + c] * alpha + canvas.data[dst + c] * (1 - alpha));
          }
          canvas.data[dst + 3] = Math.max(canvas.data[dst + 3], img.data[src + 3]);
        }
      }
    }
  }
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, PNG.sync.write(canvas));
console.log('ok:', out);
```

- [ ] **Step 4: Compor o quadro "parado, de frente"**

Na folha universal LPC, a animação de andar ocupa as linhas 8 a 11 (costas, esquerda, frente, direita), então a frente é a linha 10, coluna 0. Se as imagens do Step 2 forem folhas separadas por animação (só 4 linhas), use a linha 2.

```bash
node scripts/spikes/lpc-compose-spike.mjs spikes-out/lpc-teste.png 0 10 <corpo.png> <cabeca.png> <cabelo.png>
```

Abra `spikes-out/lpc-teste.png`. Expected: um boneco de frente, com cabeça e cabelo alinhados ao corpo.

- [ ] **Step 5: Levantar licenças e opções para Anão**

```bash
grep -i -c "hair" .cache/lpc-repo/CREDITS.csv
grep -i -E "beard" .cache/lpc-repo/CREDITS.csv | head -20
grep -i -E "CC0|CC-BY|OGA-BY" .cache/lpc-repo/CREDITS.csv | wc -l
grep -i -E "GPL" .cache/lpc-repo/CREDITS.csv | grep -v -i -E "CC0|CC-BY|OGA-BY" | wc -l
```

Ajuste o nome do arquivo de créditos se for diferente. Anote: quantos assets têm pelo menos uma licença aceita (CC0, CC-BY, CC-BY-SA, OGA-BY), quantos só têm GPL, se existem barbas, e quais corpos servem para Anão (mais baixo ou mais largo).

- [ ] **Step 6: Escrever o relatório**

`docs/superpowers/spikes/2026-10-14-lpc.md`:

```markdown
# Spike: camadas LPC

- **Data:** 2026-10-14
- **Script:** `scripts/spikes/lpc-compose-spike.mjs`

## Estrutura do repositório
- Arquivo de créditos: (caminho)
- Formato das folhas: universal (21 linhas) / por animação
- Quadro "parado, de frente": coluna X, linha Y
- Caminhos usados no teste: corpo, cabeça, cabelo

## Composição
Resultado de `spikes-out/lpc-teste.png`: (alinhado? legível em 4×?)

## Licenças
- Assets com licença aceita: N
- Assets só GPL (excluídos): N
- Barbas disponíveis: sim/não (quantas)
- Corpo para Anão: (opções)

## Veredito
viável / viável com ressalvas / inviável — e o que a Fase 2 deve fazer.
```

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json scripts/spikes/lpc-compose-spike.mjs docs/superpowers/spikes/2026-10-14-lpc.md
git commit -m "spike: composição de camadas LPC e levantamento de licenças" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---
# Parte B — Fase 1: motor de regras e Criador

### Task 4: Motor — custos, perícias e probabilidade

**Files:**
- Create: `src/rules/types.ts`, `src/rules/costs.ts`, `src/rules/skills.ts`, `src/rules/probability.ts`
- Test: `src/rules/costs.test.ts`, `src/rules/skills.test.ts`, `src/rules/probability.test.ts`

**Interfaces:**
- Consumes: nada.
- Produces:
  - `type AttrKey = 'ST' | 'DX' | 'IQ' | 'HT'`, `type SkillAttr = AttrKey | 'Will' | 'Per'`, `type Difficulty = 'F' | 'M' | 'D' | 'MD'`, `interface Dice { nd: number; mod: number }`, `ATTR_KEYS`, `SKILL_ATTR_LABEL: Record<SkillAttr, string>`
  - `type SecondaryKey = 'HP' | 'Will' | 'Per' | 'FP' | 'SpeedQuarters' | 'Move'`, `ATTR_COST_PER_LEVEL`, `SECONDARY_COST_PER_LEVEL`, `attributeCost(attr, value): number`, `secondaryCost(key, delta): number`
  - `DIFFICULTY_MOD`, `DIFFICULTY_LABEL`, `skillRelativeLevel(points, diff): number | null`, `skillLevel(points, attrValue, diff): number | null`, `formatRelative(attrLabel, relative): string`, `stepSkillPoints(points, direction: 1 | -1): number`, `costToRaiseSkill(points): number`
  - `successChance(target): number` (0 a 1), `formatPercent(fraction): string`

- [ ] **Step 1: Escrever os testes**

`src/rules/costs.test.ts`:

```ts
import { attributeCost, secondaryCost } from './costs';

describe('attributeCost', () => {
  it.each([
    ['ST', 12, 20],
    ['DX', 13, 60],
    ['IQ', 9, -20],
    ['HT', 10, 0],
  ] as const)('%s %i custa %i', (attr, value, expected) => {
    expect(attributeCost(attr, value)).toBe(expected);
  });
});

describe('secondaryCost', () => {
  it.each([
    ['HP', 2, 4],
    ['SpeedQuarters', 1, 5],
    ['Move', -1, -5],
    ['FP', 3, 9],
    ['Will', 1, 5],
    ['Per', 2, 10],
  ] as const)('%s %i custa %i', (key, delta, expected) => {
    expect(secondaryCost(key, delta)).toBe(expected);
  });
});
```

`src/rules/skills.test.ts`:

```ts
import { costToRaiseSkill, formatRelative, skillLevel, skillRelativeLevel, stepSkillPoints } from './skills';

describe('skillRelativeLevel', () => {
  it.each([
    [1, 'F', 0],
    [2, 'F', 1],
    [4, 'F', 2],
    [8, 'F', 3],
    [12, 'F', 4],
    [1, 'M', -1],
    [4, 'M', 1],
    [1, 'D', -2],
    [2, 'MD', -2],
  ] as const)('%i pts em %s = %i', (points, diff, expected) => {
    expect(skillRelativeLevel(points, diff)).toBe(expected);
  });

  it('sem pontos não tem nível', () => {
    expect(skillRelativeLevel(0, 'F')).toBeNull();
  });
});

describe('skillLevel', () => {
  it('Kael: Lâmina Larga (M) com DX 13 e 4 pts = NH 14', () => {
    expect(skillLevel(4, 13, 'M')).toBe(14);
  });
  it('Draven: Faca (F) com DX 15 e 2 pts = NH 16', () => {
    expect(skillLevel(2, 15, 'F')).toBe(16);
  });
});

describe('formatRelative', () => {
  it('mostra sinal só quando há diferença', () => {
    expect(formatRelative('DX', 2)).toBe('DX+2');
    expect(formatRelative('IQ', -1)).toBe('IQ-1');
    expect(formatRelative('DX', 0)).toBe('DX');
  });
});

describe('stepSkillPoints', () => {
  it('sobe pela tabela 0, 1, 2, 4, 8, 12...', () => {
    const up: number[] = [];
    let p = 0;
    for (let i = 0; i < 6; i++) {
      p = stepSkillPoints(p, 1);
      up.push(p);
    }
    expect(up).toEqual([1, 2, 4, 8, 12, 16]);
  });

  it('desce pela mesma tabela até 0', () => {
    const down: number[] = [];
    let p = 16;
    for (let i = 0; i < 6; i++) {
      p = stepSkillPoints(p, -1);
      down.push(p);
    }
    expect(down).toEqual([12, 8, 4, 2, 1, 0]);
  });

  it('valor fora da tabela vai para o degrau vizinho', () => {
    expect(stepSkillPoints(3, 1)).toBe(4);
    expect(stepSkillPoints(6, -1)).toBe(4);
    expect(stepSkillPoints(40, 1)).toBe(44);
  });
});

describe('costToRaiseSkill', () => {
  it.each([
    [0, 1],
    [1, 1],
    [2, 2],
    [4, 4],
    [8, 4],
  ])('de %i pts custa %i para subir +1', (points, expected) => {
    expect(costToRaiseSkill(points)).toBe(expected);
  });
});
```

`src/rules/probability.test.ts`:

```ts
import { formatPercent, successChance } from './probability';

describe('successChance', () => {
  it('alvo 10 = 50%', () => {
    expect(successChance(10)).toBeCloseTo(0.5, 5);
  });
  it('alvo 8 = 56/216', () => {
    expect(successChance(8)).toBeCloseTo(56 / 216, 5);
  });
  it('alvo muito baixo ainda passa com 3 ou 4', () => {
    expect(successChance(1)).toBeCloseTo(4 / 216, 5);
  });
  it('alvo muito alto ainda falha com 17 ou 18', () => {
    expect(successChance(20)).toBeCloseTo(212 / 216, 5);
  });
});

test('formatPercent arredonda para inteiro', () => {
  expect(formatPercent(56 / 216)).toBe('26%');
});
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/rules`
Expected: FAIL — `Failed to resolve import "./costs"` (e o mesmo para `./skills` e `./probability`).

- [ ] **Step 3: Implementar**

`src/rules/types.ts`:

```ts
export type AttrKey = 'ST' | 'DX' | 'IQ' | 'HT';
export type SkillAttr = AttrKey | 'Will' | 'Per';
export type Difficulty = 'F' | 'M' | 'D' | 'MD';

export interface Dice {
  nd: number;
  mod: number;
}

export const ATTR_KEYS: readonly AttrKey[] = ['ST', 'DX', 'IQ', 'HT'];

export const SKILL_ATTR_LABEL: Record<SkillAttr, string> = {
  ST: 'ST',
  DX: 'DX',
  IQ: 'IQ',
  HT: 'HT',
  Will: 'Vont',
  Per: 'Per',
};
```

`src/rules/costs.ts`:

```ts
import type { AttrKey } from './types';

export type SecondaryKey = 'HP' | 'Will' | 'Per' | 'FP' | 'SpeedQuarters' | 'Move';

export const ATTR_COST_PER_LEVEL: Record<AttrKey, number> = { ST: 10, DX: 20, IQ: 20, HT: 10 };

export const SECONDARY_COST_PER_LEVEL: Record<SecondaryKey, number> = {
  HP: 2,
  Will: 5,
  Per: 5,
  FP: 3,
  SpeedQuarters: 5,
  Move: 5,
};

export function attributeCost(attr: AttrKey, value: number): number {
  return (value - 10) * ATTR_COST_PER_LEVEL[attr];
}

export function secondaryCost(key: SecondaryKey, delta: number): number {
  return delta * SECONDARY_COST_PER_LEVEL[key];
}
```

`src/rules/skills.ts`:

```ts
import type { Difficulty } from './types';

export const DIFFICULTY_MOD: Record<Difficulty, number> = { F: 0, M: -1, D: -2, MD: -3 };

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  F: 'Fácil',
  M: 'Média',
  D: 'Difícil',
  MD: 'Muito Difícil',
};

/** Nível relativo ao atributo (ex.: -1 para "DX-1"), ou null sem pontos. */
export function skillRelativeLevel(points: number, diff: Difficulty): number | null {
  if (points <= 0) return null;
  let bonus: number;
  if (points === 1) bonus = 0;
  else if (points < 4) bonus = 1;
  else bonus = 2 + Math.floor((points - 4) / 4);
  return DIFFICULTY_MOD[diff] + bonus;
}

export function skillLevel(points: number, attrValue: number, diff: Difficulty): number | null {
  const relative = skillRelativeLevel(points, diff);
  return relative === null ? null : attrValue + relative;
}

export function formatRelative(attrLabel: string, relative: number): string {
  if (relative === 0) return attrLabel;
  return `${attrLabel}${relative > 0 ? '+' : ''}${relative}`;
}

/** Próximo degrau da tabela de custo: 0, 1, 2, 4, 8, 12, 16... */
export function stepSkillPoints(points: number, direction: 1 | -1): number {
  if (direction === 1) {
    if (points < 1) return 1;
    if (points < 2) return 2;
    if (points < 4) return 4;
    return Math.floor(points / 4) * 4 + 4;
  }
  if (points <= 1) return 0;
  if (points <= 2) return 1;
  if (points <= 4) return 2;
  return Math.ceil(points / 4) * 4 - 4;
}

export function costToRaiseSkill(points: number): number {
  return stepSkillPoints(points, 1) - points;
}
```

`src/rules/probability.ts`:

```ts
const DISTRIBUTION: number[] = (() => {
  const counts = new Array<number>(19).fill(0);
  for (let a = 1; a <= 6; a++) {
    for (let b = 1; b <= 6; b++) {
      for (let c = 1; c <= 6; c++) counts[a + b + c] += 1;
    }
  }
  return counts;
})();

/** Chance de sucesso em 3d6 contra um alvo: 3–4 sempre passam, 17–18 sempre falham. */
export function successChance(target: number): number {
  const effective = Math.min(16, Math.max(4, Math.floor(target)));
  let hits = 0;
  for (let roll = 3; roll <= effective; roll++) hits += DISTRIBUTION[roll];
  return hits / 216;
}

export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}
```

- [ ] **Step 4: Rodar para ver passar**

Run: `npx vitest run src/rules && npm run typecheck`
Expected: todos PASS; typecheck sem erros.

- [ ] **Step 5: Commit**

```bash
git add src/rules
git commit -m "feat: custos de atributo, NH de perícia e chance em 3d6" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Motor — dano por ST

**Files:**
- Create: `src/rules/damage.ts`, `src/rules/__fixtures__/combate-lite-damage.ts`
- Test: `src/rules/damage.test.ts`

**Interfaces:**
- Consumes: `Dice` de `src/rules/types.ts`.
- Produces: `thrustDice(st): Dice`, `swingDice(st): Dice`, `addMod(d, mod): Dice`, `formatDice(d): string`, `interface MeleeDamageInput { basis: 'thrust' | 'swing'; delta: number; stMin: number }`, `meleeDamage(w, st): Dice`, `meleeDamageCapped(w: { stMin: number }, st): boolean`, `interface BowDamageInput { delta: number; stCap: number }`, `bowDamage(w, st): Dice`. Fixture: `COMBATE_LITE_ST_COLUMNS`, `MELEE_TABLE`, `BOW_TABLE`.

- [ ] **Step 1: Criar a fixture com a tabela do guia**

`src/rules/__fixtures__/combate-lite-damage.ts` (valores lidos da tabela "Dano bruto" do Combate Lite, p. 7, e da tabela de arcos, p. 8):

```ts
/** Colunas de ST das tabelas do guia Combate Lite. */
export const COMBATE_LITE_ST_COLUMNS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16] as const;

export interface MeleeFixture {
  name: string;
  basis: 'thrust' | 'swing';
  delta: number;
  stMin: number;
  row: string;
}

const ESPADA_LARGA = '1d-1 1d-1 1d 1d+1 1d+2 1d+3 2d 2d+1 2d+2 2d+3';
const ESPADA_LONGA = '1d 1d 1d+1 1d+2 1d+3 1d+4 2d+1 2d+2 2d+3 2d+4';
const MONTANTE = '1d+1 1d+1 1d+2 1d+3 1d+4 1d+5 2d+2 2d+3 2d+4 2d+5';
const ESPADA_CURTA = '1d-2 1d-2 1d-1 1d-1 1d 1d 1d+1 1d+1 1d+2 1d+2';
const BORDAO = '1d 1d 1d+1 1d+1 1d+2 1d+2 1d+3 1d+3 1d+4 1d+4';

export const MELEE_TABLE: MeleeFixture[] = [
  { name: 'Adaga', basis: 'thrust', delta: -2, stMin: 6, row: '1d-5 1d-5 1d-4 1d-4 1d-3 1d-3 1d-2 1d-2 1d-1 1d-1' },
  { name: 'Faca', basis: 'thrust', delta: -1, stMin: 5, row: '1d-4 1d-4 1d-3 1d-3 1d-2 1d-2 1d-1 1d-1 1d 1d' },
  { name: 'Espada Curta', basis: 'thrust', delta: 1, stMin: 8, row: ESPADA_CURTA },
  { name: 'Florete', basis: 'thrust', delta: 1, stMin: 8, row: ESPADA_CURTA },
  { name: 'Sabre', basis: 'swing', delta: 1, stMin: 10, row: ESPADA_LARGA },
  { name: 'Espada Larga', basis: 'swing', delta: 1, stMin: 9, row: ESPADA_LARGA },
  { name: 'Espada Longa', basis: 'swing', delta: 2, stMin: 10, row: ESPADA_LONGA },
  { name: 'Montante', basis: 'swing', delta: 3, stMin: 12, row: MONTANTE },
  { name: 'Machado', basis: 'swing', delta: 1, stMin: 7, row: ESPADA_LARGA },
  { name: 'Machado de Batalha', basis: 'swing', delta: 2, stMin: 10, row: ESPADA_LONGA },
  { name: 'Maça', basis: 'swing', delta: 2, stMin: 10, row: ESPADA_LONGA },
  { name: 'Martelo de Guerra', basis: 'swing', delta: 3, stMin: 12, row: MONTANTE },
  { name: 'Mangual', basis: 'swing', delta: 3, stMin: 8, row: MONTANTE },
  { name: 'Lança', basis: 'thrust', delta: 2, stMin: 7, row: '1d-1 1d-1 1d 1d 1d+1 1d+1 1d+2 1d+2 1d+3 1d+3' },
  { name: 'Bordão', basis: 'thrust', delta: 3, stMin: 7, row: BORDAO },
  { name: 'Alabarda', basis: 'swing', delta: 3, stMin: 11, row: MONTANTE },
  { name: 'Pique', basis: 'thrust', delta: 3, stMin: 11, row: BORDAO },
];

export interface BowFixture {
  name: string;
  delta: number;
  stCap: number;
  row: string;
}

export const BOW_TABLE: BowFixture[] = [
  { name: 'Arco Curto', delta: -1, stCap: 9, row: '1d-4 1d-4 1d-3 1d-3 1d-3 1d-3 1d-3 1d-3 1d-3 1d-3' },
  { name: 'Arco Composto', delta: 1, stCap: 10, row: '1d-2 1d-2 1d-1 1d-1 1d-1 1d-1 1d-1 1d-1 1d-1 1d-1' },
  { name: 'Arco Longo', delta: 2, stCap: 12, row: '1d-1 1d-1 1d 1d 1d+1 1d+1 1d+1 1d+1 1d+1 1d+1' },
];
```

- [ ] **Step 2: Escrever os testes**

`src/rules/damage.test.ts`:

```ts
import { addMod, bowDamage, formatDice, meleeDamage, meleeDamageCapped, swingDice, thrustDice } from './damage';
import { BOW_TABLE, COMBATE_LITE_ST_COLUMNS, MELEE_TABLE } from './__fixtures__/combate-lite-damage';

describe('dano básico por ST', () => {
  it.each([
    [5, '1d-4', '1d-3'],
    [10, '1d-2', '1d'],
    [12, '1d-1', '1d+2'],
    [13, '1d', '2d-1'],
    [17, '1d+2', '3d-1'],
    [19, '2d-1', '3d+1'],
  ])('ST %i → GdP %s e GeB %s', (st, thrust, swing) => {
    expect(formatDice(thrustDice(st))).toBe(thrust);
    expect(formatDice(swingDice(st))).toBe(swing);
  });

  it('ST abaixo de 1 é tratada como 1', () => {
    expect(formatDice(thrustDice(0))).toBe('1d-6');
    expect(formatDice(swingDice(-3))).toBe('1d-5');
  });
});

describe('tabela de armas do Combate Lite', () => {
  for (const weapon of MELEE_TABLE) {
    it(`${weapon.name} bate com a tabela em ST 7–16`, () => {
      const got = COMBATE_LITE_ST_COLUMNS.map((st) => formatDice(meleeDamage(weapon, st))).join(' ');
      expect(got).toBe(weapon.row);
    });
  }
  for (const bow of BOW_TABLE) {
    it(`${bow.name} bate com a tabela em ST 7–16`, () => {
      const got = COMBATE_LITE_ST_COLUMNS.map((st) => formatDice(bowDamage(bow, st))).join(' ');
      expect(got).toBe(bow.row);
    });
  }
});

describe('teto de ST', () => {
  it('Faca (ST mín. 5) não passa do dano de ST 15', () => {
    expect(formatDice(meleeDamage({ basis: 'thrust', delta: -1, stMin: 5 }, 20))).toBe('1d');
    expect(meleeDamageCapped({ stMin: 5 }, 16)).toBe(true);
    expect(meleeDamageCapped({ stMin: 5 }, 15)).toBe(false);
  });
});

describe('formatDice e addMod', () => {
  it('formata modificadores', () => {
    expect(formatDice({ nd: 2, mod: 0 })).toBe('2d');
    expect(formatDice({ nd: 1, mod: -3 })).toBe('1d-3');
    expect(formatDice({ nd: 1, mod: 3 })).toBe('1d+3');
  });
  it('soma modificador sem mudar o número de dados', () => {
    expect(addMod({ nd: 2, mod: 1 }, -2)).toEqual({ nd: 2, mod: -1 });
  });
});
```

- [ ] **Step 3: Rodar para ver falhar**

Run: `npx vitest run src/rules/damage.test.ts`
Expected: FAIL — `Failed to resolve import "./damage"`.

- [ ] **Step 4: Implementar (porta das funções validadas do gerador antigo)**

`src/rules/damage.ts`:

```ts
import type { Dice } from './types';

/** Golpe de ponta (GdP) pela tabela de dano do GURPS 4E. */
export function thrustDice(st: number): Dice {
  const s = Math.max(1, st);
  const level = Math.floor((s - 1) / 2);
  if (level <= 8) return { nd: 1, mod: -6 + level };
  const n = level - 9;
  return { nd: 2 + Math.floor(n / 4), mod: (n % 4) - 1 };
}

/** Golpe em balanço (GeB) pela tabela de dano do GURPS 4E. */
export function swingDice(st: number): Dice {
  const s = Math.max(1, st);
  if (s <= 8) return { nd: 1, mod: -5 + Math.floor((s - 1) / 2) };
  const idx = 4 + (s - 9);
  if (idx < 8) return { nd: 1, mod: -5 + idx };
  const n = idx - 8;
  return { nd: 2 + Math.floor(n / 4), mod: (n % 4) - 1 };
}

export function addMod(d: Dice, mod: number): Dice {
  return { nd: d.nd, mod: d.mod + mod };
}

export function formatDice(d: Dice): string {
  if (d.mod > 0) return `${d.nd}d+${d.mod}`;
  if (d.mod < 0) return `${d.nd}d${d.mod}`;
  return `${d.nd}d`;
}

export interface MeleeDamageInput {
  basis: 'thrust' | 'swing';
  delta: number;
  stMin: number;
}

/** A ST usada no dano nunca passa do triplo da ST mínima da arma (Combate Lite). */
export function meleeDamage(w: MeleeDamageInput, st: number): Dice {
  const effective = Math.min(st, 3 * w.stMin);
  const base = w.basis === 'thrust' ? thrustDice(effective) : swingDice(effective);
  return addMod(base, w.delta);
}

export function meleeDamageCapped(w: { stMin: number }, st: number): boolean {
  return st > 3 * w.stMin;
}

export interface BowDamageInput {
  delta: number;
  stCap: number;
}

/** Arcos escalam com a ST só até o "ST útil máx." do arco. */
export function bowDamage(w: BowDamageInput, st: number): Dice {
  return addMod(thrustDice(Math.min(st, w.stCap)), w.delta);
}
```

- [ ] **Step 5: Rodar para ver passar**

Run: `npx vitest run src/rules && npm run typecheck`
Expected: todos PASS (17 armas + 3 arcos conferidos).

- [ ] **Step 6: Commit**

```bash
git add src/rules
git commit -m "feat: motor de dano por ST conferido contra a tabela do Combate Lite" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Motor — defesas, combate e carga

**Files:**
- Create: `src/rules/defense.ts`, `src/rules/combat.ts`, `src/rules/encumbrance.ts`
- Test: `src/rules/defense.test.ts`, `src/rules/combat.test.ts`, `src/rules/encumbrance.test.ts`

**Interfaces:**
- Consumes: nada.
- Produces: `basicSpeed(dx, ht, speedQuarters): number`, `basicMove(speed, moveDelta): number`, `dodge(speed): number`, `parryValue(skillLevel, parryMod): number`, `blockValue(skillLevel, blockMod): number`, `stShortfall(st, stMin): number`, `criticalHitMax(effectiveSkill): number`, `basicLiftKg(st): number`, `interface EncumbranceLevel`, `interface EncumbranceRow`, `ENCUMBRANCE_LEVELS`, `encumbranceTable(st, move, dodgeValue): EncumbranceRow[]`.

- [ ] **Step 1: Escrever os testes**

`src/rules/defense.test.ts`:

```ts
import { basicMove, basicSpeed, blockValue, dodge, parryValue } from './defense';

describe('Velocidade Básica e Deslocamento', () => {
  it('Kael: (13 + 11) ÷ 4 = 6,00', () => expect(basicSpeed(13, 11, 0)).toBe(6));
  it('Draven: (15 + 10) ÷ 4 = 6,25', () => expect(basicSpeed(15, 10, 0)).toBe(6.25));
  it('cada nível comprado soma 0,25', () => expect(basicSpeed(10, 10, 1)).toBe(5.25));
  it('Deslocamento descarta a fração', () => {
    expect(basicMove(6.25, 0)).toBe(6);
    expect(basicMove(5.75, -1)).toBe(4);
  });
});

describe('defesas ativas', () => {
  it('Esquiva = Vel. Básica sem fração + 3', () => {
    expect(dodge(6.25)).toBe(9);
    expect(dodge(5.75)).toBe(8);
  });
  it('Aparar = 3 + NH÷2 + ajuste da arma', () => {
    expect(parryValue(14, 0)).toBe(10);
    expect(parryValue(16, -1)).toBe(10);
    expect(parryValue(13, 0)).toBe(9);
  });
  it('Bloqueio = 3 + NH÷2 + ajuste do escudo', () => {
    expect(blockValue(12, 1)).toBe(10);
  });
});
```

`src/rules/combat.test.ts`:

```ts
import { criticalHitMax, stShortfall } from './combat';

test('falta de ST nunca é negativa', () => {
  expect(stShortfall(10, 12)).toBe(2);
  expect(stShortfall(12, 10)).toBe(0);
});

test.each([
  [14, 4],
  [15, 5],
  [16, 6],
  [20, 6],
])('com NH %i, golpe fulminante vai de 3 a %i', (skill, max) => {
  expect(criticalHitMax(skill)).toBe(max);
});
```

`src/rules/encumbrance.test.ts`:

```ts
import { basicLiftKg, encumbranceTable } from './encumbrance';

describe('basicLiftKg', () => {
  it.each([
    [10, 10],
    [11, 12],
    [12, 14],
    [9, 8.1],
    [7, 4.9],
  ])('ST %i → BC %d kg', (st, expected) => {
    expect(basicLiftKg(st)).toBe(expected);
  });
});

test('tabela de carga bate com a planilha (ST 11, Desloc. 5, Esquiva 8)', () => {
  const rows = encumbranceTable(11, 5, 8);
  expect(rows.map((r) => r.maxKg)).toEqual([12, 24, 36, 72, 120]);
  expect(rows.map((r) => r.move)).toEqual([5, 4, 3, 2, 1]);
  expect(rows.map((r) => r.dodge)).toEqual([8, 7, 6, 5, 4]);
  expect(rows.map((r) => r.name)).toEqual(['Nenhuma', 'Leve', 'Média', 'Pesada', 'Muito Pesada']);
});

test('Deslocamento com carga nunca fica abaixo de 1', () => {
  expect(encumbranceTable(10, 2, 8)[4].move).toBe(1);
});
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/rules/defense.test.ts src/rules/combat.test.ts src/rules/encumbrance.test.ts`
Expected: FAIL — imports não resolvem.

- [ ] **Step 3: Implementar**

`src/rules/defense.ts`:

```ts
export function basicSpeed(dx: number, ht: number, speedQuarters: number): number {
  return (dx + ht) / 4 + speedQuarters * 0.25;
}

export function basicMove(speed: number, moveDelta: number): number {
  return Math.floor(speed) + moveDelta;
}

export function dodge(speed: number): number {
  return Math.floor(speed) + 3;
}

export function parryValue(skillLevel: number, parryMod: number): number {
  return 3 + Math.floor(skillLevel / 2) + parryMod;
}

export function blockValue(skillLevel: number, blockMod: number): number {
  return 3 + Math.floor(skillLevel / 2) + blockMod;
}
```

`src/rules/combat.ts`:

```ts
/** Cada ponto de ST abaixo do mínimo da arma dá −1 no NH (Combate Lite). */
export function stShortfall(st: number, stMin: number): number {
  return Math.max(0, stMin - st);
}

/** Maior resultado que ainda é golpe fulminante: 4, ou 5 com NH 15+, ou 6 com NH 16+. */
export function criticalHitMax(effectiveSkill: number): number {
  if (effectiveSkill >= 16) return 6;
  if (effectiveSkill >= 15) return 5;
  return 4;
}
```

`src/rules/encumbrance.ts`:

```ts
export interface EncumbranceLevel {
  level: 0 | 1 | 2 | 3 | 4;
  name: string;
  multiplier: number;
  moveFactor: number;
  dodgePenalty: number;
}

export interface EncumbranceRow extends EncumbranceLevel {
  maxKg: number;
  move: number;
  dodge: number;
}

/** Tabela de carga da Planilha Devir v2.6. */
export const ENCUMBRANCE_LEVELS: readonly EncumbranceLevel[] = [
  { level: 0, name: 'Nenhuma', multiplier: 1, moveFactor: 1, dodgePenalty: 0 },
  { level: 1, name: 'Leve', multiplier: 2, moveFactor: 0.8, dodgePenalty: -1 },
  { level: 2, name: 'Média', multiplier: 3, moveFactor: 0.6, dodgePenalty: -2 },
  { level: 3, name: 'Pesada', multiplier: 6, moveFactor: 0.4, dodgePenalty: -3 },
  { level: 4, name: 'Muito Pesada', multiplier: 10, moveFactor: 0.2, dodgePenalty: -4 },
];

/** BC = ST × ST ÷ 10 kg, arredondada para inteiro a partir de 10 kg. */
export function basicLiftKg(st: number): number {
  const raw = (st * st) / 10;
  return raw >= 10 ? Math.round(raw) : Math.round(raw * 10) / 10;
}

export function encumbranceTable(st: number, move: number, dodgeValue: number): EncumbranceRow[] {
  const bl = basicLiftKg(st);
  return ENCUMBRANCE_LEVELS.map((lvl) => ({
    ...lvl,
    maxKg: Math.round(bl * lvl.multiplier * 10) / 10,
    move: Math.max(1, Math.floor(move * lvl.moveFactor)),
    dodge: dodgeValue + lvl.dodgePenalty,
  }));
}
```

- [ ] **Step 4: Rodar para ver passar**

Run: `npx vitest run src/rules && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 5: Commit**

```bash
git add src/rules
git commit -m "feat: defesas, golpe fulminante e tabela de carga" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Dados — perícias e equipamento

**Files:**
- Create: `src/data/types.ts`, `src/data/skills.ts`, `src/data/equipment.ts`
- Test: `src/data/data.test.ts`

**Interfaces:**
- Consumes: `AttrKey`, `SkillAttr`, `Difficulty` (Task 4); `SecondaryKey` (Task 4); `meleeDamage`, `bowDamage`, `formatDice` e fixtures (Task 5).
- Produces: todos os tipos de `src/data/types.ts` (`Source`, `SOURCE_LABEL`, `ProfileAxis`, `PROFILE_AXES`, `PROFILE_LABEL`, `PROFILE_SHORT_LABEL`, `SkillGroup`, `SKILL_GROUPS`, `SKILL_GROUP_LABEL`, `SkillDef`, `MeleeWeaponDef`, `BowDef`, `FixedRangedDef`, `WeaponDef`, `WeaponKind`, `WEAPON_KIND_LABEL`, `ArmorDef`, `ShieldDef`, `TraitCategory`, `TRAIT_CATEGORIES`, `TRAIT_CATEGORY_LABEL`, `TraitEffects`, `TraitDef`, `RaceId`, `RaceDef`, `GameData`); `SKILLS: SkillDef[]`; `WEAPONS: WeaponDef[]`, `ARMORS: ArmorDef[]`, `SHIELDS: ShieldDef[]`. Ids usados por tarefas seguintes: perícias `faca`, `lamina-larga`, `duas-maos`, `escudo`, `arco`, `furtividade`...; armas `faca`, `espada-larga`, `espada-longa`, `montante`, `arco-curto`...; armaduras `nenhuma`, `couro`; escudos `nenhum`, `escudo-medio`.

- [ ] **Step 1: Criar `src/data/types.ts`**

```ts
import type { AttrKey, Difficulty, SkillAttr } from '../rules/types';
import type { SecondaryKey } from '../rules/costs';

export type Source = 'combate-lite' | 'gerador' | 'planilha' | 'basico' | 'provisorio';

export const SOURCE_LABEL: Record<Source, string> = {
  'combate-lite': 'Combate Lite',
  gerador: 'Gerador antigo',
  planilha: 'Planilha Devir',
  basico: 'Módulo Básico',
  provisorio: 'Provisório',
};

export type ProfileAxis = 'corpo' | 'distancia' | 'defesa' | 'furtividade' | 'social' | 'conhecimento';

export const PROFILE_AXES: readonly ProfileAxis[] = ['corpo', 'distancia', 'defesa', 'furtividade', 'social', 'conhecimento'];

export const PROFILE_LABEL: Record<ProfileAxis, string> = {
  corpo: 'Corpo a corpo',
  distancia: 'Distância',
  defesa: 'Defesa',
  furtividade: 'Furtividade',
  social: 'Social',
  conhecimento: 'Conhecimento',
};

export const PROFILE_SHORT_LABEL: Record<ProfileAxis, string> = {
  corpo: 'Corpo',
  distancia: 'Distância',
  defesa: 'Defesa',
  furtividade: 'Furtiv.',
  social: 'Social',
  conhecimento: 'Saber',
};

export type SkillGroup = 'armas' | 'combate' | 'furtividade' | 'social' | 'conhecimento' | 'sobrevivencia';

export const SKILL_GROUPS: readonly SkillGroup[] = ['armas', 'combate', 'furtividade', 'social', 'conhecimento', 'sobrevivencia'];

export const SKILL_GROUP_LABEL: Record<SkillGroup, string> = {
  armas: 'Armas',
  combate: 'Combate',
  furtividade: 'Furtividade',
  social: 'Social',
  conhecimento: 'Conhecimento',
  sobrevivencia: 'Sobrevivência',
};

export interface SkillDef {
  id: string;
  name: string;
  attr: SkillAttr;
  diff: Difficulty;
  group: SkillGroup;
  profile: ProfileAxis;
  summary: string;
  source: Source;
}

interface WeaponBase {
  id: string;
  name: string;
  skillId: string;
  twoHanded: boolean;
  damageType: string;
  source: Source;
}

export interface MeleeWeaponDef extends WeaponBase {
  kind: 'melee';
  basis: 'thrust' | 'swing';
  delta: number;
  stMin: number;
  parry: number | null;
}

export interface BowDef extends WeaponBase {
  kind: 'bow';
  delta: number;
  stCap: number;
}

export interface FixedRangedDef extends WeaponBase {
  kind: 'fixed';
  damage: string;
  stMin: number;
  range: string;
  reload: string;
}

export type WeaponDef = MeleeWeaponDef | BowDef | FixedRangedDef;
export type WeaponKind = WeaponDef['kind'];

export const WEAPON_KIND_LABEL: Record<WeaponKind, string> = {
  melee: 'Corpo a corpo',
  bow: 'Arcos',
  fixed: 'Bestas e armas de fogo',
};

export interface ArmorDef {
  id: string;
  name: string;
  dr: number;
  source: Source;
}

export interface ShieldDef {
  id: string;
  name: string;
  blockMod: number | null;
  dr: number;
  source: Source;
}

export type TraitCategory = 'fisica' | 'mental' | 'social' | 'sobrenatural';

export const TRAIT_CATEGORIES: readonly TraitCategory[] = ['fisica', 'mental', 'social', 'sobrenatural'];

export const TRAIT_CATEGORY_LABEL: Record<TraitCategory, string> = {
  fisica: 'Física',
  mental: 'Mental',
  social: 'Social',
  sobrenatural: 'Sobrenatural',
};

export interface TraitEffects {
  naturalDr?: number;
  activeDefenseBonus?: number;
}

export interface TraitDef {
  id: string;
  name: string;
  cost: number;
  category: TraitCategory;
  summary: string;
  why: string;
  caution: string;
  source: Source;
  effects?: TraitEffects;
}

export type RaceId = 'humano' | 'anao';

export interface RaceDef {
  id: RaceId;
  name: string;
  summary: string;
  attrMods: Partial<Record<AttrKey, number>>;
  secondaryMods: Partial<Record<SecondaryKey, number>>;
  traitIds: string[];
  tips: string[];
  provisional: boolean;
  source: Source;
}

export interface GameData {
  skills: SkillDef[];
  weapons: WeaponDef[];
  armors: ArmorDef[];
  shields: ShieldDef[];
  advantages: TraitDef[];
  disadvantages: TraitDef[];
  races: RaceDef[];
}
```

- [ ] **Step 2: Escrever os testes**

`src/data/data.test.ts`:

```ts
import { SKILLS } from './skills';
import { ARMORS, SHIELDS, WEAPONS } from './equipment';
import { BOW_TABLE, COMBATE_LITE_ST_COLUMNS, MELEE_TABLE } from '../rules/__fixtures__/combate-lite-damage';
import { bowDamage, formatDice, meleeDamage } from '../rules/damage';

function expectUniqueIds(list: { id: string }[]) {
  const ids = list.map((item) => item.id);
  expect(new Set(ids).size).toBe(ids.length);
}

describe('perícias', () => {
  it('ids únicos', () => expectUniqueIds(SKILLS));
  it('tem as 32 perícias do gerador antigo', () => expect(SKILLS).toHaveLength(32));
  it('toda perícia tem resumo', () => {
    for (const s of SKILLS) expect(s.summary.length, s.id).toBeGreaterThan(10);
  });
});

describe('equipamento', () => {
  it('ids únicos', () => {
    expectUniqueIds(WEAPONS);
    expectUniqueIds(ARMORS);
    expectUniqueIds(SHIELDS);
  });

  it('toda arma aponta para uma perícia existente', () => {
    const ids = new Set(SKILLS.map((s) => s.id));
    for (const w of WEAPONS) expect(ids.has(w.skillId), w.id).toBe(true);
  });

  it('armas corpo a corpo batem com a tabela do Combate Lite', () => {
    for (const row of MELEE_TABLE) {
      const w = WEAPONS.find((x) => x.name === row.name);
      if (!w || w.kind !== 'melee') throw new Error(`arma corpo a corpo ausente: ${row.name}`);
      expect(w.stMin, row.name).toBe(row.stMin);
      const got = COMBATE_LITE_ST_COLUMNS.map((st) => formatDice(meleeDamage(w, st))).join(' ');
      expect(got, row.name).toBe(row.row);
    }
  });

  it('arcos batem com a tabela do Combate Lite', () => {
    for (const row of BOW_TABLE) {
      const w = WEAPONS.find((x) => x.name === row.name);
      if (!w || w.kind !== 'bow') throw new Error(`arco ausente: ${row.name}`);
      const got = COMBATE_LITE_ST_COLUMNS.map((st) => formatDice(bowDamage(w, st))).join(' ');
      expect(got, row.name).toBe(row.row);
    }
  });

  it('existem as opções "nenhuma" armadura e "nenhum" escudo', () => {
    expect(ARMORS.find((a) => a.id === 'nenhuma')?.dr).toBe(0);
    expect(SHIELDS.find((s) => s.id === 'nenhum')?.blockMod).toBeNull();
  });
});
```

- [ ] **Step 3: Rodar para ver falhar**

Run: `npx vitest run src/data`
Expected: FAIL — `Failed to resolve import "./skills"`.

- [ ] **Step 4: Criar `src/data/skills.ts`**

```ts
import type { SkillDef } from './types';

export const SKILLS: SkillDef[] = [
  { id: 'faca', name: 'Faca', attr: 'DX', diff: 'F', group: 'armas', profile: 'corpo', source: 'gerador', summary: 'Lutar com faca ou adaga. Fácil de aprender; dano baixo, mas permite aparar.' },
  { id: 'espada-curta', name: 'Espada Curta', attr: 'DX', diff: 'M', group: 'armas', profile: 'corpo', source: 'gerador', summary: 'Espadas curtas e gládios: golpes de ponta rápidos.' },
  { id: 'florete', name: 'Florete', attr: 'DX', diff: 'M', group: 'armas', profile: 'corpo', source: 'gerador', summary: 'Esgrima com florete: ponta precisa, dano modesto.' },
  { id: 'lamina-larga', name: 'Espadas de Lâmina Larga', attr: 'DX', diff: 'M', group: 'armas', profile: 'corpo', source: 'gerador', summary: 'Espada larga e sabre: bom equilíbrio entre dano e defesa.' },
  { id: 'duas-maos', name: 'Espadas de Duas Mãos', attr: 'DX', diff: 'M', group: 'armas', profile: 'corpo', source: 'gerador', summary: 'Espada longa e montante: muito dano, sem espaço para escudo.' },
  { id: 'machado-maca', name: 'Machado/Maça', attr: 'DX', diff: 'M', group: 'armas', profile: 'corpo', source: 'gerador', summary: 'Machados, maças e martelos: golpes pesados que aparam mal.' },
  { id: 'mangual', name: 'Mangual', attr: 'DX', diff: 'D', group: 'armas', profile: 'corpo', source: 'gerador', summary: 'Manguais: difíceis de dominar e não servem para aparar.' },
  { id: 'lanca', name: 'Lança', attr: 'DX', diff: 'M', group: 'armas', profile: 'corpo', source: 'gerador', summary: 'Lanças: bom dano de ponta, usadas com as duas mãos nesta mesa.' },
  { id: 'cajado', name: 'Cajado (Bordão)', attr: 'DX', diff: 'M', group: 'armas', profile: 'corpo', source: 'gerador', summary: 'Bordão de madeira: barato e ótimo para aparar (+2).' },
  { id: 'haste', name: 'Arma de Haste', attr: 'DX', diff: 'M', group: 'armas', profile: 'corpo', source: 'gerador', summary: 'Alabardas e piques: muito dano e alcance, aparam mal.' },
  { id: 'arco', name: 'Arco', attr: 'DX', diff: 'M', group: 'armas', profile: 'distancia', source: 'gerador', summary: 'Arcos: o dano cresce com a ST até o limite do arco.' },
  { id: 'besta', name: 'Besta', attr: 'DX', diff: 'F', group: 'armas', profile: 'distancia', source: 'gerador', summary: 'Bestas: dano fixo e alto, mas recarga lenta.' },
  { id: 'arma-fogo', name: 'Arma de Fogo (Antiga)', attr: 'DX', diff: 'M', group: 'armas', profile: 'distancia', source: 'gerador', summary: 'Pistola de roda e mosquete: dano alto, um tiro e recarga demorada.' },
  { id: 'escudo', name: 'Escudo', attr: 'DX', diff: 'F', group: 'combate', profile: 'defesa', source: 'gerador', summary: 'Usar escudo para bloquear: fácil e garante uma defesa a mais.' },
  { id: 'furtividade', name: 'Furtividade', attr: 'DX', diff: 'M', group: 'furtividade', profile: 'furtividade', source: 'gerador', summary: 'Mover-se sem ser visto nem ouvido.' },
  { id: 'escalar', name: 'Escalar', attr: 'DX', diff: 'M', group: 'furtividade', profile: 'furtividade', source: 'gerador', summary: 'Subir muros, árvores e penhascos.' },
  { id: 'punga', name: 'Punga (furtar)', attr: 'DX', diff: 'D', group: 'furtividade', profile: 'furtividade', source: 'gerador', summary: 'Furtar bolsos e objetos sem ser notado.' },
  { id: 'arrombamento', name: 'Arrombamento', attr: 'IQ', diff: 'M', group: 'furtividade', profile: 'furtividade', source: 'gerador', summary: 'Abrir fechaduras e trancas.' },
  { id: 'disfarce', name: 'Disfarce', attr: 'IQ', diff: 'M', group: 'furtividade', profile: 'furtividade', source: 'gerador', summary: 'Mudar a aparência para não ser reconhecido.' },
  { id: 'diplomacia', name: 'Diplomacia', attr: 'IQ', diff: 'D', group: 'social', profile: 'social', source: 'gerador', summary: 'Negociar e acalmar ânimos sem criar inimigos.' },
  { id: 'persuasao', name: 'Persuasão', attr: 'IQ', diff: 'D', group: 'social', profile: 'social', source: 'gerador', summary: 'Convencer alguém a fazer o que você quer.' },
  { id: 'intimidacao', name: 'Intimidação', attr: 'Will', diff: 'M', group: 'social', profile: 'social', source: 'gerador', summary: 'Assustar ou coagir pela presença e pela ameaça.' },
  { id: 'etiqueta', name: 'Etiqueta', attr: 'IQ', diff: 'F', group: 'social', profile: 'social', source: 'gerador', summary: 'Comportar-se bem em cortes e eventos formais.' },
  { id: 'comerciar', name: 'Comerciar', attr: 'IQ', diff: 'M', group: 'social', profile: 'social', source: 'gerador', summary: 'Comprar barato, vender caro e avaliar mercadorias.' },
  { id: 'lideranca', name: 'Liderança', attr: 'IQ', diff: 'M', group: 'social', profile: 'social', source: 'gerador', summary: 'Comandar aliados e manter o moral do grupo.' },
  { id: 'jogos-azar', name: 'Jogos de Azar', attr: 'IQ', diff: 'M', group: 'social', profile: 'social', source: 'gerador', summary: 'Jogar dados e cartas e perceber trapaças.' },
  { id: 'primeiros-socorros', name: 'Primeiros Socorros', attr: 'IQ', diff: 'F', group: 'conhecimento', profile: 'conhecimento', source: 'gerador', summary: 'Estancar sangramento e tratar ferimentos logo após a luta.' },
  { id: 'tatica', name: 'Tática', attr: 'IQ', diff: 'D', group: 'conhecimento', profile: 'conhecimento', source: 'gerador', summary: 'Planejar emboscadas e posicionar o grupo em combate.' },
  { id: 'navegacao', name: 'Navegação', attr: 'IQ', diff: 'M', group: 'sobrevivencia', profile: 'conhecimento', source: 'gerador', summary: 'Achar o caminho por estrelas, mapas e marcos.' },
  { id: 'sobrevivencia', name: 'Sobrevivência', attr: 'Per', diff: 'M', group: 'sobrevivencia', profile: 'conhecimento', source: 'gerador', summary: 'Achar água, comida e abrigo na natureza.' },
  { id: 'cavalgar', name: 'Cavalgar', attr: 'DX', diff: 'M', group: 'sobrevivencia', profile: 'conhecimento', source: 'gerador', summary: 'Montar e controlar cavalos, inclusive em combate.' },
  { id: 'nadar', name: 'Nadar', attr: 'HT', diff: 'F', group: 'sobrevivencia', profile: 'conhecimento', source: 'gerador', summary: 'Nadar e evitar o afogamento.' },
];
```

- [ ] **Step 5: Criar `src/data/equipment.ts`**

Os nomes ficam idênticos aos do gerador antigo, porque o conversor da Tarefa 15 busca por nome.

```ts
import type { ArmorDef, ShieldDef, WeaponDef } from './types';

export const WEAPONS: WeaponDef[] = [
  { id: 'adaga', name: 'Adaga', kind: 'melee', basis: 'thrust', delta: -2, stMin: 6, twoHanded: false, parry: 0, skillId: 'faca', damageType: 'perf', source: 'combate-lite' },
  { id: 'faca', name: 'Faca', kind: 'melee', basis: 'thrust', delta: -1, stMin: 5, twoHanded: false, parry: -1, skillId: 'faca', damageType: 'perf', source: 'combate-lite' },
  { id: 'espada-curta', name: 'Espada Curta', kind: 'melee', basis: 'thrust', delta: 1, stMin: 8, twoHanded: false, parry: 0, skillId: 'espada-curta', damageType: 'perf', source: 'combate-lite' },
  { id: 'florete', name: 'Florete', kind: 'melee', basis: 'thrust', delta: 1, stMin: 8, twoHanded: false, parry: 0, skillId: 'florete', damageType: 'perf', source: 'combate-lite' },
  { id: 'sabre', name: 'Sabre', kind: 'melee', basis: 'swing', delta: 1, stMin: 10, twoHanded: false, parry: 0, skillId: 'lamina-larga', damageType: 'corte', source: 'combate-lite' },
  { id: 'espada-larga', name: 'Espada Larga', kind: 'melee', basis: 'swing', delta: 1, stMin: 9, twoHanded: false, parry: 0, skillId: 'lamina-larga', damageType: 'corte', source: 'combate-lite' },
  { id: 'espada-longa', name: 'Espada Longa', kind: 'melee', basis: 'swing', delta: 2, stMin: 10, twoHanded: true, parry: 0, skillId: 'duas-maos', damageType: 'corte', source: 'combate-lite' },
  { id: 'montante', name: 'Montante', kind: 'melee', basis: 'swing', delta: 3, stMin: 12, twoHanded: true, parry: -1, skillId: 'duas-maos', damageType: 'corte', source: 'combate-lite' },
  { id: 'machado', name: 'Machado', kind: 'melee', basis: 'swing', delta: 1, stMin: 7, twoHanded: false, parry: -1, skillId: 'machado-maca', damageType: 'corte', source: 'combate-lite' },
  { id: 'machado-batalha', name: 'Machado de Batalha', kind: 'melee', basis: 'swing', delta: 2, stMin: 10, twoHanded: true, parry: -1, skillId: 'machado-maca', damageType: 'corte', source: 'combate-lite' },
  { id: 'maca', name: 'Maça', kind: 'melee', basis: 'swing', delta: 2, stMin: 10, twoHanded: false, parry: 0, skillId: 'machado-maca', damageType: 'cont', source: 'combate-lite' },
  { id: 'martelo-guerra', name: 'Martelo de Guerra', kind: 'melee', basis: 'swing', delta: 3, stMin: 12, twoHanded: false, parry: -1, skillId: 'machado-maca', damageType: 'cont', source: 'combate-lite' },
  { id: 'mangual', name: 'Mangual', kind: 'melee', basis: 'swing', delta: 3, stMin: 8, twoHanded: false, parry: null, skillId: 'mangual', damageType: 'cont', source: 'combate-lite' },
  { id: 'lanca', name: 'Lança', kind: 'melee', basis: 'thrust', delta: 2, stMin: 7, twoHanded: true, parry: 0, skillId: 'lanca', damageType: 'perf', source: 'combate-lite' },
  { id: 'bordao', name: 'Bordão', kind: 'melee', basis: 'thrust', delta: 3, stMin: 7, twoHanded: true, parry: 2, skillId: 'cajado', damageType: 'cont', source: 'combate-lite' },
  { id: 'alabarda', name: 'Alabarda', kind: 'melee', basis: 'swing', delta: 3, stMin: 11, twoHanded: true, parry: -1, skillId: 'haste', damageType: 'corte', source: 'combate-lite' },
  { id: 'pique', name: 'Pique', kind: 'melee', basis: 'thrust', delta: 3, stMin: 11, twoHanded: true, parry: -2, skillId: 'haste', damageType: 'perf', source: 'combate-lite' },
  { id: 'arco-curto', name: 'Arco Curto', kind: 'bow', delta: -1, stCap: 9, twoHanded: true, skillId: 'arco', damageType: 'perf', source: 'combate-lite' },
  { id: 'arco-composto', name: 'Arco Composto', kind: 'bow', delta: 1, stCap: 10, twoHanded: true, skillId: 'arco', damageType: 'perf', source: 'combate-lite' },
  { id: 'arco-longo', name: 'Arco Longo', kind: 'bow', delta: 2, stCap: 12, twoHanded: true, skillId: 'arco', damageType: 'perf', source: 'combate-lite' },
  { id: 'besta-leve', name: 'Besta Leve', kind: 'fixed', damage: '1d+2', stMin: 7, range: '150/200', reload: 'Lenta (1 turno c/ gancho)', twoHanded: true, skillId: 'besta', damageType: 'perf', source: 'combate-lite' },
  { id: 'besta-pesada', name: 'Besta Pesada', kind: 'fixed', damage: '2d+1', stMin: 9, range: '200/250', reload: '2 turnos (manivela)', twoHanded: true, skillId: 'besta', damageType: 'perf', source: 'combate-lite' },
  { id: 'pistola-roda', name: 'Pistola de Roda', kind: 'fixed', damage: '2d+1', stMin: 8, range: '100/140', reload: 'Lenta, 1 tiro', twoHanded: false, skillId: 'arma-fogo', damageType: 'pa', source: 'combate-lite' },
  { id: 'mosquete', name: 'Mosquete/Arcabuz', kind: 'fixed', damage: '3d', stMin: 10, range: '200/300', reload: '2 turnos, 1 tiro', twoHanded: true, skillId: 'arma-fogo', damageType: 'pa', source: 'combate-lite' },
];

export const ARMORS: ArmorDef[] = [
  { id: 'nenhuma', name: 'Nenhuma', dr: 0, source: 'gerador' },
  { id: 'roupas-reforcadas', name: 'Roupas reforçadas', dr: 1, source: 'gerador' },
  { id: 'couro', name: 'Couro', dr: 2, source: 'gerador' },
  { id: 'couro-reforcado', name: 'Couro reforçado / brigantina', dr: 3, source: 'gerador' },
  { id: 'cota-malha', name: 'Cota de malha', dr: 4, source: 'gerador' },
  { id: 'cota-malha-couro', name: 'Cota de malha + couro', dr: 5, source: 'gerador' },
  { id: 'placas-parciais', name: 'Placas parciais', dr: 6, source: 'gerador' },
  { id: 'placas-completas', name: 'Placas completas', dr: 8, source: 'gerador' },
];

export const SHIELDS: ShieldDef[] = [
  { id: 'nenhum', name: 'Nenhum', blockMod: null, dr: 0, source: 'gerador' },
  { id: 'broquel', name: 'Broquel', blockMod: 0, dr: 2, source: 'gerador' },
  { id: 'escudo-medio', name: 'Escudo médio', blockMod: 1, dr: 2, source: 'gerador' },
  { id: 'escudo-grande', name: 'Escudo grande', blockMod: 2, dr: 2, source: 'gerador' },
];
```

- [ ] **Step 6: Rodar para ver passar**

Run: `npx vitest run src/data && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 7: Commit**

```bash
git add src/data
git commit -m "feat: dados de perícias, armas, armaduras e escudos" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Dados — vantagens, desvantagens e raças

**Files:**
- Create: `src/data/traits.ts`, `src/data/races.ts`, `src/data/index.ts`
- Modify: `src/data/data.test.ts` (acrescentar blocos no fim)

**Interfaces:**
- Consumes: tipos de `src/data/types.ts` (Task 7); `SKILLS`, `WEAPONS`, `ARMORS`, `SHIELDS` (Task 7).
- Produces: `ADVANTAGES: TraitDef[]`, `DISADVANTAGES: TraitDef[]`, `RACES: RaceDef[]`, `GAME_DATA: GameData`, `findById<T extends { id: string }>(list, id): T | undefined`, `findTrait(data, id): TraitDef | undefined`. Ids usados adiante: `reflexos-combate`, `robustez-1`, `resistencia-veneno`, `teimosia`, `ganancia`, `mau-humor`, `sede-sangue`, `covardia`; raças `humano`, `anao`.

- [ ] **Step 1: Acrescentar os testes ao fim de `src/data/data.test.ts`**

```ts
import { ADVANTAGES, DISADVANTAGES } from './traits';
import { RACES } from './races';
import { GAME_DATA, findById, findTrait } from './index';

describe('vantagens e desvantagens', () => {
  it('ids únicos entre as duas listas', () => expectUniqueIds([...ADVANTAGES, ...DISADVANTAGES]));
  it('vantagens custam pontos e desvantagens devolvem pontos', () => {
    for (const t of ADVANTAGES) expect(t.cost, t.id).toBeGreaterThan(0);
    for (const t of DISADVANTAGES) expect(t.cost, t.id).toBeLessThan(0);
  });
  it('mantém as 12 + 12 do gerador antigo', () => {
    expect(ADVANTAGES).toHaveLength(12);
    expect(DISADVANTAGES).toHaveLength(12);
  });
  it('todo traço explica por que pegar e o cuidado', () => {
    for (const t of [...ADVANTAGES, ...DISADVANTAGES]) {
      expect(t.why.length, t.id).toBeGreaterThan(10);
      expect(t.caution.length, t.id).toBeGreaterThan(10);
    }
  });
});

describe('raças', () => {
  it('Humano e Anão', () => expect(RACES.map((r) => r.id)).toEqual(['humano', 'anao']));
  it('traços raciais existem nos dados', () => {
    for (const race of RACES) {
      for (const id of race.traitIds) expect(findTrait(GAME_DATA, id), `${race.id}:${id}`).toBeDefined();
    }
  });
  it('Anão é provisório', () => {
    const anao = findById(RACES, 'anao');
    expect(anao?.provisional).toBe(true);
    expect(anao?.source).toBe('provisorio');
  });
});
```

Mova as três linhas de `import` novas para o topo do arquivo, junto dos imports existentes.

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/data`
Expected: FAIL — `Failed to resolve import "./traits"`.

- [ ] **Step 3: Criar `src/data/traits.ts`**

Nomes idênticos aos do gerador antigo (o conversor busca por nome).

```ts
import type { TraitDef } from './types';

export const ADVANTAGES: TraitDef[] = [
  {
    id: 'reflexos-combate', name: 'Reflexos em Combate', cost: 15, category: 'mental', source: 'gerador',
    effects: { activeDefenseBonus: 1 },
    summary: 'Reage rápido no susto: +1 em Esquiva, Aparar e Bloqueio.',
    why: 'Uma defesa a mais é a diferença entre ser atingido ou não, todo turno.',
    caution: 'Custa 15: compare com subir a perícia da arma (Aparar sobe 1 a cada 2 de NH).',
  },
  {
    id: 'alto-limiar-dor', name: 'Alto Limiar de Dor', cost: 10, category: 'fisica', source: 'gerador',
    summary: 'Sente menos dor e resiste melhor a tortura e choque.',
    why: 'Bom para quem vai para a linha de frente.',
    caution: 'O Combate Lite não usa penalidade de choque: aqui o ganho é menor que no livro.',
  },
  {
    id: 'ambidestria', name: 'Ambidestria', cost: 5, category: 'fisica', source: 'gerador',
    summary: 'Usa as duas mãos igualmente bem.',
    why: 'Útil para lutar com duas armas ou trocar de mão sem penalidade.',
    caution: 'Só vale se você realmente pretende usar a outra mão em combate.',
  },
  {
    id: 'sorte', name: 'Sorte', cost: 15, category: 'sobrenatural', source: 'gerador',
    summary: 'Uma vez por hora de jogo, role de novo um teste e fique com o melhor resultado.',
    why: 'Salva o personagem no pior momento.',
    caution: 'Não acumula: se não usar dentro da hora, perdeu.',
  },
  {
    id: 'sorte-extraordinaria', name: 'Sorte Extraordinária', cost: 30, category: 'sobrenatural', source: 'gerador',
    summary: 'Como Sorte, mas a cada 30 minutos de jogo.',
    why: 'Para quem quer contar com a sorte com frequência.',
    caution: 'Custa o dobro de Sorte; não pegue as duas juntas.',
  },
  {
    id: 'rico-confortavel', name: 'Rico (Confortável)', cost: 10, category: 'social', source: 'gerador',
    summary: 'Começa com o dobro do dinheiro inicial.',
    why: 'Equipamento melhor desde a primeira sessão.',
    caution: 'Dinheiro acaba; atributos e perícias ficam para sempre.',
  },
  {
    id: 'rico-abastado', name: 'Rico (Abastado)', cost: 20, category: 'social', source: 'gerador',
    summary: 'Começa com cinco vezes o dinheiro inicial.',
    why: 'Armadura pesada e montaria logo de cara.',
    caution: 'Caro para 100 pontos. Não pegue junto com Rico (Confortável).',
  },
  {
    id: 'faro-perigo', name: 'Faro para Perigo', cost: 15, category: 'sobrenatural', source: 'gerador',
    summary: 'O mestre testa sua Percepção em segredo para avisar de emboscadas e armadilhas.',
    why: 'Evita ser pego de surpresa.',
    caution: 'Rende mais com Percepção alta; com Percepção baixa o aviso falha muito.',
  },
  {
    id: 'recuperacao-rapida', name: 'Recuperação Rápida', cost: 5, category: 'fisica', source: 'gerador',
    summary: '+5 no teste de HT para recuperar PV com descanso.',
    why: 'Volta mais rápido para a ação entre uma aventura e outra.',
    caution: 'Não ajuda nada durante o combate.',
  },
  {
    id: 'resistencia-veneno', name: 'Resistência a Veneno', cost: 5, category: 'fisica', source: 'gerador',
    summary: '+3 nos testes de HT contra venenos.',
    why: 'Barato e útil em masmorras e contra flechas envenenadas.',
    caution: 'Só ajuda contra veneno.',
  },
  {
    id: 'robustez-1', name: 'Robustez (RD Natural 1)', cost: 10, category: 'fisica', source: 'gerador',
    effects: { naturalDr: 1 },
    summary: 'Pele grossa: RD 1 que soma com a armadura.',
    why: 'Reduz todo dano recebido, mesmo sem armadura.',
    caution: 'Para muita RD, armadura sai mais barato: custa dinheiro, não pontos.',
  },
  {
    id: 'robustez-2', name: 'Robustez (RD Natural 2)', cost: 25, category: 'fisica', source: 'gerador',
    effects: { naturalDr: 2 },
    summary: 'RD 2 natural que soma com a armadura.',
    why: 'Golpes fracos, como faca e adaga, quase não passam.',
    caution: 'Muito caro para 100 pontos. Não pegue junto com Robustez 1.',
  },
];

export const DISADVANTAGES: TraitDef[] = [
  {
    id: 'mau-humor', name: 'Mau Humor', cost: -10, category: 'mental', source: 'gerador',
    summary: 'Perde a paciência fácil quando contrariado.',
    why: 'Rende boas cenas e devolve 10 pontos.',
    caution: 'Pode estragar negociações; combine com o grupo antes.',
  },
  {
    id: 'ganancia', name: 'Ganância', cost: -15, category: 'mental', source: 'gerador',
    summary: 'Tudo por dinheiro: difícil recusar uma boa oferta.',
    why: '15 pontos de volta e um motivo claro para se aventurar.',
    caution: 'O mestre vai usar contra você com subornos e iscas.',
  },
  {
    id: 'teimosia', name: 'Teimosia', cost: -5, category: 'mental', source: 'gerador',
    summary: 'Difícil de convencer a mudar de ideia.',
    why: 'Fácil de interpretar e devolve 5 pontos.',
    caution: 'Pode travar decisões do grupo.',
  },
  {
    id: 'excesso-confianca', name: 'Excesso de Confiança', cost: -5, category: 'mental', source: 'gerador',
    summary: 'Acha que dá conta de qualquer coisa.',
    why: 'Combina com guerreiros e rende boas cenas.',
    caution: 'Leva a aceitar lutas que você não deveria.',
  },
  {
    id: 'sede-sangue', name: 'Sede de Sangue', cost: -10, category: 'mental', source: 'gerador',
    summary: 'Quer o inimigo morto, não rendido.',
    why: '10 pontos para personagens brutais.',
    caution: 'Complica prisioneiros e interrogatórios.',
  },
  {
    id: 'covardia', name: 'Covardia', cost: -10, category: 'mental', source: 'gerador',
    summary: 'Evita riscos; precisa vencer o medo para encarar o perigo.',
    why: '10 pontos para batedores e personagens de apoio.',
    caution: 'Péssimo para quem vai na linha de frente.',
  },
  {
    id: 'codigo-honra-soldado', name: 'Código de Honra (Soldado)', cost: -10, category: 'mental', source: 'gerador',
    summary: 'Segue a conduta militar: não abandona aliados e respeita o comando.',
    why: 'Define bem um mercenário ou soldado.',
    caution: 'Limita truques sujos e fugas.',
  },
  {
    id: 'curiosidade', name: 'Curiosidade', cost: -5, category: 'mental', source: 'gerador',
    summary: 'Precisa investigar tudo o que é estranho.',
    why: 'Barato e puxa a história para frente.',
    caution: 'Mexer em tudo pode disparar armadilhas.',
  },
  {
    id: 'impulsividade', name: 'Impulsividade', cost: -10, category: 'mental', source: 'gerador',
    summary: 'Age antes de pensar.',
    why: '10 pontos e muita ação.',
    caution: 'Atrapalha planos e emboscadas do grupo.',
  },
  {
    id: 'inimigo-ocasional', name: 'Inimigo (ocasional)', cost: -10, category: 'social', source: 'gerador',
    summary: 'Alguém quer te prejudicar e aparece de vez em quando.',
    why: 'Dá ganchos de história para o mestre.',
    caution: 'Quando aparecer, vai causar problemas para o grupo todo.',
  },
  {
    id: 'senso-dever-grupo', name: 'Senso de Dever (grupo pequeno)', cost: -5, category: 'social', source: 'gerador',
    summary: 'Não abandona os companheiros.',
    why: 'Quase de graça para quem joga em grupo.',
    caution: 'Você vai ter que voltar para buscar quem ficou para trás.',
  },
  {
    id: 'pobreza-estruturada', name: 'Pobreza (Estruturada)', cost: -10, category: 'social', source: 'gerador',
    summary: 'Começa com metade do dinheiro inicial.',
    why: '10 pontos para gastar em atributos e perícias.',
    caution: 'Equipamento mais fraco no começo.',
  },
];
```

- [ ] **Step 4: Criar `src/data/races.ts`**

```ts
import type { RaceDef } from './types';

export const RACES: RaceDef[] = [
  {
    id: 'humano',
    name: 'Humano',
    summary: 'Versáteis e adaptáveis. Sem bônus nem penalidades: todos os pontos ficam livres para você.',
    attrMods: {},
    secondaryMods: {},
    traitIds: [],
    tips: [
      'Humano não tem custo racial: os 100 pontos vão inteiros para atributos, vantagens e perícias.',
      'Sem pontos fortes prontos, defina um foco cedo (combate, furtividade ou social) e invista nele.',
    ],
    provisional: false,
    source: 'basico',
  },
  {
    id: 'anao',
    name: 'Anão',
    summary: 'Baixos, robustos e teimosos. Aguentam mais pancada e veneno, mas andam mais devagar.',
    attrMods: { HT: 1 },
    secondaryMods: { Move: -1 },
    traitIds: ['robustez-1', 'resistencia-veneno', 'teimosia'],
    tips: [
      'O HT +1 já vem da raça: você começa mais resistente e com mais PF.',
      'Robustez soma RD 1 a qualquer armadura e combina com machados e maças de dano alto.',
      'Deslocamento −1: prefira escudo e armadura a depender de mobilidade.',
    ],
    provisional: true,
    source: 'provisorio',
  },
];
```

- [ ] **Step 5: Criar `src/data/index.ts`**

```ts
import { ARMORS, SHIELDS, WEAPONS } from './equipment';
import { RACES } from './races';
import { SKILLS } from './skills';
import { ADVANTAGES, DISADVANTAGES } from './traits';
import type { GameData, TraitDef } from './types';

export const GAME_DATA: GameData = {
  skills: SKILLS,
  weapons: WEAPONS,
  armors: ARMORS,
  shields: SHIELDS,
  advantages: ADVANTAGES,
  disadvantages: DISADVANTAGES,
  races: RACES,
};

export function findById<T extends { id: string }>(list: readonly T[], id: string): T | undefined {
  return list.find((item) => item.id === id);
}

export function findTrait(data: GameData, id: string): TraitDef | undefined {
  return findById(data.advantages, id) ?? findById(data.disadvantages, id);
}
```

- [ ] **Step 6: Rodar para ver passar**

Run: `npx vitest run src/data && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 7: Commit**

```bash
git add src/data
git commit -m "feat: vantagens, desvantagens e raças Humano e Anão (provisório)" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---
### Task 9: Personagem — tipos, etapas, criação e validação

**Files:**
- Create: `src/character/types.ts`, `src/character/steps.ts`, `src/character/factory.ts`, `src/character/schema.ts`, `src/character/migrations.ts`
- Test: `src/character/schema.test.ts`

**Interfaces:**
- Consumes: `AttrKey`, `SkillAttr`, `Difficulty`, `SecondaryKey` (Task 4); `RaceId` (Task 7).
- Produces:
  - `Character`, `CharacterRecipe = (draft: Character) => void`, `TraitPick`, `CustomTrait`, `SkillPick`, `CustomSkill`, `InventoryItem`, `SessionNote`, `XpEntry`, `AvatarSlot`
  - `type StepId`, `STEPS: readonly StepInfo[]`, `isStepId(value): value is StepId`, `adjacentStep(step, direction): StepId | null`, `stepLabel(step): string`
  - `newId(): string`, `nowIso(): string`, `createCharacter(): Character`
  - `characterSchema` (Zod)
  - `type MigrateResult = { ok: true; character: Character } | { ok: false; error: string }`, `migrateCharacter(raw: unknown): MigrateResult`

- [ ] **Step 1: Escrever os testes**

`src/character/schema.test.ts`:

```ts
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
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/character`
Expected: FAIL — `Failed to resolve import "./factory"`.

- [ ] **Step 3: Criar `src/character/types.ts`**

```ts
import type { SecondaryKey } from '../rules/costs';
import type { AttrKey, Difficulty, SkillAttr } from '../rules/types';
import type { RaceId } from '../data/types';

export interface TraitPick {
  id: string;
}

export interface CustomTrait {
  id: string;
  name: string;
  cost: number;
}

export interface SkillPick {
  id: string;
  points: number;
}

export interface CustomSkill {
  id: string;
  name: string;
  attr: SkillAttr;
  diff: Difficulty;
}

export interface InventoryItem {
  id: string;
  name: string;
  qty: number;
  weightKg: number;
  cost: number;
}

export interface SessionNote {
  id: string;
  date: string;
  text: string;
}

export interface XpEntry {
  id: string;
  date: string;
  points: number;
  reason: string;
}

export type AvatarSlot =
  | 'corpo'
  | 'pernas'
  | 'pes'
  | 'tronco'
  | 'armadura'
  | 'cabeca'
  | 'barba'
  | 'cabelo'
  | 'elmo'
  | 'escudo'
  | 'arma';

export interface Character {
  schemaVersion: 1;
  id: string;
  createdAt: string;
  updatedAt: string;
  finalizedAt: string | null;
  identity: {
    name: string;
    player: string;
    concept: string;
    age: number | null;
    heightCm: number | null;
    weightKg: number | null;
    appearanceNotes: string;
  };
  raceId: RaceId;
  budget: { base: number; disadvantageLimit: number };
  /** Valores comprados, sem o bônus racial. */
  attributes: Record<AttrKey, number>;
  secondaryDeltas: Record<SecondaryKey, number>;
  advantages: TraitPick[];
  disadvantages: TraitPick[];
  customAdvantages: CustomTrait[];
  customDisadvantages: CustomTrait[];
  quirks: string[];
  skills: SkillPick[];
  customSkills: CustomSkill[];
  equipment: {
    weaponIds: string[];
    armorId: string;
    shieldId: string;
    parryOverrides: Record<string, number | null>;
  };
  avatar: {
    presetId: string | null;
    layers: Partial<Record<AvatarSlot, string>>;
    skinTone: string;
  };
  play: {
    hpCurrent: number | null;
    fpCurrent: number | null;
    maneuver: string;
    evaluateBonus: number;
    stunned: boolean;
    inventory: InventoryItem[];
    money: number;
    notes: SessionNote[];
  };
  xp: XpEntry[];
}

export type CharacterRecipe = (draft: Character) => void;
```

- [ ] **Step 4: Criar `src/character/steps.ts`**

```ts
export type StepId =
  | 'identidade'
  | 'raca'
  | 'aparencia'
  | 'atributos'
  | 'secundarias'
  | 'vantagens'
  | 'desvantagens'
  | 'pericias'
  | 'equipamento'
  | 'revisao';

export interface StepInfo {
  id: StepId;
  label: string;
}

export const STEPS: readonly StepInfo[] = [
  { id: 'identidade', label: 'Identidade' },
  { id: 'raca', label: 'Raça' },
  { id: 'aparencia', label: 'Aparência' },
  { id: 'atributos', label: 'Atributos' },
  { id: 'secundarias', label: 'Secundárias' },
  { id: 'vantagens', label: 'Vantagens' },
  { id: 'desvantagens', label: 'Desvantagens' },
  { id: 'pericias', label: 'Perícias' },
  { id: 'equipamento', label: 'Equipamento' },
  { id: 'revisao', label: 'Revisão' },
];

export function isStepId(value: string): value is StepId {
  return STEPS.some((s) => s.id === value);
}

export function adjacentStep(step: StepId, direction: 1 | -1): StepId | null {
  const index = STEPS.findIndex((s) => s.id === step);
  const next = STEPS[index + direction];
  return next ? next.id : null;
}

export function stepLabel(step: StepId): string {
  return STEPS.find((s) => s.id === step)?.label ?? step;
}
```

- [ ] **Step 5: Criar `src/character/factory.ts`**

```ts
import type { Character } from './types';

export function newId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function createCharacter(): Character {
  const now = nowIso();
  return {
    schemaVersion: 1,
    id: newId(),
    createdAt: now,
    updatedAt: now,
    finalizedAt: null,
    identity: {
      name: 'Novo Aventureiro',
      player: '',
      concept: '',
      age: null,
      heightCm: null,
      weightKg: null,
      appearanceNotes: '',
    },
    raceId: 'humano',
    budget: { base: 100, disadvantageLimit: -40 },
    attributes: { ST: 10, DX: 10, IQ: 10, HT: 10 },
    secondaryDeltas: { HP: 0, Will: 0, Per: 0, FP: 0, SpeedQuarters: 0, Move: 0 },
    advantages: [],
    disadvantages: [],
    customAdvantages: [],
    customDisadvantages: [],
    quirks: [],
    skills: [],
    customSkills: [],
    equipment: { weaponIds: [], armorId: 'nenhuma', shieldId: 'nenhum', parryOverrides: {} },
    avatar: { presetId: null, layers: {}, skinTone: 'light' },
    play: {
      hpCurrent: null,
      fpCurrent: null,
      maneuver: 'ataque',
      evaluateBonus: 0,
      stunned: false,
      inventory: [],
      money: 0,
      notes: [],
    },
    xp: [],
  };
}
```

- [ ] **Step 6: Criar `src/character/schema.ts`**

```ts
import { z } from 'zod';

const skillAttr = z.enum(['ST', 'DX', 'IQ', 'HT', 'Will', 'Per']);
const difficulty = z.enum(['F', 'M', 'D', 'MD']);
const int = z.number().int();
const customTrait = z.object({ id: z.string(), name: z.string(), cost: z.number() });

export const characterSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().min(1),
  createdAt: z.string(),
  updatedAt: z.string(),
  finalizedAt: z.string().nullable(),
  identity: z.object({
    name: z.string(),
    player: z.string(),
    concept: z.string(),
    age: z.number().nullable(),
    heightCm: z.number().nullable(),
    weightKg: z.number().nullable(),
    appearanceNotes: z.string(),
  }),
  raceId: z.enum(['humano', 'anao']),
  budget: z.object({ base: z.number(), disadvantageLimit: z.number() }),
  attributes: z.object({ ST: int, DX: int, IQ: int, HT: int }),
  secondaryDeltas: z.object({ HP: int, Will: int, Per: int, FP: int, SpeedQuarters: int, Move: int }),
  advantages: z.array(z.object({ id: z.string() })),
  disadvantages: z.array(z.object({ id: z.string() })),
  customAdvantages: z.array(customTrait),
  customDisadvantages: z.array(customTrait),
  quirks: z.array(z.string()),
  skills: z.array(z.object({ id: z.string(), points: int.min(0) })),
  customSkills: z.array(z.object({ id: z.string(), name: z.string(), attr: skillAttr, diff: difficulty })),
  equipment: z.object({
    weaponIds: z.array(z.string()),
    armorId: z.string(),
    shieldId: z.string(),
    parryOverrides: z.record(z.number().nullable()),
  }),
  avatar: z.object({
    presetId: z.string().nullable(),
    layers: z.record(z.string()),
    skinTone: z.string(),
  }),
  play: z.object({
    hpCurrent: z.number().nullable(),
    fpCurrent: z.number().nullable(),
    maneuver: z.string(),
    evaluateBonus: int.min(0).max(3),
    stunned: z.boolean(),
    inventory: z.array(
      z.object({ id: z.string(), name: z.string(), qty: z.number(), weightKg: z.number(), cost: z.number() }),
    ),
    money: z.number(),
    notes: z.array(z.object({ id: z.string(), date: z.string(), text: z.string() })),
  }),
  xp: z.array(z.object({ id: z.string(), date: z.string(), points: z.number(), reason: z.string() })),
});
```

- [ ] **Step 7: Criar `src/character/migrations.ts`**

```ts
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
```

- [ ] **Step 8: Rodar para ver passar**

Run: `npx vitest run src/character && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 9: Commit**

```bash
git add src/character
git commit -m "feat: modelo Character, etapas do Criador e validação com Zod" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: Ficha derivada — traços, perícias e pontos

**Files:**
- Create: `src/character/sheet-types.ts`, `src/character/derive-traits.ts`, `src/character/derive-skills.ts`, `src/character/derive-points.ts`
- Test: `src/character/derive-traits.test.ts`, `src/character/derive-skills.test.ts`, `src/character/derive-points.test.ts`

**Interfaces:**
- Consumes: `Character` (Task 9); `GAME_DATA`, `findById`, `findTrait` (Task 8); `skillRelativeLevel`, `formatRelative` (Task 4); `attributeCost`, `secondaryCost`, `ATTR_COST_PER_LEVEL` (Task 4).
- Produces:
  - Em `sheet-types.ts`: `IssueSeverity`, `Issue`, `SheetTrait`, `SheetSkill`, `SheetAttack`, `SheetDefenses`, `SheetDr`, `PointsBreakdown`, `SheetSecondary`, `Sheet`.
  - `deriveTraits(c, race, data): TraitsResult` com `{ advantages, disadvantages, naturalDr, defenseBonus, issues }`.
  - `type SkillAttrValues = Record<SkillAttr, number>`, `emptyProfile()`, `deriveSkills(c, attrs, data): SkillsResult` com `{ skills, profile, issues }`.
  - `raceCost(race, data): number`, `derivePoints(c, race, traits, data): PointsBreakdown`.

- [ ] **Step 1: Criar `src/character/sheet-types.ts`**

```ts
import type { EncumbranceRow } from '../rules/encumbrance';
import type { AttrKey, Difficulty, SkillAttr } from '../rules/types';
import type { ProfileAxis, RaceDef, WeaponKind } from '../data/types';

export type IssueSeverity = 'erro' | 'aviso';

export interface Issue {
  code: string;
  message: string;
  severity: IssueSeverity;
}

export interface SheetTrait {
  id: string;
  name: string;
  cost: number;
  fromRace: boolean;
  custom: boolean;
}

export interface SheetSkill {
  id: string;
  name: string;
  attr: SkillAttr;
  diff: Difficulty;
  points: number;
  level: number;
  relative: string;
  profile: ProfileAxis | null;
  custom: boolean;
}

export interface SheetAttack {
  weaponId: string;
  name: string;
  kind: WeaponKind;
  skillId: string;
  skillName: string;
  /** NH da perícia, sem penalidades; null sem pontos na perícia. */
  baseLevel: number | null;
  stShortfall: number;
  /** NH efetivo, já com a falta de ST. */
  level: number | null;
  damage: string;
  damageType: string;
  damageCapped: boolean;
  parry: number | null;
  parryNote: string;
  twoHanded: boolean;
  stMin: number | null;
  stCap: number | null;
  range: string | null;
  reload: string | null;
  critMax: number | null;
}

export interface SheetDefenses {
  dodge: number;
  bestParry: number | null;
  block: number | null;
  blockNote: string;
  bonus: number;
}

export interface SheetDr {
  armor: number;
  shield: number;
  natural: number;
  /** Armadura + RD natural. A RD do escudo vale só na área coberta e fica separada. */
  total: number;
}

export interface PointsBreakdown {
  race: number;
  attributes: number;
  secondary: number;
  advantages: number;
  disadvantages: number;
  quirks: number;
  skills: number;
  total: number;
  budget: number;
  remaining: number;
  disadvantageLimit: number;
}

export interface SheetSecondary {
  HP: number;
  Will: number;
  Per: number;
  FP: number;
  basicSpeed: number;
  basicMove: number;
  dodge: number;
}

export interface Sheet {
  race: RaceDef;
  attributes: Record<AttrKey, number>;
  secondary: SheetSecondary;
  damage: { thrust: string; swing: string };
  encumbrance: EncumbranceRow[];
  dr: SheetDr;
  armorName: string;
  shieldName: string;
  advantages: SheetTrait[];
  disadvantages: SheetTrait[];
  quirks: string[];
  skills: SheetSkill[];
  attacks: SheetAttack[];
  defenses: SheetDefenses;
  points: PointsBreakdown;
  profile: Record<ProfileAxis, number>;
  issues: Issue[];
  canFinalize: boolean;
}
```

- [ ] **Step 2: Escrever os testes**

`src/character/derive-traits.test.ts`:

```ts
import { GAME_DATA, findById } from '../data';
import type { RaceId } from '../data/types';
import { deriveTraits } from './derive-traits';
import { createCharacter } from './factory';

const race = (id: RaceId) => findById(GAME_DATA.races, id)!;

describe('deriveTraits', () => {
  it('Anão recebe os traços raciais marcados como da raça', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    const r = deriveTraits(c, race('anao'), GAME_DATA);
    expect(r.advantages.map((t) => [t.id, t.fromRace])).toEqual([
      ['robustez-1', true],
      ['resistencia-veneno', true],
    ]);
    expect(r.disadvantages.map((t) => [t.id, t.fromRace])).toEqual([['teimosia', true]]);
    expect(r.naturalDr).toBe(1);
  });

  it('traço racial escolhido de novo não conta duas vezes', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    c.disadvantages = [{ id: 'teimosia' }];
    const r = deriveTraits(c, race('anao'), GAME_DATA);
    expect(r.disadvantages).toHaveLength(1);
    expect(r.issues.map((i) => i.code)).toEqual(['traco-racial-repetido']);
  });

  it('Reflexos em Combate dá +1 nas defesas', () => {
    const c = createCharacter();
    c.advantages = [{ id: 'reflexos-combate' }];
    expect(deriveTraits(c, race('humano'), GAME_DATA).defenseBonus).toBe(1);
  });

  it('corrige o sinal dos traços personalizados', () => {
    const c = createCharacter();
    c.customAdvantages = [{ id: 'a', name: 'Visão Aguçada', cost: -5 }];
    c.customDisadvantages = [{ id: 'b', name: 'Fobia de Aranhas', cost: 5 }];
    const r = deriveTraits(c, race('humano'), GAME_DATA);
    expect(r.advantages).toEqual([{ id: 'a', name: 'Visão Aguçada', cost: 5, fromRace: false, custom: true }]);
    expect(r.disadvantages).toEqual([{ id: 'b', name: 'Fobia de Aranhas', cost: -5, fromRace: false, custom: true }]);
  });

  it('id que não existe vira problema e é ignorado', () => {
    const c = createCharacter();
    c.advantages = [{ id: 'nao-existe' }];
    const r = deriveTraits(c, race('humano'), GAME_DATA);
    expect(r.advantages).toEqual([]);
    expect(r.issues[0]).toMatchObject({ code: 'ref-traco', severity: 'aviso' });
  });
});
```

`src/character/derive-skills.test.ts`:

```ts
import { GAME_DATA } from '../data';
import { deriveSkills } from './derive-skills';
import { createCharacter } from './factory';

const attrs = { ST: 10, DX: 13, IQ: 10, HT: 10, Will: 10, Per: 10 };

describe('deriveSkills', () => {
  it('Kael: Lâmina Larga com 4 pts e DX 13 = NH 14 (DX+1)', () => {
    const c = createCharacter();
    c.skills = [{ id: 'lamina-larga', points: 4 }];
    const r = deriveSkills(c, attrs, GAME_DATA);
    expect(r.skills[0]).toMatchObject({ id: 'lamina-larga', level: 14, relative: 'DX+1', profile: 'corpo', custom: false });
    expect(r.profile.corpo).toBe(4);
  });

  it('perícia personalizada usa o atributo escolhido', () => {
    const c = createCharacter();
    c.customSkills = [{ id: 'custom-1', name: 'Rastrear', attr: 'Per', diff: 'M' }];
    c.skills = [{ id: 'custom-1', points: 2 }];
    const r = deriveSkills(c, attrs, GAME_DATA);
    expect(r.skills[0]).toMatchObject({ name: 'Rastrear', level: 10, relative: 'Per', profile: null, custom: true });
  });

  it('ignora perícias com 0 pontos', () => {
    const c = createCharacter();
    c.skills = [{ id: 'faca', points: 0 }];
    expect(deriveSkills(c, attrs, GAME_DATA).skills).toEqual([]);
  });

  it('perícia que sumiu dos dados vira problema', () => {
    const c = createCharacter();
    c.skills = [{ id: 'pericia-que-sumiu', points: 2 }];
    const r = deriveSkills(c, attrs, GAME_DATA);
    expect(r.skills).toEqual([]);
    expect(r.issues[0].code).toBe('ref-pericia');
  });

  it('ordena por nome', () => {
    const c = createCharacter();
    c.skills = [
      { id: 'furtividade', points: 1 },
      { id: 'escudo', points: 1 },
    ];
    expect(deriveSkills(c, attrs, GAME_DATA).skills.map((s) => s.name)).toEqual(['Escudo', 'Furtividade']);
  });
});
```

`src/character/derive-points.test.ts`:

```ts
import { GAME_DATA, findById } from '../data';
import type { RaceId } from '../data/types';
import { derivePoints, raceCost } from './derive-points';
import { deriveTraits } from './derive-traits';
import { createCharacter } from './factory';
import type { Character } from './types';

const race = (id: RaceId) => findById(GAME_DATA.races, id)!;

function points(c: Character) {
  const r = race(c.raceId);
  return derivePoints(c, r, deriveTraits(c, r, GAME_DATA), GAME_DATA);
}

describe('raceCost', () => {
  it('Humano custa 0 e Anão custa 15', () => {
    expect(raceCost(race('humano'), GAME_DATA)).toBe(0);
    expect(raceCost(race('anao'), GAME_DATA)).toBe(15);
  });
});

describe('derivePoints', () => {
  it('Kael gasta 94 de 100', () => {
    const c = createCharacter();
    c.attributes = { ST: 12, DX: 13, IQ: 10, HT: 11 };
    c.skills = [{ id: 'lamina-larga', points: 4 }];
    expect(points(c)).toMatchObject({ race: 0, attributes: 90, skills: 4, total: 94, budget: 100, remaining: 6 });
  });

  it('XP aumenta o orçamento', () => {
    const c = createCharacter();
    c.xp = [{ id: 'x', date: '2026-10-14', points: 10, reason: 'sessão 1' }];
    expect(points(c).budget).toBe(110);
  });

  it('peculiaridades valem −1 cada', () => {
    const c = createCharacter();
    c.quirks = ['assobia', 'não come peixe'];
    expect(points(c)).toMatchObject({ quirks: -2, total: -2 });
  });

  it('desvantagens raciais ficam no custo da raça, fora do limite', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    c.disadvantages = [{ id: 'ganancia' }];
    expect(points(c)).toMatchObject({ race: 15, disadvantages: -15, total: 0 });
  });

  it('secundárias compradas', () => {
    const c = createCharacter();
    c.secondaryDeltas.HP = 2;
    c.secondaryDeltas.SpeedQuarters = 1;
    expect(points(c).secondary).toBe(9);
  });
});
```

- [ ] **Step 3: Rodar para ver falhar**

Run: `npx vitest run src/character/derive-traits.test.ts src/character/derive-skills.test.ts src/character/derive-points.test.ts`
Expected: FAIL — imports não resolvem.

- [ ] **Step 4: Criar `src/character/derive-traits.ts`**

```ts
import { findById, findTrait } from '../data';
import type { GameData, RaceDef, TraitDef } from '../data/types';
import type { Issue, SheetTrait } from './sheet-types';
import type { Character, TraitPick } from './types';

export interface TraitsResult {
  advantages: SheetTrait[];
  disadvantages: SheetTrait[];
  naturalDr: number;
  defenseBonus: number;
  issues: Issue[];
}

export function deriveTraits(c: Character, race: RaceDef, data: GameData): TraitsResult {
  const result: TraitsResult = { advantages: [], disadvantages: [], naturalDr: 0, defenseBonus: 0, issues: [] };
  const racial = new Set(race.traitIds);

  const add = (def: TraitDef, fromRace: boolean) => {
    const entry: SheetTrait = { id: def.id, name: def.name, cost: def.cost, fromRace, custom: false };
    (def.cost >= 0 ? result.advantages : result.disadvantages).push(entry);
    result.naturalDr += def.effects?.naturalDr ?? 0;
    result.defenseBonus += def.effects?.activeDefenseBonus ?? 0;
  };

  for (const id of race.traitIds) {
    const def = findTrait(data, id);
    if (def) add(def, true);
    else result.issues.push({ code: 'ref-traco', severity: 'aviso', message: `Traço racial "${id}" não existe nos dados.` });
  }

  const addPicks = (list: TraitDef[], picks: TraitPick[], label: string) => {
    for (const pick of picks) {
      if (racial.has(pick.id)) {
        const name = findTrait(data, pick.id)?.name ?? pick.id;
        result.issues.push({
          code: 'traco-racial-repetido',
          severity: 'aviso',
          message: `${name} já vem da raça e não foi contado de novo.`,
        });
        continue;
      }
      const def = findById(list, pick.id);
      if (def) add(def, false);
      else
        result.issues.push({
          code: 'ref-traco',
          severity: 'aviso',
          message: `${label} "${pick.id}" não existe mais nos dados e foi ignorada.`,
        });
    }
  };

  addPicks(data.advantages, c.advantages, 'Vantagem');
  addPicks(data.disadvantages, c.disadvantages, 'Desvantagem');

  for (const t of c.customAdvantages) {
    result.advantages.push({ id: t.id, name: t.name, cost: Math.abs(t.cost), fromRace: false, custom: true });
  }
  for (const t of c.customDisadvantages) {
    result.disadvantages.push({ id: t.id, name: t.name, cost: -Math.abs(t.cost), fromRace: false, custom: true });
  }
  return result;
}
```

- [ ] **Step 5: Criar `src/character/derive-skills.ts`**

```ts
import { findById } from '../data';
import type { GameData, ProfileAxis } from '../data/types';
import { formatRelative, skillRelativeLevel } from '../rules/skills';
import { SKILL_ATTR_LABEL, type SkillAttr } from '../rules/types';
import type { Issue, SheetSkill } from './sheet-types';
import type { Character } from './types';

export type SkillAttrValues = Record<SkillAttr, number>;

export interface SkillsResult {
  skills: SheetSkill[];
  profile: Record<ProfileAxis, number>;
  issues: Issue[];
}

export function emptyProfile(): Record<ProfileAxis, number> {
  return { corpo: 0, distancia: 0, defesa: 0, furtividade: 0, social: 0, conhecimento: 0 };
}

export function deriveSkills(c: Character, attrs: SkillAttrValues, data: GameData): SkillsResult {
  const result: SkillsResult = { skills: [], profile: emptyProfile(), issues: [] };
  for (const pick of c.skills) {
    if (pick.points <= 0) continue;
    const def = findById(data.skills, pick.id);
    const base = def ?? c.customSkills.find((s) => s.id === pick.id);
    if (!base) {
      result.issues.push({
        code: 'ref-pericia',
        severity: 'aviso',
        message: `Perícia "${pick.id}" não existe mais nos dados e foi ignorada.`,
      });
      continue;
    }
    const relative = skillRelativeLevel(pick.points, base.diff) ?? 0;
    result.skills.push({
      id: pick.id,
      name: base.name,
      attr: base.attr,
      diff: base.diff,
      points: pick.points,
      level: attrs[base.attr] + relative,
      relative: formatRelative(SKILL_ATTR_LABEL[base.attr], relative),
      profile: def ? def.profile : null,
      custom: !def,
    });
    if (def) result.profile[def.profile] += pick.points;
  }
  result.skills.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  return result;
}
```

- [ ] **Step 6: Criar `src/character/derive-points.ts`**

```ts
import { findTrait } from '../data';
import type { GameData, RaceDef } from '../data/types';
import { ATTR_COST_PER_LEVEL, attributeCost, secondaryCost, type SecondaryKey } from '../rules/costs';
import { ATTR_KEYS } from '../rules/types';
import type { PointsBreakdown, SheetTrait } from './sheet-types';
import type { Character } from './types';

export function raceCost(race: RaceDef, data: GameData): number {
  let total = 0;
  for (const k of ATTR_KEYS) total += (race.attrMods[k] ?? 0) * ATTR_COST_PER_LEVEL[k];
  for (const [key, value] of Object.entries(race.secondaryMods) as [SecondaryKey, number][]) {
    total += secondaryCost(key, value);
  }
  for (const id of race.traitIds) total += findTrait(data, id)?.cost ?? 0;
  return total;
}

export function derivePoints(
  c: Character,
  race: RaceDef,
  traits: { advantages: SheetTrait[]; disadvantages: SheetTrait[] },
  data: GameData,
): PointsBreakdown {
  const racePoints = raceCost(race, data);
  const attributes = ATTR_KEYS.reduce((sum, k) => sum + attributeCost(k, c.attributes[k]), 0);
  const secondary = (Object.keys(c.secondaryDeltas) as SecondaryKey[]).reduce(
    (sum, k) => sum + secondaryCost(k, c.secondaryDeltas[k]),
    0,
  );
  const advantages = traits.advantages.filter((t) => !t.fromRace).reduce((sum, t) => sum + t.cost, 0);
  const disadvantages = traits.disadvantages.filter((t) => !t.fromRace).reduce((sum, t) => sum + t.cost, 0);
  const quirks = -c.quirks.length;
  const skills = c.skills.reduce((sum, p) => sum + Math.max(0, p.points), 0);
  const total = racePoints + attributes + secondary + advantages + disadvantages + quirks + skills;
  const budget = c.budget.base + c.xp.reduce((sum, x) => sum + x.points, 0);
  return {
    race: racePoints,
    attributes,
    secondary,
    advantages,
    disadvantages,
    quirks,
    skills,
    total,
    budget,
    remaining: budget - total,
    disadvantageLimit: c.budget.disadvantageLimit,
  };
}
```

- [ ] **Step 7: Rodar para ver passar**

Run: `npx vitest run src/character && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 8: Commit**

```bash
git add src/character
git commit -m "feat: traços, perícias e pontos derivados do personagem" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Ficha derivada — combate e `deriveSheet`

**Files:**
- Create: `src/character/derive-combat.ts`, `src/character/derive.ts`, `src/character/__fixtures__/characters.ts`
- Test: `src/character/derive.test.ts`

**Interfaces:**
- Consumes: tudo da Task 10; `meleeDamage`, `meleeDamageCapped`, `bowDamage`, `formatDice`, `thrustDice`, `swingDice` (Task 5); `basicSpeed`, `basicMove`, `dodge`, `parryValue`, `blockValue` (Task 6); `stShortfall`, `criticalHitMax` (Task 6); `encumbranceTable` (Task 6).
- Produces: `deriveCombat(c, input: CombatInput, data): CombatResult`; `deriveSheet(c: Character, data?: GameData): Sheet`; fixtures `kael(): Character` e `draven(): Character`.

- [ ] **Step 1: Criar as fixtures**

`src/character/__fixtures__/characters.ts`:

```ts
import { createCharacter } from '../factory';
import type { Character } from '../types';

/** Kael, do guia Combate Lite: mercenário com Espada Larga e couro. */
export function kael(): Character {
  const c = createCharacter();
  c.identity.name = 'Kael';
  c.identity.concept = 'Mercenário';
  c.attributes = { ST: 12, DX: 13, IQ: 10, HT: 11 };
  c.skills = [{ id: 'lamina-larga', points: 4 }];
  c.equipment = { weaponIds: ['espada-larga'], armorId: 'couro', shieldId: 'nenhum', parryOverrides: {} };
  return c;
}

/** Draven, do guia Combate Lite: batedor de bolso com Faca, sem armadura. */
export function draven(): Character {
  const c = createCharacter();
  c.identity.name = 'Draven';
  c.identity.concept = 'Batedor de bolso';
  c.attributes = { ST: 10, DX: 15, IQ: 11, HT: 10 };
  c.skills = [{ id: 'faca', points: 2 }];
  c.equipment = { weaponIds: ['faca'], armorId: 'nenhuma', shieldId: 'nenhum', parryOverrides: {} };
  return c;
}
```

- [ ] **Step 2: Escrever os testes**

`src/character/derive.test.ts`:

```ts
import { draven, kael } from './__fixtures__/characters';
import { deriveSheet } from './derive';
import { createCharacter } from './factory';

describe('Kael (Combate Lite)', () => {
  const sheet = deriveSheet(kael());

  it('ataca com Espada Larga: NH 14, 1d+3 corte, Aparar 10', () => {
    expect(sheet.attacks).toHaveLength(1);
    expect(sheet.attacks[0]).toMatchObject({
      weaponId: 'espada-larga',
      level: 14,
      damage: '1d+3',
      damageType: 'corte',
      parry: 10,
      parryNote: '3 + 14÷2 + 0',
      critMax: 4,
    });
  });

  it('secundárias, Vel. 6,00 e Esquiva 9', () => {
    expect(sheet.secondary).toEqual({ HP: 12, Will: 10, Per: 10, FP: 11, basicSpeed: 6, basicMove: 6, dodge: 9 });
    expect(sheet.defenses.bestParry).toBe(10);
  });

  it('couro dá RD 2', () => {
    expect(sheet.dr).toEqual({ armor: 2, shield: 0, natural: 0, total: 2 });
    expect(sheet.armorName).toBe('Couro');
  });

  it('dano básico GdP 1d-1 e GeB 1d+2', () => {
    expect(sheet.damage).toEqual({ thrust: '1d-1', swing: '1d+2' });
  });

  it('cabe nos 100 pontos e pode finalizar', () => {
    expect(sheet.points.total).toBe(94);
    expect(sheet.canFinalize).toBe(true);
  });
});

describe('Draven (Combate Lite)', () => {
  const sheet = deriveSheet(draven());

  it('ataca com Faca: NH 16, 1d-3, Aparar 10, fulminante até 6', () => {
    expect(sheet.attacks[0]).toMatchObject({ level: 16, damage: '1d-3', parry: 10, critMax: 6 });
  });

  it('Vel. 6,25 e Esquiva 9', () => {
    expect(sheet.secondary.basicSpeed).toBe(6.25);
    expect(sheet.secondary.dodge).toBe(9);
  });

  it('passa do orçamento e não pode finalizar', () => {
    expect(sheet.points.total).toBe(122);
    expect(sheet.issues.map((i) => i.code)).toContain('orcamento');
    expect(sheet.canFinalize).toBe(false);
  });
});

describe('Anão', () => {
  it('aplica HT +1, Deslocamento −1, RD natural 1 e custo 15', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    const sheet = deriveSheet(c);
    expect(sheet.attributes.HT).toBe(11);
    expect(sheet.secondary.basicMove).toBe(4);
    expect(sheet.secondary.dodge).toBe(8);
    expect(sheet.dr).toMatchObject({ natural: 1, total: 1 });
    expect(sheet.points.race).toBe(15);
  });
});

describe('regras de combate', () => {
  it('ST abaixo do mínimo reduz o NH', () => {
    const c = kael();
    c.attributes.ST = 10;
    c.skills = [{ id: 'duas-maos', points: 4 }];
    c.equipment.weaponIds = ['montante'];
    expect(deriveSheet(c).attacks[0]).toMatchObject({ baseLevel: 14, stShortfall: 2, level: 12 });
  });

  it('Reflexos em Combate soma +1 em Esquiva e Aparar', () => {
    const c = kael();
    c.advantages = [{ id: 'reflexos-combate' }];
    const sheet = deriveSheet(c);
    expect(sheet.secondary.dodge).toBe(10);
    expect(sheet.defenses.bestParry).toBe(11);
  });

  it('escudo com perícia dá Bloqueio e RD de escudo separada', () => {
    const c = kael();
    c.equipment.shieldId = 'escudo-medio';
    c.skills.push({ id: 'escudo', points: 1 });
    const sheet = deriveSheet(c);
    expect(sheet.defenses.block).toBe(10);
    expect(sheet.dr).toEqual({ armor: 2, shield: 2, natural: 0, total: 2 });
  });

  it('escudo sem perícia não bloqueia', () => {
    const c = kael();
    c.equipment.shieldId = 'escudo-medio';
    const sheet = deriveSheet(c);
    expect(sheet.defenses.block).toBeNull();
    expect(sheet.defenses.blockNote).toBe('sem pontos em Escudo');
  });

  it('arma sem perícia não tem NH nem Aparar', () => {
    const c = createCharacter();
    c.equipment.weaponIds = ['espada-larga'];
    expect(deriveSheet(c).attacks[0]).toMatchObject({ level: null, parry: null, parryNote: 'sem pontos na perícia', critMax: null });
  });

  it('Mangual não apara', () => {
    const c = createCharacter();
    c.equipment.weaponIds = ['mangual'];
    c.skills = [{ id: 'mangual', points: 4 }];
    expect(deriveSheet(c).attacks[0]).toMatchObject({ parry: null, parryNote: 'não apara' });
  });

  it('ajuste manual de Aparar substitui o da arma', () => {
    const c = kael();
    c.equipment.parryOverrides = { 'espada-larga': 1 };
    expect(deriveSheet(c).attacks[0].parry).toBe(11);
  });

  it('arco com ST acima do teto não ganha dano', () => {
    const c = createCharacter();
    c.attributes.ST = 12;
    c.equipment.weaponIds = ['arco-curto'];
    c.skills = [{ id: 'arco', points: 2 }];
    expect(deriveSheet(c).attacks[0]).toMatchObject({ damage: '1d-3', damageCapped: true, parry: null, stCap: 9 });
  });

  it('besta usa dano fixo, recarga e penalidade de ST', () => {
    const c = createCharacter();
    c.attributes.ST = 8;
    c.equipment.weaponIds = ['besta-pesada'];
    c.skills = [{ id: 'besta', points: 1 }];
    expect(deriveSheet(c).attacks[0]).toMatchObject({
      damage: '2d+1',
      stShortfall: 1,
      level: 9,
      reload: '2 turnos (manivela)',
      range: '200/250',
    });
  });
});

describe('robustez', () => {
  it('referências quebradas não derrubam a ficha', () => {
    const c = kael();
    c.equipment.weaponIds = ['espada-larga', 'arma-que-sumiu'];
    c.equipment.armorId = 'armadura-que-sumiu';
    c.equipment.shieldId = 'escudo-que-sumiu';
    c.skills.push({ id: 'pericia-que-sumiu', points: 2 });
    const sheet = deriveSheet(c);
    expect(sheet.attacks).toHaveLength(1);
    expect(sheet.dr.armor).toBe(0);
    expect(sheet.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining(['ref-arma', 'ref-armadura', 'ref-escudo', 'ref-pericia']),
    );
  });

  it('atributos no mínimo ainda geram ficha válida', () => {
    const c = createCharacter();
    c.attributes = { ST: 1, DX: 1, IQ: 1, HT: 1 };
    c.equipment.weaponIds = ['faca'];
    c.skills = [{ id: 'faca', points: 1 }];
    const sheet = deriveSheet(c);
    expect(sheet.damage.thrust).toBe('1d-6');
    expect(sheet.attacks[0].damage).toBe('1d-7');
    expect(sheet.attacks[0].level).toBe(-3);
    expect(sheet.secondary.basicMove).toBe(0);
    expect(sheet.secondary.dodge).toBe(3);
  });

  it('mais de 5 peculiaridades impede finalizar', () => {
    const c = kael();
    c.quirks = ['a', 'b', 'c', 'd', 'e', 'f'];
    const sheet = deriveSheet(c);
    expect(sheet.issues.map((i) => i.code)).toContain('peculiaridades');
    expect(sheet.canFinalize).toBe(false);
  });
});
```

- [ ] **Step 3: Rodar para ver falhar**

Run: `npx vitest run src/character/derive.test.ts`
Expected: FAIL — `Failed to resolve import "./derive"`.

- [ ] **Step 4: Criar `src/character/derive-combat.ts`**

```ts
import { findById } from '../data';
import type { ArmorDef, GameData, ShieldDef, WeaponDef } from '../data/types';
import { criticalHitMax, stShortfall } from '../rules/combat';
import { bowDamage, formatDice, meleeDamage, meleeDamageCapped } from '../rules/damage';
import { blockValue, dodge, parryValue } from '../rules/defense';
import type { Issue, SheetAttack, SheetDefenses, SheetDr, SheetSkill } from './sheet-types';
import type { Character } from './types';

export interface CombatInput {
  st: number;
  skills: SheetSkill[];
  speed: number;
  defenseBonus: number;
  naturalDr: number;
}

export interface CombatResult {
  attacks: SheetAttack[];
  defenses: SheetDefenses;
  dr: SheetDr;
  armorName: string;
  shieldName: string;
  issues: Issue[];
}

const NO_ARMOR: ArmorDef = { id: 'nenhuma', name: 'Nenhuma', dr: 0, source: 'gerador' };
const NO_SHIELD: ShieldDef = { id: 'nenhum', name: 'Nenhum', blockMod: null, dr: 0, source: 'gerador' };

function signed(n: number): string {
  return `${n >= 0 ? '+' : '−'} ${Math.abs(n)}`;
}

function buildAttack(c: Character, w: WeaponDef, input: CombatInput, data: GameData): SheetAttack {
  const skill = input.skills.find((s) => s.id === w.skillId) ?? null;
  const baseLevel = skill ? skill.level : null;
  const common = {
    weaponId: w.id,
    name: w.name,
    kind: w.kind,
    skillId: w.skillId,
    skillName: skill?.name ?? findById(data.skills, w.skillId)?.name ?? w.skillId,
    baseLevel,
    damageType: w.damageType,
    twoHanded: w.twoHanded,
  };

  if (w.kind === 'melee') {
    const shortfall = stShortfall(input.st, w.stMin);
    const level = baseLevel === null ? null : baseLevel - shortfall;
    const override: number | null | undefined = c.equipment.parryOverrides[w.id];
    const parryMod = override !== undefined ? override : w.parry;
    let parry: number | null = null;
    let parryNote: string;
    if (parryMod === null) parryNote = 'não apara';
    else if (level === null) parryNote = 'sem pontos na perícia';
    else {
      parry = parryValue(level, parryMod) + input.defenseBonus;
      parryNote = `3 + ${level}÷2 ${signed(parryMod)}${input.defenseBonus ? ` ${signed(input.defenseBonus)}` : ''}`;
    }
    return {
      ...common,
      stShortfall: shortfall,
      level,
      damage: formatDice(meleeDamage(w, input.st)),
      damageCapped: meleeDamageCapped(w, input.st),
      parry,
      parryNote,
      stMin: w.stMin,
      stCap: 3 * w.stMin,
      range: null,
      reload: null,
      critMax: level === null ? null : criticalHitMax(level),
    };
  }

  if (w.kind === 'bow') {
    return {
      ...common,
      stShortfall: 0,
      level: baseLevel,
      damage: formatDice(bowDamage(w, input.st)),
      damageCapped: input.st > w.stCap,
      parry: null,
      parryNote: 'não apara (à distância)',
      stMin: null,
      stCap: w.stCap,
      range: null,
      reload: null,
      critMax: baseLevel === null ? null : criticalHitMax(baseLevel),
    };
  }

  const shortfall = stShortfall(input.st, w.stMin);
  const level = baseLevel === null ? null : baseLevel - shortfall;
  return {
    ...common,
    stShortfall: shortfall,
    level,
    damage: w.damage,
    damageCapped: false,
    parry: null,
    parryNote: 'não apara (à distância)',
    stMin: w.stMin,
    stCap: null,
    range: w.range,
    reload: w.reload,
    critMax: level === null ? null : criticalHitMax(level),
  };
}

export function deriveCombat(c: Character, input: CombatInput, data: GameData): CombatResult {
  const issues: Issue[] = [];
  const attacks: SheetAttack[] = [];
  for (const weaponId of c.equipment.weaponIds) {
    const weapon = findById(data.weapons, weaponId);
    if (!weapon) {
      issues.push({ code: 'ref-arma', severity: 'aviso', message: `Arma "${weaponId}" não existe mais nos dados e foi ignorada.` });
      continue;
    }
    attacks.push(buildAttack(c, weapon, input, data));
  }

  let armor = findById(data.armors, c.equipment.armorId);
  if (!armor) {
    issues.push({ code: 'ref-armadura', severity: 'aviso', message: `Armadura "${c.equipment.armorId}" não existe mais; contando como nenhuma.` });
    armor = findById(data.armors, 'nenhuma') ?? NO_ARMOR;
  }
  let shield = findById(data.shields, c.equipment.shieldId);
  if (!shield) {
    issues.push({ code: 'ref-escudo', severity: 'aviso', message: `Escudo "${c.equipment.shieldId}" não existe mais; contando como nenhum.` });
    shield = findById(data.shields, 'nenhum') ?? NO_SHIELD;
  }

  let block: number | null = null;
  let blockNote = 'sem escudo';
  if (shield.blockMod !== null) {
    const shieldSkill = input.skills.find((s) => s.id === 'escudo');
    if (!shieldSkill) blockNote = 'sem pontos em Escudo';
    else {
      block = blockValue(shieldSkill.level, shield.blockMod) + input.defenseBonus;
      blockNote = `3 + ${shieldSkill.level}÷2 ${signed(shield.blockMod)}${input.defenseBonus ? ` ${signed(input.defenseBonus)}` : ''}`;
    }
  }

  const parries = attacks.map((a) => a.parry).filter((p): p is number => p !== null);
  return {
    attacks,
    defenses: {
      dodge: dodge(input.speed) + input.defenseBonus,
      bestParry: parries.length > 0 ? Math.max(...parries) : null,
      block,
      blockNote,
      bonus: input.defenseBonus,
    },
    dr: {
      armor: armor.dr,
      shield: shield.blockMod !== null ? shield.dr : 0,
      natural: input.naturalDr,
      total: armor.dr + input.naturalDr,
    },
    armorName: armor.name,
    shieldName: shield.name,
    issues,
  };
}
```

- [ ] **Step 5: Criar `src/character/derive.ts`**

```ts
import { GAME_DATA, findById } from '../data';
import type { GameData } from '../data/types';
import type { SecondaryKey } from '../rules/costs';
import { formatDice, swingDice, thrustDice } from '../rules/damage';
import { basicMove, basicSpeed } from '../rules/defense';
import { encumbranceTable } from '../rules/encumbrance';
import { ATTR_KEYS, type AttrKey } from '../rules/types';
import { deriveCombat } from './derive-combat';
import { derivePoints } from './derive-points';
import { deriveSkills } from './derive-skills';
import { deriveTraits } from './derive-traits';
import type { Issue, Sheet } from './sheet-types';
import type { Character } from './types';

/** Calcula a ficha inteira a partir das escolhas. Nunca lança exceção por dado ausente. */
export function deriveSheet(c: Character, data: GameData = GAME_DATA): Sheet {
  const issues: Issue[] = [];
  const race = findById(data.races, c.raceId) ?? data.races[0];
  if (race.id !== c.raceId) {
    issues.push({ code: 'ref-raca', severity: 'aviso', message: `Raça "${c.raceId}" não existe; usando ${race.name}.` });
  }

  const attributes = {} as Record<AttrKey, number>;
  for (const k of ATTR_KEYS) attributes[k] = c.attributes[k] + (race.attrMods[k] ?? 0);
  const delta = (k: SecondaryKey) => c.secondaryDeltas[k] + (race.secondaryMods[k] ?? 0);

  const speed = basicSpeed(attributes.DX, attributes.HT, delta('SpeedQuarters'));
  const move = basicMove(speed, delta('Move'));
  const HP = attributes.ST + delta('HP');
  const Will = attributes.IQ + delta('Will');
  const Per = attributes.IQ + delta('Per');
  const FP = attributes.HT + delta('FP');

  const traits = deriveTraits(c, race, data);
  const skills = deriveSkills(c, { ...attributes, Will, Per }, data);
  const combat = deriveCombat(
    c,
    { st: attributes.ST, skills: skills.skills, speed, defenseBonus: traits.defenseBonus, naturalDr: traits.naturalDr },
    data,
  );
  const points = derivePoints(c, race, traits, data);

  issues.push(...traits.issues, ...skills.issues, ...combat.issues);
  if (points.remaining < 0) {
    issues.push({ code: 'orcamento', severity: 'erro', message: `Você gastou ${-points.remaining} pontos além do orçamento.` });
  }
  if (points.disadvantages < points.disadvantageLimit) {
    issues.push({
      code: 'limite-desvantagens',
      severity: 'erro',
      message: `As desvantagens somam ${points.disadvantages}; o limite é ${points.disadvantageLimit}.`,
    });
  }
  if (c.quirks.length > 5) {
    issues.push({ code: 'peculiaridades', severity: 'erro', message: `São ${c.quirks.length} peculiaridades; o máximo é 5.` });
  }

  return {
    race,
    attributes,
    secondary: { HP, Will, Per, FP, basicSpeed: speed, basicMove: move, dodge: combat.defenses.dodge },
    damage: { thrust: formatDice(thrustDice(attributes.ST)), swing: formatDice(swingDice(attributes.ST)) },
    encumbrance: encumbranceTable(attributes.ST, move, combat.defenses.dodge),
    dr: combat.dr,
    armorName: combat.armorName,
    shieldName: combat.shieldName,
    advantages: traits.advantages,
    disadvantages: traits.disadvantages,
    quirks: [...c.quirks],
    skills: skills.skills,
    attacks: combat.attacks,
    defenses: combat.defenses,
    points,
    profile: skills.profile,
    issues,
    canFinalize: !issues.some((i) => i.severity === 'erro'),
  };
}
```

- [ ] **Step 6: Rodar para ver passar**

Run: `npx vitest run src/character && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 7: Commit**

```bash
git add src/character
git commit -m "feat: deriveSheet com ataques, defesas, RD e validação (Kael e Draven conferidos)" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 12: Assistente — núcleo e alertas

**Files:**
- Create: `src/advisor/types.ts`, `src/advisor/index.ts`, `src/advisor/test-helpers.ts`, `src/advisor/rules/index.ts`, `src/advisor/rules/over-budget.ts`, `src/advisor/rules/disadvantage-limit.ts`, `src/advisor/rules/sheet-issues.ts`, `src/advisor/rules/st-below-weapon.ts`, `src/advisor/rules/weapon-without-skill.ts`, `src/advisor/rules/shield-without-skill.ts`, `src/advisor/rules/two-handed-with-shield.ts`
- Test: `src/advisor/alerts.test.ts`

**Interfaces:**
- Consumes: `Character` (Task 9), `StepId` (Task 9), `Sheet` e `deriveSheet` (Task 11), `GAME_DATA`, `findById` (Task 8), fixtures `kael`, `draven` (Task 11).
- Produces: `type TipKind = 'alerta' | 'sugestao' | 'contexto'`, `interface Tip { id; kind; text; action?: { label: string; step: StepId } }`, `interface AdvisorContext { character; sheet; step; data }`, `interface AdvisorRule { id; steps: readonly StepId[] | 'todas'; evaluate(ctx): Tip[] }`, `ALL_RULES: AdvisorRule[]`, `getTips(ctx, rules?, max?): Tip[]`, helpers de teste `contextFor(character, step)` e `tipIds(rule, character, step)`.

- [ ] **Step 1: Criar os tipos e o helper de teste**

`src/advisor/types.ts`:

```ts
import type { Sheet } from '../character/sheet-types';
import type { StepId } from '../character/steps';
import type { Character } from '../character/types';
import type { GameData } from '../data/types';

export type TipKind = 'alerta' | 'sugestao' | 'contexto';

export interface Tip {
  id: string;
  kind: TipKind;
  text: string;
  action?: { label: string; step: StepId };
}

export interface AdvisorContext {
  character: Character;
  sheet: Sheet;
  step: StepId;
  data: GameData;
}

export interface AdvisorRule {
  id: string;
  steps: readonly StepId[] | 'todas';
  evaluate(ctx: AdvisorContext): Tip[];
}
```

`src/advisor/test-helpers.ts`:

```ts
import { deriveSheet } from '../character/derive';
import type { StepId } from '../character/steps';
import type { Character } from '../character/types';
import { GAME_DATA } from '../data';
import type { AdvisorContext, AdvisorRule } from './types';

export function contextFor(character: Character, step: StepId): AdvisorContext {
  return { character, sheet: deriveSheet(character), step, data: GAME_DATA };
}

export function tipIds(rule: AdvisorRule, character: Character, step: StepId): string[] {
  return rule.evaluate(contextFor(character, step)).map((t) => t.id);
}
```

- [ ] **Step 2: Escrever os testes**

`src/advisor/alerts.test.ts`:

```ts
import { draven, kael } from '../character/__fixtures__/characters';
import { createCharacter } from '../character/factory';
import { getTips } from './index';
import { disadvantageLimit } from './rules/disadvantage-limit';
import { overBudget } from './rules/over-budget';
import { sheetIssues } from './rules/sheet-issues';
import { shieldWithoutSkill } from './rules/shield-without-skill';
import { stBelowWeapon } from './rules/st-below-weapon';
import { twoHandedWithShield } from './rules/two-handed-with-shield';
import { weaponWithoutSkill } from './rules/weapon-without-skill';
import { contextFor, tipIds } from './test-helpers';

describe('overBudget', () => {
  it('dispara quando passa do orçamento', () => {
    expect(tipIds(overBudget, draven(), 'atributos')).toEqual(['orcamento-estourado']);
  });
  it('fica quieto dentro do orçamento', () => {
    expect(tipIds(overBudget, kael(), 'atributos')).toEqual([]);
  });
});

describe('disadvantageLimit', () => {
  it('dispara abaixo de −40', () => {
    const c = createCharacter();
    c.disadvantages = ['ganancia', 'mau-humor', 'sede-sangue', 'covardia'].map((id) => ({ id }));
    expect(tipIds(disadvantageLimit, c, 'desvantagens')).toEqual(['limite-desvantagens']);
  });
  it('peculiaridades não contam no limite', () => {
    const c = createCharacter();
    c.disadvantages = ['ganancia', 'mau-humor', 'sede-sangue'].map((id) => ({ id }));
    c.quirks = ['a', 'b', 'c', 'd', 'e'];
    expect(tipIds(disadvantageLimit, c, 'desvantagens')).toEqual([]);
  });
});

describe('sheetIssues', () => {
  it('mostra referência quebrada', () => {
    const c = kael();
    c.equipment.weaponIds.push('arma-que-sumiu');
    const tips = sheetIssues.evaluate(contextFor(c, 'equipamento'));
    expect(tips).toHaveLength(1);
    expect(tips[0].text).toContain('arma-que-sumiu');
  });
  it('não repete o alerta de orçamento', () => {
    expect(tipIds(sheetIssues, draven(), 'revisao')).toEqual([]);
  });
});

describe('stBelowWeapon', () => {
  it('avisa a penalidade de ST', () => {
    const c = kael();
    c.attributes.ST = 10;
    c.equipment.weaponIds = ['montante'];
    expect(tipIds(stBelowWeapon, c, 'equipamento')).toEqual(['st-baixa-montante']);
  });
});

describe('weaponWithoutSkill', () => {
  it('avisa arma sem perícia', () => {
    const c = createCharacter();
    c.equipment.weaponIds = ['espada-larga'];
    expect(tipIds(weaponWithoutSkill, c, 'equipamento')).toEqual(['sem-pericia-espada-larga']);
  });
  it('fica quieto com a perícia', () => {
    expect(tipIds(weaponWithoutSkill, kael(), 'equipamento')).toEqual([]);
  });
});

describe('shieldWithoutSkill', () => {
  it('avisa escudo sem perícia e some com 1 ponto em Escudo', () => {
    const c = kael();
    c.equipment.shieldId = 'escudo-medio';
    expect(tipIds(shieldWithoutSkill, c, 'equipamento')).toEqual(['escudo-sem-pericia']);
    c.skills.push({ id: 'escudo', points: 1 });
    expect(tipIds(shieldWithoutSkill, c, 'equipamento')).toEqual([]);
  });
});

describe('twoHandedWithShield', () => {
  it('avisa arma de duas mãos com escudo', () => {
    const c = createCharacter();
    c.equipment.weaponIds = ['espada-longa'];
    c.equipment.shieldId = 'escudo-medio';
    expect(tipIds(twoHandedWithShield, c, 'equipamento')).toEqual(['duas-maos-escudo-espada-longa']);
  });
});

describe('getTips', () => {
  it('alertas primeiro e no máximo 3', () => {
    const c = draven();
    c.equipment.weaponIds.push('espada-larga', 'montante');
    c.equipment.shieldId = 'escudo-medio';
    const tips = getTips(contextFor(c, 'equipamento'));
    expect(tips).toHaveLength(3);
    expect(tips[0].id).toBe('orcamento-estourado');
    expect(tips.every((t) => t.kind === 'alerta')).toBe(true);
  });

  it('respeita as etapas de cada regra', () => {
    const c = createCharacter();
    c.equipment.weaponIds = ['espada-larga'];
    expect(getTips(contextFor(c, 'identidade')).map((t) => t.id)).not.toContain('sem-pericia-espada-larga');
    expect(getTips(contextFor(c, 'pericias')).map((t) => t.id)).toContain('sem-pericia-espada-larga');
  });
});
```

- [ ] **Step 3: Rodar para ver falhar**

Run: `npx vitest run src/advisor`
Expected: FAIL — `Failed to resolve import "./index"`.

- [ ] **Step 4: Criar as regras de alerta**

`src/advisor/rules/over-budget.ts`:

```ts
import type { AdvisorRule } from '../types';

export const overBudget: AdvisorRule = {
  id: 'orcamento-estourado',
  steps: 'todas',
  evaluate: ({ sheet }) =>
    sheet.points.remaining >= 0
      ? []
      : [
          {
            id: 'orcamento-estourado',
            kind: 'alerta',
            text: `Você passou ${-sheet.points.remaining} pontos do orçamento de ${sheet.points.budget}. Tire pontos de algum lugar ou pegue uma desvantagem.`,
          },
        ],
};
```

`src/advisor/rules/disadvantage-limit.ts`:

```ts
import type { AdvisorRule } from '../types';

export const disadvantageLimit: AdvisorRule = {
  id: 'limite-desvantagens',
  steps: ['desvantagens', 'revisao'],
  evaluate: ({ sheet }) =>
    sheet.points.disadvantages >= sheet.points.disadvantageLimit
      ? []
      : [
          {
            id: 'limite-desvantagens',
            kind: 'alerta',
            text: `Suas desvantagens somam ${sheet.points.disadvantages}; o limite da mesa é ${sheet.points.disadvantageLimit}. Remova alguma antes de finalizar.`,
            action: { label: 'Ver desvantagens', step: 'desvantagens' },
          },
        ],
};
```

`src/advisor/rules/sheet-issues.ts`:

```ts
import type { AdvisorRule } from '../types';

/** Códigos que já têm regra própria com texto melhor. */
const HANDLED = new Set(['orcamento', 'limite-desvantagens']);

export const sheetIssues: AdvisorRule = {
  id: 'problemas-da-ficha',
  steps: 'todas',
  evaluate: ({ sheet }) =>
    sheet.issues
      .filter((issue) => !HANDLED.has(issue.code))
      .map((issue, index) => ({ id: `problema-${issue.code}-${index}`, kind: 'alerta' as const, text: issue.message })),
};
```

`src/advisor/rules/st-below-weapon.ts`:

```ts
import type { AdvisorRule } from '../types';

export const stBelowWeapon: AdvisorRule = {
  id: 'st-baixa',
  steps: ['atributos', 'equipamento', 'revisao'],
  evaluate: ({ sheet }) =>
    sheet.attacks
      .filter((a) => a.stShortfall > 0)
      .map((a) => ({
        id: `st-baixa-${a.weaponId}`,
        kind: 'alerta' as const,
        text: `Sua ST está ${a.stShortfall} abaixo do mínimo de ${a.name} (ST ${a.stMin}): −${a.stShortfall} no NH com ela. Suba ST ou escolha uma arma mais leve.`,
      })),
};
```

`src/advisor/rules/weapon-without-skill.ts`:

```ts
import type { AdvisorRule } from '../types';

export const weaponWithoutSkill: AdvisorRule = {
  id: 'sem-pericia',
  steps: ['pericias', 'equipamento', 'revisao'],
  evaluate: ({ sheet }) =>
    sheet.attacks
      .filter((a) => a.baseLevel === null)
      .map((a) => ({
        id: `sem-pericia-${a.weaponId}`,
        kind: 'alerta' as const,
        text: `Você equipou ${a.name}, mas não tem pontos em ${a.skillName}. Sem a perícia você erra muito e não consegue aparar.`,
        action: { label: 'Ir para Perícias', step: 'pericias' as const },
      })),
};
```

`src/advisor/rules/shield-without-skill.ts`:

```ts
import { findById } from '../../data';
import type { AdvisorRule } from '../types';

export const shieldWithoutSkill: AdvisorRule = {
  id: 'escudo-sem-pericia',
  steps: ['pericias', 'equipamento', 'revisao'],
  evaluate: ({ character, sheet, data }) => {
    const shield = findById(data.shields, character.equipment.shieldId);
    if (!shield || shield.blockMod === null) return [];
    if (sheet.skills.some((s) => s.id === 'escudo')) return [];
    return [
      {
        id: 'escudo-sem-pericia',
        kind: 'alerta',
        text: `Você tem ${shield.name}, mas nenhum ponto em Escudo: sem a perícia o escudo não bloqueia.`,
        action: { label: 'Ir para Perícias', step: 'pericias' },
      },
    ];
  },
};
```

`src/advisor/rules/two-handed-with-shield.ts`:

```ts
import { findById } from '../../data';
import type { AdvisorRule } from '../types';

export const twoHandedWithShield: AdvisorRule = {
  id: 'duas-maos-escudo',
  steps: ['equipamento', 'revisao'],
  evaluate: ({ character, sheet, data }) => {
    const shield = findById(data.shields, character.equipment.shieldId);
    if (!shield || shield.blockMod === null) return [];
    return sheet.attacks
      .filter((a) => a.twoHanded)
      .map((a) => ({
        id: `duas-maos-escudo-${a.weaponId}`,
        kind: 'alerta' as const,
        text: `${a.name} usa as duas mãos: não dá para usar junto com ${shield.name}.`,
      }));
  },
};
```

`src/advisor/rules/index.ts`:

```ts
import type { AdvisorRule } from '../types';
import { disadvantageLimit } from './disadvantage-limit';
import { overBudget } from './over-budget';
import { sheetIssues } from './sheet-issues';
import { shieldWithoutSkill } from './shield-without-skill';
import { stBelowWeapon } from './st-below-weapon';
import { twoHandedWithShield } from './two-handed-with-shield';
import { weaponWithoutSkill } from './weapon-without-skill';

export const ALL_RULES: AdvisorRule[] = [
  overBudget,
  disadvantageLimit,
  sheetIssues,
  stBelowWeapon,
  weaponWithoutSkill,
  shieldWithoutSkill,
  twoHandedWithShield,
];
```

`src/advisor/index.ts`:

```ts
import { ALL_RULES } from './rules';
import type { AdvisorContext, AdvisorRule, Tip, TipKind } from './types';

const KIND_ORDER: Record<TipKind, number> = { alerta: 0, sugestao: 1, contexto: 2 };

/** Dicas da etapa atual: alertas primeiro, depois sugestões e contexto. */
export function getTips(ctx: AdvisorContext, rules: readonly AdvisorRule[] = ALL_RULES, max = 3): Tip[] {
  const tips = rules
    .filter((rule) => rule.steps === 'todas' || rule.steps.includes(ctx.step))
    .flatMap((rule) => rule.evaluate(ctx));
  return tips.sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]).slice(0, max);
}
```

- [ ] **Step 5: Rodar para ver passar**

Run: `npx vitest run src/advisor && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 6: Commit**

```bash
git add src/advisor
git commit -m "feat: assistente com alertas de orçamento, ST, perícia e escudo" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 13: Assistente — sugestões e contexto

**Files:**
- Create: `src/advisor/rules/weapon-damage-cap.ts`, `src/advisor/rules/buy-attribute.ts`, `src/advisor/rules/weak-defense.ts`, `src/advisor/rules/speed-vs-attributes.ts`, `src/advisor/rules/extreme-attribute.ts`, `src/advisor/rules/points-left.ts`, `src/advisor/rules/race-context.ts`, `src/advisor/rules/profile-detected.ts`, `src/advisor/rules/low-ht.ts`
- Modify: `src/advisor/rules/index.ts`
- Test: `src/advisor/suggestions.test.ts`

**Interfaces:**
- Consumes: tudo da Task 12; `costToRaiseSkill` (Task 4); `successChance`, `formatPercent` (Task 4); `ATTR_COST_PER_LEVEL` (Task 4); `PROFILE_AXES`, `PROFILE_LABEL` (Task 7).
- Produces: regras `weaponDamageCap`, `buyDx`, `buyIq`, `weakDefense`, `speedVsAttributes`, `extremeAttribute`, `pointsLeft`, `raceContext`, `profileDetected`, `lowHt`, todas incluídas em `ALL_RULES`.

- [ ] **Step 1: Escrever os testes**

`src/advisor/suggestions.test.ts`:

```ts
import { kael } from '../character/__fixtures__/characters';
import { createCharacter } from '../character/factory';
import { buyDx, buyIq } from './rules/buy-attribute';
import { extremeAttribute } from './rules/extreme-attribute';
import { lowHt } from './rules/low-ht';
import { pointsLeft } from './rules/points-left';
import { profileDetected } from './rules/profile-detected';
import { raceContext } from './rules/race-context';
import { speedVsAttributes } from './rules/speed-vs-attributes';
import { weakDefense } from './rules/weak-defense';
import { weaponDamageCap } from './rules/weapon-damage-cap';
import { contextFor, tipIds } from './test-helpers';

const withSkills = (ids: string[], points: number) => {
  const c = createCharacter();
  c.skills = ids.map((id) => ({ id, points }));
  return c;
};

describe('weaponDamageCap', () => {
  it('avisa quando a ST passa do teto da faca', () => {
    const c = createCharacter();
    c.attributes.ST = 16;
    c.equipment.weaponIds = ['faca'];
    expect(tipIds(weaponDamageCap, c, 'atributos')).toEqual(['teto-dano-faca']);
  });
  it('avisa o teto do arco só acima dele', () => {
    const c = createCharacter();
    c.equipment.weaponIds = ['arco-curto'];
    c.attributes.ST = 9;
    expect(tipIds(weaponDamageCap, c, 'equipamento')).toEqual([]);
    c.attributes.ST = 10;
    expect(tipIds(weaponDamageCap, c, 'equipamento')).toEqual(['teto-dano-arco-curto']);
  });
});

describe('buyDx e buyIq', () => {
  it('sugere DX quando subir as perícias custa mais que 20', () => {
    const c = withSkills(['faca', 'espada-curta', 'furtividade', 'escalar', 'punga', 'cavalgar'], 4);
    expect(tipIds(buyDx, c, 'pericias')).toEqual(['comprar-dx']);
  });
  it('não sugere com poucas perícias', () => {
    expect(tipIds(buyDx, withSkills(['faca'], 4), 'pericias')).toEqual([]);
  });
  it('sugere IQ contando perícias de Vontade e Percepção', () => {
    const c = withSkills(['navegacao', 'arrombamento', 'comerciar', 'lideranca', 'disfarce', 'sobrevivencia'], 4);
    expect(tipIds(buyIq, c, 'atributos')).toEqual(['comprar-iq']);
  });
});

describe('weakDefense', () => {
  it('avisa defesa baixa com orçamento quase gasto', () => {
    const c = createCharacter();
    c.attributes.IQ = 15;
    const tips = weakDefense.evaluate(contextFor(c, 'revisao'));
    expect(tips.map((t) => t.id)).toEqual(['defesa-fraca']);
    expect(tips[0].text).toContain('26%');
  });
  it('fica quieto com pontos sobrando', () => {
    expect(tipIds(weakDefense, createCharacter(), 'revisao')).toEqual([]);
  });
});

describe('speedVsAttributes', () => {
  it('explica o custo de comprar Velocidade', () => {
    const c = createCharacter();
    c.secondaryDeltas.SpeedQuarters = 1;
    expect(tipIds(speedVsAttributes, c, 'secundarias')).toEqual(['velocidade-comprada']);
  });
});

describe('extremeAttribute', () => {
  it('comenta atributos acima de 14 e abaixo de 8', () => {
    const c = createCharacter();
    c.attributes.ST = 15;
    c.attributes.DX = 7;
    expect(tipIds(extremeAttribute, c, 'atributos')).toEqual(['atributo-alto-ST', 'atributo-baixo-DX']);
  });
});

describe('pointsLeft', () => {
  it('lembra dos pontos que sobraram', () => {
    expect(tipIds(pointsLeft, createCharacter(), 'revisao')).toEqual(['pontos-sobrando']);
  });
});

describe('raceContext', () => {
  it('Anão: aviso de provisório e duas dicas na etapa Raça', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    expect(tipIds(raceContext, c, 'raca')).toEqual(['raca-provisoria', 'raca-anao-0', 'raca-anao-1']);
  });
  it('Humano: uma dica na etapa Atributos', () => {
    expect(tipIds(raceContext, createCharacter(), 'atributos')).toEqual(['raca-humano-0']);
  });
});

describe('profileDetected', () => {
  it('detecta o guerreiro', () => {
    const c = kael();
    c.skills.push({ id: 'escudo', points: 2 });
    const tips = profileDetected.evaluate(contextFor(c, 'pericias'));
    expect(tips[0].text).toContain('guerreiro de linha de frente');
  });
  it('empate vira versátil', () => {
    const c = createCharacter();
    c.skills = [
      { id: 'furtividade', points: 4 },
      { id: 'diplomacia', points: 4 },
    ];
    expect(profileDetected.evaluate(contextFor(c, 'pericias'))[0].text).toContain('versátil');
  });
  it('fica quieto com poucas perícias', () => {
    expect(tipIds(profileDetected, withSkills(['faca'], 4), 'pericias')).toEqual([]);
  });
});

describe('lowHt', () => {
  it('avisa HT 9 ou menos', () => {
    const c = createCharacter();
    c.attributes.HT = 9;
    expect(tipIds(lowHt, c, 'atributos')).toEqual(['ht-baixo']);
    c.attributes.HT = 10;
    expect(tipIds(lowHt, c, 'atributos')).toEqual([]);
  });
});
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/advisor/suggestions.test.ts`
Expected: FAIL — imports não resolvem.

- [ ] **Step 3: Criar as regras**

`src/advisor/rules/weapon-damage-cap.ts`:

```ts
import type { AdvisorRule } from '../types';

export const weaponDamageCap: AdvisorRule = {
  id: 'teto-dano',
  steps: ['atributos', 'equipamento'],
  evaluate: ({ sheet }) =>
    sheet.attacks
      .filter((a) => a.damageCapped && a.stCap !== null)
      .map((a) => ({
        id: `teto-dano-${a.weaponId}`,
        kind: 'sugestao' as const,
        text:
          a.kind === 'bow'
            ? `${a.name} só aproveita ST até ${a.stCap}: força acima disso não aumenta o dano.`
            : `${a.name} já está no teto de dano (ST ${a.stCap}): com ST ${sheet.attributes.ST}, mais ST não aumenta o dano dela.`,
      })),
};
```

`src/advisor/rules/buy-attribute.ts`:

```ts
import { ATTR_COST_PER_LEVEL } from '../../rules/costs';
import { costToRaiseSkill } from '../../rules/skills';
import type { SkillAttr } from '../../rules/types';
import type { AdvisorRule } from '../types';

function makeBuyAttributeRule(attr: 'DX' | 'IQ'): AdvisorRule {
  const covered: SkillAttr[] = attr === 'DX' ? ['DX'] : ['IQ', 'Will', 'Per'];
  const extra = attr === 'DX' ? 'e ainda melhora a Vel. Básica' : 'e ainda sobe Vontade e Percepção';
  const id = `comprar-${attr.toLowerCase()}`;
  return {
    id,
    steps: ['atributos', 'pericias'],
    evaluate: ({ sheet }) => {
      const skills = sheet.skills.filter((s) => covered.includes(s.attr));
      const cost = skills.reduce((sum, s) => sum + costToRaiseSkill(s.points), 0);
      const attrCost = ATTR_COST_PER_LEVEL[attr];
      if (skills.length < 2 || cost <= attrCost) return [];
      return [
        {
          id,
          kind: 'sugestao',
          text: `Subir +1 nas suas ${skills.length} perícias de ${attr} custaria ${cost} pontos. +1 ${attr} custa ${attrCost}, sobe todas de uma vez ${extra}.`,
          action: { label: 'Ir para Atributos', step: 'atributos' },
        },
      ];
    },
  };
}

export const buyDx = makeBuyAttributeRule('DX');
export const buyIq = makeBuyAttributeRule('IQ');
```

`src/advisor/rules/weak-defense.ts`:

```ts
import { formatPercent, successChance } from '../../rules/probability';
import type { AdvisorRule } from '../types';

export const weakDefense: AdvisorRule = {
  id: 'defesa-fraca',
  steps: ['atributos', 'equipamento', 'revisao'],
  evaluate: ({ sheet }) => {
    const best = Math.max(sheet.defenses.dodge, sheet.defenses.bestParry ?? 0, sheet.defenses.block ?? 0);
    if (best >= 9 || sheet.points.remaining > 10) return [];
    return [
      {
        id: 'defesa-fraca',
        kind: 'sugestao',
        text: `Sua melhor defesa é ${best}: você só defende ${formatPercent(successChance(best))} dos golpes. Um escudo, a perícia da arma ou mais DX/HT ajudam.`,
      },
    ];
  },
};
```

`src/advisor/rules/speed-vs-attributes.ts`:

```ts
import type { AdvisorRule } from '../types';

export const speedVsAttributes: AdvisorRule = {
  id: 'velocidade-comprada',
  steps: ['secundarias'],
  evaluate: ({ character }) =>
    character.secondaryDeltas.SpeedQuarters <= 0
      ? []
      : [
          {
            id: 'velocidade-comprada',
            kind: 'contexto',
            text: 'Cada +0,25 de Vel. Básica custa 5 pontos. +1 HT (10 pontos) também dá +0,25 e ainda soma PF e resistência; +1 DX (20) dá +0,25 e sobe todas as perícias de DX.',
          },
        ],
};
```

`src/advisor/rules/extreme-attribute.ts`:

```ts
import { formatPercent, successChance } from '../../rules/probability';
import { ATTR_KEYS } from '../../rules/types';
import type { AdvisorRule, Tip } from '../types';

export const extremeAttribute: AdvisorRule = {
  id: 'atributo-extremo',
  steps: ['atributos'],
  evaluate: ({ sheet }) => {
    const tips: Tip[] = [];
    for (const k of ATTR_KEYS) {
      const value = sheet.attributes[k];
      if (value > 14) {
        tips.push({
          id: `atributo-alto-${k}`,
          kind: 'contexto',
          text: `${k} ${value}: acima de 14 cada ponto pesa muito no orçamento. Veja se não vale espalhar pontos.`,
        });
      } else if (value < 8) {
        tips.push({
          id: `atributo-baixo-${k}`,
          kind: 'contexto',
          text: `${k} ${value}: você só passa em ${formatPercent(successChance(value))} dos testes diretos de ${k}.`,
        });
      }
    }
    return tips;
  },
};
```

`src/advisor/rules/points-left.ts`:

```ts
import type { AdvisorRule } from '../types';

export const pointsLeft: AdvisorRule = {
  id: 'pontos-sobrando',
  steps: ['revisao'],
  evaluate: ({ sheet }) =>
    sheet.points.remaining <= 0
      ? []
      : [
          {
            id: 'pontos-sobrando',
            kind: 'contexto',
            text: `Sobraram ${sheet.points.remaining} pontos. Você pode guardá-los ou gastar em perícias baratas: 1 ponto já dá NH.`,
          },
        ],
};
```

`src/advisor/rules/race-context.ts`:

```ts
import type { AdvisorRule, Tip } from '../types';

export const raceContext: AdvisorRule = {
  id: 'contexto-racial',
  steps: ['raca', 'atributos'],
  evaluate: ({ sheet, step }) => {
    const tips: Tip[] = [];
    if (sheet.race.provisional && step === 'raca') {
      tips.push({
        id: 'raca-provisoria',
        kind: 'contexto',
        text: `${sheet.race.name} usa um modelo provisório: confirme os números com o mestre.`,
      });
    }
    const count = step === 'raca' ? 2 : 1;
    sheet.race.tips.slice(0, count).forEach((text, index) => {
      tips.push({ id: `raca-${sheet.race.id}-${index}`, kind: 'contexto', text });
    });
    return tips;
  },
};
```

`src/advisor/rules/profile-detected.ts`:

```ts
import { PROFILE_AXES, PROFILE_LABEL, type ProfileAxis } from '../../data/types';
import type { AdvisorRule } from '../types';

const ROLE: Record<ProfileAxis, string> = {
  corpo: 'guerreiro de linha de frente',
  distancia: 'atirador',
  defesa: 'defensor',
  furtividade: 'batedor',
  social: 'negociador',
  conhecimento: 'explorador',
};

export const profileDetected: AdvisorRule = {
  id: 'perfil',
  steps: ['pericias', 'revisao'],
  evaluate: ({ sheet }) => {
    const total = PROFILE_AXES.reduce((sum, axis) => sum + sheet.profile[axis], 0);
    if (total < 6) return [];
    const max = Math.max(...PROFILE_AXES.map((axis) => sheet.profile[axis]));
    const leaders = PROFILE_AXES.filter((axis) => sheet.profile[axis] === max);
    const text =
      leaders.length > 1
        ? 'Suas perícias estão bem espalhadas: seu personagem está com cara de versátil.'
        : `Suas perícias puxam para ${PROFILE_LABEL[leaders[0]]}: seu personagem está com cara de ${ROLE[leaders[0]]}.`;
    return [{ id: 'perfil', kind: 'contexto', text }];
  },
};
```

`src/advisor/rules/low-ht.ts`:

```ts
import type { AdvisorRule } from '../types';

export const lowHt: AdvisorRule = {
  id: 'ht-baixo',
  steps: ['atributos'],
  evaluate: ({ sheet }) =>
    sheet.attributes.HT > 9
      ? []
      : [
          {
            id: 'ht-baixo',
            kind: 'contexto',
            text: `HT ${sheet.attributes.HT} é baixo: HT define seus PF, metade da Vel. Básica e os testes para não desmaiar e não morrer.`,
          },
        ],
};
```

- [ ] **Step 4: Registrar as regras**

Conteúdo completo de `src/advisor/rules/index.ts`:

```ts
import type { AdvisorRule } from '../types';
import { buyDx, buyIq } from './buy-attribute';
import { disadvantageLimit } from './disadvantage-limit';
import { extremeAttribute } from './extreme-attribute';
import { lowHt } from './low-ht';
import { overBudget } from './over-budget';
import { pointsLeft } from './points-left';
import { profileDetected } from './profile-detected';
import { raceContext } from './race-context';
import { sheetIssues } from './sheet-issues';
import { shieldWithoutSkill } from './shield-without-skill';
import { speedVsAttributes } from './speed-vs-attributes';
import { stBelowWeapon } from './st-below-weapon';
import { twoHandedWithShield } from './two-handed-with-shield';
import { weakDefense } from './weak-defense';
import { weaponDamageCap } from './weapon-damage-cap';
import { weaponWithoutSkill } from './weapon-without-skill';

export const ALL_RULES: AdvisorRule[] = [
  overBudget,
  disadvantageLimit,
  sheetIssues,
  stBelowWeapon,
  weaponWithoutSkill,
  shieldWithoutSkill,
  twoHandedWithShield,
  weaponDamageCap,
  buyDx,
  buyIq,
  weakDefense,
  speedVsAttributes,
  extremeAttribute,
  pointsLeft,
  raceContext,
  profileDetected,
  lowHt,
];
```

- [ ] **Step 5: Rodar para ver passar**

Run: `npx vitest run src/advisor && npm run typecheck`
Expected: todos PASS (incluindo `alerts.test.ts`).

- [ ] **Step 6: Commit**

```bash
git add src/advisor
git commit -m "feat: sugestões e dicas de contexto do assistente" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---
### Task 14: Estado — personagens, armazenamento, prévia e rotas

**Files:**
- Create: `src/store/storage.ts`, `src/store/characters.ts`, `src/store/preview.ts`, `src/ui/router.ts`
- Test: `src/store/characters.test.ts`, `src/ui/router.test.ts`

**Interfaces:**
- Consumes: `Character`, `CharacterRecipe` (Task 9); `createCharacter`, `newId`, `nowIso` (Task 9); `migrateCharacter` (Task 9); `isStepId`, `StepId` (Task 9).
- Produces:
  - `isStorageAvailable(): boolean`, `useStorageStatus` (`{ failed: boolean; rejected: number; markFailed(); setRejected(n) }`), `safeLocalStorage: StateStorage`
  - `STORAGE_KEY = 'gurps-montador-v1'`, `REJECTED_KEY`, `sanitizePersisted(persisted: unknown): SanitizeResult`, `useCharacters` com `characters: Record<string, Character>`, `order: string[]`, `createCharacter(): string`, `updateCharacter(id, recipe): void`, `removeCharacter(id): void`, `duplicateCharacter(id): string | null`, `addImported(character): string`
  - `usePreview` (`{ patch: CharacterRecipe | null; setPatch(patch) }`), `applyPatch(character, patch): Character | null`
  - `type Route = { name: 'home' } | { name: 'criador'; id: string; step: StepId } | { name: 'ficha'; id: string }`, `parseHash(hash): Route`, `toHash(route): string`, `navigate(route): void`, `useRoute(): Route`

- [ ] **Step 1: Escrever os testes**

`src/store/characters.test.ts`:

```ts
import { createCharacter } from '../character/factory';
import { REJECTED_KEY, STORAGE_KEY, sanitizePersisted, useCharacters } from './characters';
import { applyPatch } from './preview';
import { safeLocalStorage, useStorageStatus } from './storage';

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  useCharacters.setState({ characters: {}, order: [] });
  useStorageStatus.setState({ failed: false, rejected: 0 });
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
```

`src/ui/router.test.ts`:

```ts
import { parseHash, toHash, type Route } from './router';

const cases: [string, Route][] = [
  ['', { name: 'home' }],
  ['#/', { name: 'home' }],
  ['#/qualquer-coisa', { name: 'home' }],
  ['#/criar/abc/pericias', { name: 'criador', id: 'abc', step: 'pericias' }],
  ['#/criar/abc', { name: 'criador', id: 'abc', step: 'identidade' }],
  ['#/criar/abc/magia', { name: 'criador', id: 'abc', step: 'identidade' }],
  ['#/ficha/abc', { name: 'ficha', id: 'abc' }],
];

describe('parseHash', () => {
  it.each(cases)('"%s"', (hash, route) => {
    expect(parseHash(hash)).toEqual(route);
  });
});

test('toHash e parseHash são inversos', () => {
  const routes: Route[] = [
    { name: 'home' },
    { name: 'criador', id: 'a b', step: 'revisao' },
    { name: 'ficha', id: 'x/y' },
  ];
  for (const route of routes) expect(parseHash(toHash(route))).toEqual(route);
});
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/store src/ui/router.test.ts`
Expected: FAIL — imports não resolvem.

- [ ] **Step 3: Criar `src/store/storage.ts`**

```ts
import { create } from 'zustand';
import type { StateStorage } from 'zustand/middleware';

export function isStorageAvailable(): boolean {
  try {
    const key = '__gurps_teste__';
    globalThis.localStorage.setItem(key, '1');
    globalThis.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

interface StorageStatus {
  failed: boolean;
  rejected: number;
  markFailed(): void;
  setRejected(count: number): void;
}

export const useStorageStatus = create<StorageStatus>()((set) => ({
  failed: !isStorageAvailable(),
  rejected: 0,
  markFailed: () => set({ failed: true }),
  setRejected: (rejected) => set({ rejected }),
}));

export function safeGet(key: string): string | null {
  try {
    return globalThis.localStorage.getItem(key);
  } catch {
    useStorageStatus.getState().markFailed();
    return null;
  }
}

export function safeSet(key: string, value: string): void {
  try {
    globalThis.localStorage.setItem(key, value);
  } catch {
    useStorageStatus.getState().markFailed();
  }
}

export function safeRemove(key: string): void {
  try {
    globalThis.localStorage.removeItem(key);
  } catch {
    useStorageStatus.getState().markFailed();
  }
}

/** localStorage que nunca lança exceção: marca a falha para a faixa de aviso. */
export const safeLocalStorage: StateStorage = { getItem: safeGet, setItem: safeSet, removeItem: safeRemove };
```

- [ ] **Step 4: Criar `src/store/characters.ts`**

```ts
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
```

- [ ] **Step 5: Criar `src/store/preview.ts`**

```ts
import { create } from 'zustand';
import type { Character, CharacterRecipe } from '../character/types';

interface PreviewState {
  patch: CharacterRecipe | null;
  setPatch(patch: CharacterRecipe | null): void;
}

/** Mudança hipotética mostrada como "fantasma" nos gráficos ao passar o mouse. */
export const usePreview = create<PreviewState>()((set) => ({
  patch: null,
  setPatch: (patch) => set({ patch }),
}));

export function applyPatch(character: Character, patch: CharacterRecipe | null): Character | null {
  if (!patch) return null;
  const draft = structuredClone(character);
  patch(draft);
  return draft;
}
```

- [ ] **Step 6: Criar `src/ui/router.ts`**

```ts
import { useMemo, useSyncExternalStore } from 'react';
import { isStepId, type StepId } from '../character/steps';

export type Route = { name: 'home' } | { name: 'criador'; id: string; step: StepId } | { name: 'ficha'; id: string };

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

- [ ] **Step 7: Rodar para ver passar**

Run: `npx vitest run src/store src/ui/router.test.ts && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 8: Commit**

```bash
git add src/store src/ui/router.ts src/ui/router.test.ts
git commit -m "feat: estado persistido dos personagens, prévia e rotas por hash" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 15: Arquivos — exportar, importar e gerador antigo

**Files:**
- Create: `src/export/json.ts`, `src/export/legacy.ts`
- Test: `src/export/json.test.ts`, `src/export/legacy.test.ts`

**Interfaces:**
- Consumes: `Character`, `createCharacter`, `newId`, `migrateCharacter`, `characterSchema` (Task 9); `deriveSheet` (Task 11); `GAME_DATA` (Task 8); `ATTR_KEYS`, `SkillAttr`, `Difficulty` (Task 4).
- Produces: `characterFileName(c): string`, `serializeCharacter(c): string`, `type FileParseResult`, `parseCharacterFile(text, data?): FileParseResult`, `readFileText(file: Blob): Promise<string>`, `downloadText(fileName, text): void`; `interface LegacyState`, `isLegacyGerador(raw): raw is LegacyState`, `convertLegacyGerador(raw, data?): Character`.

- [ ] **Step 1: Escrever os testes**

`src/export/legacy.test.ts`:

```ts
import { deriveSheet } from '../character/derive';
import { createCharacter } from '../character/factory';
import { characterSchema } from '../character/schema';
import { convertLegacyGerador, isLegacyGerador, type LegacyState } from './legacy';

const legacyKael: LegacyState = {
  name: 'Kael',
  role: 'Mercenário',
  player: 'Ana',
  budget: 100,
  attrs: { ST: 12, DX: 13, IQ: 10, HT: 11 },
  sec: { HP: 0, Will: 0, Per: 0, FP: 0, Speed: 1, Move: 0 },
  adv: { 'Reflexos em Combate': true, Sorte: false, 'Coisa Inexistente': true },
  disadv: { Teimosia: true },
  advCustom: [{ name: 'Visão Aguçada', cost: 5 }],
  disCustom: [{ name: 'Fobia de Aranhas', cost: -5 }],
  skills: { laminalarga: 4, escudo: 1, c_rastrear123: 2, faca: 0 },
  skillsCustom: [{ key: 'rastrear123', name: 'Rastrear', attr: 'Per', diff: 'A' }],
  eq: { weapon: 'Espada Larga', armor: 'Couro', shield: 'Escudo médio', parryAdj: null },
};

describe('isLegacyGerador', () => {
  it('reconhece o formato do gerador antigo', () => {
    expect(isLegacyGerador(legacyKael)).toBe(true);
    expect(isLegacyGerador(createCharacter())).toBe(false);
    expect(isLegacyGerador(null)).toBe(false);
  });
});

describe('convertLegacyGerador', () => {
  const c = convertLegacyGerador(legacyKael);

  it('converte identidade, atributos e secundárias', () => {
    expect(c.identity).toMatchObject({ name: 'Kael', concept: 'Mercenário', player: 'Ana' });
    expect(c.attributes).toEqual({ ST: 12, DX: 13, IQ: 10, HT: 11 });
    expect(c.secondaryDeltas).toEqual({ HP: 0, Will: 0, Per: 0, FP: 0, SpeedQuarters: 1, Move: 0 });
  });

  it('converte vantagens e desvantagens pelo nome', () => {
    expect(c.advantages).toEqual([{ id: 'reflexos-combate' }]);
    expect(c.disadvantages).toEqual([{ id: 'teimosia' }]);
  });

  it('nome desconhecido vira personalizado para conferir', () => {
    expect(c.customAdvantages.map((t) => [t.name, t.cost])).toEqual([
      ['Coisa Inexistente (verificar custo)', 0],
      ['Visão Aguçada', 5],
    ]);
    expect(c.customDisadvantages.map((t) => [t.name, t.cost])).toEqual([['Fobia de Aranhas', -5]]);
  });

  it('converte perícias, inclusive personalizadas, e ignora 0 pontos', () => {
    expect(c.customSkills).toHaveLength(1);
    expect(c.customSkills[0]).toMatchObject({ name: 'Rastrear', attr: 'Per', diff: 'M' });
    expect(c.skills).toEqual([
      { id: 'lamina-larga', points: 4 },
      { id: 'escudo', points: 1 },
      { id: c.customSkills[0].id, points: 2 },
    ]);
  });

  it('converte o equipamento pelo nome', () => {
    expect(c.equipment).toEqual({ weaponIds: ['espada-larga'], armorId: 'couro', shieldId: 'escudo-medio', parryOverrides: {} });
  });

  it('resultado passa no schema e gera ficha', () => {
    expect(characterSchema.safeParse(c).success).toBe(true);
    expect(deriveSheet(c).attacks[0].level).toBe(14);
  });
});
```

`src/export/json.test.ts`:

```ts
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
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/export`
Expected: FAIL — imports não resolvem.

- [ ] **Step 3: Criar `src/export/legacy.ts`**

```ts
import { createCharacter, newId } from '../character/factory';
import type { Character, CustomSkill, CustomTrait, TraitPick } from '../character/types';
import { GAME_DATA } from '../data';
import type { GameData, TraitDef } from '../data/types';
import { ATTR_KEYS, type Difficulty, type SkillAttr } from '../rules/types';

/** Formato salvo pelo ficha-gerador_4.html. */
export interface LegacyState {
  name?: string;
  role?: string;
  player?: string;
  budget?: number;
  attrs?: Partial<Record<'ST' | 'DX' | 'IQ' | 'HT', number>>;
  sec?: Partial<Record<'HP' | 'Will' | 'Per' | 'FP' | 'Speed' | 'Move', number>>;
  adv?: Record<string, boolean>;
  disadv?: Record<string, boolean>;
  advCustom?: { name: string; cost: number }[];
  disCustom?: { name: string; cost: number }[];
  skills?: Record<string, number>;
  skillsCustom?: { key: string; name: string; attr: string; diff: string }[];
  eq?: { weapon?: string; weaponClass?: string; armor?: string; shield?: string; parryAdj?: number | null };
}

export function isLegacyGerador(raw: unknown): raw is LegacyState {
  return typeof raw === 'object' && raw !== null && 'attrs' in raw && 'sec' in raw && !('schemaVersion' in raw);
}

const LEGACY_SKILL_IDS: Record<string, string> = {
  faca: 'faca',
  espadacurta: 'espada-curta',
  espada: 'florete',
  laminalarga: 'lamina-larga',
  duasmaos: 'duas-maos',
  machadomaca: 'machado-maca',
  mangual: 'mangual',
  lanca: 'lanca',
  cajado: 'cajado',
  haste: 'haste',
  arco: 'arco',
  besta: 'besta',
  armafogo: 'arma-fogo',
  escudo: 'escudo',
  furtividade: 'furtividade',
  escalar: 'escalar',
  primeirossocorros: 'primeiros-socorros',
  navegacao: 'navegacao',
  sobrevivencia: 'sobrevivencia',
  diplomacia: 'diplomacia',
  persuasao: 'persuasao',
  intimidacao: 'intimidacao',
  cavalgar: 'cavalgar',
  nadar: 'nadar',
  punga: 'punga',
  arrombamento: 'arrombamento',
  etiqueta: 'etiqueta',
  comerciar: 'comerciar',
  tatica: 'tatica',
  lideranca: 'lideranca',
  disfarce: 'disfarce',
  jogosdeazar: 'jogos-azar',
};

const LEGACY_DIFF: Record<string, Difficulty | undefined> = { E: 'F', A: 'M', H: 'D', VH: 'MD' };
const SKILL_ATTRS: readonly string[] = ['ST', 'DX', 'IQ', 'HT', 'Will', 'Per'];

function convertTraits(list: TraitDef[], picks: Record<string, boolean> | undefined) {
  const known: TraitPick[] = [];
  const unknown: CustomTrait[] = [];
  for (const [name, on] of Object.entries(picks ?? {})) {
    if (!on) continue;
    const def = list.find((d) => d.name === name);
    if (def) known.push({ id: def.id });
    else unknown.push({ id: newId(), name: `${name} (verificar custo)`, cost: 0 });
  }
  return { known, unknown };
}

export function convertLegacyGerador(raw: LegacyState, data: GameData = GAME_DATA): Character {
  const c = createCharacter();
  c.identity.name = raw.name?.trim() || c.identity.name;
  c.identity.concept = raw.role ?? '';
  c.identity.player = raw.player ?? '';
  if (typeof raw.budget === 'number') c.budget.base = raw.budget;
  for (const k of ATTR_KEYS) {
    const value = raw.attrs?.[k];
    if (typeof value === 'number') c.attributes[k] = Math.round(value);
  }
  const sec = raw.sec ?? {};
  c.secondaryDeltas = {
    HP: sec.HP ?? 0,
    Will: sec.Will ?? 0,
    Per: sec.Per ?? 0,
    FP: sec.FP ?? 0,
    SpeedQuarters: sec.Speed ?? 0,
    Move: sec.Move ?? 0,
  };

  const advantages = convertTraits(data.advantages, raw.adv);
  const disadvantages = convertTraits(data.disadvantages, raw.disadv);
  c.advantages = advantages.known;
  c.disadvantages = disadvantages.known;
  c.customAdvantages = [
    ...advantages.unknown,
    ...(raw.advCustom ?? []).map((t) => ({ id: newId(), name: t.name, cost: Math.abs(t.cost) })),
  ];
  c.customDisadvantages = [
    ...disadvantages.unknown,
    ...(raw.disCustom ?? []).map((t) => ({ id: newId(), name: t.name, cost: -Math.abs(t.cost) })),
  ];

  const customIds = new Map<string, string>();
  c.customSkills = (raw.skillsCustom ?? []).map((s): CustomSkill => {
    const id = `custom-${newId()}`;
    customIds.set(`c_${s.key}`, id);
    return {
      id,
      name: s.name,
      attr: SKILL_ATTRS.includes(s.attr) ? (s.attr as SkillAttr) : 'DX',
      diff: LEGACY_DIFF[s.diff] ?? 'M',
    };
  });
  for (const [key, points] of Object.entries(raw.skills ?? {})) {
    if (typeof points !== 'number' || points <= 0) continue;
    const id = customIds.get(key) ?? LEGACY_SKILL_IDS[key];
    if (id) c.skills.push({ id, points });
  }

  const eq = raw.eq ?? {};
  const weapon = data.weapons.find((w) => w.name === eq.weapon);
  if (weapon) {
    c.equipment.weaponIds = [weapon.id];
    if (typeof eq.parryAdj === 'number') c.equipment.parryOverrides[weapon.id] = eq.parryAdj;
  }
  c.equipment.armorId = data.armors.find((a) => a.name === eq.armor)?.id ?? 'nenhuma';
  c.equipment.shieldId = data.shields.find((s) => s.name === eq.shield)?.id ?? 'nenhum';
  return c;
}
```

- [ ] **Step 4: Criar `src/export/json.ts`**

```ts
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
```

- [ ] **Step 5: Rodar para ver passar**

Run: `npx vitest run src/export && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 6: Commit**

```bash
git add src/export
git commit -m "feat: exportar e importar personagens, inclusive do gerador antigo" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 16: Interface — tema, estrutura do app e tela Início

**Files:**
- Create: `src/ui/theme.ts`, `src/ui/format.ts`, `src/ui/labels.ts`, `src/ui/components/ErrorBoundary.tsx`, `src/ui/components/StorageBanner.tsx`, `src/ui/components/ThemeToggle.tsx`, `src/ui/components/NotFound.tsx`, `src/ui/screens/HomeScreen.tsx`
- Modify: `src/ui/theme.css` (substituir inteiro), `src/ui/App.tsx` (substituir inteiro), `src/ui/App.test.tsx` (substituir inteiro)
- Test: `src/ui/format.test.ts`, `src/ui/components/components.test.tsx`, `src/ui/screens/HomeScreen.test.tsx`, `src/ui/App.test.tsx`

**Interfaces:**
- Consumes: `useCharacters`, `useStorageStatus` (Task 14); `useRoute`, `toHash`, `navigate`, `Route` (Task 14); `deriveSheet` (Task 11); `parseCharacterFile`, `readFileText`, `downloadText`, `characterFileName`, `serializeCharacter` (Task 15).
- Produces: `formatCost(cost): string`, `formatDecimal(value, digits?): string`, `normalizeText(text): string`, `numberOrNull(value): number | null`; `ATTR_INFO`, `SECONDARY_LABEL`; componentes `ErrorBoundary` (props `children`, `backup?: () => Character | undefined`), `StorageBanner`, `ThemeToggle`, `NotFound` (prop `message?`), `HomeScreen`; classes CSS usadas pelas tarefas seguintes (ver `theme.css`).

- [ ] **Step 1: Escrever os testes**

`src/ui/format.test.ts`:

```ts
import { formatCost, formatDecimal, normalizeText, numberOrNull } from './format';

test('formatCost mostra sinal de mais', () => {
  expect(formatCost(15)).toBe('+15');
  expect(formatCost(-10)).toBe('-10');
  expect(formatCost(0)).toBe('0');
});

test('formatDecimal usa vírgula', () => {
  expect(formatDecimal(6.25)).toBe('6,25');
  expect(formatDecimal(1.8, 1)).toBe('1,8');
});

test('normalizeText ignora acentos e caixa', () => {
  expect(normalizeText('  Perícia ÁGIL ')).toBe('pericia agil');
});

describe('numberOrNull', () => {
  it.each([
    ['', null],
    ['   ', null],
    ['180', 180],
    ['1,5', 1.5],
    ['abc', null],
  ])('"%s" → %s', (input, expected) => {
    expect(numberOrNull(input)).toBe(expected);
  });
});
```

`src/ui/components/components.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { kael } from '../../character/__fixtures__/characters';
import { downloadText } from '../../export/json';
import { useStorageStatus } from '../../store/storage';
import { ErrorBoundary } from './ErrorBoundary';
import { StorageBanner } from './StorageBanner';

vi.mock('../../export/json', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../export/json')>();
  return { ...actual, downloadText: vi.fn() };
});

function Bomb(): never {
  throw new Error('Kaboom');
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('mostra o erro e exporta o backup do personagem', async () => {
    const user = userEvent.setup();
    const c = kael();
    render(
      <ErrorBoundary backup={() => c}>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Kaboom');
    await user.click(screen.getByRole('button', { name: 'Exportar backup' }));
    expect(downloadText).toHaveBeenCalledWith('Kael.gurps.json', expect.stringContaining('"Kael"'));
  });

  it('sem personagem não oferece backup', () => {
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.queryByRole('button', { name: 'Exportar backup' })).not.toBeInTheDocument();
  });
});

describe('StorageBanner', () => {
  it('aparece quando o navegador não salva', () => {
    useStorageStatus.setState({ failed: true, rejected: 0 });
    render(<StorageBanner />);
    expect(screen.getByRole('alert')).toHaveTextContent('não está salvando');
  });

  it('avisa personagens corrompidos', () => {
    useStorageStatus.setState({ failed: false, rejected: 2 });
    render(<StorageBanner />);
    expect(screen.getByRole('alert')).toHaveTextContent('2 personagens salvos estavam corrompidos');
  });

  it('some quando está tudo bem', () => {
    useStorageStatus.setState({ failed: false, rejected: 0 });
    const { container } = render(<StorageBanner />);
    expect(container).toBeEmptyDOMElement();
  });
});
```

`src/ui/screens/HomeScreen.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { kael } from '../../character/__fixtures__/characters';
import { useCharacters } from '../../store/characters';
import { HomeScreen } from './HomeScreen';

beforeEach(() => {
  vi.restoreAllMocks();
  window.location.hash = '';
  localStorage.clear();
  useCharacters.setState({ characters: {}, order: [] });
});

const jsonFile = (content: string) => new File([content], 'personagem.json', { type: 'application/json' });

describe('HomeScreen', () => {
  it('mostra o estado vazio', () => {
    render(<HomeScreen />);
    expect(screen.getByText(/Nenhum personagem ainda/)).toBeInTheDocument();
  });

  it('cria um personagem e abre o Criador', async () => {
    const user = userEvent.setup();
    render(<HomeScreen />);
    await user.click(screen.getByRole('button', { name: 'Novo personagem' }));
    const [id] = useCharacters.getState().order;
    expect(window.location.hash).toBe(`#/criar/${id}/identidade`);
  });

  it('lista personagens com pontos e status', () => {
    const id = useCharacters.getState().addImported(kael());
    render(<HomeScreen />);
    expect(screen.getByRole('heading', { name: 'Kael' })).toBeInTheDocument();
    expect(screen.getByText('94 / 100 pts')).toBeInTheDocument();
    expect(screen.getByText('Rascunho')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ficha' })).toHaveAttribute('href', `#/ficha/${id}`);
  });

  it('mostra o erro de um arquivo inválido sem criar nada', async () => {
    const user = userEvent.setup();
    render(<HomeScreen />);
    await user.upload(screen.getByLabelText('Importar arquivo'), jsonFile('{oops'));
    expect(await screen.findByRole('alert')).toHaveTextContent('O arquivo não é um JSON válido.');
    expect(useCharacters.getState().order).toEqual([]);
  });

  it('importa um arquivo do gerador antigo', async () => {
    const user = userEvent.setup();
    render(<HomeScreen />);
    await user.upload(
      screen.getByLabelText('Importar arquivo'),
      jsonFile(JSON.stringify({ name: 'Velho Kael', attrs: { ST: 12 }, sec: {} })),
    );
    expect(await screen.findByRole('status')).toHaveTextContent('Velho Kael importado do gerador antigo.');
    expect(useCharacters.getState().order).toHaveLength(1);
  });

  it('duplica', async () => {
    const user = userEvent.setup();
    useCharacters.getState().addImported(kael());
    render(<HomeScreen />);
    await user.click(screen.getByRole('button', { name: 'Duplicar' }));
    expect(screen.getByRole('heading', { name: 'Kael (cópia)' })).toBeInTheDocument();
  });

  it('só exclui depois de confirmar', async () => {
    const user = userEvent.setup();
    useCharacters.getState().addImported(kael());
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    render(<HomeScreen />);
    await user.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(useCharacters.getState().order).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(useCharacters.getState().order).toHaveLength(0);
    expect(confirm).toHaveBeenCalledWith('Excluir Kael? Isso não pode ser desfeito.');
  });
});
```

Conteúdo completo novo de `src/ui/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { useCharacters } from '../store/characters';
import { App } from './App';

beforeEach(() => {
  window.location.hash = '';
  useCharacters.setState({ characters: {}, order: [] });
});

test('abre na lista de personagens', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Seus personagens' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Montador GURPS' })).toHaveAttribute('href', '#/');
});
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/ui`
Expected: FAIL — imports de `./format`, `./ErrorBoundary`, `./HomeScreen` não resolvem.

- [ ] **Step 3: Criar utilitários e rótulos**

`src/ui/format.ts`:

```ts
export function formatCost(cost: number): string {
  return cost > 0 ? `+${cost}` : String(cost);
}

export function formatDecimal(value: number, digits = 2): string {
  return value.toFixed(digits).replace('.', ',');
}

export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Converte o texto de um campo numérico; vazio ou inválido vira null, nunca NaN. */
export function numberOrNull(value: string): number | null {
  const trimmed = value.trim().replace(',', '.');
  if (trimmed === '') return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}
```

`src/ui/labels.ts`:

```ts
import type { SecondaryKey } from '../rules/costs';
import type { AttrKey } from '../rules/types';

export const ATTR_INFO: Record<AttrKey, { name: string; feeds: string }> = {
  ST: { name: 'Força', feeds: 'PV, dano corpo a corpo e carga' },
  DX: { name: 'Destreza', feeds: 'perícias de arma e físicas, Vel. Básica' },
  IQ: { name: 'Inteligência', feeds: 'perícias mentais, Vontade e Percepção' },
  HT: { name: 'Vitalidade', feeds: 'PF, Vel. Básica e resistência' },
};

export const SECONDARY_LABEL: Record<SecondaryKey, string> = {
  HP: 'PV',
  Will: 'Vontade',
  Per: 'Percepção',
  FP: 'PF',
  SpeedQuarters: 'Vel. Básica',
  Move: 'Deslocamento',
};
```

`src/ui/theme.ts`:

```ts
export type Theme = 'dark' | 'light';

const THEME_KEY = 'gurps-tema';

export function readTheme(): Theme {
  try {
    return globalThis.localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    globalThis.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Sem armazenamento: o tema vale só nesta visita.
  }
}
```

- [ ] **Step 4: Criar os componentes de estrutura**

`src/ui/components/NotFound.tsx`:

```tsx
export function NotFound({ message = 'Página não encontrada.' }: { message?: string }) {
  return (
    <section className="panel not-found">
      <h2>{message}</h2>
      <a className="btn" href="#/">
        Voltar ao início
      </a>
    </section>
  );
}
```

`src/ui/components/ErrorBoundary.tsx`:

```tsx
import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { Character } from '../../character/types';
import { characterFileName, downloadText, serializeCharacter } from '../../export/json';

interface Props {
  children: ReactNode;
  backup?: () => Character | undefined;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Erro na tela', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    const character = this.props.backup?.();
    return (
      <section className="panel error-panel" role="alert">
        <h2>Algo deu errado nesta tela</h2>
        <p>{this.state.error.message}</p>
        <div className="toolbar" style={{ justifyContent: 'center' }}>
          {character && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => downloadText(characterFileName(character), serializeCharacter(character))}
            >
              Exportar backup
            </button>
          )}
          <a className="btn" href="#/">
            Voltar ao início
          </a>
        </div>
      </section>
    );
  }
}
```

`src/ui/components/StorageBanner.tsx`:

```tsx
import { useStorageStatus } from '../../store/storage';

export function StorageBanner() {
  const failed = useStorageStatus((s) => s.failed);
  const rejected = useStorageStatus((s) => s.rejected);
  if (!failed && rejected === 0) return null;
  return (
    <div className="storage-banner" role="alert">
      {failed && (
        <p>Este navegador não está salvando seus personagens. Use "Exportar" em cada um para baixar o arquivo .json.</p>
      )}
      {rejected > 0 && (
        <p>
          {rejected === 1
            ? '1 personagem salvo estava corrompido e não foi aberto.'
            : `${rejected} personagens salvos estavam corrompidos e não foram abertos.`}{' '}
          Uma cópia de segurança ficou guardada no navegador; avise quem mantém o app.
        </p>
      )}
    </div>
  );
}
```

`src/ui/components/ThemeToggle.tsx`:

```tsx
import { useEffect, useState } from 'react';
import { applyTheme, readTheme, type Theme } from '../theme';

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  useEffect(() => applyTheme(theme), [theme]);
  return (
    <button type="button" className="btn btn-ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      {theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
    </button>
  );
}
```

- [ ] **Step 5: Criar `src/ui/screens/HomeScreen.tsx`**

```tsx
import { useMemo, useState, type ChangeEvent } from 'react';
import { deriveSheet } from '../../character/derive';
import type { Character } from '../../character/types';
import { characterFileName, downloadText, parseCharacterFile, readFileText, serializeCharacter } from '../../export/json';
import { useCharacters } from '../../store/characters';
import { navigate, toHash } from '../router';

type Message = { kind: 'ok' | 'erro'; text: string };

export function HomeScreen() {
  const charactersById = useCharacters((s) => s.characters);
  const order = useCharacters((s) => s.order);
  const createCharacter = useCharacters((s) => s.createCharacter);
  const duplicateCharacter = useCharacters((s) => s.duplicateCharacter);
  const removeCharacter = useCharacters((s) => s.removeCharacter);
  const addImported = useCharacters((s) => s.addImported);
  const [message, setMessage] = useState<Message | null>(null);

  const list = useMemo(
    () => order.map((id) => charactersById[id]).filter((c): c is Character => c !== undefined),
    [order, charactersById],
  );

  const onNew = () => {
    const id = createCharacter();
    navigate({ name: 'criador', id, step: 'identidade' });
  };

  const onImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    let text: string;
    try {
      text = await readFileText(file);
    } catch {
      setMessage({ kind: 'erro', text: 'Não foi possível ler o arquivo.' });
      return;
    }
    const result = parseCharacterFile(text);
    if (!result.ok) {
      setMessage({ kind: 'erro', text: result.error });
      return;
    }
    addImported(result.character);
    setMessage({
      kind: 'ok',
      text: `${result.character.identity.name} importado${result.legacy ? ' do gerador antigo' : ''}.`,
    });
  };

  const onDelete = (c: Character) => {
    if (window.confirm(`Excluir ${c.identity.name}? Isso não pode ser desfeito.`)) removeCharacter(c.id);
  };

  return (
    <section className="home">
      <header className="home-head">
        <div>
          <h2>Seus personagens</h2>
          <p className="hint">Tudo fica salvo neste navegador. Exporte o arquivo .json para guardar ou mandar ao mestre.</p>
        </div>
        <div className="toolbar">
          <button type="button" className="btn btn-primary" onClick={onNew}>
            Novo personagem
          </button>
          <label className="btn">
            Importar arquivo
            <input className="sr-only" type="file" accept=".json,application/json" onChange={onImport} />
          </label>
        </div>
      </header>
      {message && (
        <p role={message.kind === 'erro' ? 'alert' : 'status'} className={`banner banner-${message.kind}`}>
          {message.text}
        </p>
      )}
      {list.length === 0 ? (
        <p className="empty">Nenhum personagem ainda. Clique em "Novo personagem" para começar.</p>
      ) : (
        <ul className="character-grid">
          {list.map((c) => (
            <CharacterCard
              key={c.id}
              character={c}
              onDuplicate={() => duplicateCharacter(c.id)}
              onDelete={() => onDelete(c)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function CharacterCard({
  character,
  onDuplicate,
  onDelete,
}: {
  character: Character;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const sheet = useMemo(() => deriveSheet(character), [character]);
  return (
    <li className="panel character-card">
      <h3>{character.identity.name || 'Sem nome'}</h3>
      <p className="hint">
        {sheet.race.name}
        {character.identity.concept ? ` · ${character.identity.concept}` : ''}
      </p>
      <p className="num">
        {sheet.points.total} / {sheet.points.budget} pts
      </p>
      <span className={`badge ${character.finalizedAt ? 'badge-good' : 'badge-muted'}`}>
        {character.finalizedAt ? 'Finalizado' : 'Rascunho'}
      </span>
      <div className="card-actions">
        <a className="btn btn-primary" href={toHash({ name: 'criador', id: character.id, step: 'identidade' })}>
          Editar
        </a>
        <a className="btn" href={toHash({ name: 'ficha', id: character.id })}>
          Ficha
        </a>
        <button type="button" className="btn" onClick={onDuplicate}>
          Duplicar
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => downloadText(characterFileName(character), serializeCharacter(character))}
        >
          Exportar
        </button>
        <button type="button" className="btn btn-danger" onClick={onDelete}>
          Excluir
        </button>
      </div>
    </li>
  );
}
```

- [ ] **Step 6: Substituir `src/ui/App.tsx`**

```tsx
import { useCharacters } from '../store/characters';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NotFound } from './components/NotFound';
import { StorageBanner } from './components/StorageBanner';
import { ThemeToggle } from './components/ThemeToggle';
import { toHash, useRoute, type Route } from './router';
import { HomeScreen } from './screens/HomeScreen';

function renderRoute(route: Route) {
  if (route.name === 'home') return <HomeScreen />;
  return <NotFound />;
}

export function App() {
  const route = useRoute();
  const backup = () => (route.name === 'home' ? undefined : useCharacters.getState().characters[route.id]);
  return (
    <div className="app">
      <header className="app-header">
        <a className="brand" href="#/">
          Montador GURPS
        </a>
        <ThemeToggle />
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

- [ ] **Step 7: Substituir `src/ui/theme.css` pelo tema completo**

```css
/* Tema "taverna": madeira escura, pergaminho e cobre. */
:root,
:root[data-theme='dark'] {
  color-scheme: dark;
  --bg: #17110b;
  --panel: #241a11;
  --panel-2: #2e2217;
  --ink: #f0e5cc;
  --muted: #c2ae8e;
  --faint: #8f7c60;
  --line: rgba(240, 229, 204, 0.14);
  --line-strong: rgba(240, 229, 204, 0.32);
  --accent: #e0a94a;
  --accent-ink: #17110b;
  --good: #8cc274;
  --warn: #e7b04a;
  --bad: #ef7563;
  --info: #7fb4e6;
  --chart-1: #c9a26b;
  --chart-2: #e0a94a;
  --chart-3: #8fb3c9;
  --chart-4: #8cc274;
  --chart-5: #c78bd6;
  --shadow: 0 2px 0 rgba(0, 0, 0, 0.4), 0 12px 28px -14px rgba(0, 0, 0, 0.7);
}

:root[data-theme='light'] {
  color-scheme: light;
  --bg: #ece2cc;
  --panel: #fbf6ea;
  --panel-2: #f2e8d3;
  --ink: #2a1f12;
  --muted: #5f4e36;
  --faint: #85714f;
  --line: rgba(42, 31, 18, 0.14);
  --line-strong: rgba(42, 31, 18, 0.32);
  --accent: #8a4f0c;
  --accent-ink: #ffffff;
  --good: #3c7426;
  --warn: #8a5d00;
  --bad: #a83226;
  --info: #285f94;
  --chart-1: #9a6b2f;
  --chart-2: #b86f12;
  --chart-3: #3f7896;
  --chart-4: #4f8a35;
  --chart-5: #8a4f9e;
  --shadow: 0 1px 0 rgba(42, 31, 18, 0.12), 0 10px 24px -14px rgba(42, 31, 18, 0.35);
}

:root {
  --radius: 6px;
  --font-title: 'Pixelify Sans', system-ui, sans-serif;
  --font-body: 'Inter', system-ui, sans-serif;
  --font-num: 'JetBrains Mono', ui-monospace, monospace;
}

* { box-sizing: border-box; }
html, body { margin: 0; min-height: 100%; background: var(--bg); color: var(--ink); font-family: var(--font-body); font-size: 15px; line-height: 1.5; }
h1, h2, h3 { font-family: var(--font-title); font-weight: 700; letter-spacing: 0.02em; line-height: 1.2; margin: 0 0 0.4em; }
h2 { font-size: 1.6rem; }
h3 { font-size: 1.1rem; }
p { margin: 0 0 0.6em; }
a { color: var(--accent); }
.num { font-family: var(--font-num); font-variant-numeric: tabular-nums; }
.hint { color: var(--muted); font-size: 0.9rem; }
.muted { color: var(--faint); }
.bad { color: var(--bad); }
.good { color: var(--good); }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
:focus-visible { outline: 2px solid var(--info); outline-offset: 2px; }

/* Estrutura */
.app-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 24px; border-bottom: 1px solid var(--line); background: var(--panel); }
.brand { font-family: var(--font-title); font-size: 1.3rem; color: var(--ink); text-decoration: none; }
.app-main { max-width: 1440px; margin: 0 auto; padding: 24px; }
.panel { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); padding: 14px 16px; box-shadow: var(--shadow); }
.panel h3 { font-size: 0.95rem; color: var(--muted); }

/* Botões */
.btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border: 1px solid var(--line-strong); border-radius: var(--radius); background: var(--panel-2); color: var(--ink); font: 600 0.9rem var(--font-body); text-decoration: none; cursor: pointer; transition: border-color 0.15s, background 0.15s; }
.btn:hover:not(:disabled) { border-color: var(--accent); }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }
.btn-primary { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
.btn-ghost { background: transparent; }
.btn-danger { color: var(--bad); }
.toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }

/* Avisos */
.banner, .storage-banner { border-radius: var(--radius); padding: 10px 14px; margin-bottom: 16px; border: 1px solid var(--line-strong); background: var(--panel); }
.banner-ok { border-color: var(--good); }
.banner-erro, .storage-banner { border-color: var(--bad); }
.storage-banner { margin: 12px 24px 0; }
.storage-banner p { margin: 0; }
.badge { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
.badge-good { background: color-mix(in srgb, var(--good) 22%, transparent); color: var(--good); }
.badge-muted { background: var(--panel-2); color: var(--muted); }

/* Início */
.home-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 20px; }
.character-grid { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
.character-card h3 { margin-bottom: 2px; font-size: 1.2rem; color: var(--ink); }
.card-actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.empty, .not-found, .error-panel { text-align: center; padding: 40px 16px; }

/* Formulários */
.form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; margin-bottom: 16px; }
.field { display: flex; flex-direction: column; gap: 4px; font-size: 0.8rem; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
.field-wide { grid-column: 1 / -1; }
.field input, .field select, .field textarea { font: 400 0.95rem var(--font-body); color: var(--ink); background: var(--panel-2); border: 1px solid var(--line-strong); border-radius: var(--radius); padding: 8px 10px; text-transform: none; letter-spacing: 0; }
.inline-form { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; margin: 12px 0; }

/* Criador */
.creator { display: grid; grid-template-columns: 190px minmax(0, 1fr) 330px; gap: 20px; align-items: start; }
@media (max-width: 1180px) {
  .creator { grid-template-columns: 170px minmax(0, 1fr); }
  .side-panel { grid-column: 1 / -1; position: static; }
}
.step-nav ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; position: sticky; top: 16px; }
.step-link { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: var(--radius); color: var(--muted); text-decoration: none; border: 1px solid transparent; }
.step-link:hover { color: var(--ink); border-color: var(--line); }
.step-link.is-current { color: var(--ink); background: var(--panel); border-color: var(--accent); }
.step-link.has-alert::after { content: ''; width: 8px; height: 8px; border-radius: 50%; background: var(--bad); margin-left: auto; }
.step-index { width: 22px; text-align: right; color: var(--faint); }
.creator-main { min-width: 0; }
.step-header { margin-bottom: 16px; }
.step-footer { display: flex; justify-content: space-between; margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--line); }
.step-actions { display: flex; justify-content: flex-end; margin-top: 16px; }
.side-panel { display: flex; flex-direction: column; gap: 14px; position: sticky; top: 16px; }

/* Cartões de escolha */
.card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
.choice-card { display: flex; flex-direction: column; gap: 6px; background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); padding: 12px 14px; transition: border-color 0.15s, transform 0.15s; }
.choice-card:hover { border-color: var(--line-strong); transform: translateY(-1px); }
.choice-card.is-selected { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
.choice-card.is-disabled { opacity: 0.6; }
.choice-card-head { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }
.choice-card-head h3 { margin: 0; font-size: 1rem; color: var(--ink); }
.cost-badge { font-weight: 700; }
.cost-badge.pos { color: var(--accent); }
.cost-badge.neg { color: var(--good); }
.source-badge { align-self: flex-start; font-size: 0.7rem; padding: 1px 8px; border-radius: 999px; border: 1px dashed var(--warn); color: var(--warn); }
.choice-summary { margin: 0; }
.choice-notes { margin: 0; font-size: 0.85rem; display: grid; grid-template-columns: auto 1fr; gap: 2px 8px; }
.choice-notes dt { color: var(--faint); font-weight: 600; }
.choice-notes dd { margin: 0; color: var(--muted); }
.choice-actions { margin-top: auto; padding-top: 6px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.filters { display: flex; flex-wrap: wrap; gap: 6px; align-items: flex-end; margin-bottom: 12px; }
.chip { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; border: 1px solid var(--line-strong); background: var(--panel-2); color: var(--ink); font-size: 0.85rem; cursor: pointer; }
.chip[aria-pressed='true'] { border-color: var(--accent); color: var(--accent); }
.chip button { background: none; border: none; color: var(--faint); cursor: pointer; font-size: 1rem; line-height: 1; }
.chip-list { list-style: none; padding: 0; margin: 8px 0 0; display: flex; flex-wrap: wrap; gap: 6px; }
.race-traits { margin: 0; padding-left: 18px; color: var(--muted); font-size: 0.9rem; }
.subsection { margin-top: 24px; }

/* Linhas com contador */
.attr-list, .skill-list { display: flex; flex-direction: column; gap: 8px; }
.attr-row, .skill-row { display: grid; grid-template-columns: minmax(0, 1fr) auto 160px; gap: 12px; align-items: center; background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); padding: 10px 14px; }
.skill-row { grid-template-columns: minmax(0, 1fr) auto 160px auto; }
.attr-name small, .skill-name small { display: block; color: var(--faint); font-size: 0.8rem; }
.skill-name .hint { margin: 2px 0 0; font-size: 0.8rem; }
.attr-name span { color: var(--muted); }
.attr-meta, .skill-level { display: flex; flex-direction: column; align-items: flex-end; font-size: 0.85rem; }
.attr-meta .cost.spent { color: var(--accent); font-weight: 700; }
.nh { font-weight: 700; font-size: 1.05rem; }
.stepper { display: inline-flex; align-items: center; gap: 8px; }
.stepper-btn { width: 30px; height: 30px; border-radius: var(--radius); border: 1px solid var(--line-strong); background: var(--panel-2); color: var(--ink); font: 700 1rem var(--font-num); cursor: pointer; }
.stepper-btn:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); }
.stepper-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.stepper-value { min-width: 3ch; text-align: center; font-weight: 700; font-size: 1.1rem; }
.skill-group { margin-bottom: 18px; }
.skill-group > h3 { color: var(--muted); text-transform: uppercase; font-size: 0.85rem; letter-spacing: 0.08em; }

/* Equipamento */
.equip-group { margin-bottom: 18px; }
.weapon-row { display: grid; grid-template-columns: minmax(0, 1fr) 110px minmax(0, 1.4fr); gap: 10px; align-items: center; padding: 8px 12px; border: 1px solid var(--line); border-radius: var(--radius); margin-bottom: 4px; background: var(--panel); }
.weapon-row.is-selected { border-color: var(--accent); }
.weapon-row small { color: var(--faint); }
.weapon-pick { display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 600; }
.attack-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
.attack-table th { text-align: left; color: var(--faint); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; padding: 4px 6px; border-bottom: 1px solid var(--line-strong); }
.attack-table td { padding: 6px; border-bottom: 1px solid var(--line); }
.attack-table input { width: 5em; font: inherit; color: var(--ink); background: var(--panel-2); border: 1px solid var(--line-strong); border-radius: var(--radius); padding: 4px 6px; }

/* Revisão */
.issue-list { list-style: none; padding: 0; margin: 0 0 16px; display: flex; flex-direction: column; gap: 6px; }
.issue { padding: 8px 12px; border-radius: var(--radius); border-left: 4px solid var(--warn); background: var(--panel); }
.issue-erro { border-left-color: var(--bad); }

/* Painel lateral */
.points-numbers { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 8px; }
.points-numbers > div { display: flex; flex-direction: column; }
.points-numbers .big { font-size: 1.8rem; font-weight: 700; line-height: 1; }
.points-numbers .label { font-size: 0.72rem; color: var(--faint); }
.points-bar.is-bad .big { color: var(--bad); }
.points-bar.is-good .big { color: var(--good); }
.meter { height: 8px; border-radius: 999px; background: var(--panel-2); overflow: hidden; }
.meter-fill { height: 100%; background: var(--accent); transition: width 0.2s; }
.points-bar.is-bad .meter-fill { background: var(--bad); }
.preview-note { margin: 6px 0 0; font-size: 0.8rem; color: var(--info); }
.avatar-placeholder { display: flex; gap: 12px; align-items: center; }
.avatar-placeholder small { display: block; color: var(--faint); }
.avatar-silhouette { width: 56px; height: 72px; border-radius: 28px 28px 8px 8px; background: linear-gradient(var(--panel-2), var(--line-strong)); border: 1px dashed var(--line-strong); }
.advisor-head { display: flex; gap: 10px; align-items: center; margin-bottom: 8px; }
.advisor-head small { display: block; color: var(--faint); }
.bram { image-rendering: pixelated; }
.advisor-empty { color: var(--muted); margin: 0; }
.tip-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
.tip { padding: 8px 10px; border-radius: var(--radius); background: var(--panel-2); border-left: 4px solid var(--info); font-size: 0.88rem; }
.tip p { margin: 2px 0 6px; }
.tip-alerta { border-left-color: var(--bad); }
.tip-sugestao { border-left-color: var(--warn); }
.tip-contexto { border-left-color: var(--info); }
.tip-kind { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--faint); }

/* Gráficos */
.chart { width: 100%; height: auto; display: block; }
.chart-ring { fill: none; stroke: var(--line); }
.chart-ring-base { stroke: var(--line-strong); stroke-dasharray: 3 3; }
.chart-axis { stroke: var(--line); }
.chart-shape { fill: color-mix(in srgb, var(--accent) 35%, transparent); stroke: var(--accent); stroke-width: 2; }
.chart-ghost { fill: none; stroke: var(--info); stroke-width: 1.5; stroke-dasharray: 4 3; }
.chart-label { fill: var(--muted); font: 600 11px var(--font-body); }
.donut { display: flex; gap: 12px; align-items: center; }
.donut svg { width: 120px; flex: none; }
.donut-total { fill: var(--ink); font-size: 18px; font-weight: 700; }
.donut-negative { fill: var(--good); }
.legend { list-style: none; padding: 0; margin: 0; font-size: 0.82rem; display: flex; flex-direction: column; gap: 2px; flex: 1; }
.legend li { display: flex; align-items: center; gap: 6px; }
.legend .num { margin-left: auto; padding-left: 8px; }
.swatch { width: 10px; height: 10px; border-radius: 2px; display: inline-block; }
.swatch-negative { background: var(--good); }

@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; animation: none !important; }
}
```

- [ ] **Step 8: Rodar para ver passar**

Run: `npm test && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 9: Commit**

```bash
git add src/ui
git commit -m "feat: tema taverna, estrutura do app e tela Início" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 17: Gráficos — losango, hexágono e rosca

**Files:**
- Create: `src/ui/charts/geometry.ts`, `src/ui/charts/AttributeDiamond.tsx`, `src/ui/charts/SkillProfileHex.tsx`, `src/ui/charts/PointsDonut.tsx`
- Test: `src/ui/charts/geometry.test.ts`, `src/ui/charts/charts.test.tsx`

**Interfaces:**
- Consumes: `AttrKey` (Task 4); `PROFILE_AXES`, `PROFILE_SHORT_LABEL`, `ProfileAxis` (Task 7); `PointsBreakdown` (Task 10).
- Produces: `interface Point`, `polarPoint(cx, cy, radius, index, count): Point`, `normalize(value, min, max): number`, `radarPolygon(values, min, max, cx, cy, radius): Point[]`, `toPath(points): string`, `interface Arc { start; end }`, `donutArcs(values): Arc[]`, `arcPath(cx, cy, outer, inner, start, end): string`; componentes `AttributeDiamond({ values, ghost? })`, `SkillProfileHex({ profile, ghost? })`, `PointsDonut({ points })`.

- [ ] **Step 1: Escrever os testes**

`src/ui/charts/geometry.test.ts`:

```ts
import { arcPath, donutArcs, normalize, polarPoint, radarPolygon, toPath } from './geometry';

describe('polarPoint', () => {
  it('índice 0 fica no topo', () => {
    const p = polarPoint(100, 100, 50, 0, 4);
    expect(p.x).toBeCloseTo(100);
    expect(p.y).toBeCloseTo(50);
  });
  it('quatro eixos formam um losango', () => {
    const pts = [0, 1, 2, 3].map((i) => polarPoint(100, 100, 50, i, 4));
    expect(pts.map((p) => [Math.round(p.x), Math.round(p.y)])).toEqual([
      [100, 50],
      [150, 100],
      [100, 150],
      [50, 100],
    ]);
  });
});

describe('normalize', () => {
  it('limita entre 0 e 1', () => {
    expect(normalize(10, 6, 18)).toBeCloseTo(1 / 3);
    expect(normalize(30, 6, 18)).toBe(1);
    expect(normalize(1, 6, 18)).toBe(0);
    expect(normalize(5, 5, 5)).toBe(0);
  });
});

test('radarPolygon com valores iguais é regular', () => {
  const pts = radarPolygon([12, 12, 12, 12], 6, 18, 0, 0, 60);
  const radii = pts.map((p) => Math.hypot(p.x, p.y));
  for (const r of radii) expect(r).toBeCloseTo(30);
});

test('toPath fecha o polígono', () => {
  expect(toPath([{ x: 0, y: 0 }, { x: 1, y: 2 }])).toBe('M0.00,0.00 L1.00,2.00 Z');
});

describe('donutArcs', () => {
  it('divide proporcionalmente e ignora negativos', () => {
    expect(donutArcs([10, -5, 30])).toEqual([
      { start: 0, end: 0.25 },
      { start: 0.25, end: 0.25 },
      { start: 0.25, end: 1 },
    ]);
  });
  it('tudo zero não divide por zero', () => {
    expect(donutArcs([0, 0])).toEqual([
      { start: 0, end: 0 },
      { start: 0, end: 0 },
    ]);
  });
});

test('arcPath gera um setor fechado mesmo para o círculo inteiro', () => {
  const d = arcPath(60, 60, 44, 30, 0, 1);
  expect(d.startsWith('M')).toBe(true);
  expect(d.endsWith('Z')).toBe(true);
  expect(d).not.toContain('NaN');
});
```

`src/ui/charts/charts.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { deriveSheet } from '../../character/derive';
import { kael } from '../../character/__fixtures__/characters';
import { AttributeDiamond } from './AttributeDiamond';
import { PointsDonut } from './PointsDonut';
import { SkillProfileHex } from './SkillProfileHex';

const sheet = deriveSheet(kael());

test('losango descreve os atributos', () => {
  render(<AttributeDiamond values={sheet.attributes} />);
  expect(screen.getByRole('img', { name: 'Atributos: ST 12, DX 13, HT 11, IQ 10' })).toBeInTheDocument();
});

test('losango desenha o fantasma da prévia', () => {
  const { container } = render(<AttributeDiamond values={sheet.attributes} ghost={{ ...sheet.attributes, ST: 13 }} />);
  expect(container.querySelector('.chart-ghost')).not.toBeNull();
});

test('hexágono descreve o perfil', () => {
  render(<SkillProfileHex profile={sheet.profile} />);
  expect(screen.getByRole('img', { name: /Corpo 4/ })).toBeInTheDocument();
});

test('rosca mostra o total e a legenda', () => {
  render(<PointsDonut points={sheet.points} />);
  expect(screen.getByRole('img', { name: /Atributos 90/ })).toBeInTheDocument();
  expect(screen.getByText('94')).toBeInTheDocument();
});
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/ui/charts`
Expected: FAIL — imports não resolvem.

- [ ] **Step 3: Criar `src/ui/charts/geometry.ts`**

```ts
export interface Point {
  x: number;
  y: number;
}

/** Ponto no eixo `index` de `count` eixos, começando no topo e girando no sentido horário. */
export function polarPoint(cx: number, cy: number, radius: number, index: number, count: number): Point {
  const angle = -Math.PI / 2 + (2 * Math.PI * index) / count;
  return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
}

export function normalize(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}

export function radarPolygon(values: number[], min: number, max: number, cx: number, cy: number, radius: number): Point[] {
  return values.map((v, i) => polarPoint(cx, cy, radius * normalize(v, min, max), i, values.length));
}

export function toPath(points: Point[]): string {
  return `${points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')} Z`;
}

export interface Arc {
  start: number;
  end: number;
}

/** Frações acumuladas (0 a 1) de cada valor positivo. */
export function donutArcs(values: number[]): Arc[] {
  const positive = values.map((v) => Math.max(0, v));
  const total = positive.reduce((sum, v) => sum + v, 0);
  let cursor = 0;
  return positive.map((v) => {
    const start = cursor;
    cursor += total === 0 ? 0 : v / total;
    return { start, end: cursor };
  });
}

/** Setor de anel entre as frações `start` e `end`. */
export function arcPath(cx: number, cy: number, outer: number, inner: number, start: number, end: number): string {
  const span = Math.min(end - start, 0.9999);
  const a0 = -Math.PI / 2 + 2 * Math.PI * start;
  const a1 = a0 + 2 * Math.PI * span;
  const large = span > 0.5 ? 1 : 0;
  const at = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  return `M${at(outer, a0)} A${outer},${outer} 0 ${large} 1 ${at(outer, a1)} L${at(inner, a1)} A${inner},${inner} 0 ${large} 0 ${at(inner, a0)} Z`;
}
```

- [ ] **Step 4: Criar os componentes**

`src/ui/charts/AttributeDiamond.tsx`:

```tsx
import type { AttrKey } from '../../rules/types';
import { polarPoint, radarPolygon, toPath } from './geometry';

const AXES: AttrKey[] = ['ST', 'DX', 'HT', 'IQ'];
const SIZE = 240;
const C = SIZE / 2;
const R = 80;
const MIN = 6;
const MAX = 18;
const RINGS = [8, 10, 12, 14, 16, 18];

interface Props {
  values: Record<AttrKey, number>;
  ghost?: Record<AttrKey, number> | null;
}

/** Radar de 4 eixos: todos em 10 formam um losango regular. */
export function AttributeDiamond({ values, ghost }: Props) {
  const shape = (v: Record<AttrKey, number>) => toPath(radarPolygon(AXES.map((k) => v[k]), MIN, MAX, C, C, R));
  const label = `Atributos: ${AXES.map((k) => `${k} ${values[k]}`).join(', ')}`;
  return (
    <svg className="chart" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label}>
      {RINGS.map((ring) => (
        <path
          key={ring}
          className={ring === 10 ? 'chart-ring chart-ring-base' : 'chart-ring'}
          d={toPath(radarPolygon(AXES.map(() => ring), MIN, MAX, C, C, R))}
        />
      ))}
      {AXES.map((k, i) => {
        const p = polarPoint(C, C, R, i, AXES.length);
        return <line key={k} className="chart-axis" x1={C} y1={C} x2={p.x} y2={p.y} />;
      })}
      {ghost && <path className="chart-ghost" d={shape(ghost)} />}
      <path className="chart-shape" d={shape(values)} />
      {AXES.map((k, i) => {
        const p = polarPoint(C, C, R + 22, i, AXES.length);
        return (
          <text key={k} className="chart-label" x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle">
            {k} {values[k]}
          </text>
        );
      })}
    </svg>
  );
}
```

`src/ui/charts/SkillProfileHex.tsx`:

```tsx
import { PROFILE_AXES, PROFILE_SHORT_LABEL, type ProfileAxis } from '../../data/types';
import { polarPoint, radarPolygon, toPath } from './geometry';

const SIZE = 260;
const C = SIZE / 2;
const R = 80;

interface Props {
  profile: Record<ProfileAxis, number>;
  ghost?: Record<ProfileAxis, number> | null;
}

/** Hexágono dos pontos gastos em cada perfil de perícia: mostra a "classe" surgindo. */
export function SkillProfileHex({ profile, ghost }: Props) {
  const all = [...PROFILE_AXES.map((a) => profile[a]), ...(ghost ? PROFILE_AXES.map((a) => ghost[a]) : [])];
  const max = Math.max(20, ...all);
  const shape = (p: Record<ProfileAxis, number>) => toPath(radarPolygon(PROFILE_AXES.map((a) => p[a]), 0, max, C, C, R));
  const label = `Perfil de perícias: ${PROFILE_AXES.map((a) => `${PROFILE_SHORT_LABEL[a]} ${profile[a]}`).join(', ')}`;
  return (
    <svg className="chart" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <path key={f} className="chart-ring" d={toPath(PROFILE_AXES.map((_, i) => polarPoint(C, C, R * f, i, PROFILE_AXES.length)))} />
      ))}
      {PROFILE_AXES.map((a, i) => {
        const p = polarPoint(C, C, R, i, PROFILE_AXES.length);
        return <line key={a} className="chart-axis" x1={C} y1={C} x2={p.x} y2={p.y} />;
      })}
      {ghost && <path className="chart-ghost" d={shape(ghost)} />}
      <path className="chart-shape" d={shape(profile)} />
      {PROFILE_AXES.map((a, i) => {
        const p = polarPoint(C, C, R + 26, i, PROFILE_AXES.length);
        return (
          <text key={a} className="chart-label" x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle">
            {PROFILE_SHORT_LABEL[a]} {profile[a]}
          </text>
        );
      })}
    </svg>
  );
}
```

`src/ui/charts/PointsDonut.tsx`:

```tsx
import type { PointsBreakdown } from '../../character/sheet-types';
import { arcPath, donutArcs } from './geometry';

type SliceKey = 'race' | 'attributes' | 'secondary' | 'advantages' | 'skills';

const SLICES: { key: SliceKey; label: string; color: string }[] = [
  { key: 'race', label: 'Raça', color: 'var(--chart-1)' },
  { key: 'attributes', label: 'Atributos', color: 'var(--chart-2)' },
  { key: 'secondary', label: 'Secundárias', color: 'var(--chart-3)' },
  { key: 'advantages', label: 'Vantagens', color: 'var(--chart-4)' },
  { key: 'skills', label: 'Perícias', color: 'var(--chart-5)' },
];

/** Para onde foram os pontos; desvantagens e peculiaridades formam o anel externo. */
export function PointsDonut({ points }: { points: PointsBreakdown }) {
  const values = SLICES.map((s) => points[s.key]);
  const arcs = donutArcs(values);
  const negative = points.disadvantages + points.quirks;
  const negativeFraction = Math.min(1, Math.abs(Math.min(0, negative)) / Math.max(1, points.budget));
  const label = `Pontos: ${SLICES.map((s, i) => `${s.label} ${values[i]}`).join(', ')}, desvantagens ${negative}`;
  return (
    <div className="donut">
      <svg viewBox="0 0 120 120" role="img" aria-label={label}>
        {arcs.map((arc, i) =>
          arc.end > arc.start ? <path key={SLICES[i].key} d={arcPath(60, 60, 44, 30, arc.start, arc.end)} fill={SLICES[i].color} /> : null,
        )}
        {negativeFraction > 0 && <path className="donut-negative" d={arcPath(60, 60, 54, 48, 0, negativeFraction)} />}
        <text className="donut-total num" x="60" y="60" textAnchor="middle" dominantBaseline="middle">
          {points.total}
        </text>
      </svg>
      <ul className="legend">
        {SLICES.map((s, i) => (
          <li key={s.key}>
            <span className="swatch" style={{ background: s.color }} />
            {s.label}
            <span className="num">{values[i]}</span>
          </li>
        ))}
        <li>
          <span className="swatch swatch-negative" />
          Desvantagens
          <span className="num">{negative}</span>
        </li>
      </ul>
    </div>
  );
}
```

- [ ] **Step 5: Rodar para ver passar**

Run: `npx vitest run src/ui/charts && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 6: Commit**

```bash
git add src/ui/charts
git commit -m "feat: gráficos de losango, hexágono de perfil e rosca de pontos" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---
### Task 18: Criador — etapas Identidade, Raça, Aparência, Atributos e Secundárias

**Files:**
- Create: `src/ui/creator/types.ts`, `src/ui/creator/test-utils.tsx`, `src/ui/creator/StepHeader.tsx`, `src/ui/components/Stepper.tsx`, `src/ui/components/ChoiceCard.tsx`, `src/ui/creator/steps/IdentityStep.tsx`, `src/ui/creator/steps/RaceStep.tsx`, `src/ui/creator/steps/AppearanceStep.tsx`, `src/ui/creator/steps/AttributesStep.tsx`, `src/ui/creator/steps/SecondaryStep.tsx`
- Test: `src/ui/creator/steps/basic-steps.test.tsx`

**Interfaces:**
- Consumes: `Character`, `CharacterRecipe`, `createCharacter` (Task 9); `Sheet`, `deriveSheet` (Task 11); `raceCost` (Task 10); `GAME_DATA`, `findTrait` (Task 8); `usePreview` (Task 14); `attributeCost`, `secondaryCost`, `SecondaryKey`, `successChance`, `formatPercent` (Task 4); `formatCost`, `formatDecimal`, `numberOrNull`, `ATTR_INFO`, `SECONDARY_LABEL` (Task 16).
- Produces: `interface StepProps { character: Character; sheet: Sheet; update: (recipe: CharacterRecipe) => void }`; `StepHarness`, `renderStep(Step, initial?) → { ...render, current(): Character }`; `StepHeader({ title, hint? })`; `Stepper({ label, value, onDecrement, onIncrement, canDecrement?, canIncrement?, onPreviewIncrement?, onPreviewEnd? })` (botões com nome acessível `Diminuir <label>` e `Aumentar <label>`, grupo com nome `<label>`); `ChoiceCard({ title, cost, selected?, disabled?, badge?, summary?, why?, caution?, children?, onPreviewStart?, onPreviewEnd? })` (renderiza `<article aria-label={title}>`); componentes `IdentityStep`, `RaceStep`, `AppearanceStep`, `AttributesStep`, `SecondaryStep`, todos com `StepProps`.

- [ ] **Step 1: Criar a base compartilhada das etapas**

`src/ui/creator/types.ts`:

```ts
import type { Sheet } from '../../character/sheet-types';
import type { Character, CharacterRecipe } from '../../character/types';

export interface StepProps {
  character: Character;
  sheet: Sheet;
  update: (recipe: CharacterRecipe) => void;
}
```

`src/ui/creator/test-utils.tsx`:

```tsx
import { render } from '@testing-library/react';
import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { deriveSheet } from '../../character/derive';
import { createCharacter } from '../../character/factory';
import type { Character, CharacterRecipe } from '../../character/types';
import type { StepProps } from './types';

interface HarnessProps {
  Step: ComponentType<StepProps>;
  initial: Character;
  onChange: (character: Character) => void;
}

/** Renderiza uma etapa com estado local, como o Criador faz com o store. */
export function StepHarness({ Step, initial, onChange }: HarnessProps) {
  const [character, setCharacter] = useState(initial);
  const sheet = useMemo(() => deriveSheet(character), [character]);
  useEffect(() => onChange(character), [character, onChange]);
  const update = (recipe: CharacterRecipe) =>
    setCharacter((previous) => {
      const draft = structuredClone(previous);
      recipe(draft);
      return draft;
    });
  return (
    <>
      <Step character={character} sheet={sheet} update={update} />
      <output data-testid="gasto">{sheet.points.total}</output>
    </>
  );
}

export function renderStep(Step: ComponentType<StepProps>, initial: Character = createCharacter()) {
  let latest = initial;
  const onChange = (character: Character) => {
    latest = character;
  };
  const result = render(<StepHarness Step={Step} initial={initial} onChange={onChange} />);
  return { ...result, current: () => latest };
}
```

`src/ui/creator/StepHeader.tsx`:

```tsx
export function StepHeader({ title, hint }: { title: string; hint?: string }) {
  return (
    <header className="step-header">
      <h2>{title}</h2>
      {hint && <p className="hint">{hint}</p>}
    </header>
  );
}
```

`src/ui/components/Stepper.tsx`:

```tsx
import type { ReactNode } from 'react';

interface StepperProps {
  label: string;
  value: ReactNode;
  onDecrement: () => void;
  onIncrement: () => void;
  canDecrement?: boolean;
  canIncrement?: boolean;
  onPreviewIncrement?: () => void;
  onPreviewEnd?: () => void;
}

export function Stepper({
  label,
  value,
  onDecrement,
  onIncrement,
  canDecrement = true,
  canIncrement = true,
  onPreviewIncrement,
  onPreviewEnd,
}: StepperProps) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" className="stepper-btn" aria-label={`Diminuir ${label}`} disabled={!canDecrement} onClick={onDecrement}>
        −
      </button>
      <span className="stepper-value num">{value}</span>
      <button
        type="button"
        className="stepper-btn"
        aria-label={`Aumentar ${label}`}
        disabled={!canIncrement}
        onClick={onIncrement}
        onMouseEnter={onPreviewIncrement}
        onMouseLeave={onPreviewEnd}
        onFocus={onPreviewIncrement}
        onBlur={onPreviewEnd}
      >
        +
      </button>
    </div>
  );
}
```

`src/ui/components/ChoiceCard.tsx`:

```tsx
import type { ReactNode } from 'react';
import { formatCost } from '../format';

interface ChoiceCardProps {
  title: string;
  cost: number | null;
  selected?: boolean;
  disabled?: boolean;
  badge?: string | null;
  summary?: string;
  why?: string;
  caution?: string;
  children?: ReactNode;
  onPreviewStart?: () => void;
  onPreviewEnd?: () => void;
}

export function ChoiceCard({
  title,
  cost,
  selected = false,
  disabled = false,
  badge,
  summary,
  why,
  caution,
  children,
  onPreviewStart,
  onPreviewEnd,
}: ChoiceCardProps) {
  const classes = ['choice-card', selected ? 'is-selected' : '', disabled ? 'is-disabled' : ''].filter(Boolean).join(' ');
  return (
    <article className={classes} aria-label={title} onMouseEnter={onPreviewStart} onMouseLeave={onPreviewEnd}>
      <header className="choice-card-head">
        <h3>{title}</h3>
        {cost !== null && <span className={`cost-badge num ${cost < 0 ? 'neg' : 'pos'}`}>{formatCost(cost)}</span>}
      </header>
      {badge && <span className="source-badge">{badge}</span>}
      {summary && <p className="choice-summary">{summary}</p>}
      {(why || caution) && (
        <dl className="choice-notes">
          {why && (
            <>
              <dt>Por que pegar</dt>
              <dd>{why}</dd>
            </>
          )}
          {caution && (
            <>
              <dt>Cuidado</dt>
              <dd>{caution}</dd>
            </>
          )}
        </dl>
      )}
      {children && <div className="choice-actions">{children}</div>}
    </article>
  );
}
```

- [ ] **Step 2: Escrever os testes**

`src/ui/creator/steps/basic-steps.test.tsx`:

```tsx
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createCharacter } from '../../../character/factory';
import { renderStep } from '../test-utils';
import { AppearanceStep } from './AppearanceStep';
import { AttributesStep } from './AttributesStep';
import { IdentityStep } from './IdentityStep';
import { RaceStep } from './RaceStep';
import { SecondaryStep } from './SecondaryStep';

describe('IdentityStep', () => {
  it('edita nome, jogador e conceito', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(IdentityStep);
    await user.clear(screen.getByLabelText('Nome'));
    await user.type(screen.getByLabelText('Nome'), 'Kael');
    await user.type(screen.getByLabelText('Jogador'), 'Ana');
    await user.type(screen.getByLabelText('Conceito em uma frase'), 'Mercenário');
    expect(current().identity).toMatchObject({ name: 'Kael', player: 'Ana', concept: 'Mercenário' });
  });
});

describe('RaceStep', () => {
  it('mostra custo e traços e escolhe Anão', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(RaceStep);
    const anao = screen.getByRole('article', { name: 'Anão' });
    expect(within(anao).getByText('+15')).toBeInTheDocument();
    expect(within(anao).getByText('Provisório')).toBeInTheDocument();
    expect(within(anao).getByText('HT +1')).toBeInTheDocument();
    expect(within(anao).getByText('Deslocamento -1')).toBeInTheDocument();
    await user.click(within(anao).getByRole('button', { name: 'Escolher Anão' }));
    expect(current().raceId).toBe('anao');
    expect(screen.getByTestId('gasto')).toHaveTextContent('15');
    expect(within(screen.getByRole('article', { name: 'Anão' })).getByRole('button', { name: 'Escolhida' })).toBeInTheDocument();
  });
});

describe('AppearanceStep', () => {
  it('guarda números e campo vazio vira null', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AppearanceStep);
    await user.type(screen.getByLabelText('Altura (cm)'), '175');
    expect(current().identity.heightCm).toBe(175);
    await user.clear(screen.getByLabelText('Altura (cm)'));
    expect(current().identity.heightCm).toBeNull();
    await user.type(screen.getByLabelText('Descrição'), 'Cicatriz no queixo');
    expect(current().identity.appearanceNotes).toBe('Cicatriz no queixo');
  });
});

describe('AttributesStep', () => {
  it('sobe ST e mostra o custo', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AttributesStep);
    await user.click(screen.getByRole('button', { name: 'Aumentar ST' }));
    await user.click(screen.getByRole('button', { name: 'Aumentar ST' }));
    expect(current().attributes.ST).toBe(12);
    expect(screen.getByTestId('gasto')).toHaveTextContent('20');
    expect(screen.getByText('+20 pts')).toBeInTheDocument();
  });

  it('mostra o valor final com o bônus racial separado', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    renderStep(AttributesStep, c);
    expect(screen.getByRole('group', { name: 'HT' })).toHaveTextContent('11');
    expect(screen.getByText('+1 da raça')).toBeInTheDocument();
  });

  it('não desce abaixo de 1', () => {
    const c = createCharacter();
    c.attributes.DX = 1;
    renderStep(AttributesStep, c);
    expect(screen.getByRole('button', { name: 'Diminuir DX' })).toBeDisabled();
  });
});

describe('SecondaryStep', () => {
  it('compra PV e mostra Vel. Básica com vírgula e Esquiva', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(SecondaryStep);
    await user.click(screen.getByRole('button', { name: 'Aumentar Pontos de Vida (PV)' }));
    expect(current().secondaryDeltas.HP).toBe(1);
    expect(screen.getByTestId('gasto')).toHaveTextContent('2');
    expect(screen.getByRole('group', { name: 'Velocidade Básica' })).toHaveTextContent('5,00');
    expect(screen.getByText('Esquiva').closest('.attr-row')).toHaveTextContent('8');
  });
});
```

- [ ] **Step 3: Rodar para ver falhar**

Run: `npx vitest run src/ui/creator`
Expected: FAIL — imports das etapas não resolvem.

- [ ] **Step 4: Criar `IdentityStep` e `AppearanceStep`**

`src/ui/creator/steps/IdentityStep.tsx`:

```tsx
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function IdentityStep({ character, update }: StepProps) {
  const { identity } = character;
  return (
    <section className="step">
      <StepHeader title="Quem é seu personagem?" hint="Comece pelo básico. Dá para mudar tudo depois." />
      <div className="form-grid">
        <label className="field">
          Nome
          <input
            value={identity.name}
            onChange={(e) =>
              update((d) => {
                d.identity.name = e.target.value;
              })
            }
          />
        </label>
        <label className="field">
          Jogador
          <input
            value={identity.player}
            onChange={(e) =>
              update((d) => {
                d.identity.player = e.target.value;
              })
            }
          />
        </label>
        <label className="field field-wide">
          Conceito em uma frase
          <textarea
            rows={2}
            placeholder="ex.: mercenário anão que perdeu o clã"
            value={identity.concept}
            onChange={(e) =>
              update((d) => {
                d.identity.concept = e.target.value;
              })
            }
          />
        </label>
      </div>
    </section>
  );
}
```

`src/ui/creator/steps/AppearanceStep.tsx`:

```tsx
import { numberOrNull } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function AppearanceStep({ character, update }: StepProps) {
  const { identity } = character;
  return (
    <section className="step">
      <StepHeader
        title="Aparência"
        hint="Idade, altura e peso vão para a ficha. O avatar em pixel art com cabeças prontas chega na próxima versão do app."
      />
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
            placeholder="cabelo, cicatrizes, roupas, jeito de falar..."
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

- [ ] **Step 5: Criar `RaceStep`**

`src/ui/creator/steps/RaceStep.tsx`:

```tsx
import { raceCost } from '../../../character/derive-points';
import { GAME_DATA, findTrait } from '../../../data';
import type { RaceDef } from '../../../data/types';
import type { SecondaryKey } from '../../../rules/costs';
import { ATTR_KEYS } from '../../../rules/types';
import { usePreview } from '../../../store/preview';
import { ChoiceCard } from '../../components/ChoiceCard';
import { formatCost } from '../../format';
import { SECONDARY_LABEL } from '../../labels';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function describeRace(race: RaceDef): string[] {
  const lines: string[] = [];
  for (const k of ATTR_KEYS) {
    const mod = race.attrMods[k];
    if (mod) lines.push(`${k} ${formatCost(mod)}`);
  }
  for (const [key, mod] of Object.entries(race.secondaryMods) as [SecondaryKey, number][]) {
    if (mod) lines.push(`${SECONDARY_LABEL[key]} ${formatCost(mod)}`);
  }
  for (const id of race.traitIds) {
    const trait = findTrait(GAME_DATA, id);
    if (trait) lines.push(`${trait.name} (${formatCost(trait.cost)})`);
  }
  if (lines.length === 0) lines.push('Sem modificadores: todos os pontos ficam livres.');
  return lines;
}

export function RaceStep({ character, update }: StepProps) {
  const setPatch = usePreview((s) => s.setPatch);
  return (
    <section className="step">
      <StepHeader
        title="Escolha a raça"
        hint="A raça já vem com atributos e traços prontos; o custo dela sai dos seus pontos."
      />
      <div className="card-grid">
        {GAME_DATA.races.map((race) => {
          const selected = character.raceId === race.id;
          return (
            <ChoiceCard
              key={race.id}
              title={race.name}
              cost={raceCost(race, GAME_DATA)}
              selected={selected}
              badge={race.provisional ? 'Provisório' : null}
              summary={race.summary}
              onPreviewStart={() =>
                setPatch((d) => {
                  d.raceId = race.id;
                })
              }
              onPreviewEnd={() => setPatch(null)}
            >
              <ul className="race-traits">
                {describeRace(race).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <button
                type="button"
                className={selected ? 'btn btn-primary' : 'btn'}
                aria-pressed={selected}
                onClick={() =>
                  update((d) => {
                    d.raceId = race.id;
                  })
                }
              >
                {selected ? 'Escolhida' : `Escolher ${race.name}`}
              </button>
            </ChoiceCard>
          );
        })}
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Criar `AttributesStep` e `SecondaryStep`**

`src/ui/creator/steps/AttributesStep.tsx`:

```tsx
import { attributeCost } from '../../../rules/costs';
import { formatPercent, successChance } from '../../../rules/probability';
import { ATTR_KEYS } from '../../../rules/types';
import { usePreview } from '../../../store/preview';
import { Stepper } from '../../components/Stepper';
import { formatCost } from '../../format';
import { ATTR_INFO } from '../../labels';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function AttributesStep({ character, sheet, update }: StepProps) {
  const setPatch = usePreview((s) => s.setPatch);
  return (
    <section className="step">
      <StepHeader
        title="Atributos"
        hint="Todos começam em 10. ST e HT custam 10 pontos por nível; DX e IQ custam 20, porque alimentam muitas perícias."
      />
      <div className="attr-list">
        {ATTR_KEYS.map((k) => {
          const purchased = character.attributes[k];
          const raceMod = sheet.race.attrMods[k] ?? 0;
          const cost = attributeCost(k, purchased);
          return (
            <div className="attr-row" key={k}>
              <div className="attr-name">
                <strong>{k}</strong> <span>{ATTR_INFO[k].name}</span>
                <small>Alimenta: {ATTR_INFO[k].feeds}</small>
              </div>
              <Stepper
                label={k}
                value={sheet.attributes[k]}
                canDecrement={purchased > 1}
                canIncrement={purchased < 20}
                onDecrement={() =>
                  update((d) => {
                    d.attributes[k] -= 1;
                  })
                }
                onIncrement={() =>
                  update((d) => {
                    d.attributes[k] += 1;
                  })
                }
                onPreviewIncrement={() =>
                  setPatch((d) => {
                    d.attributes[k] += 1;
                  })
                }
                onPreviewEnd={() => setPatch(null)}
              />
              <div className="attr-meta">
                <span className={`num cost${cost !== 0 ? ' spent' : ''}`}>{formatCost(cost)} pts</span>
                {raceMod !== 0 && <small>{formatCost(raceMod)} da raça</small>}
                <small>Teste direto: {formatPercent(successChance(sheet.attributes[k]))}</small>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
```

`src/ui/creator/steps/SecondaryStep.tsx`:

```tsx
import type { Sheet } from '../../../character/sheet-types';
import { secondaryCost, type SecondaryKey } from '../../../rules/costs';
import { usePreview } from '../../../store/preview';
import { Stepper } from '../../components/Stepper';
import { formatCost, formatDecimal } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

interface Row {
  key: SecondaryKey;
  label: string;
  base: string;
  value: (s: Sheet) => string;
  canDecrement: (s: Sheet) => boolean;
}

const ROWS: Row[] = [
  { key: 'HP', label: 'Pontos de Vida (PV)', base: 'padrão = ST · 2 pts cada', value: (s) => String(s.secondary.HP), canDecrement: (s) => s.secondary.HP > 1 },
  { key: 'Will', label: 'Vontade', base: 'padrão = IQ · 5 pts cada', value: (s) => String(s.secondary.Will), canDecrement: (s) => s.secondary.Will > 1 },
  { key: 'Per', label: 'Percepção', base: 'padrão = IQ · 5 pts cada', value: (s) => String(s.secondary.Per), canDecrement: (s) => s.secondary.Per > 1 },
  { key: 'FP', label: 'Pontos de Fadiga (PF)', base: 'padrão = HT · 3 pts cada', value: (s) => String(s.secondary.FP), canDecrement: (s) => s.secondary.FP > 1 },
  { key: 'SpeedQuarters', label: 'Velocidade Básica', base: 'padrão = (DX + HT) ÷ 4 · 5 pts por +0,25', value: (s) => formatDecimal(s.secondary.basicSpeed), canDecrement: (s) => s.secondary.basicSpeed > 0.25 },
  { key: 'Move', label: 'Deslocamento', base: 'padrão = Vel. Básica sem fração · 5 pts cada', value: (s) => String(s.secondary.basicMove), canDecrement: (s) => s.secondary.basicMove > 0 },
];

export function SecondaryStep({ character, sheet, update }: StepProps) {
  const setPatch = usePreview((s) => s.setPatch);
  return (
    <section className="step">
      <StepHeader
        title="Características secundárias"
        hint="Já vêm calculadas dos atributos. Ajuste aqui só o que quiser diferente do padrão."
      />
      <div className="attr-list">
        {ROWS.map((row) => {
          const cost = secondaryCost(row.key, character.secondaryDeltas[row.key]);
          return (
            <div className="attr-row" key={row.key}>
              <div className="attr-name">
                <strong>{row.label}</strong>
                <small>{row.base}</small>
              </div>
              <Stepper
                label={row.label}
                value={row.value(sheet)}
                canDecrement={row.canDecrement(sheet)}
                onDecrement={() =>
                  update((d) => {
                    d.secondaryDeltas[row.key] -= 1;
                  })
                }
                onIncrement={() =>
                  update((d) => {
                    d.secondaryDeltas[row.key] += 1;
                  })
                }
                onPreviewIncrement={() =>
                  setPatch((d) => {
                    d.secondaryDeltas[row.key] += 1;
                  })
                }
                onPreviewEnd={() => setPatch(null)}
              />
              <div className="attr-meta">
                <span className={`num cost${cost !== 0 ? ' spent' : ''}`}>{formatCost(cost)} pts</span>
              </div>
            </div>
          );
        })}
        <div className="attr-row">
          <div className="attr-name">
            <strong>Esquiva</strong>
            <small>Vel. Básica sem fração + 3 · sempre calculada</small>
          </div>
          <span className="stepper-value num">{sheet.secondary.dodge}</span>
          <div className="attr-meta">
            <span className="num muted">—</span>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 7: Rodar para ver passar**

Run: `npx vitest run src/ui/creator && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 8: Commit**

```bash
git add src/ui
git commit -m "feat: etapas de identidade, raça, aparência, atributos e secundárias" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 19: Criador — vantagens, desvantagens e peculiaridades

**Files:**
- Create: `src/ui/creator/steps/TraitsStep.tsx`
- Test: `src/ui/creator/steps/traits-step.test.tsx`

**Interfaces:**
- Consumes: `StepProps`, `renderStep`, `StepHeader`, `ChoiceCard` (Task 18); `GAME_DATA` (Task 8); `TRAIT_CATEGORIES`, `TRAIT_CATEGORY_LABEL`, `SOURCE_LABEL`, `TraitCategory` (Task 7); `newId` (Task 9); `usePreview` (Task 14); `formatCost`, `normalizeText`, `numberOrNull` (Task 16).
- Produces: `AdvantagesStep(props: StepProps)`, `DisadvantagesStep(props: StepProps)`.

- [ ] **Step 1: Escrever os testes**

`src/ui/creator/steps/traits-step.test.tsx`:

```tsx
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createCharacter } from '../../../character/factory';
import { renderStep } from '../test-utils';
import { AdvantagesStep, DisadvantagesStep } from './TraitsStep';

const cardNames = () => screen.getAllByRole('article').map((a) => a.getAttribute('aria-label'));

describe('AdvantagesStep', () => {
  it('pega e solta uma vantagem', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AdvantagesStep);
    const card = screen.getByRole('article', { name: 'Reflexos em Combate' });
    await user.click(within(card).getByRole('button', { name: 'Pegar' }));
    expect(current().advantages).toEqual([{ id: 'reflexos-combate' }]);
    expect(screen.getByTestId('gasto')).toHaveTextContent('15');
    await user.click(within(screen.getByRole('article', { name: 'Reflexos em Combate' })).getByRole('button', { name: 'Remover' }));
    expect(current().advantages).toEqual([]);
  });

  it('filtra por busca sem acento e por categoria', async () => {
    const user = userEvent.setup();
    renderStep(AdvantagesStep);
    await user.type(screen.getByLabelText('Buscar'), 'resistencia');
    expect(cardNames()).toEqual(['Resistência a Veneno']);
    await user.clear(screen.getByLabelText('Buscar'));
    await user.click(screen.getByRole('button', { name: 'Social' }));
    expect(cardNames()).toEqual(['Rico (Confortável)', 'Rico (Abastado)']);
  });

  it('traço da raça aparece travado', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    renderStep(AdvantagesStep, c);
    const card = screen.getByRole('article', { name: 'Robustez (RD Natural 1)' });
    expect(within(card).getByText('Da raça')).toBeInTheDocument();
    expect(within(card).queryByRole('button')).not.toBeInTheDocument();
  });

  it('vantagem personalizada exige nome e custo válido', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AdvantagesStep);
    const submit = screen.getByRole('button', { name: 'Adicionar vantagem' });
    const costInput = screen.getByLabelText('Custo em pontos');
    await user.type(screen.getByLabelText('Nome'), 'Visão Aguçada');
    await user.type(costInput, 'abc');
    expect(submit).toBeDisabled();
    await user.clear(costInput);
    await user.type(costInput, '0');
    expect(submit).toBeDisabled();
    await user.clear(costInput);
    await user.type(costInput, '-5');
    expect(submit).toBeEnabled();
    await user.click(submit);
    expect(current().customAdvantages).toEqual([{ id: expect.any(String), name: 'Visão Aguçada', cost: 5 }]);
    await user.click(screen.getByRole('button', { name: 'Remover Visão Aguçada' }));
    expect(current().customAdvantages).toEqual([]);
  });
});

describe('DisadvantagesStep', () => {
  it('soma desvantagens e mostra o limite', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(DisadvantagesStep);
    await user.click(within(screen.getByRole('article', { name: 'Ganância' })).getByRole('button', { name: 'Pegar' }));
    expect(current().disadvantages).toEqual([{ id: 'ganancia' }]);
    expect(screen.getByText('Desvantagens: -15 de -40')).toBeInTheDocument();
    expect(screen.getByTestId('gasto')).toHaveTextContent('-15');
  });

  it('desvantagem personalizada fica negativa', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(DisadvantagesStep);
    await user.type(screen.getByLabelText('Nome'), 'Fobia de Aranhas');
    await user.type(screen.getByLabelText('Custo em pontos'), '5');
    await user.click(screen.getByRole('button', { name: 'Adicionar desvantagem' }));
    expect(current().customDisadvantages[0]).toMatchObject({ name: 'Fobia de Aranhas', cost: -5 });
  });

  it('aceita até 5 peculiaridades', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(DisadvantagesStep);
    for (const quirk of ['a', 'b', 'c', 'd', 'e']) {
      await user.type(screen.getByLabelText('Nova peculiaridade'), quirk);
      await user.click(screen.getByRole('button', { name: 'Adicionar peculiaridade' }));
    }
    expect(current().quirks).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(screen.getByLabelText('Nova peculiaridade')).toBeDisabled();
    expect(screen.getByTestId('gasto')).toHaveTextContent('-5');
  });
});
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/ui/creator/steps/traits-step.test.tsx`
Expected: FAIL — `Failed to resolve import "./TraitsStep"`.

- [ ] **Step 3: Criar `src/ui/creator/steps/TraitsStep.tsx`**

```tsx
import { useState } from 'react';
import { newId } from '../../../character/factory';
import type { Character } from '../../../character/types';
import { GAME_DATA } from '../../../data';
import { SOURCE_LABEL, TRAIT_CATEGORIES, TRAIT_CATEGORY_LABEL, type TraitCategory } from '../../../data/types';
import { usePreview } from '../../../store/preview';
import { ChoiceCard } from '../../components/ChoiceCard';
import { formatCost, normalizeText, numberOrNull } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

type TraitKind = 'vantagens' | 'desvantagens';

const CONFIG = {
  vantagens: {
    title: 'Vantagens',
    hint: 'Talentos e qualidades que custam pontos. Passe o mouse num cartão para ver o efeito no orçamento.',
    picks: 'advantages',
    custom: 'customAdvantages',
    singular: 'vantagem',
  },
  desvantagens: {
    title: 'Desvantagens',
    hint: 'Defeitos que devolvem pontos. O limite da mesa é −40; traços da raça e peculiaridades não contam.',
    picks: 'disadvantages',
    custom: 'customDisadvantages',
    singular: 'desvantagem',
  },
} as const;

const FILTERS = ['todas', ...TRAIT_CATEGORIES] as const;

function togglePick(draft: Character, kind: TraitKind, id: string): void {
  const picks = draft[CONFIG[kind].picks];
  const index = picks.findIndex((p) => p.id === id);
  if (index >= 0) picks.splice(index, 1);
  else picks.push({ id });
}

function TraitsStep({ kind, character, sheet, update }: StepProps & { kind: TraitKind }) {
  const config = CONFIG[kind];
  const list = kind === 'vantagens' ? GAME_DATA.advantages : GAME_DATA.disadvantages;
  const setPatch = usePreview((s) => s.setPatch);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<TraitCategory | 'todas'>('todas');
  const racial = new Set(sheet.race.traitIds);
  const picked = new Set(character[config.picks].map((p) => p.id));
  const q = normalizeText(query);
  const visible = list.filter((t) => (category === 'todas' || t.category === category) && normalizeText(t.name).includes(q));

  return (
    <section className="step">
      <StepHeader title={config.title} hint={config.hint} />
      {kind === 'desvantagens' && (
        <p className={`num${sheet.points.disadvantages < sheet.points.disadvantageLimit ? ' bad' : ''}`}>
          Desvantagens: {sheet.points.disadvantages} de {sheet.points.disadvantageLimit}
        </p>
      )}
      <div className="filters">
        <label className="field">
          Buscar
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        {FILTERS.map((filter) => (
          <button key={filter} type="button" className="chip" aria-pressed={category === filter} onClick={() => setCategory(filter)}>
            {filter === 'todas' ? 'Todas' : TRAIT_CATEGORY_LABEL[filter]}
          </button>
        ))}
      </div>
      <div className="card-grid">
        {visible.map((t) => {
          const fromRace = racial.has(t.id);
          const selected = fromRace || picked.has(t.id);
          return (
            <ChoiceCard
              key={t.id}
              title={t.name}
              cost={t.cost}
              selected={selected}
              disabled={fromRace}
              badge={t.source === 'provisorio' ? SOURCE_LABEL[t.source] : null}
              summary={t.summary}
              why={t.why}
              caution={t.caution}
              onPreviewStart={fromRace ? undefined : () => setPatch((d) => togglePick(d, kind, t.id))}
              onPreviewEnd={() => setPatch(null)}
            >
              {fromRace ? (
                <span className="badge badge-muted">Da raça</span>
              ) : (
                <button
                  type="button"
                  className={selected ? 'btn btn-primary' : 'btn'}
                  aria-pressed={selected}
                  onClick={() => update((d) => togglePick(d, kind, t.id))}
                >
                  {selected ? 'Remover' : 'Pegar'}
                </button>
              )}
            </ChoiceCard>
          );
        })}
      </div>
      {visible.length === 0 && <p className="hint">Nada encontrado com esse filtro.</p>}
      <CustomTraits kind={kind} character={character} update={update} />
    </section>
  );
}

function CustomTraits({ kind, character, update }: { kind: TraitKind; character: Character; update: StepProps['update'] }) {
  const config = CONFIG[kind];
  const [name, setName] = useState('');
  const [cost, setCost] = useState('');
  const parsed = numberOrNull(cost);
  const value = parsed === null ? 0 : Math.abs(Math.trunc(parsed));
  const valid = name.trim() !== '' && value !== 0;
  const list = character[config.custom];

  const add = () => {
    if (!valid) return;
    const trimmed = name.trim();
    update((d) => {
      d[config.custom].push({ id: newId(), name: trimmed, cost: kind === 'vantagens' ? value : -value });
    });
    setName('');
    setCost('');
  };

  return (
    <section className="subsection">
      <h3>{kind === 'vantagens' ? 'Vantagem personalizada' : 'Desvantagem personalizada'}</h3>
      <p className="hint">Para algo combinado com o mestre que não está na lista.</p>
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <label className="field">
          Nome
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          Custo em pontos
          <input inputMode="numeric" value={cost} onChange={(e) => setCost(e.target.value)} />
        </label>
        <button type="submit" className="btn" disabled={!valid}>
          Adicionar {config.singular}
        </button>
      </form>
      {list.length > 0 && (
        <ul className="chip-list">
          {list.map((t) => (
            <li key={t.id} className="chip">
              {t.name} <span className="num">{formatCost(t.cost)}</span>
              <button
                type="button"
                aria-label={`Remover ${t.name}`}
                onClick={() =>
                  update((d) => {
                    d[config.custom] = d[config.custom].filter((x) => x.id !== t.id);
                  })
                }
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function QuirksEditor({ character, update }: StepProps) {
  const [text, setText] = useState('');
  const full = character.quirks.length >= 5;
  return (
    <section className="subsection">
      <h3>Peculiaridades (−1 ponto cada, até 5)</h3>
      <p className="hint">Pequenas manias que dão cor ao personagem: "assobia quando está nervoso", "não come peixe".</p>
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = text.trim();
          if (!trimmed || full) return;
          update((d) => {
            d.quirks.push(trimmed);
          });
          setText('');
        }}
      >
        <label className="field">
          Nova peculiaridade
          <input value={text} disabled={full} onChange={(e) => setText(e.target.value)} />
        </label>
        <button type="submit" className="btn" disabled={full || text.trim() === ''}>
          Adicionar peculiaridade
        </button>
      </form>
      <ul className="chip-list">
        {character.quirks.map((quirk, index) => (
          <li key={`${quirk}-${index}`} className="chip">
            {quirk}
            <button
              type="button"
              aria-label={`Remover ${quirk}`}
              onClick={() =>
                update((d) => {
                  d.quirks.splice(index, 1);
                })
              }
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AdvantagesStep(props: StepProps) {
  return <TraitsStep kind="vantagens" {...props} />;
}

export function DisadvantagesStep(props: StepProps) {
  return (
    <>
      <TraitsStep kind="desvantagens" {...props} />
      <QuirksEditor {...props} />
    </>
  );
}
```

- [ ] **Step 4: Rodar para ver passar**

Run: `npx vitest run src/ui/creator && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ui/creator
git commit -m "feat: etapas de vantagens, desvantagens e peculiaridades" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 20: Criador — perícias e equipamento

**Files:**
- Create: `src/ui/creator/steps/SkillsStep.tsx`, `src/ui/creator/steps/EquipmentStep.tsx`
- Test: `src/ui/creator/steps/skills-equipment.test.tsx`

**Interfaces:**
- Consumes: `StepProps`, `renderStep`, `StepHeader`, `Stepper` (Task 18); `GAME_DATA` (Task 8); `SKILL_GROUPS`, `SKILL_GROUP_LABEL`, `WEAPON_KIND_LABEL`, `WeaponDef`, `WeaponKind` (Task 7); `skillLevel`, `skillRelativeLevel`, `formatRelative`, `stepSkillPoints`, `DIFFICULTY_LABEL`, `SKILL_ATTR_LABEL`, `successChance`, `formatPercent` (Task 4); `meleeDamage`, `bowDamage`, `formatDice` (Task 5); `newId` (Task 9); `usePreview` (Task 14); `formatCost`, `normalizeText`, `numberOrNull` (Task 16); fixture `kael` (Task 11).
- Produces: `SkillsStep(props: StepProps)`, `EquipmentStep(props: StepProps)`, `setSkillPoints(draft, id, points)`, `weaponDamageAt(weapon, st): string`, `weaponFacts(weapon): string`.

- [ ] **Step 1: Escrever os testes**

`src/ui/creator/steps/skills-equipment.test.tsx`:

```tsx
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { kael } from '../../../character/__fixtures__/characters';
import { createCharacter } from '../../../character/factory';
import { renderStep } from '../test-utils';
import { EquipmentStep } from './EquipmentStep';
import { SkillsStep } from './SkillsStep';

describe('SkillsStep', () => {
  it('compra pontos pela tabela e mostra o NH', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.attributes.DX = 13;
    const { current } = renderStep(SkillsStep, c);
    const up = screen.getByRole('button', { name: 'Aumentar Espadas de Lâmina Larga' });
    await user.click(up);
    await user.click(up);
    await user.click(up);
    expect(current().skills).toEqual([{ id: 'lamina-larga', points: 4 }]);
    const row = screen.getByRole('group', { name: 'Espadas de Lâmina Larga' }).closest('.skill-row') as HTMLElement;
    expect(within(row).getByText('NH 14')).toBeInTheDocument();
    expect(within(row).getByText(/DX\+1/)).toBeInTheDocument();
  });

  it('voltar a 0 remove a perícia', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(SkillsStep);
    await user.click(screen.getByRole('button', { name: 'Aumentar Faca' }));
    await user.click(screen.getByRole('button', { name: 'Diminuir Faca' }));
    expect(current().skills).toEqual([]);
  });

  it('busca sem acento', async () => {
    const user = userEvent.setup();
    renderStep(SkillsStep);
    await user.type(screen.getByLabelText('Buscar perícia'), 'lamina');
    expect(screen.getAllByRole('group').map((g) => g.getAttribute('aria-label'))).toEqual(['Espadas de Lâmina Larga']);
  });

  it('cria, usa e remove perícia personalizada', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(SkillsStep);
    await user.type(screen.getByLabelText('Nome da perícia'), 'Rastrear');
    await user.selectOptions(screen.getByLabelText('Atributo'), 'Per');
    await user.click(screen.getByRole('button', { name: 'Adicionar perícia' }));
    const custom = current().customSkills[0];
    expect(custom).toMatchObject({ name: 'Rastrear', attr: 'Per', diff: 'M' });
    await user.click(screen.getByRole('button', { name: 'Aumentar Rastrear' }));
    expect(current().skills).toEqual([{ id: custom.id, points: 1 }]);
    await user.click(screen.getByRole('button', { name: 'Remover Rastrear' }));
    expect(current().customSkills).toEqual([]);
    expect(current().skills).toEqual([]);
  });
});

describe('EquipmentStep', () => {
  it('mostra o dano na ST atual e equipa a arma', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.attributes = { ST: 12, DX: 13, IQ: 10, HT: 10 };
    c.skills = [{ id: 'lamina-larga', points: 4 }];
    const { current } = renderStep(EquipmentStep, c);
    const box = screen.getByRole('checkbox', { name: 'Espada Larga' });
    expect(box.closest('.weapon-row')).toHaveTextContent('1d+3 corte');
    await user.click(box);
    expect(current().equipment.weaponIds).toEqual(['espada-larga']);
    const summary = screen.getByRole('region', { name: 'Resumo de combate' });
    expect(within(summary).getByRole('cell', { name: '14' })).toBeInTheDocument();
  });

  it('troca armadura e escudo', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(EquipmentStep);
    await user.selectOptions(screen.getByLabelText('Armadura'), 'couro');
    await user.selectOptions(screen.getByLabelText('Escudo'), 'escudo-medio');
    expect(current().equipment).toMatchObject({ armorId: 'couro', shieldId: 'escudo-medio' });
    expect(screen.getByRole('region', { name: 'Resumo de combate' })).toHaveTextContent('RD 2 (Couro)');
  });

  it('ajuste de Aparar aceita número e limpa com campo vazio', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(EquipmentStep, kael());
    const input = screen.getByLabelText('Ajuste de Aparar de Espada Larga');
    await user.type(input, '1');
    expect(current().equipment.parryOverrides).toEqual({ 'espada-larga': 1 });
    await user.clear(input);
    expect(current().equipment.parryOverrides).toEqual({});
  });
});
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/ui/creator/steps/skills-equipment.test.tsx`
Expected: FAIL — imports não resolvem.

- [ ] **Step 3: Criar `src/ui/creator/steps/SkillsStep.tsx`**

```tsx
import { useState } from 'react';
import { newId } from '../../../character/factory';
import type { Character } from '../../../character/types';
import { GAME_DATA } from '../../../data';
import { SKILL_GROUPS, SKILL_GROUP_LABEL } from '../../../data/types';
import { formatPercent, successChance } from '../../../rules/probability';
import { DIFFICULTY_LABEL, formatRelative, skillLevel, skillRelativeLevel, stepSkillPoints } from '../../../rules/skills';
import { SKILL_ATTR_LABEL, type Difficulty, type SkillAttr } from '../../../rules/types';
import { usePreview } from '../../../store/preview';
import { Stepper } from '../../components/Stepper';
import { normalizeText } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function setSkillPoints(draft: Character, id: string, points: number): void {
  const index = draft.skills.findIndex((s) => s.id === id);
  if (points <= 0) {
    if (index >= 0) draft.skills.splice(index, 1);
    return;
  }
  if (index >= 0) draft.skills[index].points = points;
  else draft.skills.push({ id, points });
}

interface RowSkill {
  id: string;
  name: string;
  attr: SkillAttr;
  diff: Difficulty;
  summary?: string;
}

const ATTR_OPTIONS: { value: SkillAttr; label: string }[] = [
  { value: 'ST', label: 'ST' },
  { value: 'DX', label: 'DX' },
  { value: 'IQ', label: 'IQ' },
  { value: 'HT', label: 'HT' },
  { value: 'Will', label: 'Vontade' },
  { value: 'Per', label: 'Percepção' },
];

const DIFF_OPTIONS: Difficulty[] = ['F', 'M', 'D', 'MD'];

export function SkillsStep({ character, sheet, update }: StepProps) {
  const setPatch = usePreview((s) => s.setPatch);
  const [query, setQuery] = useState('');
  const q = normalizeText(query);
  const matches = (name: string) => normalizeText(name).includes(q);
  const attrValues: Record<SkillAttr, number> = { ...sheet.attributes, Will: sheet.secondary.Will, Per: sheet.secondary.Per };
  const pointsOf = (id: string) => character.skills.find((s) => s.id === id)?.points ?? 0;

  const renderRow = (skill: RowSkill, onRemove?: () => void) => {
    const points = pointsOf(skill.id);
    const level = skillLevel(points, attrValues[skill.attr], skill.diff);
    const relative = skillRelativeLevel(points, skill.diff) ?? 0;
    return (
      <div className="skill-row" key={skill.id}>
        <div className="skill-name">
          <strong>{skill.name}</strong>
          <small>
            {SKILL_ATTR_LABEL[skill.attr]}/{DIFFICULTY_LABEL[skill.diff]}
          </small>
          {skill.summary && <p className="hint">{skill.summary}</p>}
        </div>
        <Stepper
          label={skill.name}
          value={points}
          canDecrement={points > 0}
          onDecrement={() => update((d) => setSkillPoints(d, skill.id, stepSkillPoints(points, -1)))}
          onIncrement={() => update((d) => setSkillPoints(d, skill.id, stepSkillPoints(points, 1)))}
          onPreviewIncrement={() => setPatch((d) => setSkillPoints(d, skill.id, stepSkillPoints(points, 1)))}
          onPreviewEnd={() => setPatch(null)}
        />
        <div className="skill-level">
          {level === null ? (
            <span className="muted">sem treino</span>
          ) : (
            <>
              <span className="num nh">NH {level}</span>
              <small>
                {formatRelative(SKILL_ATTR_LABEL[skill.attr], relative)} · acerta {formatPercent(successChance(level))}
              </small>
            </>
          )}
        </div>
        {onRemove ? (
          <button type="button" className="btn btn-ghost" aria-label={`Remover ${skill.name}`} onClick={onRemove}>
            Remover
          </button>
        ) : (
          <span />
        )}
      </div>
    );
  };

  const customVisible = character.customSkills.filter((s) => matches(s.name));

  return (
    <section className="step">
      <StepHeader
        title="Perícias"
        hint="Aqui nasce a sua classe. 1 ponto já dá NH; o custo dobra até 4 pontos e depois sobe de 4 em 4."
      />
      <div className="filters">
        <label className="field">
          Buscar perícia
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      {SKILL_GROUPS.map((group) => {
        const skills = GAME_DATA.skills.filter((s) => s.group === group && matches(s.name));
        if (skills.length === 0) return null;
        return (
          <section key={group} className="skill-group" aria-label={SKILL_GROUP_LABEL[group]}>
            <h3>{SKILL_GROUP_LABEL[group]}</h3>
            <div className="skill-list">{skills.map((s) => renderRow(s))}</div>
          </section>
        );
      })}
      {customVisible.length > 0 && (
        <section className="skill-group" aria-label="Personalizadas">
          <h3>Personalizadas</h3>
          <div className="skill-list">
            {customVisible.map((s) =>
              renderRow(s, () =>
                update((d) => {
                  d.customSkills = d.customSkills.filter((x) => x.id !== s.id);
                  d.skills = d.skills.filter((x) => x.id !== s.id);
                }),
              ),
            )}
          </div>
        </section>
      )}
      <CustomSkillForm
        onAdd={(name, attr, diff) =>
          update((d) => {
            d.customSkills.push({ id: `custom-${newId()}`, name, attr, diff });
          })
        }
      />
    </section>
  );
}

function CustomSkillForm({ onAdd }: { onAdd: (name: string, attr: SkillAttr, diff: Difficulty) => void }) {
  const [name, setName] = useState('');
  const [attr, setAttr] = useState<SkillAttr>('DX');
  const [diff, setDiff] = useState<Difficulty>('M');
  return (
    <section className="subsection">
      <h3>Perícia personalizada</h3>
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          onAdd(name.trim(), attr, diff);
          setName('');
        }}
      >
        <label className="field">
          Nome da perícia
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          Atributo
          <select value={attr} onChange={(e) => setAttr(e.target.value as SkillAttr)}>
            {ATTR_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Dificuldade
          <select value={diff} onChange={(e) => setDiff(e.target.value as Difficulty)}>
            {DIFF_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {DIFFICULTY_LABEL[d]}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn" disabled={name.trim() === ''}>
          Adicionar perícia
        </button>
      </form>
    </section>
  );
}
```

- [ ] **Step 4: Criar `src/ui/creator/steps/EquipmentStep.tsx`**

```tsx
import { GAME_DATA } from '../../../data';
import { WEAPON_KIND_LABEL, type WeaponDef, type WeaponKind } from '../../../data/types';
import { bowDamage, formatDice, meleeDamage } from '../../../rules/damage';
import { formatCost, numberOrNull } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

const KINDS: WeaponKind[] = ['melee', 'bow', 'fixed'];

export function weaponDamageAt(w: WeaponDef, st: number): string {
  if (w.kind === 'melee') return `${formatDice(meleeDamage(w, st))} ${w.damageType}`;
  if (w.kind === 'bow') return `${formatDice(bowDamage(w, st))} ${w.damageType}`;
  return `${w.damage} ${w.damageType}`;
}

export function weaponFacts(w: WeaponDef): string {
  const parts: string[] = [];
  if (w.kind === 'bow') parts.push(`ST útil até ${w.stCap}`);
  else parts.push(`ST mín. ${w.stMin}`);
  parts.push(w.twoHanded ? '2 mãos' : '1 mão');
  if (w.kind === 'melee') parts.push(w.parry === null ? 'não apara' : `Aparar ${formatCost(w.parry)}`);
  if (w.kind === 'fixed') parts.push(`recarga: ${w.reload}`);
  return parts.join(' · ');
}

export function EquipmentStep({ character, sheet, update }: StepProps) {
  const st = sheet.attributes.ST;
  const toggleWeapon = (id: string) =>
    update((d) => {
      const index = d.equipment.weaponIds.indexOf(id);
      if (index >= 0) {
        d.equipment.weaponIds.splice(index, 1);
        delete d.equipment.parryOverrides[id];
      } else d.equipment.weaponIds.push(id);
    });

  return (
    <section className="step">
      <StepHeader
        title="Equipamento"
        hint="Escolha suas armas (pode mais de uma), a armadura e o escudo. O dano já aparece calculado na sua ST atual."
      />
      {KINDS.map((kind) => (
        <section key={kind} className="equip-group" aria-label={WEAPON_KIND_LABEL[kind]}>
          <h3>{WEAPON_KIND_LABEL[kind]}</h3>
          {GAME_DATA.weapons
            .filter((w) => w.kind === kind)
            .map((w) => {
              const equipped = character.equipment.weaponIds.includes(w.id);
              return (
                <div key={w.id} className={`weapon-row${equipped ? ' is-selected' : ''}`}>
                  <label className="weapon-pick">
                    <input type="checkbox" checked={equipped} onChange={() => toggleWeapon(w.id)} />
                    {w.name}
                  </label>
                  <span className="num">{weaponDamageAt(w, st)}</span>
                  <small>{weaponFacts(w)}</small>
                </div>
              );
            })}
        </section>
      ))}
      <div className="form-grid">
        <label className="field">
          Armadura
          <select
            value={character.equipment.armorId}
            onChange={(e) =>
              update((d) => {
                d.equipment.armorId = e.target.value;
              })
            }
          >
            {GAME_DATA.armors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} (RD {a.dr})
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Escudo
          <select
            value={character.equipment.shieldId}
            onChange={(e) =>
              update((d) => {
                d.equipment.shieldId = e.target.value;
              })
            }
          >
            {GAME_DATA.shields.map((s) => (
              <option key={s.id} value={s.id}>
                {s.blockMod === null ? s.name : `${s.name} (Bloqueio ${formatCost(s.blockMod)}, RD ${s.dr})`}
              </option>
            ))}
          </select>
        </label>
      </div>
      <CombatSummary character={character} sheet={sheet} update={update} />
    </section>
  );
}

function CombatSummary({ character, sheet, update }: StepProps) {
  return (
    <section className="panel subsection" aria-label="Resumo de combate">
      <h3>Resumo de combate</h3>
      {sheet.attacks.length === 0 ? (
        <p className="hint">Nenhuma arma escolhida.</p>
      ) : (
        <table className="attack-table">
          <thead>
            <tr>
              <th>Arma</th>
              <th>NH</th>
              <th>Dano</th>
              <th>Aparar</th>
              <th>Ajuste de Aparar</th>
            </tr>
          </thead>
          <tbody>
            {sheet.attacks.map((a) => {
              const weapon = GAME_DATA.weapons.find((w) => w.id === a.weaponId);
              const override = character.equipment.parryOverrides[a.weaponId];
              return (
                <tr key={a.weaponId}>
                  <td>
                    {a.name}
                    <br />
                    <small className="muted">{a.skillName}</small>
                  </td>
                  <td className="num">{a.level ?? '—'}</td>
                  <td className="num">
                    {a.damage} {a.damageType}
                  </td>
                  <td className="num" title={a.parryNote}>
                    {a.parry ?? '—'}
                  </td>
                  <td>
                    {weapon?.kind === 'melee' ? (
                      <input
                        type="number"
                        aria-label={`Ajuste de Aparar de ${a.name}`}
                        value={override ?? ''}
                        placeholder={weapon.parry === null ? 'não apara' : String(weapon.parry)}
                        onChange={(e) => {
                          const value = numberOrNull(e.target.value);
                          update((d) => {
                            if (value === null) delete d.equipment.parryOverrides[a.weaponId];
                            else d.equipment.parryOverrides[a.weaponId] = Math.trunc(value);
                          });
                        }}
                      />
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <p className="num">
        RD {sheet.dr.total} ({sheet.armorName}
        {sheet.dr.natural ? ` + ${sheet.dr.natural} natural` : ''}){sheet.dr.shield ? ` · escudo +${sheet.dr.shield} na área coberta` : ''} ·
        Esquiva {sheet.defenses.dodge} · Bloqueio {sheet.defenses.block ?? '—'}
      </p>
    </section>
  );
}
```

- [ ] **Step 5: Rodar para ver passar**

Run: `npx vitest run src/ui/creator && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 6: Commit**

```bash
git add src/ui/creator
git commit -m "feat: etapas de perícias e equipamento" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 21: Ficha própria e etapa Revisão

**Files:**
- Create: `src/ui/sheet/SheetView.tsx`, `src/ui/sheet/sheet.css`, `src/ui/creator/steps/ReviewStep.tsx`
- Test: `src/ui/sheet/review.test.tsx`

**Interfaces:**
- Consumes: `Sheet`, `SheetAttack`, `SheetTrait`, `deriveSheet` (Task 11); `Character`, `nowIso` (Task 9); `ATTR_KEYS` (Task 4); `navigate` (Task 14); `formatCost`, `formatDecimal` (Task 16); `StepProps`, `renderStep`, `StepHeader` (Task 18); fixtures `kael`, `draven` (Task 11).
- Produces: `SheetView({ character, sheet })` renderizando `<article aria-label="Ficha de <Nome>">`; `ReviewStep(props: StepProps)`; CSS de impressão A4.

- [ ] **Step 1: Escrever os testes**

`src/ui/sheet/review.test.tsx`:

```tsx
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { draven, kael } from '../../character/__fixtures__/characters';
import { deriveSheet } from '../../character/derive';
import { ReviewStep } from '../creator/steps/ReviewStep';
import { renderStep } from '../creator/test-utils';
import { SheetView } from './SheetView';

describe('SheetView', () => {
  it('mostra os números de Kael', () => {
    const c = kael();
    c.identity.age = 30;
    c.identity.heightCm = 180;
    render(<SheetView character={c} sheet={deriveSheet(c)} />);
    const sheet = screen.getByRole('article', { name: 'Ficha de Kael' });
    expect(within(sheet).getByText('Humano · Mercenário')).toBeInTheDocument();
    expect(within(sheet).getByText('30 anos · 1,80 m')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Características secundárias' })).getByText('6,00')).toBeInTheDocument();
    const attack = screen.getByRole('row', { name: /^Espada Larga/ });
    expect(attack).toHaveTextContent('1d+3 corte');
    expect(attack).toHaveTextContent('fulminante 3–4');
    expect(screen.getByRole('row', { name: /^Espadas de Lâmina Larga\s*DX\+1\s*14\s*4$/ })).toBeInTheDocument();
    expect(within(sheet).getByText('94 / 100 pts · 6 livres')).toBeInTheDocument();
  });
});

describe('ReviewStep', () => {
  beforeEach(() => {
    window.location.hash = '';
  });

  it('bloqueia Finalizar acima do orçamento e lista a pendência', () => {
    renderStep(ReviewStep, draven());
    expect(screen.getByRole('button', { name: 'Finalizar personagem' })).toBeDisabled();
    expect(screen.getByRole('list', { name: 'Pendências' })).toHaveTextContent('22 pontos além');
  });

  it('finaliza e abre a ficha', async () => {
    const user = userEvent.setup();
    const c = kael();
    const { current } = renderStep(ReviewStep, c);
    await user.click(screen.getByRole('button', { name: 'Finalizar personagem' }));
    expect(current().finalizedAt).not.toBeNull();
    expect(window.location.hash).toBe(`#/ficha/${c.id}`);
  });
});
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/ui/sheet`
Expected: FAIL — imports não resolvem.

- [ ] **Step 3: Criar `src/ui/sheet/SheetView.tsx`**

```tsx
import type { ReactNode } from 'react';
import type { Sheet, SheetAttack, SheetTrait } from '../../character/sheet-types';
import type { Character } from '../../character/types';
import { ATTR_KEYS } from '../../rules/types';
import { formatCost, formatDecimal } from '../format';
import './sheet.css';

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="stat">
      <span className="stat-value num">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function initials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase());
  return letters.join('') || '?';
}

function attackNotes(a: SheetAttack): string {
  const notes: string[] = [];
  if (a.twoHanded) notes.push('2 mãos');
  if (a.stMin !== null) notes.push(`ST mín. ${a.stMin}`);
  if (a.stShortfall > 0) notes.push(`−${a.stShortfall} por ST baixa`);
  if (a.range) notes.push(`alcance ${a.range}`);
  if (a.reload) notes.push(`recarga ${a.reload}`);
  if (a.critMax !== null) notes.push(`fulminante 3–${a.critMax}`);
  return notes.join(' · ');
}

function TraitList({ traits }: { traits: SheetTrait[] }) {
  if (traits.length === 0) return <p className="muted">Nenhuma.</p>;
  return (
    <ul className="sheet-list">
      {traits.map((t) => (
        <li key={t.id}>
          {t.name} <span className="num muted">{formatCost(t.cost)}</span>
          {t.fromRace && <span className="muted"> (raça)</span>}
        </li>
      ))}
    </ul>
  );
}

export function SheetView({ character, sheet }: { character: Character; sheet: Sheet }) {
  const { identity, play } = character;
  const { points } = sheet;
  const name = identity.name || 'Sem nome';
  const body = [
    identity.age !== null ? `${identity.age} anos` : null,
    identity.heightCm !== null ? `${formatDecimal(identity.heightCm / 100)} m` : null,
    identity.weightKg !== null ? `${identity.weightKg} kg` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const hasInventory = play.inventory.length > 0 || play.money > 0;

  return (
    <article className="sheet" aria-label={`Ficha de ${name}`}>
      <header className="sheet-head">
        <div className="sheet-avatar" aria-hidden="true">
          {initials(identity.name)}
        </div>
        <div className="sheet-title">
          <h2>{name}</h2>
          <p>
            {sheet.race.name}
            {identity.concept ? ` · ${identity.concept}` : ''}
            {identity.player ? ` · jogador: ${identity.player}` : ''}
          </p>
          {body && <p className="num">{body}</p>}
        </div>
        <div className="sheet-points num">
          {points.total} / {points.budget} pts{points.remaining > 0 ? ` · ${points.remaining} livres` : ''}
        </div>
      </header>

      <section className="sheet-stats" aria-label="Atributos">
        {ATTR_KEYS.map((k) => (
          <Stat key={k} label={k} value={sheet.attributes[k]} />
        ))}
      </section>
      <section className="sheet-stats sheet-stats-secondary" aria-label="Características secundárias">
        <Stat label="PV" value={sheet.secondary.HP} />
        <Stat label="Vontade" value={sheet.secondary.Will} />
        <Stat label="Percepção" value={sheet.secondary.Per} />
        <Stat label="PF" value={sheet.secondary.FP} />
        <Stat label="Vel. Básica" value={formatDecimal(sheet.secondary.basicSpeed)} />
        <Stat label="Deslocamento" value={sheet.secondary.basicMove} />
        <Stat label="Esquiva" value={sheet.defenses.dodge} />
        <Stat label="Aparar" value={sheet.defenses.bestParry ?? '—'} />
        <Stat label="Bloqueio" value={sheet.defenses.block ?? '—'} />
        <Stat label="RD" value={sheet.dr.total} />
        <Stat label="GdP" value={sheet.damage.thrust} />
        <Stat label="GeB" value={sheet.damage.swing} />
      </section>

      <div className="sheet-columns">
        <section className="sheet-block sheet-wide">
          <h3>Ataques</h3>
          {sheet.attacks.length === 0 ? (
            <p className="muted">Nenhuma arma.</p>
          ) : (
            <table className="sheet-table">
              <thead>
                <tr>
                  <th>Arma</th>
                  <th>Perícia</th>
                  <th>NH</th>
                  <th>Dano</th>
                  <th>Aparar</th>
                  <th>Notas</th>
                </tr>
              </thead>
              <tbody>
                {sheet.attacks.map((a) => (
                  <tr key={a.weaponId}>
                    <td>{a.name}</td>
                    <td>{a.skillName}</td>
                    <td className="num">{a.level ?? '—'}</td>
                    <td className="num">
                      {a.damage} {a.damageType}
                    </td>
                    <td className="num">{a.parry ?? '—'}</td>
                    <td>{attackNotes(a)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="sheet-block">
          <h3>Perícias</h3>
          {sheet.skills.length === 0 ? (
            <p className="muted">Nenhuma perícia.</p>
          ) : (
            <table className="sheet-table">
              <thead>
                <tr>
                  <th>Perícia</th>
                  <th>Nível</th>
                  <th>NH</th>
                  <th>Pts</th>
                </tr>
              </thead>
              <tbody>
                {sheet.skills.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.relative}</td>
                    <td className="num">{s.level}</td>
                    <td className="num">{s.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="sheet-block">
          <h3>Vantagens</h3>
          <TraitList traits={sheet.advantages} />
          <h3>Desvantagens e peculiaridades</h3>
          <TraitList traits={sheet.disadvantages} />
          {sheet.quirks.length > 0 && (
            <ul className="sheet-list">
              {sheet.quirks.map((q, i) => (
                <li key={`${q}-${i}`}>
                  {q} <span className="num muted">-1</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="sheet-block">
          <h3>Armadura</h3>
          <p>
            {sheet.armorName} (RD {sheet.dr.armor}){sheet.dr.natural ? ` + RD natural ${sheet.dr.natural}` : ''}
          </p>
          {sheet.dr.shield > 0 && (
            <p>
              {sheet.shieldName}: +{sheet.dr.shield} RD na área coberta · Bloqueio {sheet.defenses.block ?? '—'}
            </p>
          )}
          <h3>Carga</h3>
          <table className="sheet-table">
            <thead>
              <tr>
                <th>Nível</th>
                <th>Até</th>
                <th>Desloc.</th>
                <th>Esquiva</th>
              </tr>
            </thead>
            <tbody>
              {sheet.encumbrance.map((row) => (
                <tr key={row.level}>
                  <td>{row.name}</td>
                  <td className="num">{formatDecimal(row.maxKg, Number.isInteger(row.maxKg) ? 0 : 1)} kg</td>
                  <td className="num">{row.move}</td>
                  <td className="num">{row.dodge}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="sheet-block">
          <h3>Pontos</h3>
          <dl className="sheet-points-list">
            <dt>Raça</dt>
            <dd className="num">{points.race}</dd>
            <dt>Atributos</dt>
            <dd className="num">{points.attributes}</dd>
            <dt>Secundárias</dt>
            <dd className="num">{points.secondary}</dd>
            <dt>Vantagens</dt>
            <dd className="num">{points.advantages}</dd>
            <dt>Desvantagens</dt>
            <dd className="num">{points.disadvantages}</dd>
            <dt>Peculiaridades</dt>
            <dd className="num">{points.quirks}</dd>
            <dt>Perícias</dt>
            <dd className="num">{points.skills}</dd>
            <dt>Total</dt>
            <dd className="num">
              {points.total} / {points.budget}
            </dd>
          </dl>
        </section>

        {(identity.appearanceNotes || hasInventory) && (
          <section className="sheet-block">
            {identity.appearanceNotes && (
              <>
                <h3>Aparência</h3>
                <p>{identity.appearanceNotes}</p>
              </>
            )}
            {hasInventory && (
              <>
                <h3>Inventário</h3>
                <ul className="sheet-list">
                  {play.inventory.map((item) => (
                    <li key={item.id}>
                      {item.qty}× {item.name} <span className="num muted">{formatDecimal(item.weightKg, 1)} kg</span>
                    </li>
                  ))}
                </ul>
                <p className="num">Dinheiro: ${play.money}</p>
              </>
            )}
          </section>
        )}
      </div>
    </article>
  );
}
```

- [ ] **Step 4: Criar `src/ui/sheet/sheet.css`**

```css
.sheet { background: var(--panel); border: 1px solid var(--line-strong); border-radius: var(--radius); box-shadow: var(--shadow); padding: 20px 22px; }
.sheet-head { display: grid; grid-template-columns: auto 1fr auto; gap: 16px; align-items: center; border-bottom: 2px solid var(--accent); padding-bottom: 14px; margin-bottom: 14px; }
.sheet-avatar { width: 64px; height: 64px; border-radius: 8px; display: grid; place-items: center; background: var(--panel-2); border: 1px solid var(--line-strong); font: 700 1.4rem var(--font-title); color: var(--accent); }
.sheet-title h2 { margin: 0; font-size: 1.8rem; }
.sheet-title p { margin: 0; color: var(--muted); }
.sheet-points { font-weight: 700; color: var(--accent); }
.sheet-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1px; background: var(--line); border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; margin-bottom: 10px; }
.sheet-stats-secondary { grid-template-columns: repeat(6, 1fr); }
.stat { background: var(--panel); padding: 8px 6px; text-align: center; display: flex; flex-direction: column; }
.stat-value { font-size: 1.3rem; font-weight: 700; }
.sheet-stats-secondary .stat-value { font-size: 1.05rem; }
.stat-label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--faint); }
.sheet-columns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 22px; margin-top: 14px; }
.sheet-wide { grid-column: 1 / -1; }
.sheet-block h3 { font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--faint); border-bottom: 1px solid var(--line); padding-bottom: 4px; margin-top: 8px; }
.sheet-table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
.sheet-table th { text-align: left; font-size: 0.7rem; text-transform: uppercase; color: var(--faint); padding: 3px 4px; }
.sheet-table td { padding: 3px 4px; border-top: 1px solid var(--line); }
.sheet-list { list-style: none; padding: 0; margin: 0 0 8px; }
.sheet-list li { padding: 2px 0; }
.sheet-points-list { display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; margin: 0; }
.sheet-points-list dd { margin: 0; text-align: right; }

/* A ficha sempre sai no tema claro, mesmo com a tela no escuro. */
@media print {
  :root,
  :root[data-theme='dark'],
  :root[data-theme='light'] {
    --bg: #ffffff;
    --panel: #ffffff;
    --panel-2: #f4efe4;
    --ink: #1b140c;
    --muted: #4d4030;
    --faint: #6b5a42;
    --line: #d6ccb9;
    --line-strong: #9c8d74;
    --accent: #7a4a10;
    --good: #2f5f1e;
    --shadow: none;
  }
  @page { size: A4; margin: 12mm; }
  body { background: #ffffff; font-size: 11px; }
  .app-header, .storage-banner, .no-print { display: none !important; }
  .app-main { padding: 0; max-width: none; }
  .sheet { border: none; padding: 0; box-shadow: none; }
  .sheet-block, .sheet-table tr { break-inside: avoid; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
```

- [ ] **Step 5: Criar `src/ui/creator/steps/ReviewStep.tsx`**

```tsx
import { nowIso } from '../../../character/factory';
import { navigate } from '../../router';
import { SheetView } from '../../sheet/SheetView';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function ReviewStep({ character, sheet, update }: StepProps) {
  const blocking = sheet.issues.filter((i) => i.severity === 'erro');
  const finalize = () => {
    update((d) => {
      d.finalizedAt = nowIso();
    });
    navigate({ name: 'ficha', id: character.id });
  };
  return (
    <section className="step">
      <StepHeader
        title="Revisão"
        hint="Confira tudo. O botão Finalizar libera quando o orçamento e as desvantagens estiverem dentro do limite."
      />
      {blocking.length > 0 && (
        <ul className="issue-list" aria-label="Pendências">
          {blocking.map((issue) => (
            <li key={issue.code} className="issue issue-erro">
              {issue.message}
            </li>
          ))}
        </ul>
      )}
      <SheetView character={character} sheet={sheet} />
      <div className="step-actions">
        <button type="button" className="btn btn-primary" disabled={!sheet.canFinalize} onClick={finalize}>
          Finalizar personagem
        </button>
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Rodar para ver passar**

Run: `npx vitest run src/ui/sheet && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 7: Commit**

```bash
git add src/ui/sheet src/ui/creator/steps/ReviewStep.tsx
git commit -m "feat: ficha própria imprimível em A4 e etapa de revisão" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 22: Criador completo e tela Ficha

**Files:**
- Create: `src/ui/creator/CreatorScreen.tsx`, `src/ui/creator/StepNav.tsx`, `src/ui/creator/SidePanel.tsx`, `src/ui/creator/PointsBar.tsx`, `src/ui/creator/AdvisorPanel.tsx`, `src/ui/creator/BramPortrait.tsx`, `src/ui/creator/AvatarPlaceholder.tsx`, `src/ui/screens/SheetScreen.tsx`
- Modify: `src/ui/App.tsx` (substituir inteiro)
- Test: `src/ui/creator/CreatorScreen.test.tsx`, `src/ui/screens/SheetScreen.test.tsx`

**Interfaces:**
- Consumes: todas as etapas (Tasks 18–21); `getTips`, `Tip`, `TipKind` (Tasks 12–13); `useCharacters` (Task 14); `usePreview`, `applyPatch` (Task 14); `navigate`, `toHash`, `useRoute`, `Route` (Task 14); `deriveSheet` (Task 11); `STEPS`, `adjacentStep`, `stepLabel`, `StepId` (Task 9); gráficos (Task 17); `NotFound`, `ErrorBoundary`, `StorageBanner`, `ThemeToggle`, `HomeScreen` (Task 16); `SheetView` (Task 21); `downloadText`, `characterFileName`, `serializeCharacter` (Task 15).
- Produces: `CreatorScreen({ id, step })`, `SheetScreen({ id })`, `App` com as três rotas.

- [ ] **Step 1: Escrever os testes**

`src/ui/creator/CreatorScreen.test.tsx`:

```tsx
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { draven, kael } from '../../character/__fixtures__/characters';
import { useCharacters } from '../../store/characters';
import { usePreview } from '../../store/preview';
import { App } from '../App';

beforeEach(() => {
  localStorage.clear();
  useCharacters.setState({ characters: {}, order: [] });
  usePreview.setState({ patch: null });
  window.location.hash = '';
});

function openCreator(id: string, step = 'identidade') {
  window.location.hash = `#/criar/${id}/${step}`;
  return render(<App />);
}

describe('CreatorScreen', () => {
  it('navega entre etapas pelos botões', async () => {
    const user = userEvent.setup();
    const id = useCharacters.getState().createCharacter();
    openCreator(id);
    expect(screen.getByRole('heading', { name: 'Quem é seu personagem?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Raça →' }));
    expect(await screen.findByRole('heading', { name: 'Escolha a raça' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '← Identidade' }));
    expect(await screen.findByRole('heading', { name: 'Quem é seu personagem?' })).toBeInTheDocument();
  });

  it('salva a edição no store e atualiza o painel de pontos', async () => {
    const user = userEvent.setup();
    const id = useCharacters.getState().createCharacter();
    openCreator(id, 'atributos');
    await user.click(screen.getByRole('button', { name: 'Aumentar ST' }));
    expect(useCharacters.getState().characters[id].attributes.ST).toBe(11);
    expect(within(screen.getByRole('region', { name: 'Pontos' })).getByText('90')).toBeInTheDocument();
  });

  it('mostra a prévia ao passar o mouse no +', async () => {
    const user = userEvent.setup();
    const id = useCharacters.getState().createCharacter();
    openCreator(id, 'atributos');
    const plus = screen.getByRole('button', { name: 'Aumentar DX' });
    await user.hover(plus);
    expect(screen.getByText('Prévia: -20 → sobrariam 80')).toBeInTheDocument();
    await user.unhover(plus);
    expect(screen.queryByText(/Prévia/)).not.toBeInTheDocument();
  });

  it('assistente mostra o alerta e a trilha marca a etapa', () => {
    const id = useCharacters.getState().addImported(draven());
    openCreator(id, 'atributos');
    const advisor = screen.getByRole('region', { name: 'Assistente' });
    expect(within(advisor).getByText(/Você passou 22 pontos/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Atributos \(tem alerta\)/ })).toHaveAttribute('aria-current', 'step');
  });

  it('Revisão bloqueia Finalizar acima do orçamento', () => {
    const id = useCharacters.getState().addImported(draven());
    openCreator(id, 'revisao');
    expect(screen.getByRole('button', { name: 'Finalizar personagem' })).toBeDisabled();
  });

  it('finaliza e abre a ficha', async () => {
    const user = userEvent.setup();
    const id = useCharacters.getState().addImported(kael());
    openCreator(id, 'revisao');
    await user.click(screen.getByRole('button', { name: 'Finalizar personagem' }));
    expect(await screen.findByRole('button', { name: 'Imprimir / salvar PDF' })).toBeInTheDocument();
    expect(useCharacters.getState().characters[id].finalizedAt).not.toBeNull();
  });

  it('personagem inexistente mostra aviso', () => {
    openCreator('nao-existe');
    expect(screen.getByRole('heading', { name: 'Personagem não encontrado.' })).toBeInTheDocument();
  });
});
```

`src/ui/screens/SheetScreen.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { kael } from '../../character/__fixtures__/characters';
import { useCharacters } from '../../store/characters';
import { App } from '../App';

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  useCharacters.setState({ characters: {}, order: [] });
});

describe('SheetScreen', () => {
  it('mostra a ficha e o link para editar', () => {
    const id = useCharacters.getState().addImported(kael());
    window.location.hash = `#/ficha/${id}`;
    render(<App />);
    expect(screen.getByRole('article', { name: 'Ficha de Kael' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Editar' })).toHaveAttribute('href', `#/criar/${id}/identidade`);
  });

  it('abre a janela de impressão', async () => {
    const user = userEvent.setup();
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    const id = useCharacters.getState().addImported(kael());
    window.location.hash = `#/ficha/${id}`;
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Imprimir / salvar PDF' }));
    expect(print).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npx vitest run src/ui/creator/CreatorScreen.test.tsx src/ui/screens/SheetScreen.test.tsx`
Expected: FAIL — o App ainda mostra "Página não encontrada." nas rotas do Criador e da Ficha.

- [ ] **Step 3: Criar os componentes do painel lateral**

`src/ui/creator/BramPortrait.tsx`:

```tsx
const PIXELS = [
  '....HHHHHH....',
  '...HHHHHHHH...',
  '..HHSSSSSSHH..',
  '..HSSSSSSSSH..',
  '..SSEESSEESS..',
  '..SSSSNNSSSS..',
  '..BSSSSSSSSB..',
  '..BBSMMMMSBB..',
  '..BBBBBBBBBB..',
  '...BBBBBBBB...',
  '....BBBBBB....',
  '.....BBBB.....',
];

const COLORS: Record<string, string | undefined> = {
  H: '#5b3a1e',
  S: '#e0ac69',
  E: '#2b1d0e',
  N: '#c68642',
  B: '#b5651d',
  M: '#7a3b1b',
};

/** Retrato em pixel art de Bram, o anão veterano que dá as dicas. */
export function BramPortrait({ size = 56 }: { size?: number }) {
  const width = PIXELS[0].length;
  const height = PIXELS.length;
  return (
    <svg className="bram" width={size} height={(size * height) / width} viewBox={`0 0 ${width} ${height}`} shapeRendering="crispEdges" aria-hidden="true">
      {PIXELS.flatMap((row, y) =>
        [...row].map((char, x) => {
          const fill = COLORS[char];
          return fill ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} /> : null;
        }),
      )}
    </svg>
  );
}
```

`src/ui/creator/AdvisorPanel.tsx`:

```tsx
import type { Tip, TipKind } from '../../advisor/types';
import { toHash } from '../router';
import { BramPortrait } from './BramPortrait';

const KIND_LABEL: Record<TipKind, string> = { alerta: 'Alerta', sugestao: 'Sugestão', contexto: 'Dica' };

export function AdvisorPanel({ tips, characterId }: { tips: Tip[]; characterId: string }) {
  return (
    <section className="panel advisor" aria-label="Assistente">
      <div className="advisor-head">
        <BramPortrait />
        <div>
          <strong>Bram</strong>
          <small>anão veterano</small>
        </div>
      </div>
      {tips.length === 0 ? (
        <p className="advisor-empty">Tudo certo por aqui. Siga em frente!</p>
      ) : (
        <ul className="tip-list">
          {tips.map((tip) => (
            <li key={tip.id} className={`tip tip-${tip.kind}`}>
              <span className="tip-kind">{KIND_LABEL[tip.kind]}</span>
              <p>{tip.text}</p>
              {tip.action && (
                <a className="btn btn-ghost" href={toHash({ name: 'criador', id: characterId, step: tip.action.step })}>
                  {tip.action.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
```

`src/ui/creator/PointsBar.tsx`:

```tsx
import type { PointsBreakdown } from '../../character/sheet-types';

export function PointsBar({ points, preview }: { points: PointsBreakdown; preview: PointsBreakdown | null }) {
  const percent = Math.min(100, Math.max(0, (points.total / Math.max(1, points.budget)) * 100));
  const status = points.remaining < 0 ? 'bad' : points.remaining === 0 ? 'good' : 'ok';
  const delta = preview ? preview.remaining - points.remaining : 0;
  return (
    <section className={`panel points-bar is-${status}`} aria-label="Pontos">
      <div className="points-numbers">
        <div>
          <span className="num big">{points.remaining}</span>
          <span className="label">restantes</span>
        </div>
        <div>
          <span className="num">{points.total}</span>
          <span className="label">gastos de {points.budget}</span>
        </div>
        <div>
          <span className={`num${points.disadvantages < points.disadvantageLimit ? ' bad' : ''}`}>{points.disadvantages}</span>
          <span className="label">desvantagens (limite {points.disadvantageLimit})</span>
        </div>
      </div>
      <div className="meter" aria-hidden="true">
        <div className="meter-fill" style={{ width: `${percent}%` }} />
      </div>
      {preview && delta !== 0 && (
        <p className="preview-note num">
          Prévia: {delta > 0 ? `+${delta}` : delta} → sobrariam {preview.remaining}
        </p>
      )}
    </section>
  );
}
```

`src/ui/creator/AvatarPlaceholder.tsx`:

```tsx
export function AvatarPlaceholder({ name, raceName }: { name: string; raceName: string }) {
  return (
    <section className="panel avatar-placeholder" aria-label="Avatar">
      <div className="avatar-silhouette" aria-hidden="true" />
      <div>
        <strong>{name || 'Sem nome'}</strong>
        <small>{raceName}</small>
      </div>
    </section>
  );
}
```

`src/ui/creator/SidePanel.tsx`:

```tsx
import { getTips } from '../../advisor';
import type { Sheet } from '../../character/sheet-types';
import type { StepId } from '../../character/steps';
import type { Character } from '../../character/types';
import { GAME_DATA } from '../../data';
import { AttributeDiamond } from '../charts/AttributeDiamond';
import { PointsDonut } from '../charts/PointsDonut';
import { SkillProfileHex } from '../charts/SkillProfileHex';
import { AdvisorPanel } from './AdvisorPanel';
import { AvatarPlaceholder } from './AvatarPlaceholder';
import { PointsBar } from './PointsBar';

interface Props {
  character: Character;
  sheet: Sheet;
  previewSheet: Sheet | null;
  step: StepId;
}

export function SidePanel({ character, sheet, previewSheet, step }: Props) {
  const tips = getTips({ character, sheet, step, data: GAME_DATA });
  return (
    <aside className="side-panel" aria-label="Resumo do personagem">
      <AvatarPlaceholder name={character.identity.name} raceName={sheet.race.name} />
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

`src/ui/creator/StepNav.tsx`:

```tsx
import { getTips } from '../../advisor';
import type { Sheet } from '../../character/sheet-types';
import { STEPS, type StepId } from '../../character/steps';
import type { Character } from '../../character/types';
import { GAME_DATA } from '../../data';
import { toHash } from '../router';

export function StepNav({ character, sheet, current }: { character: Character; sheet: Sheet; current: StepId }) {
  return (
    <nav className="step-nav" aria-label="Etapas">
      <ol>
        {STEPS.map((step, index) => {
          const hasAlert = getTips({ character, sheet, step: step.id, data: GAME_DATA }).some((t) => t.kind === 'alerta');
          const isCurrent = step.id === current;
          return (
            <li key={step.id}>
              <a
                href={toHash({ name: 'criador', id: character.id, step: step.id })}
                aria-current={isCurrent ? 'step' : undefined}
                className={`step-link${isCurrent ? ' is-current' : ''}${hasAlert ? ' has-alert' : ''}`}
              >
                <span className="step-index num">{index + 1}</span>
                {step.label}
                {hasAlert && <span className="sr-only"> (tem alerta)</span>}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
```

- [ ] **Step 4: Criar `src/ui/creator/CreatorScreen.tsx`**

```tsx
import { useCallback, useEffect, useMemo, type ComponentType } from 'react';
import { deriveSheet } from '../../character/derive';
import { adjacentStep, stepLabel, type StepId } from '../../character/steps';
import type { CharacterRecipe } from '../../character/types';
import { useCharacters } from '../../store/characters';
import { applyPatch, usePreview } from '../../store/preview';
import { NotFound } from '../components/NotFound';
import { navigate } from '../router';
import { SidePanel } from './SidePanel';
import { StepNav } from './StepNav';
import { AppearanceStep } from './steps/AppearanceStep';
import { AttributesStep } from './steps/AttributesStep';
import { EquipmentStep } from './steps/EquipmentStep';
import { IdentityStep } from './steps/IdentityStep';
import { RaceStep } from './steps/RaceStep';
import { ReviewStep } from './steps/ReviewStep';
import { SecondaryStep } from './steps/SecondaryStep';
import { SkillsStep } from './steps/SkillsStep';
import { AdvantagesStep, DisadvantagesStep } from './steps/TraitsStep';
import type { StepProps } from './types';

const STEP_COMPONENTS: Record<StepId, ComponentType<StepProps>> = {
  identidade: IdentityStep,
  raca: RaceStep,
  aparencia: AppearanceStep,
  atributos: AttributesStep,
  secundarias: SecondaryStep,
  vantagens: AdvantagesStep,
  desvantagens: DisadvantagesStep,
  pericias: SkillsStep,
  equipamento: EquipmentStep,
  revisao: ReviewStep,
};

export function CreatorScreen({ id, step }: { id: string; step: StepId }) {
  const character = useCharacters((s) => s.characters[id]);
  const updateCharacter = useCharacters((s) => s.updateCharacter);
  const patch = usePreview((s) => s.patch);
  const setPatch = usePreview((s) => s.setPatch);

  useEffect(() => () => setPatch(null), [step, setPatch]);

  const sheet = useMemo(() => (character ? deriveSheet(character) : null), [character]);
  const previewSheet = useMemo(() => {
    const previewCharacter = character ? applyPatch(character, patch) : null;
    return previewCharacter ? deriveSheet(previewCharacter) : null;
  }, [character, patch]);
  const update = useCallback((recipe: CharacterRecipe) => updateCharacter(id, recipe), [id, updateCharacter]);

  if (!character || !sheet) return <NotFound message="Personagem não encontrado." />;

  const Step = STEP_COMPONENTS[step];
  const previous = adjacentStep(step, -1);
  const next = adjacentStep(step, 1);

  return (
    <div className="creator">
      <StepNav character={character} sheet={sheet} current={step} />
      <div className="creator-main">
        <Step character={character} sheet={sheet} update={update} />
        <nav className="step-footer" aria-label="Navegação entre etapas">
          {previous ? (
            <button type="button" className="btn" onClick={() => navigate({ name: 'criador', id, step: previous })}>
              ← {stepLabel(previous)}
            </button>
          ) : (
            <span />
          )}
          {next && (
            <button type="button" className="btn btn-primary" onClick={() => navigate({ name: 'criador', id, step: next })}>
              {stepLabel(next)} →
            </button>
          )}
        </nav>
      </div>
      <SidePanel character={character} sheet={sheet} previewSheet={previewSheet} step={step} />
    </div>
  );
}
```

- [ ] **Step 5: Criar `src/ui/screens/SheetScreen.tsx`**

```tsx
import { useMemo } from 'react';
import { deriveSheet } from '../../character/derive';
import { characterFileName, downloadText, serializeCharacter } from '../../export/json';
import { useCharacters } from '../../store/characters';
import { NotFound } from '../components/NotFound';
import { toHash } from '../router';
import { SheetView } from '../sheet/SheetView';

export function SheetScreen({ id }: { id: string }) {
  const character = useCharacters((s) => s.characters[id]);
  const sheet = useMemo(() => (character ? deriveSheet(character) : null), [character]);
  if (!character || !sheet) return <NotFound message="Personagem não encontrado." />;
  return (
    <div className="sheet-screen">
      <div className="toolbar no-print">
        <a className="btn" href={toHash({ name: 'criador', id, step: 'identidade' })}>
          Editar
        </a>
        <button type="button" className="btn" onClick={() => downloadText(characterFileName(character), serializeCharacter(character))}>
          Exportar .json
        </button>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          Imprimir / salvar PDF
        </button>
      </div>
      <p className="hint no-print">Na janela de impressão, escolha "Salvar como PDF" como destino.</p>
      <SheetView character={character} sheet={sheet} />
    </div>
  );
}
```

- [ ] **Step 6: Substituir `src/ui/App.tsx` com as três rotas**

```tsx
import { useCharacters } from '../store/characters';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StorageBanner } from './components/StorageBanner';
import { ThemeToggle } from './components/ThemeToggle';
import { CreatorScreen } from './creator/CreatorScreen';
import { toHash, useRoute, type Route } from './router';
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
  }
}

export function App() {
  const route = useRoute();
  const backup = () => (route.name === 'home' ? undefined : useCharacters.getState().characters[route.id]);
  return (
    <div className="app">
      <header className="app-header">
        <a className="brand" href="#/">
          Montador GURPS
        </a>
        <ThemeToggle />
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

- [ ] **Step 7: Rodar a suíte inteira**

Run: `npm test && npm run typecheck`
Expected: todos PASS.

- [ ] **Step 8: Commit**

```bash
git add src/ui
git commit -m "feat: Criador completo com trilha, painel lateral, assistente e tela Ficha" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 23: Verificação final no navegador

**Files:**
- Modify: `.claude/launch.json` (só se o Step 2 falhar no Windows)

**Interfaces:**
- Consumes: o app inteiro.
- Produces: confirmação de que a Fase 1 está pronta ("criar, finalizar, imprimir e reabrir um personagem de 100 pontos").

- [ ] **Step 1: Rodar tudo do zero**

```bash
npm test
npm run typecheck
npm run build
```

Expected: todos os testes PASS, typecheck limpo e `dist/` gerado sem avisos de erro.

- [ ] **Step 2: Subir o servidor de desenvolvimento**

Use a ferramenta de preview com a configuração `montador` de `.claude/launch.json`. Se falhar no Windows com "npm não encontrado", troque `"runtimeExecutable": "npm"` por `"npm.cmd"` e tente de novo.

- [ ] **Step 3: Roteiro manual**

No navegador, em `http://localhost:5173`, conferir cada item:

1. Início vazio → "Novo personagem" abre a etapa Identidade.
2. Nome "Kael", Raça Humano, ST 12, DX 13, HT 11 (a barra mostra 90 gastos).
3. Passar o mouse no "+" de IQ mostra o fantasma no losango e "Prévia: -20".
4. Perícias: Espadas de Lâmina Larga com 4 pontos mostra NH 14 (DX+1).
5. Equipamento: Espada Larga + Couro → resumo com NH 14, dano 1d+3 corte, Aparar 10, RD 2.
6. Revisão: 94/100 e "Finalizar personagem" habilitado → abre a Ficha.
7. "Imprimir / salvar PDF" abre a janela de impressão com a ficha em A4, tema claro, sem a barra do app.
8. Recarregar a página (F5): Kael continua na lista, marcado "Finalizado".
9. Equipar Montante com ST 10: a etapa Equipamento ganha ponto vermelho na trilha e o Bram mostra o alerta de ST.
10. Trocar a raça para Anão: aparece o selo "Provisório", custo +15 e Deslocamento menor na ficha.
11. Exportar o .json, excluir o personagem, importar o arquivo de volta: Kael reaparece igual.
12. Tema claro e escuro alternam sem perder contraste.

Anote qualquer item que falhar e corrija antes de seguir (com teste novo que reproduza o problema).

- [ ] **Step 4: Commit final da fase**

Só se houve correções nos passos anteriores:

```bash
git add -A
git commit -m "fix: ajustes da verificação manual da Fase 1" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Fora deste plano (próximas fases)

Cada item abaixo recebe o próprio plano, conforme a seção 15 da spec:

- **Fase 2 — Avatar:** pipeline LPC baseado no relatório da Tarefa 3, cabeças prontas, ajuste fino, equipamento no boneco, altura com régua, créditos. Inclui a extração de dados do Módulo Básico (tabela de altura e peso, listas curadas de vantagens/desvantagens/perícias, traços com níveis e NH padrão sem treino) quando o PDF chegar.
- **Fase 3 — Dashboard de jogo:** PV/PF atuais, estados, manobras, cartões de ataque com cópia para o Roll20, inventário com carga, notas, evolução por XP e o teste ponta a ponta com Playwright.
- **Fase 4 — Entrega:** planilha oficial preenchida (conforme o veredito da Tarefa 2), PWA e publicação.
