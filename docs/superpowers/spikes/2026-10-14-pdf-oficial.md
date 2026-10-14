# Spike: planilha oficial preenchida

- **Data:** 2026-10-14
- **Script:** `scripts/spikes/pdf-fill-spike.mjs`
- **Arquivo gerado:** `spikes-out/planilha-preenchida.pdf` (fora do git)

## Resultado do script
- XFA removido: sim. O próprio `pdf-lib` remove a camada XFA ao chamar `getForm()` (mensagem "Removing XFA form data as pdf-lib does not support reading or writing XFA"); por isso o script imprimiu `XFA antes: false`. A chamada explícita a `deleteXFA()` fica como garantia.
- Total de campos: 627
- Campos que falharam: nenhum. Os 14 valores foram relidos iguais, inclusive o acento de "Lâmina".

## Renderização
| Leitor | Valores aparecem? | Acentos ok? | Layout ok? | Observações |
|---|---|---|---|---|
| Chromium (painel do app; mesmo motor PDFium do Chrome) | sim | sim | sim | Conferido por captura de tela. |
| Edge | não testado à parte | — | — | O leitor de PDF do Edge usa o mesmo motor PDFium do Chrome; resultado esperado igual. |
| MuPDF (renderização por script) | sim | sim | sim | Página 1 renderizada em PNG e conferida. |
| Adobe Reader | não testado | — | — | Não há Adobe Reader nesta máquina; conferir na Fase 4. |

## Plano B (achatado)
Executado: não. Não foi necessário, porque a versão com campos editáveis renderizou.

## Achados para a Fase 4
1. **A planilha vem preenchida com o personagem de exemplo** (Aden de Hempfield): vantagens, desvantagens, perícias, altura, peso, idade e custos. Os campos que o app não preencher mostram esses dados antigos. A Fase 4 precisa **esvaziar os 627 campos** antes de preencher.
2. Os campos calculados pela planilha (Vontade, Percepção, PF, base de carga etc.) não se recalculam sem o Adobe: ficam com o valor antigo. O app deve preencher todos eles com os valores de `deriveSheet`.
3. No topo há o texto "ATENÇÃO: ESSE ARQUIVO FUNCIONA APENAS COM O ADOBE READER..." e o botão "Limpar Formulário". Verificar se dá para ocultar os dois (se forem campos ou anotações) ao gerar o PDF.
4. O título do documento nos metadados é "GURPS4E_Módulo Básico_Personagens.indd"; trocar pelo nome do personagem com `pdf.setTitle()`.

## Veredito
**Viável com ressalvas.** Os valores aparecem nos leitores baseados no Chromium e no MuPDF, com acentos e layout intactos. A Fase 4 deve limpar todos os campos antes de preencher, preencher também os campos calculados, ajustar o título e conferir no Adobe Reader numa máquina que tenha.
