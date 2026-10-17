# Montador de Personagens GURPS — Design

- **Data:** 2026-10-14
- **Status:** aguardando revisão do jogador (Leonam)
- **Mesa:** campanha do Alix (mestre), GURPS 4ª Edição com regras de casa "Combate Lite"

---

## 1. Objetivo

Hoje a criação de personagem depende de três arquivos soltos (guia Combate Lite, planilha oficial editável e um gerador HTML de uma tela só). Ler as regras, escolher e depois montar a ficha à mão dá preguiça e ninguém sabe *por que* gastar pontos aqui ou ali.

O objetivo é um app com cara de "criação de personagem de jogo":

1. **Criador passo a passo** — uma tela por decisão, gráficos mostrando para onde vão os 100 pontos, avatar pixel personalizável e um assistente que explica as escolhas.
2. **Ficha montada** — a ficha final para entregar ao jogador, no formato do app e também na planilha oficial Devir preenchida.
3. **Dashboard de jogo** — painel para acompanhar o personagem durante a sessão (o jogo roda no Roll20; o app é o controle interno de cada jogador).

### Critérios de sucesso

- Um jogador que nunca leu as regras cria um personagem válido de 100 pontos sem abrir nenhum PDF.
- Toda escolha mostra custo, efeito e uma dica de quando vale a pena.
- A ficha gerada bate com as regras do Combate Lite (dano, RD, defesas) e com os custos do GURPS 4E.
- Durante a sessão, o jogador consegue aplicar dano, ver estados e copiar rolagens para o Roll20 sem fazer contas.

### Público

O grupo de jogadores do Alix, usando PC ou notebook (o Roll20 fica aberto no mesmo computador). Cada jogador usa a sua cópia; não há servidor nem visão do mestre em tempo real.

---

## 2. Decisões tomadas no brainstorm

| Tema | Decisão |
|---|---|
| Plataforma | Web app (React + TypeScript + Vite), instalável como PWA pelo Chrome/Edge, funciona offline |
| Distribuição | Link hospedado (GitHub Pages; alternativa Cloudflare Pages/Netlify se o repositório for privado) |
| Dados de jogo | Cada jogador no próprio navegador + arquivo `.gurps.json` para backup e para mandar ao mestre |
| Aparelhos | Só PC/notebook. A dashboard funciona em janela estreita (~480 px) ao lado do Roll20 |
| Raças | Humano e Anão. Nenhuma raça custa pontos nem dá bônus: a raça muda aparência e estatura, e o jogador escolhe os traços (regra da mesa) |
| Classes | Não existem. "As classes são as perícias" — o app mostra o perfil que emerge das perícias, sem regra extra |
| Assistente | Dicas automáticas por regras escritas à mão, offline. Sem IA |
| Avatar | Pixel art LPC 16-bit, corpo inteiro, camadas, cabeças prontas |
| Ficha final | Ficha própria do app (A4) **e** planilha oficial Devir v2.6 preenchida |
| Dashboard | Vida e fadiga, ataques e defesas, inventário e notas, evolução (XP), mais extras do Combate Lite |

---

## 3. Fontes de regras e dados

Cada item de dado registra sua fonte num campo `source`. A tela de cartões mostra um selo quando a fonte é "provisório".

| Fonte | O que fornece |
|---|---|
| **Combate Lite** (`Combate Lite - Guia GURPS 4E.pdf`) | Tabela de dano por arma e ST; arcos com teto de ST; bestas e armas de fogo com dano fixo; regra de RD única por armadura; dano penetrante = PV perdido, sem multiplicador; teto de ST = 3× ST mínima; ST insuficiente = −1 NH por ponto; 13 manobras; fórmulas de Esquiva, Aparar e Bloqueio; golpe fulminante; limiares de PV e PF; recuperação de PV e PF |
| **Gerador atual** (`ficha-gerador_4.html`) | Custos de atributo (ST/HT 10, DX/IQ 20), secundárias (PV 2, Vontade 5, Per 5, PF 3, Desloc. 5, Vel. 5 por 0,25), tabela de custo de perícia (1/2/4/8/12/16…), modificador por dificuldade (F 0, M −1, D −2, MD −3), 12 vantagens, 12 desvantagens, 32 perícias, 17 armas corpo a corpo, 3 arcos, 4 armas de disparo, 8 armaduras, 4 escudos, motor de dano já validado |
| **Planilha Devir v2.6** (`GURPS 4ed Planilha Personagem Editavel v2.6.pdf`) | Layout da ficha oficial, 630 campos de formulário, tabela de carga (BC = ST×ST/10 kg; Leve 2×, Média 3×, Pesada 6×, Muito Pesada 10×; Deslocamento ×0,8/0,6/0,4/0,2; Esquiva −1/−2/−3/−4) |
| **Módulo Básico: Personagens** (PDF pendente — o arquivo recebido tem 0 bytes) | Lista curada para fantasia medieval: ~40 vantagens, ~40 desvantagens, ~60 perícias, com custo, atributo, dificuldade, NH padrão (sem treino) e página; peculiaridades; idiomas; tabela de altura e peso por ST; peso e custo de armas, armaduras e itens |
| **Regra da mesa** | Raças sem custo nem modificadores. Traços típicos de anão (Robustez, Resistência a Veneno, Teimosia) aparecem só como sugestão opcional. As fontes do mestre não definem modelos raciais |

**Regras de texto e direitos autorais.** As descrições de vantagens, desvantagens e perícias são resumos curtos escritos para o app, com a página do Básico como referência. Nenhum trecho do livro é copiado. Os PDFs de origem nunca entram no repositório. A planilha Devir entra como asset do app porque o autor autoriza a distribuição gratuita.

**Fase 1 sem o Básico.** A fase 1 funciona só com os dados do Combate Lite e do gerador. Quando o PDF do Básico chegar, uma tarefa de extração amplia as listas sem mudar o código.

---

## 4. Arquitetura

### Stack

- Vite + React 18 + TypeScript (modo estrito)
- Zustand para estado, com `persist` em `localStorage`
- Zod para validar arquivos importados
- `pdf-lib` para preencher a planilha oficial
- `vite-plugin-pwa` para instalação e uso offline
- Vitest + React Testing Library para testes; Playwright para um teste ponta a ponta
- Gráficos em SVG próprio (radar, hexágono, rosca), sem biblioteca de gráficos

### Estrutura de pastas

```
ALIX - GURPS/
  fontes/                  PDFs e gerador antigo (fora do git)
  docs/superpowers/        specs e planos
  public/assets/
    planilha-devir-v2.6.pdf
    lpc/                   quadros recortados das camadas LPC
  scripts/
    lpc-extract.ts         baixa e recorta as camadas LPC, gera créditos
  src/
    rules/                 motor puro, sem React
    data/                  tabelas de jogo editáveis
    character/             modelo Character, deriveSheet, migrações
    advisor/               regras de dica
    avatar/                composição das camadas
    export/                ficha própria, PDF oficial, JSON
    store/                 Zustand
    ui/
      screens/             Home, Creator, Sheet, Dashboard, Credits
      components/          cartões, gráficos, barras, botões
  tests/e2e/
```

### Camadas e responsabilidades

| Camada | Faz o quê | Depende de |
|---|---|---|
| `rules/` | Funções puras: custo de atributo e secundária, NH de perícia, dano GdP/GeB por ST, dano de arma com teto, Esquiva, Aparar, Bloqueio, limiares de PV/PF, nível de carga, golpe fulminante | nada |
| `data/` | Tabelas: raças, vantagens, desvantagens, perícias, armas, armaduras, escudos, manobras, altura/peso, presets de avatar | nada |
| `character/` | Tipo `Character` (só escolhas e estado de jogo), `deriveSheet(character, data) → Sheet` (tudo calculado), migrações de versão | rules, data |
| `advisor/` | `getTips(character, sheet, step) → Tip[]` | character |
| `avatar/` | `composeAvatar(avatar, equipment) → camadas ordenadas`, desenho em canvas | data |
| `export/` | Ficha imprimível, `fillOfficialSheet(sheet) → PDF`, exportar/importar JSON, conversor do gerador antigo | character |
| `ui/` | Telas e componentes | todas |

Regra de ouro: **`Character` guarda escolhas e estado de jogo; `Sheet` é sempre recalculada.** Mudar um número em `data/` atualiza todas as fichas.

### Modelo de dados (esboço)

```ts
interface Character {
  schemaVersion: 1;
  id: string;
  createdAt: string;
  updatedAt: string;
  identity: {
    name: string; player: string; concept: string;
    age: number | null; heightCm: number | null; weightKg: number | null;
    appearanceNotes: string;
  };
  raceId: 'humano' | 'anao';
  budget: { base: number; disadvantageLimit: number };   // 100 e -40 por padrão
  attributes: { ST: number; DX: number; IQ: number; HT: number }; // comprados, sem bônus racial
  secondaryDeltas: { HP: number; Will: number; Per: number; FP: number; SpeedQuarters: number; Move: number };
  advantages: TraitPick[];
  disadvantages: TraitPick[];
  quirks: string[];                                       // -1 cada, até 5
  skills: { id: string; points: number }[];
  customSkills: { id: string; name: string; attr: AttrKey; diff: 'F' | 'M' | 'D' | 'MD' }[];
  equipment: { weaponIds: string[]; armorId: string; shieldId: string; parryOverrides: Record<string, number | null> };
  avatar: { presetId: string | null; layers: Partial<Record<AvatarSlot, string>>; skinTone: string };
  play: {
    hpCurrent: number | null; fpCurrent: number | null;   // null = cheio
    maneuver: ManeuverId; evaluateBonus: 0 | 1 | 2 | 3; stunned: boolean;
    inventory: { id: string; name: string; qty: number; weightKg: number; cost: number }[];
    money: number;
    notes: { id: string; date: string; text: string }[];
  };
  xp: { id: string; date: string; points: number; reason: string }[];
}

interface TraitPick { id: string; level?: number; customName?: string; customCost?: number }
```

`Sheet` contém atributos finais (com raça), secundárias, Vel. Básica, Deslocamento, Esquiva, GdP/GeB, BC e carga, lista de perícias com NH e nível relativo, ataques (por arma: NH efetivo, dano, aparar, ST mínima, fulminante), defesas, RD total, pontos por categoria, total gasto, restante e lista de problemas de validação.

---

## 5. Criador

### Layout

- **Esquerda:** trilha de etapas com estado (pendente, atual, ok, com alerta).
- **Centro:** a etapa atual.
- **Direita (fixa):** avatar ao vivo, barra de pontos (orçamento, gasto, restante, desvantagens contra o limite), gráficos e balão do assistente.

### Etapas

1. **Identidade** — nome, jogador, conceito em uma frase.
2. **Raça** — cartões Humano e Anão (sem custo nem bônus) e preview do avatar.
3. **Aparência** — cabeças prontas, ajuste fino, pele, roupa, altura, peso e idade. Altura e peso sugeridos pela tabela do Básico conforme a ST; a sugestão se atualiza quando a ST muda na etapa 4. Fora da faixa gera aviso, não bloqueio.
4. **Atributos** — ST, DX, IQ e HT com +/−. Cada linha mostra custo por ponto, total gasto e "o que este atributo alimenta" (ex.: DX → todas as perícias de arma, Vel. Básica).
5. **Secundárias** — PV, Vontade, Percepção, PF, Vel. Básica e Deslocamento; Esquiva só leitura.
6. **Vantagens** — cartões com filtro e busca; níveis com +/−; item personalizado.
7. **Desvantagens** — idem, mais peculiaridades (até 5, −1 cada).
8. **Perícias** — cartões agrupados (Armas, Combate, Furtividade, Social, Conhecimento, Sobrevivência). Cada cartão mostra atributo/dificuldade, pontos com +/− pela tabela de custo, NH resultante e NH padrão sem treino (quando o Básico estiver disponível).
9. **Equipamento** — armas (uma ou mais), armadura e escudo. Mostra dano na ST atual, ST mínima, aparar e RD. Os itens aparecem no avatar.
10. **Revisão** — ficha completa, lista de alertas e botão **Finalizar**.

Navegação livre entre etapas. Pontos podem ficar negativos durante a edição; o **Finalizar** só libera com restante ≥ 0 e desvantagens (sem contar peculiaridades) dentro do limite. Pontos não gastos ficam guardados e aparecem na ficha.

### Cartões de escolha

Cada cartão mostra nome, custo, resumo curto, "por que pegar", "cuidado" e página do Básico. Ao passar o mouse, os gráficos mostram um fantasma do resultado e a barra mostra quanto sobraria.

### Gráficos

- **Losango de atributos** — radar de 4 eixos (ST, DX, IQ, HT), escala 6 a 18. Todos em 10 formam um losango regular; cada ponto puxa a ponta correspondente. Fantasma tracejado na prévia.
- **Perfil de perícias** — hexágono com Corpo a corpo, Distância, Defesa, Furtividade, Social e Conhecimento. Cada perícia em `data/` tem um campo `profile`. O valor do eixo é a soma dos pontos gastos nas perícias daquele perfil; a escala vai de 0 até o maior entre 20 e o maior eixo.
- **Rosca de pontos** — fatias para Raça, Atributos, Secundárias, Vantagens e Perícias; desvantagens e peculiaridades aparecem como anel externo negativo.

---

## 6. Assistente

Mentor em pixel art no canto do painel direito ("Bram, anão veterano"). Mostra até 3 dicas por vez, por ordem de prioridade. Cada dica tem tipo, texto curto e, quando faz sentido, botão de ação (ex.: "ir para Perícias").

**Sugestões por estilo.** Um quadro no topo das etapas pergunta que tipo de personagem o jogador quer montar (guerreiro de espada e escudo, brutamontes, atirador, ladino, diplomata, explorador e curandeiro). Escolhido um estilo, cada etapa de compra mostra o que comprar e por quê, com botões que aplicam a sugestão, e o Bram avisa o que falta. O estilo não é classe: não muda nenhuma regra, e o jogador pode trocar ou montar sem sugestões. Todo pacote cabe em 100 pontos.

| Tipo | Cor | Quando |
|---|---|---|
| Alerta | vermelho | Algo errado ou que impede finalizar |
| Sugestão | âmbar | Escolha válida, mas há opção melhor |
| Contexto | azul | Informação sobre raça, perfil ou regra |

### Catálogo inicial de regras

1. Orçamento estourado (alerta).
2. Desvantagens além do limite (alerta).
3. ST abaixo da ST mínima de uma arma: "−X no NH com esta arma" (alerta).
4. Arma equipada sem pontos na perícia correspondente (alerta).
5. Escudo equipado sem pontos em Escudo (alerta).
6. Arma de duas mãos junto com escudo (alerta).
7. ST efetiva acima do teto de dano da arma (3× ST mínima): "dano não cresce mais com esta arma" (sugestão).
8. Arco com ST acima do teto útil (sugestão).
9. Comprar DX sai mais barato: se o custo de subir +1 em todas as perícias de DX com pontos for maior que 20, sugerir DX (sugestão, com o cálculo).
10. Mesma lógica para IQ, lembrando que IQ também move Vontade e Percepção (sugestão).
11. Nenhuma defesa ≥ 9 (Esquiva, Aparar, Bloqueio) com orçamento quase gasto (sugestão).
12. Comprar Vel. Básica direto vs. subir DX/HT: comparar custo e efeitos (contexto).
13. Atributo acima de 14 ou abaixo de 8: custo alto ou penalidades frequentes (contexto).
14. Pontos sobrando na Revisão (contexto).
15. Dicas raciais: Anão (raça sem custo; traços típicos como sugestão opcional) e Humano (versatilidade) (contexto).
16. Perfil detectado: "seu personagem está com cara de Batedor" a partir do eixo dominante do hexágono (contexto).
17. HT baixo: lembra que HT alimenta PF, Vel. Básica e os testes de consciência e de morte (contexto).

As regras são funções puras em `advisor/rules/`, uma por arquivo, cada uma com teste. As dicas somem quando a condição deixa de valer.

---

## 7. Avatar (LPC)

### Pipeline de assets

- `scripts/lpc-extract.ts` baixa do repositório Universal LPC Spritesheet Character Generator apenas as camadas escolhidas, recorta o quadro "parado, olhando para baixo" (64×64) e salva em `public/assets/lpc/<slot>/<id>.png`.
- O script lê a licença de cada asset e só aceita CC0, CC-BY, CC-BY-SA e OGA-BY. Gera `src/data/avatar-credits.json`, que alimenta a tela **Créditos**.
- O resultado é versionado no git; o app não baixa nada da internet em uso.

### Camadas (ordem de desenho)

`corpo` → `pernas` → `pés` → `tronco` → `armadura` → `cabeça` → `barba` → `cabelo` → `elmo` → `escudo` → `arma`

- `armadura`, `escudo` e `arma` vêm do Equipamento por um mapa `equipmentToLpc`. Item sem sprite equivalente simplesmente não aparece.
- **Cabeças prontas:** 30 a 40 combinações de cabeça + cabelo + barba em grade clicável. A aba "ajuste fino" troca cabelo, barba e cores separadamente.
- **Raça:** Anão usa o corpo mais baixo e largo disponível no LPC e presets de barba próprios.

### Altura

O avatar é desenhado em canvas com `imageSmoothingEnabled = false`, escalado proporcionalmente à altura (referência 175 cm = escala 4×). Ao lado, uma régua em metros e a silhueta de um humano de 1,75 m para comparação.

---

## 8. Ficha própria

- Página A4 gerada por CSS de impressão (`window.print()` → "Salvar como PDF"). Também visível dentro do app na tela **Ficha**.
- **Conteúdo:** avatar, identidade, aparência, altura, peso e idade; atributos com custo; secundárias; Vel. Básica, Deslocamento, Esquiva, Aparar e Bloqueio; dano GdP/GeB; tabela de carga; vantagens, desvantagens e peculiaridades com custo; perícias com NH e nível relativo (ex.: "DX+2"); armas corpo a corpo (dano, alcance, aparar, ST mín.); armas à distância (dano, alcance, recarga, ST mín.); armadura e RD; inventário e dinheiro; resumo de pontos por categoria.
- Impressão sempre no tema claro, independente do tema da tela.

---

## 9. Planilha oficial preenchida

- A planilha Devir v2.6 fica em `public/assets/planilha-devir-v2.6.pdf`.
- `fillOfficialSheet(sheet)` carrega o PDF com `pdf-lib`, remove a entrada `/XFA` do `/AcroForm` (para que os leitores usem os campos comuns), preenche os campos com valores **já calculados pelo app**, liga `NeedAppearances` e gera as aparências dos campos.
- `src/export/devirFieldMap.ts` liga cada nome de campo (ex.: `GURPS[0].Page1[0].ST[0]`, `GURPS[0].Page1[0].Pericia1[0]`, `GURPS[0].Page1[0].NH1[0]`) a um valor de `Sheet`. Campos sem correspondência ficam vazios.
- Download: `<Nome> - ficha oficial.pdf`.
- **Risco:** a renderização dos campos depois de remover o XFA. A fase 0 testa isso no Chrome, no Edge e no Adobe Reader. Se falhar, a ficha própria cobre todo o conteúdo e o problema é reportado antes de seguir.

---

## 10. Dashboard de jogo

Janela estreita (a partir de ~480 px) ou tela cheia. Salvamento automático a cada mudança.

### Blocos

1. **Cabeçalho** — avatar, nome e barras de PV e PF com −1, −5, +1 e campo livre. Campo **"Recebi dano bruto"**: subtrai a RD da armadura (mais a RD do escudo, se a caixa "acertou a área coberta pelo escudo" estiver marcada) e aplica o resto em PV (mínimo 0 de perda).
2. **Estados automáticos** (Combate Lite):

   | Condição | Efeito mostrado |
   |---|---|
   | PV < 1/3 do máximo | Deslocamento e Esquiva pela metade (arredondar para cima) |
   | PV ≤ 0 | Teste de HT a cada turno para não desmaiar |
   | PV ≤ −1×PV máximo | Risco de morte: teste de HT |
   | PV ≤ −5×PV máximo | Morte |
   | PF < 1/3 do máximo | Muito cansado: Deslocamento, Esquiva e ST pela metade; o dano das armas é recalculado com a ST reduzida |
   | PF ≤ 0 | Prestes a desmaiar: perder mais PF derruba |
   | PF ≤ −1×PF máximo | Inconsciente |
   | Atordoado (marcado à mão) | Só "Fazer Nada", com botão de teste |

3. **Manobra do turno** — seletor com as 13 manobras do Combate Lite e a descrição de cada uma. Efeitos aplicados aos cartões:
   - Ataque Total: Determinado (+4 no NH), Duplo (dois ataques) ou Forte (+2 no dano conforme o guia; confirmar a regra exata no Básico). Defesas marcadas como indisponíveis.
   - Defesa Total: Aumentada (+2 numa defesa escolhida) ou Dupla.
   - Avaliar: contador +1 até +3 no próximo ataque.
   - Concentrar: aviso de Vontade−3 se defender.
4. **Cartões de ataque** — um por arma: NH efetivo (perícia − falta de ST + manobra + Avaliar), dano, faixa de golpe fulminante (3–4; +5 com NH 15+; +6 com NH 16+), aparar, alcance e recarga quando houver. Botões **Copiar ataque** e **Copiar dano** com comando para o chat do Roll20 (sintaxe confirmada na implementação, ex.: `/r 3d6` com rótulo).
5. **Defesas** — Esquiva, Aparar (por arma) e Bloqueio, ajustados por estado, carga e manobra, com botão de copiar.
6. **Testes rápidos** — ST, DX, IQ, HT, Vontade e Per, mais todas as perícias com NH, com busca e botão de copiar.
7. **Sequência** — Vel. Básica, com DX para desempate.
8. **Descanso** — "+1 PF (10 min)", "Dia de descanso" (teste de HT; se passar, +1 PV) e "Fim do combate" (restaura PV, PF, manobra e Avaliar).
9. **Inventário** — itens com quantidade, peso e custo, mais dinheiro. Armas e armadura equipadas entram automaticamente. O peso total define o nível de carga pela tabela da planilha; a carga altera Deslocamento e Esquiva em toda a dashboard.
10. **Notas** — diário com data por entrada.
11. **Evolução (XP)** — registro de pontos ganhos (data, quantidade, motivo). Orçamento = base + soma de XP. "Gastar XP" abre o Criador em modo evolução: raça e desvantagens continuam editáveis, mas o assistente avisa que mudanças nelas dependem do mestre.

---

## 11. Salvamento e arquivos

- Vários personagens por navegador, listados na tela **Início** (card com avatar, nome, raça e pontos). Ações: abrir, duplicar, exportar e excluir (com confirmação).
- Salvamento automático no `localStorage` via Zustand `persist`.
- `schemaVersion` em cada personagem; `character/migrations.ts` converte versões antigas na carga.
- **Exportar** baixa `<Nome>.gurps.json`. **Importar** abre seletor de arquivo, valida com Zod e cria um personagem novo; arquivo inválido mostra o erro e não altera nada.
- **Importar do gerador antigo:** aceita o JSON exportado pelo `ficha-gerador_4.html` e converte nomes de vantagens, perícias e equipamentos para os ids novos. Itens sem correspondência viram itens personalizados.

---

## 12. Tratamento de erros

- Referência quebrada em `data/` (ex.: arma renomeada): `deriveSheet` usa um valor padrão seguro e adiciona um problema à lista; o assistente mostra o alerta. Nunca lança exceção para a UI.
- Error boundary por tela: mensagem "algo deu errado" com o botão **Exportar backup** do personagem atual.
- `localStorage` indisponível ou cheio: faixa fixa avisando para exportar o `.json`.
- Falha ao gerar o PDF oficial: mensagem clara e sugestão de usar a ficha própria.

---

## 13. Testes

- **Motor (`rules/`)**
  - Matriz de dano: Faca, Espada Larga, Machado de Batalha e Lança em ST 7 a 16 conferidas contra a tabela do Combate Lite (as quatro que o guia diz terem sido conferidas no livro). As demais armas usam uma tabela de referência gerada uma vez pelo motor, revisada à mão e congelada como teste de regressão.
  - Custos de atributos e secundárias, NH de perícia por dificuldade e pontos, Esquiva, Aparar, Bloqueio, BC e níveis de carga, limiares de PV e PF, faixa de golpe fulminante, teto de ST.
- **`deriveSheet`** — fixtures de Kael (ST 12, DX 13, IQ 10, HT 11, Espada Larga, Couro: dano 1d+3, Aparar 10, Esquiva 9, Vel. 6,00) e Draven (ST 10, DX 15, IQ 11, HT 10, Faca: dano 1d−3, Aparar 10, Esquiva 9, Vel. 6,25).
- **Assistente** — um teste por regra (dispara e não dispara).
- **Exportação** — ida e volta do JSON; conversor do gerador antigo; preenchimento do PDF oficial relido com `pdf-lib`.
- **Componentes** — navegação do Criador, trava do Finalizar, aplicação de dano na dashboard.
- **Ponta a ponta (Playwright)** — criar personagem → finalizar → abrir dashboard → receber dano → ver estado "PV < 1/3".
- **Manual** — inspeção visual no navegador de cada tela, da impressão A4 e do PDF oficial.

---

## 14. Identidade visual

- Tema escuro padrão, estilo taverna: fundo madeira escura, painéis cor de pergaminho envelhecido, detalhes em ferro e cobre. Tema claro opcional.
- Títulos em fonte pixel (ex.: Pixelify Sans); textos e números em fontes legíveis.
- Cores definidas como variáveis CSS, com contraste AA nos dois temas.
- Animações curtas (troca de etapa, gráficos se ajustando), respeitando `prefers-reduced-motion`.

---

## 15. Fases

Cada fase recebe o próprio plano de implementação.

| Fase | Entrega | Pronto quando |
|---|---|---|
| **0 — Viabilidade e esqueleto** | Testes rápidos: preencher a planilha oficial sem XFA; recortar e compor 3 camadas LPC; esqueleto Vite + React + TS + Vitest + Zustand | Relatório dos dois testes e app vazio rodando com testes passando |
| **1 — Motor e Criador** | `rules/`, `data/` (gerador + Combate Lite), `character/`, `advisor/`, todas as etapas do Criador (avatar com placeholder), gráficos, ficha própria, Início, salvar/exportar/importar, conversor do gerador antigo | Criar, finalizar, imprimir e reabrir um personagem de 100 pontos |
| **2 — Avatar** | Pipeline LPC, cabeças prontas, ajuste fino, equipamento no boneco, altura com régua, créditos; dados do Básico (altura/peso, listas curadas) se o PDF estiver disponível | Avatar completo no Criador, na ficha e na dashboard |
| **3 — Dashboard** | Todos os blocos da seção 10 e evolução por XP | Sessão simulada sem contas manuais |
| **4 — Entrega** | PDF oficial, PWA, publicação na hospedagem escolhida, guia rápido para o grupo | Link funcionando e app instalado num PC limpo |

---

## 16. Fora do escopo (v1)

- Sincronização online, contas e visão do mestre em tempo real.
- IA no assistente.
- Layout para celular e tablet.
- Rolador de dados interno (as rolagens são feitas no Roll20).
- Regras fora do Combate Lite: golpes em partes do corpo, agarrar, combate à distância detalhado, veículos.
- Magia (Aptidão Mágica e mágicas), salvo confirmação do mestre.
- Integração direta com a API do Roll20.

---

## 17. Questões em aberto (para o Alix)

1. ~~Números do Anão~~ Decidido em 2026-10-16: raças sem custo nem bônus; o jogador escolhe os traços.
2. Limite de desvantagens: −40 (padrão do gerador) está certo? Peculiaridades contam à parte?
3. A campanha tem magia?
4. Nível tecnológico da campanha (o Combate Lite inclui pistola de roda e mosquete).
5. Hospedagem: repositório público (GitHub Pages) ou privado (Cloudflare Pages/Netlify)?
6. PDF do Módulo Básico: reenviar, porque o arquivo recebido tem 0 bytes.
