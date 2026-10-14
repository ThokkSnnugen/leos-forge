import { findById } from '../data';
import type { GameData, ProfileAxis } from '../data/types';
import { formatRelative, skillRelativeLevel } from '../rules/skills';
import { SKILL_ATTR_LABEL, type SkillAttr } from '../rules/types';
import type { Issue, SheetSkill } from './sheet-types';
import type { Character } from './types';

export type SkillAttrValues = Record<SkillAttr, number>;

export interface SkillsResult {
  skills: SheetSkill[];
  profile: Record<ProfileAxis, number>;
  issues: Issue[];
}

export function emptyProfile(): Record<ProfileAxis, number> {
  return { corpo: 0, distancia: 0, defesa: 0, furtividade: 0, social: 0, conhecimento: 0 };
}

export function deriveSkills(c: Character, attrs: SkillAttrValues, data: GameData): SkillsResult {
  const result: SkillsResult = { skills: [], profile: emptyProfile(), issues: [] };
  for (const pick of c.skills) {
    if (pick.points <= 0) continue;
    const def = findById(data.skills, pick.id);
    const base = def ?? c.customSkills.find((s) => s.id === pick.id);
    if (!base) {
      result.issues.push({
        code: 'ref-pericia',
        severity: 'aviso',
        message: `Perícia "${pick.id}" não existe mais nos dados e foi ignorada.`,
      });
      continue;
    }
    const relative = skillRelativeLevel(pick.points, base.diff) ?? 0;
    result.skills.push({
      id: pick.id,
      name: base.name,
      attr: base.attr,
      diff: base.diff,
      points: pick.points,
      level: attrs[base.attr] + relative,
      relative: formatRelative(SKILL_ATTR_LABEL[base.attr], relative),
      profile: def ? def.profile : null,
      custom: !def,
    });
    if (def) result.profile[def.profile] += pick.points;
  }
  result.skills.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  return result;
}
