import type { AdvisorRule } from '../types';
import { archetypeProgress } from './archetype-progress';
import { buyDx, buyIq } from './buy-attribute';
import { disadvantageLimit } from './disadvantage-limit';
import { extremeAttribute } from './extreme-attribute';
import { lowHt } from './low-ht';
import { overBudget } from './over-budget';
import { pointsLeft } from './points-left';
import { profileDetected } from './profile-detected';
import { raceContext } from './race-context';
import { sheetIssues } from './sheet-issues';
import { shieldWithoutSkill } from './shield-without-skill';
import { speedVsAttributes } from './speed-vs-attributes';
import { stBelowWeapon } from './st-below-weapon';
import { twoHandedWithShield } from './two-handed-with-shield';
import { weakDefense } from './weak-defense';
import { weaponDamageCap } from './weapon-damage-cap';
import { weaponWithoutSkill } from './weapon-without-skill';

export const ALL_RULES: AdvisorRule[] = [
  overBudget,
  disadvantageLimit,
  sheetIssues,
  stBelowWeapon,
  weaponWithoutSkill,
  shieldWithoutSkill,
  twoHandedWithShield,
  archetypeProgress,
  weaponDamageCap,
  buyDx,
  buyIq,
  weakDefense,
  speedVsAttributes,
  extremeAttribute,
  pointsLeft,
  raceContext,
  profileDetected,
  lowHt,
];
