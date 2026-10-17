# Leo's Forge

Forja de personagens para GURPS 4ª edição, feita para a mesa com as regras de casa "Combate Lite". O jogador monta o personagem em etapas, com custos calculados na hora, dicas do assistente (Bram), sugestões por estilo de personagem e um avatar em pixel art que segue a aparência e a altura escolhidas. Roda como app de desktop no Windows e também no navegador.

**Autor:** Leonam. © 2026 Leonam. Todos os direitos reservados (veja [LICENSE](LICENSE)).

## O que o app faz

- Criador em 10 etapas: Identidade, Raça, Aparência, Atributos, Secundárias, Vantagens, Desvantagens, Perícias, Equipamento e Revisão.
- Orçamento de 100 pontos com limite de −40 em desvantagens, e alertas quando algo não fecha.
- Sugestões por estilo (guerreiro, brutamontes, atirador, ladino, diplomata, explorador): guiam as compras sem virar classe, porque quem define o personagem são as perícias.
- Avatar montado com a arte do Liberated Pixel Cup: corpo masculino ou feminino, vestidos, saias, blusas, chapéus (mago, bruxa, cartola, tiara, coroa...), capas, acessórios, cores para roupas, calçado, chapéu e capa, e palco de altura.
- Ficha própria para imprimir ou salvar em PDF.
- Backup e troca de personagens por arquivo `.gurps.json` (exportar e importar).
- Funciona sem internet: fontes e imagens vão junto com o app.

## Rodar no computador

Requer Node.js 24.

```bash
npm install
npm run dev
```

O app abre em `http://localhost:5173`.

| Comando | O que faz |
| --- | --- |
| `npm test` | Roda todos os testes |
| `npm run typecheck` | Confere os tipos do app e dos scripts |
| `npm run build` | Gera o site pronto na pasta `dist/` |
| `npm run desktop` | Gera o build e abre o app de desktop (Electron) |
| `npm run dist:win` | Gera o instalador do Windows em `release/` |
| `npm run icon` | Regera o ícone do app (`build/icon.png`) |
| `npm run lpc` | Regera a arte do avatar a partir de uma cópia local do repositório do LPC em `.cache/lpc-repo` |

## App de desktop (Windows)

`npm run dist:win` gera `release/LeosForge-Setup-<versão>.exe`: um instalador por usuário, sem pedir administrador, que cria atalhos no Menu Iniciar e na área de trabalho e mostra a licença antes de instalar. O app abre o build de `dist/` pelo protocolo interno `app://forge`, sem servidor e sem internet.

Para mandar aos amigos, junte o instalador e `build/LEIA-ME.txt` num arquivo `.rar`. O LEIA-ME explica a instalação, o aviso do Windows SmartScreen (o instalador não tem assinatura digital) e como exportar e importar personagens.

## Onde ficam os personagens

No app de desktop, os personagens ficam salvos no computador, na pasta de dados do app (`%APPDATA%\Leo's Forge`). No navegador, ficam no próprio navegador. Nada vai para um servidor. Para mandar um personagem ao mestre ou guardar uma cópia, use "Exportar" e envie o arquivo `.gurps.json`. Personagens criados no navegador passam para o app de desktop por "Exportar" e "Importar arquivo".

## Distribuição e GURPS

A política online da Steve Jackson Games (atualizada em 12/08/2026, https://www.sjgames.com/general/online_policy.html) diz que geradores de personagem e outros auxílios de jogo podem ser feitos "only for yourself". O app é compartilhado só com os jogadores da mesa, de graça, sem publicação aberta. O rascunho de um pedido de autorização para distribuir mais amplamente está em [docs/pedido-licenca-sjg.md](docs/pedido-licenca-sjg.md).

## Licença e créditos

- Código, textos, design e ícone: © 2026 Leonam, todos os direitos reservados. Detalhes em [LICENSE](LICENSE).
- Arte do avatar: Universal LPC Spritesheet Character Generator (Liberated Pixel Cup), com autores e licença de cada peça em `src/data/avatar-credits.json` e na tela Créditos do app.
- Fontes de letra: Pixelify Sans, Inter e JetBrains Mono, sob a SIL Open Font License 1.1.
- GURPS é marca registrada da Steve Jackson Games. Este é um projeto de fã, não oficial, sem vínculo com a Steve Jackson Games e não aprovado por ela.
