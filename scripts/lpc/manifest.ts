import type { BodyType, ColorChannel, ColorRole, PaletteMaterial } from '../../src/avatar/types.ts';
import type { AvatarSlot } from '../../src/character/types.ts';

export const BODY_TYPES: readonly BodyType[] = ['male', 'muscular', 'teen', 'female'];

/**
 * Quando uma camada não tem desenho para o corpo, usa o próximo da lista.
 * O LPC não tem camisas nem armaduras para `muscular`, e quase nenhuma arma para `teen`.
 * O `female` tem quase tudo; o que falta (colete) vem do `male`.
 */
export const BODY_CHAINS: Record<BodyType, readonly BodyType[]> = {
  male: ['male'],
  muscular: ['muscular', 'male'],
  teen: ['teen', 'male'],
  female: ['female', 'male'],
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
  /** Peça desenhada em cores prontas (`walk/<cor>.png`): a cor do canal escolhe o arquivo. */
  colors?: ColorChannel;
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
  options: { variant?: string; tint?: ManifestPart['tint']; colors?: ColorChannel } = {},
): ManifestPart {
  const source: ManifestSource = { definition };
  if (options.variant) source.variant = options.variant;
  if (options.colors) source.colors = options.colors;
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
  part('camisa-decote', 'tronco', 'Camisa com decote', 'torso/shirts/longsleeve/torso_clothes_longsleeve_scoop.json', { tint: { cloth: 'cloth' } }),
  part('colete', 'tronco', 'Colete', 'torso/vest/torso_clothes_vest.json', { colors: 'cloth' }),
  part('blusa', 'tronco', 'Blusa', 'torso/shirts/torso_clothes_blouse.json', { colors: 'cloth' }),
  part('blusa-longa', 'tronco', 'Blusa de manga longa', 'torso/shirts/torso_clothes_blouse_longsleeve.json', { colors: 'cloth' }),
  part('espartilho', 'tronco', 'Espartilho', 'torso/shirts/torso_clothes_corset.json', { colors: 'cloth' }),
  part('tunica', 'tronco', 'Túnica', 'torso/shirts/torso_clothes_tunic.json', { colors: 'cloth' }),
  part('manto', 'tronco', 'Manto', 'torso/shirts/torso_clothes_robe.json', { colors: 'cloth' }),
  part('vestido-faixa', 'tronco', 'Vestido com faixa', 'torso/dresses/dress_sash.json', { colors: 'cloth' }),
  part('vestido-fenda', 'tronco', 'Vestido com fenda', 'torso/dresses/dress_slit.json', { colors: 'cloth' }),
  part('vestido-corpete', 'tronco', 'Vestido de corpete', 'torso/dresses/dress_bodice.json', { colors: 'cloth' }),
  part('quimono', 'tronco', 'Quimono', 'torso/dresses/kimono/dress_kimono.json', { colors: 'cloth' }),

  part('calca', 'pernas', 'Calça', 'legs/pants/legs_pants.json', { tint: { cloth: 'legs' } }),
  part('bombacha', 'pernas', 'Bombacha', 'legs/pants/legs_pantaloons.json', { tint: { cloth: 'legs' } }),
  part('meia-calca', 'pernas', 'Meia-calça', 'legs/leggings/legs_leggings.json', { tint: { cloth: 'legs' } }),
  part('bermuda', 'pernas', 'Bermuda', 'legs/shorts/legs_shorts.json', { tint: { cloth: 'legs' } }),
  part('saia', 'pernas', 'Saia simples', 'legs/skirts/legs_skirts_plain.json', { tint: { cloth: 'legs' } }),
  part('saia-fenda', 'pernas', 'Saia com fenda', 'legs/skirts/legs_skirts_slit.json', { tint: { cloth: 'legs' } }),
  part('saia-rodada', 'pernas', 'Saia rodada', 'legs/skirts/legs_skirt_belle.json', { tint: { cloth: 'legs' } }),
  part('saia-reta', 'pernas', 'Saia reta', 'legs/skirts/legs_skirt_straight.json', { tint: { cloth: 'legs' } }),

  part('botas', 'pes', 'Botas', 'feet/boots/feet_boots_basic.json', { tint: { cloth: 'feet' } }),
  part('botas-dobradas', 'pes', 'Botas de cano dobrado', 'feet/boots/feet_boots_fold.json', { tint: { cloth: 'feet' } }),
  part('botas-aba', 'pes', 'Botas com aba', 'feet/boots/feet_boots_rim.json', { tint: { cloth: 'feet' } }),
  part('sapatos', 'pes', 'Sapatos', 'feet/shoes/feet_shoes_basic.json', { tint: { cloth: 'feet' } }),
  part('sapatilhas', 'pes', 'Sapatilhas', 'feet/shoes/feet_shoes_ghillies.json', { tint: { cloth: 'feet' } }),
  part('sandalias', 'pes', 'Sandálias', 'feet/feet_sandals.json', { tint: { cloth: 'feet' } }),
  part('chinelos', 'pes', 'Chinelos', 'feet/feet_slippers.json', { tint: { cloth: 'feet' } }),

  part('capa', 'capa', 'Capa', 'torso/cape/cape_solid.json', { tint: { cloth: 'cape' } }),
  part('capa-rasgada', 'capa', 'Capa rasgada', 'torso/cape/cape_tattered.json', { tint: { cloth: 'cape' } }),

  part('chapeu-mago', 'elmo', 'Chapéu de mago', 'headwear/hats/magic/hat_magic_wizard.json', { colors: 'hat' }),
  {
    id: 'chapeu-bruxa',
    slot: 'elmo',
    label: 'Chapéu de bruxa',
    sources: [
      { definition: 'headwear/hats/magic/hat_magic_wizard.json', colors: 'hat' },
      { definition: 'headwear/hats/magic/hat_magic_wizard_belt.json', variant: 'purple' },
      { definition: 'headwear/hats/magic/hat_magic_wizard_buckle.json', variant: 'gold' },
    ],
  },
  part('chapeu-celestial', 'elmo', 'Chapéu de estrelas', 'headwear/hats/magic/hat_magic_celestial.json', { colors: 'hat' }),
  part('chapeu-lua', 'elmo', 'Chapéu de lua', 'headwear/hats/magic/hat_magic_celestial_moon.json', { colors: 'hat' }),
  part('cartola', 'elmo', 'Cartola', 'headwear/hats/formal/hat_formal_tophat.json', { colors: 'hat' }),
  part('chapeu-pena', 'elmo', 'Chapéu com pena', 'headwear/hats/caps/hat_cap_cavalier_feather.json', { colors: 'hat' }),
  part('tricornio', 'elmo', 'Tricórnio', 'headwear/hats/tricorne/hat_tricorne.json', { colors: 'hat' }),
  part('gorro-couro', 'elmo', 'Gorro de couro', 'headwear/hats/caps/hat_cap_leather.json', { colors: 'hat' }),
  part('capuz', 'elmo', 'Capuz', 'headwear/coverings/hoods/hat_hood_cloth.json', { tint: { cloth: 'hat' } }),
  part('bandana', 'elmo', 'Bandana', 'headwear/coverings/bandana/hat_bandana.json', { tint: { cloth: 'hat' } }),
  part('laco', 'elmo', 'Laço de cabelo', 'headwear/coverings/headbands/hat_headband_hairtie.json', { tint: { cloth: 'hat' } }),
  part('tiara', 'elmo', 'Tiara', 'headwear/hats/formal/hat_formal_tiara.json', { variant: 'tiara_gold' }),
  part('coroa', 'elmo', 'Coroa', 'headwear/hats/formal/hat_formal_crown.json', { variant: 'crown_gold' }),

  part('colar', 'acessorio', 'Colar', 'headwear/neck/neck_necklace.json', { variant: 'gold' }),
  part('brincos', 'acessorio', 'Brincos', 'headwear/accessories/earrings/facial_earrings_stud.json', { variant: 'gold' }),
  part('oculos', 'acessorio', 'Óculos redondos', 'headwear/accessories/glasses/facial_glasses_round.json', { variant: 'base' }),
  part('tapa-olho', 'acessorio', 'Tapa-olho', 'headwear/accessories/eyepatch/facial_eyepatch_left.json', { variant: 'black' }),
  part('cachecol', 'acessorio', 'Cachecol', 'headwear/neck/neck_scarf.json', { tint: { cloth: 'fixed:red' } }),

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
