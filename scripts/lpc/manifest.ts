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
    label: 'Escudo heráldico',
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
