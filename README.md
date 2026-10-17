# Montador GURPS

Montador de personagens para GURPS 4ª edição, feito para a mesa com as regras de casa "Combate Lite". O jogador monta o personagem em etapas, com custos calculados na hora, dicas do assistente (Bram), sugestões por estilo de personagem e um avatar em pixel art que segue a aparência e a altura escolhidas.

**Autor:** Leonam. © 2026 Leonam. Todos os direitos reservados (veja [LICENSE](LICENSE)).

## O que o app faz

- Criador em 10 etapas: Identidade, Raça, Aparência, Atributos, Secundárias, Vantagens, Desvantagens, Perícias, Equipamento e Revisão.
- Orçamento de 100 pontos com limite de −40 em desvantagens, e alertas quando algo não fecha.
- Sugestões por estilo (guerreiro, brutamontes, atirador, ladino, diplomata, explorador): guiam as compras sem virar classe, porque quem define o personagem são as perícias.
- Avatar montado com a arte do Liberated Pixel Cup, com cores e palco de altura.
- Ficha própria para imprimir ou salvar em PDF.
- Backup e troca de personagens por arquivo `.gurps.json` (exportar e importar).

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
| `npm run preview` | Serve a pasta `dist/` para conferir o build |
| `npm run lpc` | Regera a arte do avatar a partir de uma cópia local do repositório do LPC em `.cache/lpc-repo` |

## Onde ficam os personagens

Cada pessoa salva os personagens no próprio navegador. Nada vai para um servidor. Para mandar um personagem ao mestre ou guardar uma cópia, use "Exportar backup" e envie o arquivo `.gurps.json`. Limpar os dados do navegador ou trocar de navegador apaga os personagens que não tiverem backup.

## Publicação

O build é um site estático: a pasta `dist/` funciona em qualquer hospedagem de arquivos (Netlify, Cloudflare Pages, GitHub Pages), em qualquer endereço, porque o app usa caminhos relativos e rotas com `#`.

**Antes de publicar, leia isto.** A política online da Steve Jackson Games (atualizada em 12/08/2026, https://www.sjgames.com/general/online_policy.html) diz que geradores de personagem e outros auxílios de jogo podem ser feitos "only for yourself", sem distribuição. Por isso o projeto não deve ser publicado em endereço aberto sem autorização por escrito da Steve Jackson Games. O rascunho do pedido de autorização está em [docs/pedido-licenca-sjg.md](docs/pedido-licenca-sjg.md).

## Licença e créditos

- Código, textos e design: © 2026 Leonam, todos os direitos reservados. Detalhes em [LICENSE](LICENSE).
- Arte do avatar: Universal LPC Spritesheet Character Generator (Liberated Pixel Cup), com autores e licença de cada peça em `src/data/avatar-credits.json` e na tela Créditos do app.
- GURPS é marca registrada da Steve Jackson Games. Este é um projeto de fã, não oficial, sem vínculo com a Steve Jackson Games e não aprovado por ela.
