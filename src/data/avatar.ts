import type { BodyType, ColorChannel, PaletteMaterial } from '../avatar/types';
import type { AvatarSlot, BodyShape } from '../character/types';
import type { RaceId } from './types';

/** Valor de peça que tira a peça (careca, sem barba, sem camisa...). */
export const NO_PART = 'nenhum';

/**
 * Corpo LPC masculino de cada raça. O Anão usa `muscular` (mais largo); camisas e armaduras,
 * que o LPC não desenha para esse corpo, vêm do corpo `male` (ver scripts/lpc/manifest.ts).
 * O corpo feminino é o `female` do LPC em qualquer raça: o LPC não tem um feminino largo.
 */
export const RACE_BODY: Record<RaceId, BodyType> = { humano: 'male', anao: 'muscular' };

export const BODY_SHAPES: { id: BodyShape; label: string }[] = [
  { id: 'masculino', label: 'Masculino' },
  { id: 'feminino', label: 'Feminino' },
];

export interface AvatarPreset {
  id: string;
  label: string;
  races: RaceId[];
  cabeca: string;
  cabelo: string;
  barba: string;
  hairColor: string;
  /** Corpo que a cabeça pronta escolhe junto. */
  body: BodyShape;
}

function preset(
  id: string,
  label: string,
  races: RaceId[],
  cabeca: string,
  cabelo: string,
  barba: string,
  hairColor: string,
  body: BodyShape = 'masculino',
): AvatarPreset {
  return { id, label, races, cabeca, cabelo, barba, hairColor, body };
}

const H: RaceId[] = ['humano'];
const A: RaceId[] = ['anao'];
const F: BodyShape = 'feminino';

/** Cabeças prontas: 32 para Humano (16 de corpo feminino) e 18 para Anão (6 de corpo feminino). */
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
  preset('h17', 'Caçadora', H, 'cabeca-mulher', 'cabelo-rabo', NO_PART, 'dark_brown', F),
  preset('h18', 'Dama nobre', H, 'cabeca-mulher', 'cabelo-coque', NO_PART, 'blonde', F),
  preset('h19', 'Ruiva', H, 'cabeca-mulher', 'cabelo-cacheado-longo', NO_PART, 'red', F),
  preset('h20', 'Guerreira de trança', H, 'cabeca-mulher', 'cabelo-tranca', NO_PART, 'black', F),
  preset('h21', 'Curandeira', H, 'cabeca-mulher-velha', 'cabelo-coque', NO_PART, 'gray', F),
  preset('h22', 'Ladina', H, 'cabeca-mulher-jovem', 'cabelo-joaozinho', NO_PART, 'raven', F),
  preset('h23', 'Viajante', H, 'cabeca-mulher', 'cabelo-afro', NO_PART, 'black', F),
  preset('h24', 'Mística', H, 'cabeca-mulher', 'cabelo-muito-longo', NO_PART, 'platinum', F),
  preset('h25', 'Bruxa da floresta', H, 'cabeca-mulher-velha', 'cabelo-solto', NO_PART, 'gray', F),
  preset('h26', 'Princesa', H, 'cabeca-mulher-jovem', 'cabelo-longo', NO_PART, 'blonde', F),
  preset('h27', 'Camponesa', H, 'cabeca-mulher', 'cabelo-chanel', NO_PART, 'chestnut', F),
  preset('h28', 'Barda', H, 'cabeca-mulher', 'cabelo-ondulado', NO_PART, 'ginger', F),
  preset('h29', 'Pirata', H, 'cabeca-mulher', 'cabelo-desgrenhado', NO_PART, 'black', F),
  preset('h30', 'Sacerdotisa', H, 'cabeca-mulher', 'cabelo-liso', NO_PART, 'white', F),
  preset('h31', 'Aventureira', H, 'cabeca-mulher-jovem', 'cabelo-rabo', NO_PART, 'sandy', F),
  preset('h32', 'Matrona', H, 'cabeca-mulher-velha', 'cabelo-cacheado-curto', NO_PART, 'ash', F),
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
  preset('a13', 'Ferreira', A, 'cabeca-mulher', 'cabelo-tranca', NO_PART, 'ginger', F),
  preset('a14', 'Guardiã das tranças', A, 'cabeca-mulher', 'cabelo-muito-longo', NO_PART, 'chestnut', F),
  preset('a15', 'Matriarca', A, 'cabeca-mulher-velha', 'cabelo-coque', NO_PART, 'white', F),
  preset('a16', 'Anã barbuda', A, 'cabeca-mulher', 'cabelo-tranca', 'barba-aparada', 'red', F),
  preset('a17', 'Mineradora', A, 'cabeca-mulher', 'cabelo-rabo', NO_PART, 'black', F),
  preset('a18', 'Cervejeira', A, 'cabeca-mulher-jovem', 'cabelo-cacheado-longo', NO_PART, 'gold', F),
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
  { id: 'orange', label: 'Laranja' },
  { id: 'leather', label: 'Couro' },
  { id: 'brown', label: 'Marrom' },
  { id: 'walnut', label: 'Nogueira' },
  { id: 'maroon', label: 'Vinho' },
  { id: 'red', label: 'Vermelho' },
  { id: 'rose', label: 'Rosé' },
  { id: 'pink', label: 'Rosa' },
  { id: 'lavender', label: 'Lavanda' },
  { id: 'purple', label: 'Roxo' },
  { id: 'blue', label: 'Azul' },
  { id: 'navy', label: 'Marinho' },
  { id: 'sky', label: 'Celeste' },
  { id: 'bluegray', label: 'Azul-acinzentado' },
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
  feet: CLOTH_CHOICES,
  hat: CLOTH_CHOICES,
  cape: CLOTH_CHOICES,
};

/** Campo de `Character.avatar` que guarda cada cor. */
export const COLOR_FIELD = {
  skin: 'skinTone',
  hair: 'hairColor',
  cloth: 'clothColor',
  legs: 'legsColor',
  feet: 'feetColor',
  hat: 'hatColor',
  cape: 'capeColor',
} as const satisfies Record<ColorChannel, string>;

/** Paleta do LPC usada por cada cor escolhida. */
export const CHANNEL_MATERIAL = {
  skin: 'body',
  hair: 'hair',
  cloth: 'cloth',
  legs: 'cloth',
  feet: 'cloth',
  hat: 'cloth',
  cape: 'cloth',
} as const satisfies Record<ColorChannel, PaletteMaterial>;

export const COLOR_LABEL: Record<ColorChannel, string> = {
  skin: 'Pele',
  hair: 'Cabelo e barba',
  cloth: 'Cor da roupa de cima',
  legs: 'Cor da roupa de baixo',
  feet: 'Cor do calçado',
  hat: 'Cor do chapéu',
  cape: 'Cor da capa',
};

/** Peças que o ajuste fino deixa trocar, na ordem da tela. */
export const FINE_TUNE_SLOTS: { slot: AvatarSlot; label: string; noneLabel: string | null }[] = [
  { slot: 'cabeca', label: 'Rosto', noneLabel: null },
  { slot: 'cabelo', label: 'Cabelo', noneLabel: 'Careca' },
  { slot: 'barba', label: 'Barba', noneLabel: 'Sem barba' },
  { slot: 'elmo', label: 'Chapéu ou elmo', noneLabel: 'Nada na cabeça' },
  { slot: 'tronco', label: 'Roupa de cima', noneLabel: 'Sem camisa' },
  { slot: 'pernas', label: 'Roupa de baixo', noneLabel: null },
  { slot: 'pes', label: 'Calçado', noneLabel: 'Descalço' },
  { slot: 'capa', label: 'Capa', noneLabel: 'Sem capa' },
  { slot: 'acessorio', label: 'Acessório', noneLabel: 'Sem acessório' },
];
