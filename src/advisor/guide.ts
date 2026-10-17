import type { Character, CharacterRecipe } from '../character/types';
import { findById, findTrait } from '../data';
import { ARCHETYPES, RACE_TRAIT_SUGGESTIONS, type ArchetypeDef, type GuideStep } from '../data/archetypes';
import type { GameData } from '../data/types';
import { attributeCost, secondaryCost, type SecondaryKey } from '../rules/costs';
import { ATTR_KEYS } from '../rules/types';

export const GUIDE_STEPS: readonly GuideStep[] = ['atributos', 'secundarias', 'vantagens', 'desvantagens', 'pericias', 'equipamento'];

export function isGuideStep(step: string): step is GuideStep {
  return (GUIDE_STEPS as readonly string[]).includes(step);
}

export function findArchetype(id: string | null): ArchetypeDef | undefined {
  return id === null ? undefined : ARCHETYPES.find((a) => a.id === id);
}

/** Uma compra sugerida, com o que ela custa agora e a receita que a aplica. */
export interface GuideItem {
  key: string;
  label: string;
  detail: string;
  /** Pontos que aplicar custa agora (null para equipamento, que não custa pontos). */
  cost: number | null;
  done: boolean;
  apply: CharacterRecipe;
}

/** Mesmos rótulos curtos da tela de Secundárias. */
const SECONDARY_NAME: Record<SecondaryKey, string> = {
  HP: 'PV',
  Will: 'Vontade',
  Per: 'Percepção',
  FP: 'PF',
  SpeedQuarters: 'Vel. Básica',
  Move: 'Deslocamento',
};

function traitItems(character: Character, ids: string[], kind: 'advantages' | 'disadvantages', data: GameData): GuideItem[] {
  const picked = new Set(character[kind].map((p) => p.id));
  return ids.flatMap((id) => {
    const trait = findTrait(data, id);
    if (!trait) return [];
    const done = picked.has(id);
    return [
      {
        key: `traco-${id}`,
        label: trait.name,
        detail: trait.why,
        cost: done ? 0 : trait.cost,
        done,
        apply: (d: Character) => {
          if (!d[kind].some((p) => p.id === id)) d[kind].push({ id });
        },
      },
    ];
  });
}

/** Sugestões de um estilo para uma etapa. Ids que não existem mais nos dados são ignorados. */
export function guideItems(character: Character, archetype: ArchetypeDef, step: GuideStep, data: GameData): GuideItem[] {
  switch (step) {
    case 'atributos':
      return ATTR_KEYS.flatMap((k) => {
        const target = archetype.attributes[k];
        if (target === undefined) return [];
        const current = character.attributes[k];
        const done = current >= target;
        return [
          {
            key: `atributo-${k}`,
            label: `${k} ${target}`,
            detail: `Hoje: ${k} ${current}`,
            cost: done ? 0 : attributeCost(k, target) - attributeCost(k, current),
            done,
            apply: (d: Character) => {
              d.attributes[k] = Math.max(d.attributes[k], target);
            },
          },
        ];
      });
    case 'secundarias':
      return (Object.entries(archetype.secondary) as [SecondaryKey, number][]).map(([key, target]) => {
        const current = character.secondaryDeltas[key];
        const done = current >= target;
        return {
          key: `secundaria-${key}`,
          label: `${SECONDARY_NAME[key]} +${target}`,
          detail: `Hoje: +${current}`,
          cost: done ? 0 : secondaryCost(key, target) - secondaryCost(key, current),
          done,
          apply: (d: Character) => {
            d.secondaryDeltas[key] = Math.max(d.secondaryDeltas[key], target);
          },
        };
      });
    case 'vantagens':
      return traitItems(character, archetype.advantages, 'advantages', data);
    case 'desvantagens':
      return traitItems(character, archetype.disadvantages, 'disadvantages', data);
    case 'pericias':
      return archetype.skills.flatMap(({ id, points }) => {
        const skill = findById(data.skills, id);
        if (!skill) return [];
        const current = character.skills.find((s) => s.id === id)?.points ?? 0;
        const done = current >= points;
        return [
          {
            key: `pericia-${id}`,
            label: skill.name,
            detail: `${points} ${points === 1 ? 'pt' : 'pts'}. ${skill.summary}`,
            cost: done ? 0 : points - current,
            done,
            apply: (d: Character) => {
              const pick = d.skills.find((s) => s.id === id);
              if (pick) pick.points = Math.max(pick.points, points);
              else d.skills.push({ id, points });
            },
          },
        ];
      });
    case 'equipamento': {
      const { weaponIds, armorId, shieldId } = archetype.equipment;
      const items: GuideItem[] = weaponIds.flatMap((id) => {
        const weapon = findById(data.weapons, id);
        if (!weapon) return [];
        return [
          {
            key: `arma-${id}`,
            label: weapon.name,
            detail: 'Arma',
            cost: null,
            done: character.equipment.weaponIds.includes(id),
            apply: (d: Character) => {
              if (!d.equipment.weaponIds.includes(id)) d.equipment.weaponIds.push(id);
            },
          },
        ];
      });
      const armor = findById(data.armors, armorId);
      if (armor && armor.dr > 0) {
        const armorDr = (id: string) => findById(data.armors, id)?.dr ?? 0;
        items.push({
          key: `armadura-${armorId}`,
          label: armor.name,
          detail: `Armadura (RD ${armor.dr})`,
          cost: null,
          // Armadura igual ou melhor já serve; aplicar nunca troca por uma pior.
          done: armorDr(character.equipment.armorId) >= armor.dr,
          apply: (d: Character) => {
            if (armorDr(d.equipment.armorId) < armor.dr) d.equipment.armorId = armorId;
          },
        });
      }
      const shield = findById(data.shields, shieldId);
      if (shield && shield.blockMod !== null) {
        const target = shield.blockMod;
        const blockOf = (id: string) => findById(data.shields, id)?.blockMod ?? null;
        const isAsGood = (id: string) => {
          const block = blockOf(id);
          return block !== null && block >= target;
        };
        items.push({
          key: `escudo-${shieldId}`,
          label: shield.name,
          detail: 'Escudo',
          cost: null,
          // Escudo igual ou melhor já serve; aplicar nunca troca por um pior.
          done: isAsGood(character.equipment.shieldId),
          apply: (d: Character) => {
            if (!isAsGood(d.equipment.shieldId)) d.equipment.shieldId = shieldId;
          },
        });
      }
      return items;
    }
  }
}

/** Traços típicos da raça (só em Vantagens e Desvantagens). */
export function raceTraitItems(character: Character, step: GuideStep, data: GameData): GuideItem[] {
  const suggestion = RACE_TRAIT_SUGGESTIONS[character.raceId];
  if (!suggestion) return [];
  if (step === 'vantagens') return traitItems(character, suggestion.advantages, 'advantages', data);
  if (step === 'desvantagens') return traitItems(character, suggestion.disadvantages, 'disadvantages', data);
  return [];
}

/** Aplica as sugestões que ainda faltam. */
export function applyItems(draft: Character, items: readonly GuideItem[]): void {
  for (const item of items) if (!item.done) item.apply(draft);
}

/** Aplica o estilo inteiro, etapa por etapa (usado nos testes do pacote). */
export function applyArchetype(draft: Character, archetype: ArchetypeDef, data: GameData): void {
  for (const step of GUIDE_STEPS) applyItems(draft, guideItems(draft, archetype, step, data));
}
