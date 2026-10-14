import { useState } from 'react';
import { newId } from '../../../character/factory';
import type { Character } from '../../../character/types';
import { GAME_DATA } from '../../../data';
import { SKILL_GROUPS, SKILL_GROUP_LABEL } from '../../../data/types';
import { formatPercent, successChance } from '../../../rules/probability';
import { DIFFICULTY_LABEL, formatRelative, skillLevel, skillRelativeLevel, stepSkillPoints } from '../../../rules/skills';
import { SKILL_ATTR_LABEL, type Difficulty, type SkillAttr } from '../../../rules/types';
import { usePreview } from '../../../store/preview';
import { Stepper } from '../../components/Stepper';
import { normalizeText } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function setSkillPoints(draft: Character, id: string, points: number): void {
  const index = draft.skills.findIndex((s) => s.id === id);
  if (points <= 0) {
    if (index >= 0) draft.skills.splice(index, 1);
    return;
  }
  if (index >= 0) draft.skills[index].points = points;
  else draft.skills.push({ id, points });
}

interface RowSkill {
  id: string;
  name: string;
  attr: SkillAttr;
  diff: Difficulty;
  summary?: string;
}

const ATTR_OPTIONS: { value: SkillAttr; label: string }[] = [
  { value: 'ST', label: 'ST' },
  { value: 'DX', label: 'DX' },
  { value: 'IQ', label: 'IQ' },
  { value: 'HT', label: 'HT' },
  { value: 'Will', label: 'Vontade' },
  { value: 'Per', label: 'Percepção' },
];

const DIFF_OPTIONS: Difficulty[] = ['F', 'M', 'D', 'MD'];

export function SkillsStep({ character, sheet, update }: StepProps) {
  const setPatch = usePreview((s) => s.setPatch);
  const [query, setQuery] = useState('');
  const q = normalizeText(query);
  const matches = (name: string) => normalizeText(name).includes(q);
  const attrValues: Record<SkillAttr, number> = { ...sheet.attributes, Will: sheet.secondary.Will, Per: sheet.secondary.Per };
  const pointsOf = (id: string) => character.skills.find((s) => s.id === id)?.points ?? 0;

  const renderRow = (skill: RowSkill, onRemove?: () => void) => {
    const points = pointsOf(skill.id);
    const level = skillLevel(points, attrValues[skill.attr], skill.diff);
    const relative = skillRelativeLevel(points, skill.diff) ?? 0;
    return (
      <div className="skill-row" key={skill.id}>
        <div className="skill-name">
          <strong>{skill.name}</strong>
          <small>
            {SKILL_ATTR_LABEL[skill.attr]}/{DIFFICULTY_LABEL[skill.diff]}
          </small>
          {skill.summary && <p className="hint">{skill.summary}</p>}
        </div>
        <Stepper
          label={skill.name}
          value={points}
          canDecrement={points > 0}
          onDecrement={() => update((d) => setSkillPoints(d, skill.id, stepSkillPoints(points, -1)))}
          onIncrement={() => update((d) => setSkillPoints(d, skill.id, stepSkillPoints(points, 1)))}
          onPreviewIncrement={() => setPatch((d) => setSkillPoints(d, skill.id, stepSkillPoints(points, 1)))}
          onPreviewEnd={() => setPatch(null)}
        />
        <div className="skill-level">
          {level === null ? (
            <span className="muted">sem treino</span>
          ) : (
            <>
              <span className="num nh">NH {level}</span>
              <small>
                {formatRelative(SKILL_ATTR_LABEL[skill.attr], relative)} · acerta {formatPercent(successChance(level))}
              </small>
            </>
          )}
        </div>
        {onRemove ? (
          <button type="button" className="btn btn-ghost" aria-label={`Remover ${skill.name}`} onClick={onRemove}>
            Remover
          </button>
        ) : (
          <span />
        )}
      </div>
    );
  };

  const customVisible = character.customSkills.filter((s) => matches(s.name));

  return (
    <section className="step">
      <StepHeader
        title="Perícias"
        hint="Aqui nasce a sua classe. 1 ponto já dá NH; o custo dobra até 4 pontos e depois sobe de 4 em 4."
      />
      <div className="filters">
        <label className="field">
          Buscar perícia
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      {SKILL_GROUPS.map((group) => {
        const skills = GAME_DATA.skills.filter((s) => s.group === group && matches(s.name));
        if (skills.length === 0) return null;
        return (
          <section key={group} className="skill-group" aria-label={SKILL_GROUP_LABEL[group]}>
            <h3>{SKILL_GROUP_LABEL[group]}</h3>
            <div className="skill-list">{skills.map((s) => renderRow(s))}</div>
          </section>
        );
      })}
      {customVisible.length > 0 && (
        <section className="skill-group" aria-label="Personalizadas">
          <h3>Personalizadas</h3>
          <div className="skill-list">
            {customVisible.map((s) =>
              renderRow(s, () =>
                update((d) => {
                  d.customSkills = d.customSkills.filter((x) => x.id !== s.id);
                  d.skills = d.skills.filter((x) => x.id !== s.id);
                }),
              ),
            )}
          </div>
        </section>
      )}
      <CustomSkillForm
        onAdd={(name, attr, diff) =>
          update((d) => {
            d.customSkills.push({ id: `custom-${newId()}`, name, attr, diff });
          })
        }
      />
    </section>
  );
}

function CustomSkillForm({ onAdd }: { onAdd: (name: string, attr: SkillAttr, diff: Difficulty) => void }) {
  const [name, setName] = useState('');
  const [attr, setAttr] = useState<SkillAttr>('DX');
  const [diff, setDiff] = useState<Difficulty>('M');
  return (
    <section className="subsection">
      <h3>Perícia personalizada</h3>
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          onAdd(name.trim(), attr, diff);
          setName('');
        }}
      >
        <label className="field">
          Nome da perícia
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          Atributo
          <select value={attr} onChange={(e) => setAttr(e.target.value as SkillAttr)}>
            {ATTR_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Dificuldade
          <select value={diff} onChange={(e) => setDiff(e.target.value as Difficulty)}>
            {DIFF_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {DIFFICULTY_LABEL[d]}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn" disabled={name.trim() === ''}>
          Adicionar perícia
        </button>
      </form>
    </section>
  );
}
