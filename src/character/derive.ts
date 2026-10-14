import { GAME_DATA, findById } from '../data';
import type { GameData } from '../data/types';
import type { SecondaryKey } from '../rules/costs';
import { formatDice, swingDice, thrustDice } from '../rules/damage';
import { basicMove, basicSpeed } from '../rules/defense';
import { encumbranceTable } from '../rules/encumbrance';
import { ATTR_KEYS, type AttrKey } from '../rules/types';
import { deriveCombat } from './derive-combat';
import { derivePoints } from './derive-points';
import { deriveSkills } from './derive-skills';
import { deriveTraits } from './derive-traits';
import type { Issue, Sheet } from './sheet-types';
import type { Character } from './types';

/** Calcula a ficha inteira a partir das escolhas. Nunca lança exceção por dado ausente. */
export function deriveSheet(c: Character, data: GameData = GAME_DATA): Sheet {
  const issues: Issue[] = [];
  const race = findById(data.races, c.raceId) ?? data.races[0];
  if (race.id !== c.raceId) {
    issues.push({ code: 'ref-raca', severity: 'aviso', message: `Raça "${c.raceId}" não existe; usando ${race.name}.` });
  }

  const attributes = {} as Record<AttrKey, number>;
  for (const k of ATTR_KEYS) attributes[k] = c.attributes[k] + (race.attrMods[k] ?? 0);
  const delta = (k: SecondaryKey) => c.secondaryDeltas[k] + (race.secondaryMods[k] ?? 0);

  const speed = basicSpeed(attributes.DX, attributes.HT, delta('SpeedQuarters'));
  const move = basicMove(speed, delta('Move'));
  const HP = attributes.ST + delta('HP');
  const Will = attributes.IQ + delta('Will');
  const Per = attributes.IQ + delta('Per');
  const FP = attributes.HT + delta('FP');

  const traits = deriveTraits(c, race, data);
  const skills = deriveSkills(c, { ...attributes, Will, Per }, data);
  const combat = deriveCombat(
    c,
    { st: attributes.ST, skills: skills.skills, speed, defenseBonus: traits.defenseBonus, naturalDr: traits.naturalDr },
    data,
  );
  const points = derivePoints(c, race, traits, data);

  issues.push(...traits.issues, ...skills.issues, ...combat.issues);
  if (points.remaining < 0) {
    issues.push({ code: 'orcamento', severity: 'erro', message: `Você gastou ${-points.remaining} pontos além do orçamento.` });
  }
  if (points.disadvantages < points.disadvantageLimit) {
    issues.push({
      code: 'limite-desvantagens',
      severity: 'erro',
      message: `As desvantagens somam ${points.disadvantages}; o limite é ${points.disadvantageLimit}.`,
    });
  }
  if (c.quirks.length > 5) {
    issues.push({ code: 'peculiaridades', severity: 'erro', message: `São ${c.quirks.length} peculiaridades; o máximo é 5.` });
  }

  return {
    race,
    attributes,
    secondary: { HP, Will, Per, FP, basicSpeed: speed, basicMove: move, dodge: combat.defenses.dodge },
    damage: { thrust: formatDice(thrustDice(attributes.ST)), swing: formatDice(swingDice(attributes.ST)) },
    encumbrance: encumbranceTable(attributes.ST, move, combat.defenses.dodge),
    dr: combat.dr,
    armorName: combat.armorName,
    shieldName: combat.shieldName,
    advantages: traits.advantages,
    disadvantages: traits.disadvantages,
    quirks: [...c.quirks],
    skills: skills.skills,
    attacks: combat.attacks,
    defenses: combat.defenses,
    points,
    profile: skills.profile,
    issues,
    canFinalize: !issues.some((i) => i.severity === 'erro'),
  };
}
