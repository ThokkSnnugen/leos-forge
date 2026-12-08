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
  // Aparência negativa: níveis do Módulo Básico. Só um por personagem.
  {
    id: 'aparencia-sem-atrativos', name: 'Aparência (Sem Atrativos)', cost: -4, category: 'fisica', source: 'basico',
    exclusiveGroup: 'aparencia',
    summary: 'Rosto sem graça: −1 na reação de quem te vê.',
    why: 'Marca o visual do personagem e quase não atrapalha.',
    caution: 'Só um nível de Aparência por ficha; pegar outro troca este.',
  },
  {
    id: 'aparencia-feio', name: 'Aparência (Feio)', cost: -8, category: 'fisica', source: 'basico',
    exclusiveGroup: 'aparencia',
    summary: 'Feio de verdade: −2 na reação de quem te vê.',
    why: 'Feiura que pesa um pouco nas cenas sociais.',
    caution: 'Atrapalha negociar, convencer e causar boa primeira impressão.',
  },
  {
    id: 'aparencia-hediondo', name: 'Aparência (Hediondo)', cost: -16, category: 'fisica', source: 'basico',
    exclusiveGroup: 'aparencia',
    summary: 'Deformado ou repulsivo: −4 na reação de quem te vê.',
    why: 'Muitos pontos para um personagem marcado pelo visual.',
    caution: 'Cenas sociais ficam bem difíceis; o grupo costuma falar por você.',
  },
  {
    id: 'aparencia-monstruoso', name: 'Aparência (Monstruoso)', cost: -20, category: 'fisica', source: 'basico',
    exclusiveGroup: 'aparencia',
    summary: 'Horrível e antinatural: −5 na reação; estranhos te tratam como um monstro.',
    why: '20 pontos e um personagem que ninguém esquece.',
    caution: 'Gente comum pode fugir, gritar ou chamar a guarda. Combine com o mestre como a mesa joga isso.',
  },
  {
    id: 'habito-detestavel', name: 'Hábito Detestável', cost: -5, category: 'social', source: 'basico',
    summary: 'Um costume nojento ou irritante, como não tomar banho ou arrotar à mesa: −1 na reação de quem convive.',
    why: '5 pontos fáceis de interpretar.',
    caution: 'Soma com outras penalidades de reação, como a da Aparência. Diga qual é o hábito na ficha.',
  },
];
