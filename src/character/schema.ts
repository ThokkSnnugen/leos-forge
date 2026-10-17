import { z } from 'zod';
import { AVATAR_PRESETS } from '../data/avatar';
import { DEFAULT_AVATAR_COLORS } from './factory';

const skillAttr = z.enum(['ST', 'DX', 'IQ', 'HT', 'Will', 'Per']);
const difficulty = z.enum(['F', 'M', 'D', 'MD']);
const int = z.number().int();
const customTrait = z.object({ id: z.string(), name: z.string(), cost: z.number() });

/** Personagens salvos antes da escolha de corpo: quem usa cabeça pronta feminina ganha o corpo feminino. */
function withBodyShape(avatar: unknown): unknown {
  if (typeof avatar !== 'object' || avatar === null || 'bodyShape' in avatar) return avatar;
  const presetId = (avatar as { presetId?: unknown }).presetId;
  const preset = AVATAR_PRESETS.find((p) => p.id === presetId);
  return { ...avatar, bodyShape: preset?.body ?? 'masculino' };
}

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
  // Personagens salvos antes das sugestões por estilo não têm este campo.
  archetypeId: z.string().nullable().default(null),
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
  avatar: z.preprocess(
    withBodyShape,
    z.object({
      presetId: z.string().nullable(),
      layers: z.record(z.string()),
      bodyShape: z.enum(['masculino', 'feminino']),
      skinTone: z.string(),
      // Personagens salvos antes do avatar LPC, ou antes do calçado, chapéu e capa coloridos, não têm estas cores.
      hairColor: z.string().default(DEFAULT_AVATAR_COLORS.hairColor),
      clothColor: z.string().default(DEFAULT_AVATAR_COLORS.clothColor),
      legsColor: z.string().default(DEFAULT_AVATAR_COLORS.legsColor),
      feetColor: z.string().default(DEFAULT_AVATAR_COLORS.feetColor),
      hatColor: z.string().default(DEFAULT_AVATAR_COLORS.hatColor),
      capeColor: z.string().default(DEFAULT_AVATAR_COLORS.capeColor),
    }),
  ),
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
