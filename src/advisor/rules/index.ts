import type { AdvisorRule } from '../types';
import { disadvantageLimit } from './disadvantage-limit';
import { overBudget } from './over-budget';
import { sheetIssues } from './sheet-issues';
import { shieldWithoutSkill } from './shield-without-skill';
import { stBelowWeapon } from './st-below-weapon';
import { twoHandedWithShield } from './two-handed-with-shield';
import { weaponWithoutSkill } from './weapon-without-skill';

export const ALL_RULES: AdvisorRule[] = [
  overBudget,
  disadvantageLimit,
  sheetIssues,
  stBelowWeapon,
  weaponWithoutSkill,
  shieldWithoutSkill,
  twoHandedWithShield,
];
