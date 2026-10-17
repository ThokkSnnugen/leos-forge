import type { SecondaryKey } from '../rules/costs';
import type { AttrKey } from '../rules/types';
import type { RaceId } from './types';

/** Etapas do Criador em que os estilos sugerem compras. */
export type GuideStep = 'atributos' | 'secundarias' | 'vantagens' | 'desvantagens' | 'pericias' | 'equipamento';

/** Valor de `archetypeId` quando o jogador escolhe montar sem sugestões. */
export const NO_ARCHETYPE = 'nenhum';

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
    advantages: ['robustez-1', 'reflexos-combate'],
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
      vantagens: 'Reflexos em Combate melhora todas as defesas; Robustez dá RD 1 que soma com a armadura e reduz todo dano recebido.',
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
    advantages: ['robustez-1'],
    disadvantages: ['mau-humor', 'sede-sangue', 'excesso-confianca'],
    skills: [
      { id: 'machado-maca', points: 8 },
      { id: 'intimidacao', points: 4 },
    ],
    equipment: { weaponIds: ['machado-batalha'], armorId: 'couro-reforcado', shieldId: 'nenhum' },
    tips: {
      atributos: 'ST é o seu dano: em 14 o Machado de Batalha bate muito forte. DX 11 basta para acertar e HT 12 aguenta a troca de golpes.',
      secundarias: '+2 PV deixam você de pé por mais tempo, e PV é barato (2 pontos cada).',
      vantagens: 'Robustez dá RD 1 que soma com a armadura: cada golpe que acerta tira 1 PV a menos.',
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
      vantagens: 'Sorte deixa repetir, uma vez por hora de jogo, a rolagem que deu errado na pior hora.',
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
      vantagens: 'Ser rico dobra o dinheiro inicial: equipamento e roupas melhores desde a primeira sessão.',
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
      vantagens: 'Recuperação Rápida dá +5 no teste de HT para recuperar PV com descanso: você volta mais rápido para a estrada.',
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
