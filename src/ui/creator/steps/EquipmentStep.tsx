import { GAME_DATA } from '../../../data';
import { WEAPON_KIND_LABEL, type WeaponDef, type WeaponKind } from '../../../data/types';
import { bowDamage, formatDice, meleeDamage } from '../../../rules/damage';
import { formatCost, numberOrNull } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

const KINDS: WeaponKind[] = ['melee', 'bow', 'fixed'];

export function weaponDamageAt(w: WeaponDef, st: number): string {
  if (w.kind === 'melee') return `${formatDice(meleeDamage(w, st))} ${w.damageType}`;
  if (w.kind === 'bow') return `${formatDice(bowDamage(w, st))} ${w.damageType}`;
  return `${w.damage} ${w.damageType}`;
}

export function weaponFacts(w: WeaponDef): string {
  const parts: string[] = [];
  if (w.kind === 'bow') parts.push(`ST útil até ${w.stCap}`);
  else parts.push(`ST mín. ${w.stMin}`);
  parts.push(w.twoHanded ? '2 mãos' : '1 mão');
  if (w.kind === 'melee') parts.push(w.parry === null ? 'não apara' : `Aparar ${formatCost(w.parry)}`);
  if (w.kind === 'fixed') parts.push(`recarga: ${w.reload}`);
  return parts.join(' · ');
}

export function EquipmentStep({ character, sheet, update }: StepProps) {
  const st = sheet.attributes.ST;
  const toggleWeapon = (id: string) =>
    update((d) => {
      const index = d.equipment.weaponIds.indexOf(id);
      if (index >= 0) {
        d.equipment.weaponIds.splice(index, 1);
        delete d.equipment.parryOverrides[id];
      } else d.equipment.weaponIds.push(id);
    });

  return (
    <section className="step">
      <StepHeader
        title="Equipamento"
        hint="Escolha suas armas (pode mais de uma), a armadura e o escudo. O dano já aparece calculado na sua ST atual."
      />
      {KINDS.map((kind) => (
        <section key={kind} className="equip-group" aria-label={WEAPON_KIND_LABEL[kind]}>
          <h3>{WEAPON_KIND_LABEL[kind]}</h3>
          {GAME_DATA.weapons
            .filter((w) => w.kind === kind)
            .map((w) => {
              const equipped = character.equipment.weaponIds.includes(w.id);
              return (
                <div key={w.id} className={`weapon-row${equipped ? ' is-selected' : ''}`}>
                  <label className="weapon-pick">
                    <input type="checkbox" checked={equipped} onChange={() => toggleWeapon(w.id)} />
                    {w.name}
                  </label>
                  <span className="num">{weaponDamageAt(w, st)}</span>
                  <small>{weaponFacts(w)}</small>
                </div>
              );
            })}
        </section>
      ))}
      <div className="form-grid">
        <label className="field">
          Armadura
          <select
            value={character.equipment.armorId}
            onChange={(e) =>
              update((d) => {
                d.equipment.armorId = e.target.value;
              })
            }
          >
            {GAME_DATA.armors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} (RD {a.dr})
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Escudo
          <select
            value={character.equipment.shieldId}
            onChange={(e) =>
              update((d) => {
                d.equipment.shieldId = e.target.value;
              })
            }
          >
            {GAME_DATA.shields.map((s) => (
              <option key={s.id} value={s.id}>
                {s.blockMod === null ? s.name : `${s.name} (Bloqueio ${formatCost(s.blockMod)}, RD ${s.dr})`}
              </option>
            ))}
          </select>
        </label>
      </div>
      <CombatSummary character={character} sheet={sheet} update={update} />
    </section>
  );
}

function CombatSummary({ character, sheet, update }: StepProps) {
  return (
    <section className="panel subsection" aria-label="Resumo de combate">
      <h3>Resumo de combate</h3>
      {sheet.attacks.length === 0 ? (
        <p className="hint">Nenhuma arma escolhida.</p>
      ) : (
        <table className="attack-table">
          <thead>
            <tr>
              <th>Arma</th>
              <th>NH</th>
              <th>Dano</th>
              <th>Aparar</th>
              <th>Ajuste de Aparar</th>
            </tr>
          </thead>
          <tbody>
            {sheet.attacks.map((a) => {
              const weapon = GAME_DATA.weapons.find((w) => w.id === a.weaponId);
              const override = character.equipment.parryOverrides[a.weaponId];
              return (
                <tr key={a.weaponId}>
                  <td>
                    {a.name}
                    <br />
                    <small className="muted">{a.skillName}</small>
                  </td>
                  <td className="num">{a.level ?? '—'}</td>
                  <td className="num">
                    {a.damage} {a.damageType}
                  </td>
                  <td className="num" title={a.parryNote}>
                    {a.parry ?? '—'}
                  </td>
                  <td>
                    {weapon?.kind === 'melee' ? (
                      <input
                        type="number"
                        aria-label={`Ajuste de Aparar de ${a.name}`}
                        value={override ?? ''}
                        placeholder={weapon.parry === null ? 'não apara' : String(weapon.parry)}
                        onChange={(e) => {
                          const value = numberOrNull(e.target.value);
                          update((d) => {
                            if (value === null) delete d.equipment.parryOverrides[a.weaponId];
                            else d.equipment.parryOverrides[a.weaponId] = Math.trunc(value);
                          });
                        }}
                      />
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <p className="num">
        RD {sheet.dr.total} ({sheet.armorName}
        {sheet.dr.natural ? ` + ${sheet.dr.natural} natural` : ''}){sheet.dr.shield ? ` · escudo +${sheet.dr.shield} na área coberta` : ''} ·
        Esquiva {sheet.defenses.dodge} · Bloqueio {sheet.defenses.block ?? '—'}
      </p>
    </section>
  );
}
